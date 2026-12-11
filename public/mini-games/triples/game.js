'use strict';

const gameParameters = new URLSearchParams(window.location.search);
const playgroundMode = gameParameters.get('playground');
const linesMode = !playgroundMode && gameParameters.get('lines') === '1';
const factPlayground = playgroundMode === 'facts';
const boardSettings = !playgroundMode;
const canvasPlayground = playgroundMode === 'canvas2d';
const gameStorageSuffix = linesMode ? '.lines' : canvasPlayground ? '.canvas2d' : '';
let canvasGame;
const holePlayground = playgroundMode === 'holes';
const fourthPlayground = playgroundMode === 'board-editor-4' || playgroundMode === 'outlined-board';
const boardEditor = playgroundMode === 'board-editor' || holePlayground || fourthPlayground;
const playground = boardEditor;
const playgroundProfile = { columns: 6, rows: 6, groupSize: 3, moveLimit: Infinity, holeMilestones: [], startingHoles: 2 };

const { rules, copy, specialTiles, families, carFamilies, fruitFamilies, difficulty } = TRIPLES_SETTINGS;
const familiesByDomain = { animals: families, cars: carFamilies, fruit: fruitFamilies };
const familyEntries = Object.entries(familiesByDomain).flatMap(([domain, roster]) =>
  roster.map(family => ({ domain, family })),
);
const allFamilies = familyEntries.map(({ family }) => family);
const domains = Object.keys(familiesByDomain);
const colorsByDomain = Object.fromEntries(domains.map(domain =>
  [domain, familiesByDomain[domain].map(family => family.id)]));
const familyPaletteColor = ({ tileColor }) => tileColor.toLowerCase();
const paletteSizes = Object.fromEntries(domains.map(domain =>
  [domain, new Set(familiesByDomain[domain].map(familyPaletteColor)).size]));
const editorPairFamily = boardEditor ? 'group-1' : null;
const editorBondingFamily = boardEditor ? 'group-8' : null;
const difficultyProfiles = difficulty.levels.map((level) => ({
  id: level.id,
  columns: level.columns ?? level.size ?? rules.size,
  rows: level.rows ?? level.size ?? rules.size,
  groupSize: level.groupSize,
  groupSizes: level.groupSizes,
  moveLimit: level.moveLimit ?? Math.max(1, Math.round(rules.moveLimit * level.moveMultiplier)),
  holeMilestones: level.holeMilestones ?? [],
  diamondWindow: level.diamondWindow,
}));
const impossibleProfile = difficultyProfiles.find(profile => profile.id === 'impossible-mixed');
const narrowImpossibleProfile = { ...impossibleProfile, columns: 7, rows: 9 };
const narrowBoardViewport = window.matchMedia('(width < 375px)');
let activeDomain = 'animals';
let activeProfile = difficultyProfiles[difficulty.initialIndex];
let { columns, rows, moveLimit } = activeProfile;
let nextHole = 0;
let diamondAt = null;
let diamondPosition = null;
let diamondCollected = false;
function countGroups(groupSize, board = activeProfile, domain = activeDomain) {
  if (board.groupSizes) return board.groupSizes.reduce((sum, count) => sum + count, 0);
  return Math.min(
    paletteSizes[domain],
    Math.floor((board.columns * board.rows - 1 - rules.minimumEmptyTiles - (board.startingHoles ?? 0)) / groupSize),
  );
}

if (
  domains.some(domain => [...difficultyProfiles, narrowImpossibleProfile].some((profile) => {
    const { columns, rows, moveLimit, groupSize = 3 } = profile;
    const [triples, quadruples] = profile.groupSizes ?? [0, 0];
    return !Number.isInteger(columns) || columns < 2 || !Number.isInteger(rows) || rows < 2 ||
      ![3, 4].includes(groupSize) || countGroups(groupSize, profile, domain) < 1 ||
      (profile.groupSizes && (!Number.isInteger(triples) || triples < 1 ||
        !Number.isInteger(quadruples) || quadruples < 1 ||
        triples + quadruples > paletteSizes[domain] ||
        triples * 3 + quadruples * 4 > columns * rows - 1 - rules.minimumEmptyTiles)) ||
      !Number.isInteger(moveLimit) || moveLimit < 1;
  })) ||
  !Number.isInteger(rules.moveLimit) ||
  rules.moveLimit < 1 ||
  !Number.isInteger(rules.minimumEmptyTiles) ||
  rules.minimumEmptyTiles < 1 ||
  !Number.isInteger(rules.shuffleSamples) ||
  rules.shuffleSamples < 1
) {
  throw new Error(
    'Check the board size, family count, empty spaces, move limit, and shuffle samples in settings.js.',
  );
}

function format(text, values) {
  return text.replace(/\{(\w+)\}/g, (token, key) => values[key] ?? token);
}

document.title = linesMode ? 'Tile School Lines' : canvasPlayground ? 'Triples Canvas 2D Playground'
  : boardEditor ? 'Board Editor Playground' : factPlayground ? 'Description Playground' : copy.title;
const organFact = document.querySelector('#organ-fact');
const matchFactContent = document.querySelector('#match-fact-content');
const matchFactText = document.querySelector('#match-fact-text');
let currentMatchFact = null;
let previewFactIndex = 0;
let matchFactFade;
const matchFactLine = matchFactContent.parentElement;
if (!playground) matchFactLine.append(organFact);
const tileLabels = new Map();

function rgb(hex) {
  return hex
    .slice(1)
    .match(/../g)
    .map((channel) => parseInt(channel, 16));
}

function linearRgb(channels) {
  return channels.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
}

// OKLab distances approximate how different two swatches look to the eye.
function toOklab(channels) {
  const [red, green, blue] = linearRgb(channels);
  const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
  const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
  const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

const tiles = Object.fromEntries(
  familyEntries.map(({ domain, family }, index) => {
    const { id, tileColor: color, actor } = family;
    const paletteColor = familyPaletteColor(family);
    const actorPath = actor && (linesMode
      ? `doodles/${actor.replace(/\.[^.]+$/, '.webp')}`
      : `triples/${domain}/${actor}`);
    return [
      id,
      {
        color,
        actorPath,
        filledActorPath: linesMode && actorPath ? actorPath.replace(/\.webp$/, '-filled.webp') : undefined,
        canvasColor: linesMode ? 'transparent' : undefined,
        idleTint: linesMode && domain === 'animals' ? color : undefined,
        family,
        paletteColor,
        lab: toOklab(rgb(paletteColor)),
        symbol: String(index + 1),
      },
    ];
  }),
);
tiles.black = { ...specialTiles.black, kind: 'black' };
tiles.fixed = { ...specialTiles.fixed };

const tintedTileImages = new WeakMap();
const outlinedTileImages = new WeakMap();

function drawTileArtwork(context, image, x, y, width, height, outlined) {
  if (!outlined) {
    context.drawImage(image, x, y, width, height);
    return;
  }

  const sourceWidth = image.naturalWidth ?? image.width;
  const sourceHeight = image.naturalHeight ?? image.height;
  const scale = width / sourceWidth;
  const padding = Math.ceil(3 / scale);
  let cached = outlinedTileImages.get(image);
  if (cached?.padding !== padding) {
    const canvas = document.createElement('canvas');
    canvas.width = sourceWidth + padding * 2;
    canvas.height = sourceHeight + padding * 2;
    const outline = canvas.getContext('2d');
    if (!outline) {
      context.drawImage(image, x, y, width, height);
      return;
    }

    for (let step = 0; step < 16; step++) {
      const angle = step * (Math.PI * 2 / 16);
      outline.drawImage(image, padding + Math.cos(angle) * padding, padding + Math.sin(angle) * padding);
    }
    outline.globalCompositeOperation = 'source-in';
    outline.fillStyle = '#fff';
    outline.fillRect(0, 0, canvas.width, canvas.height);
    outline.globalCompositeOperation = 'source-over';
    outline.drawImage(image, padding, padding);
    cached = { canvas, padding };
    outlinedTileImages.set(image, cached);
  }

  const inset = padding * scale;
  context.drawImage(cached.canvas, x - inset, y - inset, width + inset * 2, height + inset * 2);
}

function tintTileImage(image, color) {
  if (!color) return image;
  const cached = tintedTileImages.get(image);
  if (cached?.color === color) return cached.canvas;

  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) return image;

  context.drawImage(image, 0, 0);
  context.globalCompositeOperation = 'source-in';
  context.fillStyle = color;
  context.fillRect(0, 0, canvas.width, canvas.height);
  tintedTileImages.set(image, { color, canvas });
  return canvas;
}

const board = document.querySelector('#board');
const main = document.querySelector('main');
const moveCount = document.querySelector('#move-count');
const moveTotal = document.querySelector('#move-total');
const moveLimitDisplay = document.querySelector('#move-limit');
const moveRecord = document.querySelector('#move-record');
const status = document.querySelector('#status');
const shuffle = document.querySelector('#shuffle');
shuffle.title = copy.newBoard;
const groupSizeControl = document.querySelector('#group-size');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const activeEffects = new Set();
let resultEffect;
let resultEffectFrame;
let resultTileSource;
let resultTileIndex = -1;
const slideDurationMs = 180;
const slideHoldMs = 100;
const slideSettleMs = 150;
let cells;
let selected;
let moves;
let merged;
let result;
let lastMove = null;
let groupSize;
let groupCount;
let familyGroupSizes = new Map();
function adjacent(first, second, boardColumns = columns) {
  return (
    Math.abs(Math.floor(first / boardColumns) - Math.floor(second / boardColumns)) +
      Math.abs((first % boardColumns) - (second % boardColumns)) ===
    1
  );
}

function connectedTiles(layout, start) {
  const color = layout[start];
  if (!isMovable(color) || color === 'black') return [];
  const group = [start];
  for (let member = 0; member < group.length; member++) {
    layout.forEach((tile, index) => {
      if (tile === color && !group.includes(index) && adjacent(group[member], index)) {
        group.push(index);
      }
    });
  }
  return group;
}

function colorDistance(first, second) {
  const [lightness, a, b] = tiles[first].lab;
  const [otherLightness, otherA, otherB] = tiles[second].lab;
  return Math.hypot(lightness - otherLightness, a - otherA, b - otherB);
}

function chooseBoardColors() {
  const preferred = boardEditor ? [editorPairFamily, editorBondingFamily] : [];
  const usedSwatches = new Set();
  const hasUniqueSwatch = (id) => {
    const swatch = tiles[id].paletteColor;
    if (usedSwatches.has(swatch)) return false;
    usedSwatches.add(swatch);
    return true;
  };
  const chosen = preferred.filter(hasUniqueSwatch);
  // Shuffle before picking a representative so animals sharing a swatch can all appear.
  const remaining = shuffleInPlace(colorsByDomain[activeDomain].slice()).filter(hasUniqueSwatch);
  if (chosen.length < groupCount) chosen.push(remaining.pop());
  while (chosen.length < groupCount) {
    let best = 0;
    let bestDistance = -1;
    remaining.forEach((candidate, index) => {
      const nearest = Math.min(...chosen.map((color) => colorDistance(candidate, color)));
      if (nearest > bestDistance) {
        best = index;
        bestDistance = nearest;
      }
    });
    chosen.push(remaining.splice(best, 1)[0]);
  }
  return chosen;
}

function colorClustering(layout) {
  let penalty = 0;
  layout.forEach((tile, index) => {
    if (!tiles[tile]?.lab) return;
    const column = index % columns;
    const neighbors = [
      [index + columns, 1],
      [column < columns - 1 ? index + 1 : -1, 1],
      [column < columns - 1 ? index + columns + 1 : -1, rules.diagonalColorWeight],
      [column > 0 ? index + columns - 1 : -1, rules.diagonalColorWeight],
    ];
    for (const [neighbor, weight] of neighbors) {
      const nearby = layout[neighbor];
      if (!tiles[nearby]?.lab) continue;
      const similarity = Math.max(0, rules.similarColorDistance - colorDistance(tile, nearby));
      penalty += weight * similarity ** 2;
    }
  });
  return penalty;
}

function shuffleInPlace(items) {
  for (let index = items.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items;
}

function prepareBoard(profile) {
  lastMove = null;
  if (!factPlayground) showMatchFact(null, false);
  finishDrag();
  for (const finish of activeEffects) finish();
  activeProfile = profile;
  main.dataset.domain = activeDomain;
  main.dataset.difficulty = profile.id;
  ({ columns, rows, moveLimit } = activeProfile);
  nextHole = 0;
  main.style.setProperty('--columns', columns);
  if (!playground) document.body.style.setProperty('--game-columns', columns);
  main.style.setProperty('--rows', rows);
  board.setAttribute('aria-label', format(copy.board, { columns, rows }));
  if (!canvasGame) prepareCellButtons();
  const fourTilesOption = groupSizeControl.querySelector('option[value="4"]');
  fourTilesOption.disabled = countGroups(4) < 1;
  if (fourTilesOption.disabled) groupSizeControl.value = '3';
  groupSize = profile.groupSizes ? 3 : profile.groupSize ?? Number(groupSizeControl.value);
  groupCount = countGroups(groupSize);
  familyGroupSizes.clear();
}

function familyDisplayName(family, index) {
  if (family.name) return family.name;
  const name = family.maker && family.model ? `${family.maker} ${family.model}`
    : family.actor?.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
  return name ? name[0].toUpperCase() + name.slice(1) : `Family ${index + 1}`;
}

function setTileLabel(position, tile, role) {
  const { family, symbol } = tiles[tile];
  const facts = TRIPLES_FACTS[activeDomain][family.id];
  tileLabels.set(position, {
    role,
    type: familyDisplayName(family, symbol - 1),
    fact: facts[role] ?? facts[0],
    requiredGroupSize: familyGroupSizes.get(family.id),
  });
}

function rollDiamondMove(window) {
  if (!window) return null;
  const [first, last] = window;
  return first + Math.floor(Math.random() * (last - first + 1));
}

function matchingGroupSize(tile) {
  return tile && tile === editorPairFamily ? 2 : familyGroupSizes.get(tile) ?? groupSize;
}

function shuffledBoard() {
  const activeColors = chooseBoardColors();
  if (activeProfile.groupSizes) {
    const [triples] = activeProfile.groupSizes;
    shuffleInPlace(activeColors);
    activeColors.forEach((family, index) => familyGroupSizes.set(family, index < triples ? 3 : 4));
  }
  const deck = activeColors.flatMap((color) => Array(matchingGroupSize(color)).fill(color));
  deck.push('black');
  if (boardEditor) deck.push('fixed');
  const startingHoles = activeProfile.startingHoles ?? 0;
  deck.push(...Array(columns * rows - deck.length - startingHoles).fill(null));
  const startingTiles = [];
  if (boardEditor) {
    const family = activeColors.find((color) => color !== editorPairFamily && color !== editorBondingFamily);
    // Leave one gap so moving the rightmost tile left completes the top-row match.
    startingTiles.push(family, family, null, family);
    for (const tile of startingTiles) deck.splice(deck.indexOf(tile), 1);
  }
  let bestBoard;
  let bestPenalty = Infinity;
  for (let attempt = 0; attempt < rules.shuffleSamples; attempt++) {
    let layout;
    do {
      shuffleInPlace(deck);
      layout = boardEditor ? [...startingTiles, ...deck] : deck;
      if (startingHoles) {
        const firstHole = (rows - 1) * columns + Math.floor(columns / 2);
        layout.splice(firstHole, 0, ...Array(startingHoles).fill('hole'));
      }
    } while (layout.some((tile, index) => {
      if (boardEditor && tile === 'black' && adjacent(index, 2)) return true;
      const targetSize = tile && tile === editorBondingFamily ? 2 : matchingGroupSize(tile);
      return connectedTiles(layout, index).length >= targetSize;
    }));
    const penalty = colorClustering(layout);
    if (penalty < bestPenalty) {
      bestBoard = layout.slice();
      bestPenalty = penalty;
    }
  }
  return bestBoard;
}

function holePreviewBoard() {
  const layout = Array(columns * rows).fill(null);
  for (const index of [0, 2, 3, 5, 11, 12, 13, 14, 24, 25, 28, 29, 30, 34, 35]) layout[index] = 'hole';
  [6, 9, 17, 26, 33].forEach((index, family) => {
    layout[index] = colorsByDomain.animals[family];
  });
  return layout;
}

function newBoard(profile = activeProfile, domain = activeDomain) {
  activeDomain = domain;
  if (profile.id === impossibleProfile.id) {
    profile = narrowBoardViewport.matches ? narrowImpossibleProfile : impossibleProfile;
  }
  prepareBoard(playground ? playgroundProfile : profile);
  diamondAt = rollDiamondMove(activeProfile.diamondWindow);
  diamondPosition = null;
  diamondCollected = false;
  cells = holePlayground ? holePreviewBoard() : shuffledBoard();
  tileLabels.clear();
  colorsByDomain[activeDomain].forEach(color => {
    const positions = cells.flatMap((tile, position) => (tile === color ? [position] : []));
    shuffleInPlace(positions).forEach((position, role) => setTileLabel(position, color, role));
  });
  selected = null;
  moves = 0;
  merged = 0;
  result = null;
  render(!holePlayground);
  if (factPlayground) {
    previewFactIndex = 0;
    showPreviewFact();
  }
  status.textContent = copy.ready;
  saveTriplesRun();
}

function isMovable(tile) {
  return tile != null && tile !== 'fixed' && tile !== 'hole';
}

function movingUnit(source) {
  return editorBondingFamily && cells[source] === editorBondingFamily ? connectedTiles(cells, source) : [source];
}

function translatedCell(part, source, target) {
  const column = target % columns + part % columns - source % columns;
  const row = Math.floor(target / columns) + Math.floor(part / columns) - Math.floor(source / columns);
  return column >= 0 && column < columns && row >= 0 && row < rows ? row * columns + column : null;
}

function canMoveStep(unit, source, from, to) {
  if (to < 0 || to >= cells.length || !adjacent(from, to)) return false;
  return unit.every((part) => {
    const start = translatedCell(part, source, from);
    const end = translatedCell(part, source, to);
    return start !== null && end !== null && adjacent(start, end) &&
      (cells[end] === null || unit.includes(end));
  });
}

function canSlideTo(source, target) {
  if (
    source === target ||
    !isMovable(cells[source])
  )
    return false;
  const sameRow = Math.floor(source / columns) === Math.floor(target / columns);
  if (!sameRow && source % columns !== target % columns) return false;
  const step = Math.sign(target - source) * (sameRow ? 1 : columns);
  const unit = movingUnit(source);
  for (let index = source; index !== target; index += step) {
    if (!canMoveStep(unit, source, index, index + step)) return false;
  }
  return true;
}

function canSlide(index) {
  return cells.some((_, target) => canSlideTo(index, target));
}

function placeHole() {
  const open = cells.flatMap((tile, index) => tile === null && index !== diamondPosition ? [index] : []);
  for (const index of shuffleInPlace(open)) {
    cells[index] = 'hole';
    if (cells.some((_, source) => canSlide(source))) return true;
    cells[index] = null;
  }
  return false;
}

function addDueHoles() {
  const { holeMilestones } = activeProfile;
  while (moves >= holeMilestones[nextHole]) {
    if (!placeHole()) return;
    nextHole++;
  }
}
function slideDistance(source, target) {
  return (
    Math.abs(Math.floor(source / columns) - Math.floor(target / columns)) +
    Math.abs((source % columns) - (target % columns))
  );
}

function renderBoardHeading() {
  if (factPlayground) return;
  const restoreFact = !result && matchFactContent.hidden;
  organFact.hidden = !result;
  matchFactContent.hidden = Boolean(result);
  if (restoreFact) fitMatchFactText();
  organFact.classList.toggle('game-result', Boolean(result));
  const text = result ? copy[result === 'win' ? 'winTitle' : 'lossTitle'] : '';
  if (organFact.textContent !== text) organFact.textContent = text;
}

function positionResultEffect() {
  if (!resultEffect) return;
  const rect = canvasGame ? canvasGame.cellRect(resultTileIndex, true) : resultTileSource.getBoundingClientRect();
  Object.assign(resultEffect.firstElementChild.style, {
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  });
}

function syncResultEffect() {
  if (playground || factPlayground) return;
  if (!result) {
    cancelAnimationFrame(resultEffectFrame);
    resultEffectFrame = undefined;
    resultEffect?.remove();
    resultEffect = undefined;
    resultTileSource?.classList.remove('result-tile-source');
    resultTileSource = undefined;
    resultTileIndex = -1;
    return;
  }
  if (resultEffect || resultEffectFrame !== undefined) return;

  const start = () => {
    if (activeEffects.size > 0) {
      resultEffectFrame = requestAnimationFrame(start);
      return;
    }
    resultEffectFrame = undefined;
    const index = cells.indexOf('black');
    if (index < 0) return;
    resultTileIndex = index;
    resultTileSource = buttons[index]?.firstElementChild;
    resultEffect = createBlackTileResultEffect(result === 'win' ? 'win' : 'lose');
    document.body.append(resultEffect);
    positionResultEffect();
    resultTileSource?.classList.add('result-tile-source');
    canvasGame?.render(false);
  };
  resultEffectFrame = requestAnimationFrame(start);
}

new ResizeObserver(() => {
  if (resultEffect) requestAnimationFrame(positionResultEffect);
}).observe(board);
window.addEventListener('scroll', positionResultEffect, { capture: true, passive: true });

function fitMatchFactText() {
  const availableHeight = matchFactLine.clientHeight;
  const availableWidth = matchFactContent.clientWidth;
  if (!availableHeight || !availableWidth || !matchFactText.textContent) return;
  matchFactText.style.fontSize = '';
  const style = getComputedStyle(matchFactText);
  const lineHeightRatio = parseFloat(style.lineHeight) / parseFloat(style.fontSize);
  const precision = 4;
  let min = precision;
  let max = Math.floor(availableHeight / lineHeightRatio * precision);
  while (min < max) {
    const size = Math.ceil((min + max) / 2);
    matchFactText.style.fontSize = `${size / precision}px`;
    if (matchFactText.getBoundingClientRect().height <= availableHeight &&
        matchFactText.scrollWidth <= availableWidth) min = size;
    else max = size - 1;
  }
  matchFactText.style.fontSize = `${min / precision}px`;
}

new ResizeObserver(fitMatchFactText).observe(matchFactLine);
document.fonts.addEventListener('loadingdone', fitMatchFactText);

function showPreviewFact() {
  const facts = Object.values(TRIPLES_FACTS[activeDomain]).flat();
  showMatchFact(facts[previewFactIndex], false);
  previewFactIndex = (previewFactIndex + 1) % facts.length;
}

function showMatchFact(fact, animate = true) {
  currentMatchFact = fact;
  const opacity = matchFactFade ? Number(getComputedStyle(matchFactContent).opacity) : 1;
  matchFactFade?.cancel();
  matchFactFade = undefined;
  const useFade = animate && !reducedMotion.matches;
  const swap = () => {
    matchFactText.replaceChildren(formatFact(fact));
    fitMatchFactText();
    if (useFade && fact) {
      matchFactFade = matchFactContent.animate([{ opacity: 0 }, { opacity: 1 }], 100);
      matchFactFade.onfinish = () => { matchFactFade = undefined; };
    }
  };
  if (useFade && matchFactText.textContent) {
    matchFactFade = matchFactContent.animate([{ opacity }, { opacity: 0 }], { duration: 100, fill: 'forwards' });
    matchFactFade.onfinish = () => {
      matchFactFade.cancel();
      matchFactFade = undefined;
      swap();
    };
  } else {
    swap();
  }
}
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches && matchFactFade) showMatchFact(currentMatchFact, false);
});

function play(index, route, releaseOffset) {
  if (result) return;
  let slide;
  let canvasMove;
  let mergedFact;
  const companionSlides = [];
  let mergeFollowers;
  const captured = [];
  const capturedLabels = new Map();
  let pickedUpDiamond = false;
  let grayCost = 0;
  let suctionTarget = index;
  let formationDelay = 0;
  if (cells[index] === 'fixed' || cells[index] === 'hole') {
    selected = null;
    status.textContent = cells[index] === 'hole' ? copy.hole : copy.fixed;
  } else if (isMovable(cells[index]) && !(route && selected !== null && movingUnit(selected).includes(index))) {
    const movable = canSlide(index);
    selected = selected === index ? null : index;
    status.textContent =
      selected === null ? copy.deselected : movable ? copy.chooseEmpty : copy.blocked;
  } else if (selected !== null && (route ? canFollowRoute(route) : canSlideTo(selected, index))) {
    const distance = rules.countDistance ? (route ? route.length - 1 : slideDistance(selected, index)) : 1;
    if (moves + distance > moveLimit) {
      status.textContent = copy.overBudget;
      return;
    }
    for (const finish of activeEffects) finish();
    if (!playground) {
      lastMove = {
        cells: cells.slice(), labels: new Map(tileLabels), moves, merged, nextHole,
        diamondAt, diamondPosition, diamondCollected, matchFact: currentMatchFact,
      };
    }
    const unit = movingUnit(selected);
    if (canvasGame) {
      canvasMove = {
        unit, route: route ?? [selected, index], releaseOffset,
        before: cells.slice(), labels: new Map(tileLabels),
      };
    } else {
      slide = prepareSlide(selected, index, route, releaseOffset);
      for (const partner of unit.slice(1)) {
        const destination = translatedCell(partner, selected, index);
        const partnerRoute = route?.map((position) => translatedCell(partner, selected, position));
        const companionSlide = prepareSlide(partner, destination, partnerRoute, releaseOffset);
        if (companionSlide) companionSlides.push(companionSlide);
      }
    }
    const previousMoves = moves;
    moves += distance;
    const carried = unit.map((part) => ({
      target: translatedCell(part, selected, index),
      color: cells[part],
      label: tileLabels.get(part),
    }));
    for (const part of unit) {
      cells[part] = null;
      tileLabels.delete(part);
    }
    for (const { target, color, label } of carried) {
      cells[target] = color;
      if (label) tileLabels.set(target, label);
    }
    selected = null;

    const group = connectedTiles(cells, index);
    const bondingDiamond = cells[index] === editorBondingFamily;
    const matched = group.length === matchingGroupSize(cells[index]);
    if (matched) {
      if (canvasMove) canvasMove.mergedGroup = group;
      if (slide) {
        mergeFollowers = group.filter((target) => target !== index).map((target) => {
          const source = buttons[target];
          const companion = companionSlides.find(({ path }) => path.at(-1) === source);
          return {
            face: companion?.face ?? makeSlidingFace(tiles[cells[target]], tileLabels.get(target)),
            source,
            approach: companion?.path,
            releaseOffset: companion?.releaseOffset,
          };
        });
      }
      for (const target of group) {
        if (target === index) continue;
        cells[target] = null;
        tileLabels.delete(target);
      }
      const shape = bondingDiamond ? 'diamond' : cells[index] === editorPairFamily ? 'circle' : null;
      const mergedFamily = cells[index];
      mergedFact = tileLabels.get(index)?.fact;
      cells[index] = 'fixed';
      tileLabels.delete(index);
      tileLabels.set(index, { shape, mergedFamily, type: copy.fixedTile });
      merged++;
      status.textContent =
        !playground && merged === groupCount ? format(copy.win, { groups: groupCount }) : copy.merged;
    } else {
      status.textContent = bondingDiamond && group.length > unit.length ? 'Diamond tiles bonded.' : copy.moved;
    }

    pickedUpDiamond = index === diamondPosition && cells[index] === 'black';
    if (pickedUpDiamond) {
      diamondPosition = null;
      diamondCollected = true;
    }
    grayCost = diamondCollected ? 0 : rules.blackGrayMoveCost;
    if (rules.blackClearsGray) {
      if (cells[index] === 'black') {
        for (let target = 0; target < cells.length && moves + grayCost <= moveLimit; target++) {
          if (cells[target] !== 'fixed' || !adjacent(index, target)) continue;
          captured.push(target);
          moves += grayCost;
        }
      } else if (matched && moves + grayCost <= moveLimit) {
        const blackIndex = cells.indexOf('black');
        if (adjacent(index, blackIndex)) {
          suctionTarget = blackIndex;
          if (slide) {
            formationDelay = slide.duration + editorMergeGatherMs;
          }
          captured.push(index);
          moves += grayCost;
        }
      }
      for (const target of captured) {
        cells[target] = null;
        if (tileLabels.has(target)) capturedLabels.set(target, tileLabels.get(target));
        tileLabels.delete(target);
      }
      if (captured.length) {
        const message = format(captured.length === 1 ? copy.grayMoved : copy.grayChain, {
          count: captured.length,
          cost: captured.length * grayCost,
        });
        if (playground || merged !== groupCount) {
          status.textContent = matched ? copy.merged + ' ' + message : message;
        }
      }
    }

    if (pickedUpDiamond) status.textContent = copy.diamondCollected;
    if (merged < groupCount && moves < moveLimit) {
      if (diamondAt !== null && moves >= diamondAt) {
        const lastMove = activeProfile.diamondWindow[1];
        if (previousMoves <= lastMove) {
          const open = cells.flatMap((tile, position) => tile === null ? [position] : []);
          diamondPosition = open[Math.floor(Math.random() * open.length)] ?? null;
        }
        if (diamondPosition !== null || moves >= lastMove) diamondAt = null;
      }
      addDueHoles();
    }
    if (!playground && merged === groupCount) {
      result = 'win';
      recordBestMoves(activeProfile.id, moves);
    } else if (moves === moveLimit) {
      result = 'loss';
      status.textContent = format(copy.loss, { limit: moveLimit });
    } else if (!cells.some((_, target) => canSlide(target))) {
      result = 'loss';
      status.textContent = copy.stuck;
    }
    saveTriplesRun();
  } else {
    status.textContent = copy.invalid;
  }
  render();
  if (canvasMove) {
    canvasGame.animateMove({ ...canvasMove, captured, capturedLabels, suctionTarget, grayCost });
  }
  if (!mergeFollowers) {
    for (const companionSlide of companionSlides) animateSlide(companionSlide);
  }
  if (slide) {
    if (mergeFollowers) {
      animateEditorMerge(slide, mergeFollowers);
    } else {
      animateSlide(slide, board, pickedUpDiamond);
    }
  }
  if (captured.length && !canvasGame) {
    if (slide) animateEditorAbsorption(buttons[suctionTarget], captured, formationDelay, slide.duration, capturedLabels);
    if (grayCost > 0) {
      const delay = slide ? editorAbsorptionDelay(formationDelay, slide.duration) + absorbedSlideMs : 0;
      animateAbsorptionCost(buttons[suctionTarget], captured.length, grayCost, delay);
    }
  }
  if (mergedFact && !playground && !factPlayground) showMatchFact(mergedFact);
}

const buttons = [];

function prepareCellButtons() {
  while (buttons.length > columns * rows) buttons.pop().remove();
  while (buttons.length < columns * rows) buttons.push(createCellButton(buttons.length));
  buttons.forEach((button, index) => {
    button.style.setProperty('--editor-row', Math.floor(index / columns));
  });
}
function createCellButton(index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.index = index;
  const face = document.createElement('span');
  face.className = 'tile-face';
  button.append(face);
  if (!holePlayground) button.addEventListener('click', () => play(index));
  board.append(button);
  return button;
}

function showTileFace(element, tile, { shape, mergedFamily, solid = false } = {}) {
  element.classList.toggle('black-piece', tile?.kind === 'black');
  element.classList.toggle('tile-bonding-diamond', shape === 'diamond' || Boolean(editorBondingFamily && tile === tiles[editorBondingFamily]));
  element.classList.toggle('tile-pair', shape === 'circle' || Boolean(editorPairFamily && tile === tiles[editorPairFamily]));
  const color = tile?.color;
  let editorColor = color;
  if (tile) {
    const key = tile === tiles.black ? 'black' : tile === tiles.fixed ? 'gray' : 'family-' + tile.symbol;
    editorColor = `var(--editor-${key}, ${color})`;
    element.style.setProperty('--tile-highlight-color', `var(--editor-${key}-highlight, var(--editor-highlight-color, #202432))`);
    element.style.setProperty('--tile-auto-highlight-color', `var(--editor-${key}-auto-highlight)`);
  }
  element.style.setProperty('--tile', editorColor ?? '');
  if (!tile) {
    element.replaceChildren();
    return;
  }

  const body = document.createElement('span');
  body.className = 'tile-body';
  const top = document.createElement('span');
  top.className = 'tile-top';
  element.replaceChildren(body, top);
  if (solid) return;

  const mergedTile = tile === tiles.fixed ? tiles[mergedFamily] : undefined;
  top.classList.toggle('editor-merged-tile', Boolean(mergedTile));
  const picture = (mergedTile ?? tile).actorPath;
  if (picture) {
    const image = document.createElement('img');
    image.className = 'editor-tile-picture';
    image.alt = '';
    if (!mergedTile && tile.filledActorPath) image.dataset.filledPath = tile.filledActorPath;
    if (!mergedTile && tile.idleTint) image.dataset.idleTint = tile.idleTint;
    image.src = '../../assets/' + picture;
    top.append(image);
  }
}

function makeSlidingFace(tile, label) {
  const face = document.createElement('span');
  face.className = 'sliding-tile';
  face.setAttribute('aria-hidden', 'true');
  showTileFace(face, tile, label);
  return face;
}

function prepareSlide(source, target, route, releaseOffset) {
  if (reducedMotion.matches) return null;
  const releaseDistance = releaseOffset ? Math.hypot(releaseOffset.x, releaseOffset.y) : 0;
  return {
    face: makeSlidingFace(tiles[cells[source]], tileLabels.get(source)),
    path: (releaseOffset ? [target, target] : route ?? [source, target]).map((index) => buttons[index]),
    releaseOffset,
    duration: releaseOffset ? Math.min(150, releaseDistance * 5)
      : route ? Math.min(700, Math.max(slideDurationMs, (route.length - 1) * 85)) : slideDurationMs,
  };
}

function positionSlidingFace(surface, face, source) {
  face.style.left = `${source.offsetLeft}px`;
  face.style.top = `${source.offsetTop}px`;
  face.style.width = `${source.offsetWidth}px`;
  face.style.height = `${source.offsetHeight}px`;
  surface.append(face);
}

function slidePathFrames(path, end = 1, releaseOffset) {
  const source = path[0];
  return path.map((cell, index) => ({
    transform: index === 0 && releaseOffset
      ? `translate(${releaseOffset.x}px, ${releaseOffset.y}px)`
      : `translate(${cell.offsetLeft - source.offsetLeft}px, ${cell.offsetTop - source.offsetTop}px)`,
    offset: index * end / (path.length - 1),
  }));
}

function animateSlide({ face, path, duration, releaseOffset }, surface = board, gemPickup = false) {
  const destinationCell = path.at(-1);
  const destination = destinationCell.firstElementChild;
  positionSlidingFace(surface, face, path[0]);
  const settleDelay = duration + slideHoldMs;
  const liftedStyle = getComputedStyle(face);
  const lifted = { translate: liftedStyle.translate };
  face.classList.add('settled-tile');
  const settledStyle = getComputedStyle(face);
  const settled = { translate: settledStyle.translate };
  const motion = face.animate(
    slidePathFrames(path, 1, releaseOffset),
    { duration, easing: releaseOffset ? 'ease-out' : 'ease-in-out', fill: 'both' },
  );
  if (gemPickup && duration > 0 && surface.classList.contains('board-editor-canvas-active')) {
    destinationCell.classList.add('gem-pickup');
    motion.onfinish = () => destinationCell.classList.remove('gem-pickup');
  }
  const settle = face.animate([lifted, settled], {
    delay: settleDelay,
    duration: slideSettleMs,
    easing: 'ease-out',
    fill: 'both',
  });
  const conceal = destination.animate([{ opacity: 0 }, { opacity: 0 }], {
    duration: settleDelay + slideSettleMs,
    fill: 'both',
  });
  return new Promise((resolve) => {
    const finish = () => {
      motion.cancel();
      settle.cancel();
      conceal.cancel();
      if (gemPickup) destinationCell.classList.remove('gem-pickup');
      face.remove();
      activeEffects.delete(finish);
      resolve();
    };
    activeEffects.add(finish);
    settle.onfinish = finish;
  });
}

function getMergeRoutes(surface, target, followers, boardColumns) {
  const squares = Array.from(surface.querySelectorAll(':scope > .cell'));
  const ordered = [{ square: target, path: [] }];
  const visited = new Set([target]);
  for (const { square, path } of ordered) {
    for (const follower of followers) {
      if (visited.has(follower.source) ||
          !adjacent(squares.indexOf(square), squares.indexOf(follower.source), boardColumns)) continue;
      visited.add(follower.source);
      ordered.push({ ...follower, square: follower.source, path: [square, ...path] });
    }
  }
  return ordered.slice(1);
}

const editorMergeGatherMs = 145;
const editorMergeFadeMs = 100;

function animateEditorMerge(slide, followers, surface = board, boardColumns = columns) {
  const target = slide.path.at(-1);
  const gatherEnd = slide.duration + editorMergeGatherMs;
  const duration = gatherEnd + editorMergeFadeMs;
  const gatherOffset = gatherEnd / duration;
  const travelOffset = slide.duration / duration;
  const routes = getMergeRoutes(surface, target, followers, boardColumns);
  const pieces = [
    { face: slide.face, approach: slide.path, releaseOffset: slide.releaseOffset, path: [], square: target },
    ...routes,
  ];
  const animations = pieces.map(({ face, approach, releaseOffset, path, square }) => {
    const origin = approach?.[0] ?? square;
    positionSlidingFace(surface, face, origin);
    face.classList.add('settled-tile');
    const frames = approach ? slidePathFrames(approach, travelOffset, releaseOffset) : [
      { transform: 'translate(0, 0)', offset: 0 },
      { transform: 'translate(0, 0)', offset: travelOffset },
    ];
    path.forEach((waypoint, index) => {
      frames.push({
        transform: `translate(${waypoint.offsetLeft - origin.offsetLeft}px, ${waypoint.offsetTop - origin.offsetTop}px)`,
        offset: travelOffset + (gatherOffset - travelOffset) * (index + 1) / path.length,
      });
    });
    const transform = frames.at(-1).transform;
    if (path.length === 0) frames.push({ transform, offset: gatherOffset });
    frames.push({ transform, opacity: 0, offset: 1 });
    return face.animate(frames, { duration, fill: 'forwards' });
  });
  const gray = target.firstElementChild.animate(
    [{ opacity: 0 }, { opacity: 1 }],
    { delay: gatherEnd, duration: editorMergeFadeMs, fill: 'both' },
  );
  return new Promise((resolve) => {
    const finish = () => {
      for (const animation of animations) animation.cancel();
      gray.cancel();
      for (const { face } of pieces) face.remove();
      activeEffects.delete(finish);
      resolve();
    };
    activeEffects.add(finish);
    gray.onfinish = finish;
  });
}

const absorbedSlideMs = 150;
const absorptionCostMs = 1050;

function editorAbsorptionDelay(formationDelay, travelDuration) {
  return formationDelay ? formationDelay + editorMergeFadeMs : travelDuration;
}

function animateAbsorbedSlide(face, path, delay = 0) {
  return face.animate(slidePathFrames(path), {
    delay,
    duration: absorbedSlideMs,
    easing: 'ease-in',
    fill: 'forwards',
  });
}

function animateAbsorptionCost(destination, count, cost, delay) {
  for (let index = 0; index < count; index++) {
    const label = document.createElement('span');
    label.className = 'absorption-cost';
    label.setAttribute('aria-hidden', 'true');
    label.textContent = `-${cost}`;
    label.style.left = `${destination.offsetLeft + destination.offsetWidth / 2}px`;
    label.style.top = `${destination.offsetTop}px`;
    board.append(label);
    const motion = label.animate(
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: reducedMotion.matches ? 'translateY(0)' : 'translateY(-28px)' },
      ],
      { delay: delay + index * 190, duration: absorptionCostMs, easing: 'ease-out', fill: 'forwards' },
    );
    const finish = () => {
      motion.cancel();
      label.remove();
      activeEffects.delete(finish);
    };
    activeEffects.add(finish);
    motion.onfinish = finish;
  }
}

function animateEditorAbsorption(destination, captured, formationDelay, travelDuration, capturedLabels) {
  const pieces = captured.map((index) => {
    const source = buttons[index];
    const piece = makeSlidingFace(tiles.fixed, capturedLabels?.get(index));
    piece.classList.add('settled-tile', 'editor-absorbed-tile');
    piece.style.setProperty('--editor-row', destination.style.getPropertyValue('--editor-row'));
    positionSlidingFace(board, piece, source);
    const reveal = formationDelay ? piece.animate([{ opacity: 0 }, { opacity: 1 }], {
      delay: formationDelay,
      duration: editorMergeFadeMs,
      fill: 'backwards',
    }) : null;
    const motion = animateAbsorbedSlide(piece, [source, destination],
      editorAbsorptionDelay(formationDelay, travelDuration));
    return { piece, motion, reveal };
  });
  const finish = () => {
    for (const { piece, motion, reveal } of pieces) {
      motion.cancel();
      reveal?.cancel();
      piece.remove();
    }
    activeEffects.delete(finish);
  };
  activeEffects.add(finish);
  pieces.at(-1).motion.onfinish = finish;
}

function renderMoveCount() {
  const record = bestMoves.get(activeProfile.id);
  moveCount.classList.toggle('labels-hidden', moves > 0);
  moveTotal.textContent = moves;
  moveLimitDisplay.textContent = moveLimit;
  moveRecord.textContent = record ?? '–';
  moveRecord.title = record === undefined ? '' : format(copy.bestMoves, { moves: record });
  const movesUsed = format(copy.movesUsed, { moves, limit: moveLimit });
  moveCount.setAttribute('aria-label', moveRecord.title ? `${movesUsed}. ${moveRecord.title}` : movesUsed);
}

function cellLabel(index, destination, partner) {
  const tile = cells[index];
  const label = tileLabels.get(index);
  const name = tile === 'fixed' ? copy.fixedTile
    : tile === 'hole' ? copy.holeTile
    : tile === 'black' ? (diamondCollected ? copy.poweredBlackTile : copy.blackTile)
    : tile === null ? copy.emptyTile
    : label?.type || format(copy.tile, { number: tiles[tile].symbol });
  return [
    name,
    format(copy.position, { row: Math.floor(index / columns) + 1, column: (index % columns) + 1 }),
    ...(index === diamondPosition ? [copy.diamondTile] : []),
    ...(label?.requiredGroupSize ? [format(copy.groupRequirement, { count: label.requiredGroupSize })] : []),
    ...(destination ? [copy.destination] : []),
    ...(partner ? [copy.matching] : []),
  ].join(', ');
}

function render(animateNewHoles = true) {
  renderBoardHeading();
  syncResultEffect();
  undoButton.hidden = lastMove === null || Boolean(result);
  if (!playground) renderMoveCount();
  if (canvasGame) {
    canvasGame.render(animateNewHoles);
    return;
  }
  const selectedTile = selected === null ? null : cells[selected];
  cells.forEach((tile, index) => {
    const button = buttons[index];
    const style = tiles[tile];
    const destination =
      selected !== null &&
      canSlideTo(selected, index) &&
      moves + (rules.countDistance ? slideDistance(selected, index) : 1) <= moveLimit;
    const partner =
      isMovable(tile) &&
      tile !== 'black' &&
      tile === selectedTile &&
      index !== selected;
    const newHole = tile === 'hole' && !button.classList.contains('hole');
    button.className = 'cell';
    button.classList.toggle('empty', tile === null);
    button.classList.toggle('fixed', tile !== null && !isMovable(tile));
    button.classList.toggle('hole', tile === 'hole');
    button.classList.toggle('diamond', index === diamondPosition);
    button.classList.toggle('powered-black', tile === 'black' && diamondCollected);
    button.classList.toggle('partner', partner);
    const face = button.firstElementChild;
    showTileFace(face, style, tileLabels.get(index));
    const bondingDiamond = Boolean(editorBondingFamily && tile === editorBondingFamily);
    face.classList.toggle('diamond-link-right', bondingDiamond && cells[index + 1] === tile && adjacent(index, index + 1));
    face.classList.toggle('diamond-link-down', bondingDiamond && cells[index + columns] === tile && adjacent(index, index + columns));
    if (newHole && animateNewHoles && !reducedMotion.matches) {
      button.dispatchEvent(new Event('hole-open', { bubbles: true }));
    }
    button.setAttribute('aria-label', cellLabel(index, destination, partner));
    if (!isMovable(tile)) button.removeAttribute('aria-pressed');
    else button.setAttribute('aria-pressed', String(selected === index));
  });
}

let drag = null;
let suppressClick = false;

function canFollowRoute(route) {
  const source = route[0];
  const unit = movingUnit(source);
  return route.length > 1 && isMovable(cells[source]) && route.at(-1) !== source && route.slice(1).every(
    (next, index) => canMoveStep(unit, source, route[index], next),
  );
}

function cellAtPointer(event) {
  if (canvasGame) return canvasGame.hitTest(event.clientX, event.clientY);
  const button = document.elementFromPoint(event.clientX, event.clientY)?.closest('.cell');
  return button && board.contains(button) ? Number(button.dataset.index) : null;
}

function dragTargetAtPointer(event) {
  const directHit = cellAtPointer(event);
  if (directHit !== null || event.pointerType !== 'touch') return directHit;

  const current = drag.route.at(-1);
  let target = null;
  let nearestDistance = rules.touchReleasePadding;
  const { clientX, clientY } = event;
  for (let index = 0; index < cells.length; index++) {
    const rect = canvasGame ? canvasGame.cellRect(index) : buttons[index].getBoundingClientRect();
    const dx = Math.max(rect.left - clientX, clientX - rect.right, 0);
    const dy = Math.max(rect.top - clientY, clientY - rect.bottom, 0);
    const distance = Math.hypot(dx, dy);
    if (distance > nearestDistance) continue;
    if (distance === nearestDistance && target !== null && index !== current) continue;
    nearestDistance = distance;
    target = index;
  }
  return target;
}

function cellCenter(index) {
  if (canvasGame) return canvasGame.cellCenter(index);
  const button = buttons[index];
  return {
    x: button.offsetLeft + button.offsetWidth / 2,
    y: button.offsetTop + button.offsetHeight / 2,
  };
}

function shortestDragRoute(source, target) {
  const unit = movingUnit(source);
  if (target === null || (!unit.includes(target) && cells[target] !== null)) return [source];

  return findGridRoute(source, target, columns, (from, to) => canMoveStep(unit, source, from, to));
}

function findGridRoute(source, target, columns, canStep) {
  if (target === null) return [source];
  const previous = new Map([[source, null]]);
  const queue = [source];
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    if (current === target) {
      const route = [];
      for (let index = target; index !== null; index = previous.get(index)) route.push(index);
      return route.reverse();
    }
    for (const next of [current - columns, current - 1, current + 1, current + columns]) {
      if (previous.has(next) || !canStep(current, next)) continue;
      previous.set(next, current);
      queue.push(next);
    }
  }
  return [source];
}

function routeToDragTarget(target, pointerType) {
  if (pointerType === 'touch') {
    return shortestDragRoute(drag.source, target);
  }
  const unit = movingUnit(drag.source);
  return extendGridRoute(drag.route, target, columns, (from, to) => canMoveStep(unit, drag.source, from, to));
}

function extendGridRoute(previousRoute, target, columns, canStep) {
  const current = previousRoute.at(-1);
  if (target === null || target === current) return previousRoute;
  const sameRow = Math.floor(current / columns) === Math.floor(target / columns);
  if (!sameRow && current % columns !== target % columns) return previousRoute;
  const step = Math.sign(target - current) * (sameRow ? 1 : columns);
  const route = previousRoute.slice();
  for (let index = current; index !== target; index += step) {
    const next = index + step;
    if (!canStep(index, next)) return previousRoute;
    const earlier = route.indexOf(next);
    if (earlier === -1) route.push(next);
    else route.length = earlier + 1;
  }
  return route;
}

function updateDragRoute(target, pointerType) {
  const route = routeToDragTarget(target, pointerType);
  if (route.at(-1) === drag.route.at(-1)) return;
  drag.route = route;
  drawDragRoute();
}

function forgivingDropTarget(event) {
  const hit = cellAtPointer(event);
  if (hit === drag.source) return hit;
  if (hit !== null && routeToDragTarget(hit, event.pointerType).at(-1) === hit) return hit;

  const x = event.clientX + (drag.grabOffset?.x ?? 0);
  const y = event.clientY + (drag.grabOffset?.y ?? 0);
  let target = null;
  let nearest = rules.touchReleasePadding;
  let nearestCenter = Infinity;
  for (let index = 0; index < cells.length; index++) {
    if (cells[index] !== null) continue;
    const { left, right, top, bottom } = canvasGame ? canvasGame.cellRect(index) : buttons[index].getBoundingClientRect();
    const distance = Math.hypot(Math.max(left - x, x - right, 0), Math.max(top - y, y - bottom, 0));
    const centerDistance = Math.hypot(x - (left + right) / 2, y - (top + bottom) / 2);
    if (distance > nearest || (distance === nearest && centerDistance >= nearestCenter)) continue;
    const route = routeToDragTarget(index, event.pointerType);
    if (route.at(-1) !== index) continue;
    if (moves + (rules.countDistance ? route.length - 1 : 1) > moveLimit) continue;
    nearest = distance;
    nearestCenter = centerDistance;
    target = index;
  }
  return target;
}

function drawDragRoute() {
  if (!drag.trail) return;
  const points = drag.route.map(cellCenter);
  const segments = points.slice(1).map(({ x, y }, index) => {
    const previous = points[index];
    const segment = document.createElement('span');
    segment.style.left = `${previous.x}px`;
    segment.style.top = `${previous.y}px`;
    segment.style.width = `${Math.hypot(x - previous.x, y - previous.y)}px`;
    segment.style.transform = `rotate(${Math.atan2(y - previous.y, x - previous.x)}rad)`;
    return segment;
  });
  drag.trail.replaceChildren(...segments);
}

function positionDragPreview(event) {
  if (canvasGame) {
    canvasGame.moveDrag(event, drag.grabOffset);
    return;
  }
  const rect = board.getBoundingClientRect();
  let position = cellCenter(drag.route.at(-1));
  if (drag.grabOffset) {
    const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    position = { x: point.x + drag.grabOffset.x, y: point.y + drag.grabOffset.y };
  }
  if (drag.preview) {
    const inBoard = drag.preview.parentElement === board;
    const left = position.x + (inBoard ? 0 : rect.left);
    const top = position.y + (inBoard ? 0 : rect.top);
    drag.preview.style.left = `${left}px`;
    drag.preview.style.top = `${top}px`;
    for (const { companion, offset } of drag.companionPreviews) {
      companion.style.left = `${left + offset.x}px`;
      companion.style.top = `${top + offset.y}px`;
    }
  }
}

function startDrag(event) {
  drag.active = true;
  suppressClick = true;
  board.setPointerCapture(event.pointerId);
  if (canvasGame) {
    const point = canvasGame.localPoint(drag.x, drag.y);
    const center = cellCenter(drag.source);
    drag.grabOffset = { x: center.x - point.x, y: center.y - point.y };
    canvasGame.startDrag(movingUnit(drag.source));
    return;
  }
  const source = buttons[drag.source];
  if (event.pointerType === 'touch' || board.classList.contains('board-editor-canvas-active')) {
    const boardRect = board.getBoundingClientRect();
    const point = { x: drag.x - boardRect.left, y: drag.y - boardRect.top };
    const center = cellCenter(drag.source);
    drag.grabOffset = { x: center.x - point.x, y: center.y - point.y };
  }
  createDomDragPreview(source);
}

function createDomDragPreview(source) {
  const tile = tiles[cells[drag.source]];
  const preview = document.createElement('div');
  preview.className = 'drag-tile';
  preview.setAttribute('aria-hidden', 'true');
  showTileFace(preview, tile, tileLabels.get(drag.source));
  preview.style.width = source.offsetWidth + 'px';
  preview.style.height = source.offsetHeight + 'px';
  source.classList.add('drag-source');
  if (cells[drag.source] !== 'black') {
    cells.forEach((family, index) => {
      if (family === cells[drag.source]) buttons[index].classList.add('drag-family');
    });
  }
  drag.preview = preview;
  const previewSurface = board.classList.contains('board-editor-canvas-active') ? board : document.body;
  if (previewSurface === board) source.classList.add('drag-in-transit');
  previewSurface.append(preview);
  drag.companionPreviews = [];
  const start = cellCenter(drag.source);
  for (const partner of movingUnit(drag.source).slice(1)) {
    const companion = preview.cloneNode(false);
    showTileFace(companion, tiles[cells[partner]], tileLabels.get(partner));
    const end = cellCenter(partner);
    if (previewSurface === board) buttons[partner].classList.add('drag-in-transit');
    drag.companionPreviews.push({ companion, offset: { x: end.x - start.x, y: end.y - start.y } });
    previewSurface.append(companion);
  }
  if (holePlayground) return;
  drag.trail = document.createElement('div');
  drag.trail.className = 'drag-route';
  drag.trail.setAttribute('aria-hidden', 'true');
  drag.trail.style.setProperty('--route-color', preview.style.getPropertyValue('--tile'));
  board.append(drag.trail);
}

board.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  suppressClick = false;
  if (result) return;
  if (canvasGame) canvasGame.refreshBounds();
  const source = canvasGame ? cellAtPointer(event) : Number(event.target.closest('.cell')?.dataset.index);
  if (!isMovable(cells[source])) return;
  drag = { pointerId: event.pointerId, source, x: event.clientX, y: event.clientY, active: false, route: [source] };
});

board.addEventListener('pointermove', (event) => {
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.active) {
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < rules.dragThreshold) return;
    startDrag(event);
  }
  if (!holePlayground) updateDragRoute(dragTargetAtPointer(event), event.pointerType);
  positionDragPreview(event);
});

function finishDrag() {
  if (canvasGame && drag?.active) canvasGame.endDrag();
  if (drag?.preview) {
    drag.preview.remove();
    for (const { companion } of drag.companionPreviews) companion.remove();
    drag.trail?.remove();
    buttons[drag.source].classList.remove('drag-source');
    for (const button of buttons) button.classList.remove('drag-family', 'drag-in-transit');
  }
  drag = null;
}

board.addEventListener('pointerup', (event) => {
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.active) {
    finishDrag();
    return;
  }
  const { source } = drag;
  if (holePlayground) {
    const target = dragTargetAtPointer(event);
    finishDrag();
    if (target !== null && cells[target] === null) {
      cells[target] = cells[source];
      cells[source] = null;
      const label = tileLabels.get(source);
      tileLabels.delete(source);
      if (label) tileLabels.set(target, label);
    }
    render();
    return;
  }
  const target = canvasGame || board.classList.contains('board-editor-canvas-active')
    ? forgivingDropTarget(event)
    : dragTargetAtPointer(event);
  updateDragRoute(target, event.pointerType);
  const dropRoute = drag.route;
  const validDrop = target !== source && target === dropRoute.at(-1);
  let releaseOffset;
  if (validDrop && canvasGame) {
    releaseOffset = canvasGame.releaseOffset(target);
  } else if (validDrop && drag.preview.parentElement === board) {
    const center = cellCenter(target);
    releaseOffset = {
      x: parseFloat(drag.preview.style.left) - center.x,
      y: parseFloat(drag.preview.style.top) - center.y,
    };
  }
  finishDrag();
  if (validDrop) {
    selected = source;
    play(target, dropRoute, releaseOffset);
  } else {
    selected = null;
    status.textContent = copy.deselected;
    render();
  }
});

function cancelDrag(event) {
  if (!drag || (event && drag.pointerId !== event.pointerId)) return;
  const { active } = drag;
  finishDrag();
  if (active) {
    selected = null;
    status.textContent = copy.deselected;
    render();
  }
}

board.addEventListener('pointercancel', cancelDrag);
board.addEventListener('lostpointercapture', (event) => {
  if (event.target === board) cancelDrag(event);
});
board.addEventListener('pointerleave', (event) => {
  if (!drag?.active) cancelDrag(event);
});
window.addEventListener('resize', () => {
  const pointerId = drag?.pointerId;
  cancelDrag();
  if (pointerId !== undefined && board.hasPointerCapture(pointerId)) {
    board.releasePointerCapture(pointerId);
  }
  for (const finish of activeEffects) finish();
});
board.addEventListener(
  'click',
  (event) => {
    if (!suppressClick || event.detail === 0) {
      if (canvasGame && event.detail > 0) {
        canvasGame.refreshBounds();
        const index = cellAtPointer(event);
        if (index !== null) play(index);
      }
      return;
    }
    suppressClick = false;
    event.stopPropagation();
  },
  true,
);

const difficultyInput = document.querySelector('#difficulty');
const domainInput = document.querySelector('#tile-domain');
const difficultyCurrent = document.querySelector('#difficulty-current');
const bestMoves = new Map();
const bestMovesKey = 'triples.bestMoves.v1' + gameStorageSuffix;
const lastDifficultyIndex = difficulty.levels.length - 1;
difficultyInput.max = lastDifficultyIndex;
difficultyInput.value = difficulty.initialIndex;

function updateSlider(input, label) {
  input.setAttribute('aria-valuetext', label);
  const min = Number(input.min);
  const progress = (input.valueAsNumber - min) / (Number(input.max) - min) * 100;
  input.parentElement.style.setProperty('--range-progress', `${progress}%`);
}

function showDifficulty() {
  const index = difficultyInput.valueAsNumber;
  const { label } = difficulty.levels[index];
  updateSlider(difficultyInput, label);
  difficultyCurrent.textContent = label;
}

function restoreBestMoves(snapshot) {
  let saved;
  try {
    saved = JSON.parse(snapshot);
  } catch {
    return;
  }
  for (const { id, moveLimit } of difficultyProfiles) {
    const previousIds = id === impossibleProfile.id ? [id, 'insane'] : [id];
    for (const previousId of previousIds) {
      const keys = [previousId, ...domains.map(domain => `${domain}-${previousId}`)];
      for (const key of keys) {
        const record = saved?.[key];
        if (Number.isInteger(record) && record >= 2 && record <= moveLimit) {
          bestMoves.set(id, Math.min(record, bestMoves.get(id) ?? Infinity));
        }
      }
    }
  }
}

function recordBestMoves(id, count) {
  if (factPlayground) return;
  if (!Number.isInteger(count) || count < 2 || count >= (bestMoves.get(id) ?? Infinity)) return;
  bestMoves.set(id, count);
  if (window.parent !== window) {
    window.parent.postMessage({ type: 'triples:record-best-moves', difficulty: id, moves: count }, '*');
  } else {
    try {
      restoreBestMoves(localStorage.getItem(bestMovesKey));
      localStorage.setItem(bestMovesKey, JSON.stringify(Object.fromEntries(bestMoves)));
    } catch {
      // The record is still available for the current page.
    }
  }
}

const triplesRunKey = 'triples.activeRun.v1' + gameStorageSuffix;

function saveTriplesRun() {
  if (playground || factPlayground || main.hidden) return;
  const snapshot = JSON.stringify({
    domain: activeDomain,
    carRules: activeDomain === 'cars' ? 'shared' : undefined,
    difficulty: activeProfile.id,
    queuedDifficulty: difficultyProfiles[difficultyInput.valueAsNumber].id,
    columns, rows, moveLimit, groupSize, moves, merged, result, nextHole, cells,
    familyGroupSizes: activeProfile.groupSizes ? Object.fromEntries(familyGroupSizes) : undefined,
    diamondAt, diamondPosition, diamondCollected,
    roles: cells.map((_, index) => tileLabels.get(index)?.role ?? null),
    mergedFamilies: cells.map((_, index) => tileLabels.get(index)?.mergedFamily ?? null),
    status: status.textContent,
  });
  if (window.parent !== window) {
    window.parent.postMessage({ type: 'triples:save-run', snapshot }, '*');
    return;
  }
  try {
    sessionStorage.setItem(triplesRunKey, snapshot);
  } catch {
    // The current run can still be played without storage.
  }
}

const legacyDifficultyIds = ['easy', 'normal', 'hard', 'harder', 'impossible'];

function savedProfileIndex(value) {
  const id = Number.isInteger(value) ? legacyDifficultyIds[value] : value;
  const difficultyId = id === 'impossible' || id === 'insane' ? impossibleProfile.id : id;
  return difficultyProfiles.findIndex(profile => profile.id === difficultyId);
}

function validMixedGroups(profile, saved, colors) {
  if (!profile.groupSizes) return true;
  const assignments = Object.entries(saved.familyGroupSizes ?? {});
  const [triples, quadruples] = profile.groupSizes;
  if (assignments.length !== triples + quadruples ||
    assignments.some(([family, size]) => !colors.includes(family) || ![3, 4].includes(size)) ||
    assignments.filter(([, size]) => size === 3).length !== triples ||
    new Set(assignments.map(([family]) => tiles[family].paletteColor)).size !== assignments.length) return false;

  const remaining = new Map();
  for (const tile of saved.cells) {
    if (isMovable(tile) && tile !== 'black') remaining.set(tile, (remaining.get(tile) ?? 0) + 1);
  }
  return remaining.size + saved.merged === assignments.length &&
    assignments.every(([family, size]) => !remaining.has(family) || remaining.get(family) === size) &&
    [...remaining.keys()].every((family) => Object.hasOwn(saved.familyGroupSizes, family));
}

function restoreTriplesRun(snapshot, freshBoard = false, requestedDomain = null) {
  let saved;
  try {
    saved = JSON.parse(snapshot);
  } catch {
    return false;
  }
  const savedDomain = saved?.domain ?? 'animals';
  if (!Object.hasOwn(colorsByDomain, savedDomain)) return false;
  const colors = colorsByDomain[savedDomain];
  const profileIndex = savedProfileIndex(saved?.difficulty);
  const profile = difficultyProfiles[profileIndex];
  if (!profile) return false;
  const upgradeCars = savedDomain === 'cars' && saved.carRules !== 'shared';
  const legacyRegularBoard = savedDomain === 'animals' && profile.id === 'regular' && saved.columns === 7 && saved.rows === 5;
  let savedProfile = profile;
  if (legacyRegularBoard) savedProfile = { ...profile, columns: 7 };
  if (profile === impossibleProfile && saved.columns === narrowImpossibleProfile.columns &&
      saved.rows === narrowImpossibleProfile.rows) {
    savedProfile = narrowImpossibleProfile;
  }
  // Accept older challenge saves before restoring the difficulty's standard budget.
  const savedBest = saved?.bestToBeat ?? null;
  const savedLimit = savedBest === null ? profile?.moveLimit : savedBest - 1;
  if (profile?.diamondWindow && Array.isArray(saved.cells) && saved.diamondPosition === undefined) {
    const oldPosition = saved.cells.indexOf('diamond');
    if (oldPosition !== -1) {
      saved.cells[oldPosition] = null;
      saved.diamondPosition = oldPosition;
    }
  }
  if (!upgradeCars && (
    (saved.columns ?? saved.size) !== savedProfile.columns || (saved.rows ?? saved.size) !== savedProfile.rows ||
    (savedBest !== null && (!Number.isInteger(savedBest) || savedBest < 2 || savedBest > profile.moveLimit)) ||
    saved.moveLimit !== savedLimit ||
    ![3, 4].includes(saved.groupSize) || countGroups(saved.groupSize, profile, savedDomain) < 1 ||
    (profile.groupSize !== undefined && saved.groupSize !== profile.groupSize) ||
    !Number.isInteger(saved.moves) || saved.moves < 0 || saved.moves > savedLimit ||
    !Number.isInteger(saved.merged) || saved.merged < 0 ||
    saved.merged > countGroups(saved.groupSize, savedProfile, savedDomain) ||
    ![null, 'win', 'loss'].includes(saved.result) ||
    !Number.isInteger(saved.nextHole) || saved.nextHole < 0 ||
    saved.nextHole > profile.holeMilestones.length ||
    !Array.isArray(saved.cells) || saved.cells.length !== savedProfile.columns * savedProfile.rows ||
    !validMixedGroups(profile, saved, colors) ||
    (saved.diamondPosition != null && (!profile.diamondWindow ||
      !Number.isInteger(saved.diamondPosition) || saved.diamondPosition < 0 ||
      saved.diamondPosition >= saved.cells.length || saved.cells[saved.diamondPosition] === 'hole')) ||
    !Array.isArray(saved.roles) || saved.roles.length !== saved.cells.length ||
    saved.cells.some((tile, index) =>
      isMovable(tile) && tile !== 'black'
        ? !colors.includes(tile) || !Number.isInteger(saved.roles[index]) ||
          saved.roles[index] < 0 || saved.roles[index] >= (profile.groupSizes
            ? saved.familyGroupSizes[tile] : saved.groupSize)
        : ![null, 'fixed', 'hole', 'black'].includes(tile),
    )
  )) return false;

  if (!upgradeCars && !legacyRegularBoard && saved.result === 'win' && saved.merged === countGroups(saved.groupSize, savedProfile, savedDomain)) {
    recordBestMoves(profile.id, saved.moves);
  }
  if (profile.groupSize === undefined) groupSizeControl.value = !upgradeCars && saved.groupSize === 4 ? '4' : '3';
  const queuedIndex = savedProfileIndex(saved.queuedDifficulty);
  difficultyInput.value = queuedIndex >= 0 ? queuedIndex : profileIndex;
  showDifficulty();
  if (freshBoard || legacyRegularBoard || upgradeCars) {
    const domain = requestedDomain ?? savedDomain;
    newBoard(difficultyProfiles[profileIndex], domain);
    return true;
  }

  activeDomain = savedDomain;
  prepareBoard(savedProfile);
  if (profile.groupSizes) familyGroupSizes = new Map(Object.entries(saved.familyGroupSizes));
  ({ cells, moves, merged, result, nextHole } = saved);
  diamondCollected = Boolean(profile.diamondWindow && saved.diamondCollected === true);
  diamondPosition = diamondCollected ? null : saved.diamondPosition ?? null;
  diamondAt = null;
  if (profile.diamondWindow && !diamondCollected && diamondPosition === null) {
    const [first, last] = profile.diamondWindow;
    if (Number.isInteger(saved.diamondAt) && saved.diamondAt >= first && saved.diamondAt <= last) {
      diamondAt = saved.diamondAt;
    } else if (saved.diamondAt !== null && moves < last) {
      diamondAt = rollDiamondMove(profile.diamondWindow);
    }
  }
  selected = null;
  tileLabels.clear();
  cells.forEach((tile, index) => {
    if (isMovable(tile) && tile !== 'black') setTileLabel(index, tile, saved.roles[index]);
    if (tile === 'fixed' && Array.isArray(saved.mergedFamilies) && colors.includes(saved.mergedFamilies[index])) {
      tileLabels.set(index, { mergedFamily: saved.mergedFamilies[index], type: copy.fixedTile });
    }
  });
  render(false);
  status.textContent = typeof saved.status === 'string' ? saved.status : copy.ready;
  return true;
}

difficultyInput.addEventListener('input', () => {
  showDifficulty();
  saveTriplesRun();
});
showDifficulty();

const settingsDialog = document.querySelector('#settings-dialog');
const settingsOpen = document.querySelector('#settings-open');
if (factPlayground) {
  const nextFact = document.querySelector('#next-fact');
  document.body.classList.add('fact-playground');
  nextFact.hidden = false;
  nextFact.addEventListener('click', showPreviewFact);
}
const undoButton = document.querySelector('#undo-move');
undoButton.addEventListener('click', () => {
  if (!lastMove) return;
  const previous = lastMove;
  lastMove = null;
  finishDrag();
  if (!factPlayground && currentMatchFact !== previous.matchFact) showMatchFact(previous.matchFact);
  for (const finish of activeEffects) finish();
  ({ cells, moves, merged, nextHole, diamondAt, diamondPosition, diamondCollected } = previous);
  tileLabels.clear();
  for (const [index, label] of previous.labels) tileLabels.set(index, label);
  selected = null;
  result = null;
  status.textContent = copy.undone;
  render(false);
  saveTriplesRun();
  settingsOpen.focus({ preventScroll: true });
});
const settingsClose = document.querySelector('#settings-close');
const homeButton = document.querySelector('#game-home');
if (window.parent !== window && new URLSearchParams(window.location.search).get('home') === '1') {
  homeButton.hidden = false;
  homeButton.addEventListener('click', () => {
    saveTriplesRun();
    window.parent.postMessage('triples:home', '*');
  });
}
const settingsOffscreen = 'translateY(calc(-100% - 16px))';
const settingsForeground = 'perspective(900px) translateZ(760px)';
let settingsEntrance;
let settingsImpact;
let settingsClosing = false;

function positionSettingsOnBoard() {
  const { top, left, width, height } = board.getBoundingClientRect();
  settingsDialog.style.setProperty('--settings-top', `${top}px`);
  settingsDialog.style.setProperty('--settings-left', `${left}px`);
  settingsDialog.style.setProperty('--settings-width', `${width}px`);
  settingsDialog.style.setProperty('--settings-height', `${height}px`);
}

if (boardSettings) {
  settingsDialog.classList.add('settings-drop');
  window.addEventListener('resize', () => {
    if (settingsDialog.open) positionSettingsOnBoard();
  });
}

settingsOpen.addEventListener('click', () => {
  if (settingsDialog.open) return;
  domainInput.value = activeDomain;
  settingsDialog.showModal();
  if (boardSettings) positionSettingsOnBoard();
  if (reducedMotion.matches) return;
  if (boardSettings) {
    const duration = 560;
    const impact = 0.74;
    settingsEntrance = settingsDialog.animate([
      { transform: settingsForeground, opacity: 0, easing: 'cubic-bezier(.42, 0, .9, .55)' },
      { transform: 'perspective(900px) translateZ(-5px)', opacity: 1, offset: impact, easing: 'ease-out' },
      { transform: 'perspective(900px) translateZ(16px)', opacity: 1, offset: 0.87, easing: 'ease-in' },
      { transform: 'perspective(900px) translateZ(0)', opacity: 1 },
    ], { duration });
    settingsImpact = board.animate([
      { transform: 'translateY(0)' },
      { transform: 'translate(-2px, 5px)', offset: 0.20 },
      { transform: 'translate(2px, -2px)', offset: 0.48 },
      { transform: 'translateY(0)' },
    ], { duration: 180, delay: duration * impact });
    return;
  }
  settingsEntrance = settingsDialog.animate(
    [{ transform: settingsOffscreen }, { transform: 'none' }],
    { duration: 240, easing: 'ease-out' },
  );
});

function closeSettings() {
  if (!settingsDialog.open || settingsClosing) return;
  settingsImpact?.cancel();
  if (reducedMotion.matches) {
    settingsEntrance?.cancel();
    settingsDialog.close();
    return;
  }
  settingsClosing = true;
  const { transform, opacity } = getComputedStyle(settingsDialog);
  settingsEntrance?.cancel();
  const exitTarget = boardSettings
    ? { transform: settingsForeground, opacity: 0 }
    : { transform: settingsOffscreen, opacity: 1 };
  const exit = settingsDialog.animate(
    [{ transform, opacity }, exitTarget],
    { duration: 200, easing: 'ease-in', fill: 'forwards' },
  );
  exit.onfinish = () => {
    settingsDialog.close();
    exit.cancel();
    settingsClosing = false;
  };
}

settingsClose.addEventListener('click', closeSettings);
settingsDialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeSettings();
});
shuffle.addEventListener('click', () => {
  if (settingsClosing) return;
  const domain = playground ? activeDomain : domainInput.value;
  newBoard(difficultyProfiles[difficultyInput.valueAsNumber], domain);
  closeSettings();
});
groupSizeControl.addEventListener('change', () => newBoard());
if (boardEditor) {
  document.body.classList.add('board-editor-playground');
  const title = document.getElementById('playground-style-title');
  title.textContent = holePlayground ? 'Hole playground' : 'Board editor';
  title.hidden = false;
}
if (playground) {
  document.querySelector('.intro').hidden = true;
  main.hidden = false;
  document.querySelector('.move-counter').hidden = true;
  difficultyInput.closest('.settings-slider').hidden = true;
  domainInput.closest('label').hidden = true;
  shuffle.querySelector('span').textContent = 'Reset board';
  shuffle.title = 'Reset board';
  const reset = document.querySelector('#playground-reset');
  reset.hidden = false;
  if (holePlayground) {
    reset.textContent = 'Replay sinking';
    const updateReplay = () => { reset.disabled = reducedMotion.matches; };
    updateReplay();
    reducedMotion.addEventListener('change', updateReplay);
    reset.addEventListener('click', () => board.dispatchEvent(new Event('replay-holes')));
  } else {
    reset.addEventListener('click', () => newBoard());
  }
}
if (boardEditor) newBoard();
