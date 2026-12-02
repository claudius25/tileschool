'use strict';

const playgroundMode = new URLSearchParams(window.location.search).get('playground');
const notebook = playgroundMode === 'notebook';
const colorBlocks = playgroundMode === 'color-blocks';
const boardEditor = playgroundMode === 'board-editor';
const htmlPlayground = notebook || colorBlocks || boardEditor;
const playground = htmlPlayground || playgroundMode === '1';
const canvasBoard = boardEditor || !playground;
const playgroundProfile = { columns: 6, rows: 6, groupSize: 3, moveLimit: Infinity, holeMilestones: [] };

const { rules, copy, specialTiles, families, difficulty, factFonts } = TRIPLES_SETTINGS;
const familyPaletteColor = ({ tileColor, canvasColor, colorBlockColor }) =>
  (canvasBoard ? canvasColor ?? tileColor : colorBlocks ? colorBlockColor ?? tileColor : tileColor).toLowerCase();
const paletteSize = new Set(families.map(familyPaletteColor)).size;
const editorPairFamily = boardEditor
  ? families.find(({ tileColor }) => tileColor === TILE_COLORS.heart)?.id
  : null;
const editorBondingFamily = boardEditor ? families.find(({ tileColor }) => tileColor === TILE_COLORS.spleen)?.id : null;
const difficultyProfiles = difficulty.levels.map((level) => ({
  id: level.id,
  columns: level.columns ?? level.size ?? rules.size,
  rows: level.rows ?? level.size ?? rules.size,
  groupSize: level.groupSize,
  moveLimit: level.moveLimit ?? Math.max(1, Math.round(rules.moveLimit * level.moveMultiplier)),
  holeMilestones: level.holeMilestones ?? [],
  diamondWindow: level.diamondWindow,
}));
let activeProfile = difficultyProfiles[difficulty.initialIndex];
let { columns, rows, moveLimit } = activeProfile;
let nextHole = 0;
let diamondAt = null;
let diamondPosition = null;
let diamondCollected = false;
function countGroups(groupSize, board = activeProfile) {
  return Math.min(
    paletteSize,
    Math.floor((board.columns * board.rows - 1 - rules.minimumEmptyTiles) / groupSize),
  );
}

if (
  difficultyProfiles.some((profile) => {
    const { columns, rows, moveLimit, groupSize = 3 } = profile;
    return !Number.isInteger(columns) || columns < 2 || !Number.isInteger(rows) || rows < 2 ||
      ![3, 4].includes(groupSize) || countGroups(groupSize, profile) < 1 ||
      !Number.isInteger(moveLimit) || moveLimit < 1;
  },
  ) ||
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
const labelTypes = copy.roles;

function format(text, values) {
  return text.replace(/\{(\w+)\}/g, (token, key) => values[key] ?? token);
}

function plainLabel(text) {
  return text.replaceAll('-\n', '').replaceAll('\n', ' ');
}

document.title = notebook ? 'Math Notebook Playground' : colorBlocks ? 'Color Blocks Playground'
  : boardEditor ? 'Board Editor Playground' : playground ? 'Triples Playground' : copy.title;
const organFact = document.querySelector('#organ-fact');
const tileLabels = new Map();
const colors = families.map((family) => family.id);
const familyTileColors = families.map((family) => family.tileColor);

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
  families.map((family, index) => {
    const { id, tileColor: color, actor, colorBlockColor } = family;
    const paletteColor = familyPaletteColor(family);
    const channels = rgb(paletteColor);
    return [
      id,
      {
        color,
        actor,
        colorBlockColor,
        paletteColor,
        channels,
        lab: toOklab(channels),
        symbol: String(index + 1),
      },
    ];
  }),
);
tiles.black = { ...specialTiles.black, kind: 'black' };
tiles.fixed = { ...specialTiles.fixed };

const board = document.querySelector('#board');
const main = document.querySelector('main');
const moveCount = document.querySelector('#move-count');
const moveTotal = document.querySelector('#move-total');
const moveRecord = document.querySelector('#move-record');
const movesLabel = document.querySelector('#moves-label');
movesLabel.textContent = copy.moveLabel;
const status = document.querySelector('#status');
const shuffle = document.querySelector('#shuffle');
shuffle.title = copy.newBoard;
const groupSizeControl = document.querySelector('#group-size');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const activeEffects = new Set();
const slideDurationMs = 180;
const slideHoldMs = 100;
const slideSettleMs = 150;
const suctionPauseMs = 250;
let cells;
let selected;
let moves;
let merged;
let result;
let groupSize;
let groupCount;
let playgroundRenderer;
let playgroundCursor = 0;

function edgeKey(first, second) {
  return Math.min(first, second) + ':' + Math.max(first, second);
}

const playgroundEdges = playground && !htmlPlayground ? TRIPLES_SETTINGS.playground.edges : [];
const blockedEdges = new Set(playgroundEdges.map(({ from, to }) => edgeKey(from, to)));

function canCrossEdge(first, second) {
  return adjacent(first, second) && !blockedEdges.has(edgeKey(first, second));
}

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
      if (tile === color && !group.includes(index) && canCrossEdge(group[member], index)) {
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
  const chosen = boardEditor ? [editorPairFamily, editorBondingFamily] : [];
  const usedSwatches = new Set(chosen.map((id) => tiles[id].paletteColor));
  // Shuffle before picking a representative so animals sharing a swatch can all appear.
  const remaining = shuffleInPlace(colors.slice()).filter((id) => {
    const swatch = tiles[id].paletteColor;
    if (usedSwatches.has(swatch)) return false;
    usedSwatches.add(swatch);
    return true;
  });
  chosen.push(remaining.pop());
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
  playgroundRenderer?.cancelRoute();
  finishDrag();
  movesLabel.classList.remove('moves-label-leaving', 'moves-label-hidden');
  for (const finish of activeEffects) finish();
  activeProfile = profile;
  ({ columns, rows, moveLimit } = activeProfile);
  nextHole = 0;
  main.style.setProperty('--columns', columns);
  if (!playground) document.body.style.setProperty('--game-columns', columns);
  main.style.setProperty('--rows', rows);
  board.setAttribute('aria-label', format(copy.board, { columns, rows }));
  if (!playgroundRenderer?.active) prepareCellButtons();
  const fourTilesOption = groupSizeControl.querySelector('option[value="4"]');
  fourTilesOption.disabled = countGroups(4) < 1;
  if (fourTilesOption.disabled) groupSizeControl.value = '3';
  groupSize = profile.groupSize ?? Number(groupSizeControl.value);
  groupCount = playground && !colorBlocks && !boardEditor ? 0 : countGroups(groupSize);
  board.querySelectorAll('.hole-dust').forEach((effect) => effect.remove());
}

function familyDisplayName(index) {
  const name = families[index]?.actor?.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
  return name ? name[0].toUpperCase() + name.slice(1) : `Family ${index + 1}`;
}

function setTileLabel(position, familyIndex, role) {
  const family = families[familyIndex];
  tileLabels.set(position, {
    role,
    text: role === 1 || role === 2 ? family.facts[role] : familyDisplayName(familyIndex),
    type: labelTypes[role],
    fact: family.facts[role],
  });
}

function rollDiamondMove(window) {
  if (!window) return null;
  const [first, last] = window;
  return first + Math.floor(Math.random() * (last - first + 1));
}

function matchingGroupSize(tile) {
  return tile && tile === editorPairFamily ? 2 : groupSize;
}

function shuffledBoard() {
  const activeColors = chooseBoardColors();
  const deck = activeColors.flatMap((color) => Array(matchingGroupSize(color)).fill(color));
  deck.push('black');
  if (boardEditor) deck.push('fixed');
  deck.push(...Array(columns * rows - deck.length).fill(null));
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
    } while (layout.some((tile, index) => {
      if (boardEditor && tile === 'black' && canCrossEdge(index, 2)) return true;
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

const playgroundPieces = new Map([
  [7, { color: TILE_COLORS.kidney, kind: 'Fattie' }],
  [9, { color: TILE_COLORS.kidney, kind: 'Shorty' }],
  [19, { color: TILE_COLORS.kidney, kind: 'Tallie' }],
  [21, { color: TILE_COLORS.bladder }],
  [1, { color: TILE_COLORS.stomach }],
  [13, { color: TILE_COLORS.stomach }],
  [26, { color: TILE_COLORS.stomach }],
  [4, { color: TILE_COLORS.spleen }],
  [16, { color: TILE_COLORS.spleen }],
  [32, { color: TILE_COLORS.spleen }],
]);

const notebookFamilyTextures = {
  [TILE_COLORS.stomach]: 'blue-paper.jpg',
  [TILE_COLORS.kidney]: 'yellow-paper.jpg',
};
const notebookPieces = new Map([
  ...playgroundPieces,
  [24, { color: TILE_COLORS.heart, texture: 'lime-paper.jpg' }],
]);

function playgroundBoard() {
  const layout = Array(columns * rows).fill(null);
  for (const [position, { color }] of notebook ? notebookPieces : playgroundPieces) {
    layout[position] = colors[familyTileColors.indexOf(color)];
  }
  layout[28] = 'black';
  for (const index of htmlPlayground ? [] : TRIPLES_SETTINGS.playground.holes) {
    if (layout[index] === null) layout[index] = 'hole';
  }
  return layout;
}

function newBoard(profile = activeProfile) {
  prepareBoard(playground ? playgroundProfile : profile);
  diamondAt = rollDiamondMove(activeProfile.diamondWindow);
  diamondPosition = null;
  diamondCollected = false;
  const fixedPlayground = playground && !colorBlocks && !boardEditor;
  cells = fixedPlayground ? playgroundBoard() : shuffledBoard();
  tileLabels.clear();
  colors.forEach((color, index) => {
    const positions = cells.flatMap((tile, position) => (tile === color ? [position] : []));
    shuffleInPlace(positions);
    if (fixedPlayground) {
      groupCount += Math.floor(positions.length / groupSize);
      const fattie = positions.findIndex((position) => playgroundPieces.get(position)?.kind === 'Fattie');
      // Role zero carries the organ artwork.
      if (fattie > 0) [positions[0], positions[fattie]] = [positions[fattie], positions[0]];
    }
    positions.forEach((position, role) => {
      setTileLabel(position, index, role);
      if (fixedPlayground) {
        const piece = (notebook ? notebookPieces : playgroundPieces).get(position);
        const label = tileLabels.get(position);
        if (piece?.kind) label.kind = piece.kind;
        const texture = piece?.texture ?? (notebook ? notebookFamilyTextures[piece?.color] : undefined);
        if (texture) label.texture = texture;
      }
    });
  });
  selected = null;
  moves = 0;
  merged = 0;
  result = null;
  organFact.textContent = '';
  render();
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
  if (to < 0 || to >= cells.length || !canCrossEdge(from, to)) return false;
  return unit.every((part) => {
    const start = translatedCell(part, source, from);
    const end = translatedCell(part, source, to);
    return start !== null && end !== null && canCrossEdge(start, end) &&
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

function showOrganFact(index) {
  if (result || minimalistInput.checked) return;
  const label = tileLabels.get(index);
  if (!label?.fact) return;
  const text = label.kind ? label.kind + '. ' + label.fact : label.fact;
  if (organFact.textContent !== text) organFact.textContent = text;
}

function showBoardInstructions() {
  organFact.textContent = format(copy.boardInstructions, { count: groupSize });
}

function play(index, route, animate = true) {
  if (result || playgroundRenderer?.freeCamera || playgroundRenderer?.moving) return;
  let slide;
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
    if (animate && playgroundRenderer?.active) {
      const travelRoute = route ?? shortestDragRoute(selected, index);
      playgroundRenderer.animateRoute(travelRoute, () => play(index, route, false));
      return;
    }
    for (const finish of activeEffects) finish();
    slide = prepareSlide(selected, index, route);
    const unit = movingUnit(selected);
    for (const partner of unit.slice(1)) {
      const destination = translatedCell(partner, selected, index);
      const partnerRoute = route?.map((position) => translatedCell(partner, selected, position));
      const companionSlide = prepareSlide(partner, destination, partnerRoute);
      if (companionSlide) companionSlides.push(companionSlide);
    }
    const previousMoves = moves;
    moves += distance;
    if (previousMoves === 0) movesLabel.classList.add('moves-label-leaving');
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
      if (slide) {
        mergeFollowers = group.filter((target) => target !== index).map((target) => {
          const source = buttons[target];
          const companion = companionSlides.find(({ path }) => path.at(-1) === source);
          return {
            face: companion?.face ?? makeSlidingFace(tiles[cells[target]], tileLabels.get(target)),
            source,
            approach: companion?.path,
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
      cells[index] = 'fixed';
      tileLabels.delete(index);
      if (canvasBoard) tileLabels.set(index, { shape, mergedFamily, type: copy.fixedTile });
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
          if (cells[target] !== 'fixed' || !canCrossEdge(index, target)) continue;
          captured.push(target);
          moves += grayCost;
        }
      } else if (matched && moves + grayCost <= moveLimit) {
        const blackIndex = cells.indexOf('black');
        if (canCrossEdge(index, blackIndex)) {
          suctionTarget = blackIndex;
          if (slide) {
            formationDelay = canvasBoard ? slide.duration + editorMergeGatherMs
              : mergeTiming(slide.duration, group.length - 1).reveal;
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
  if (!mergeFollowers) {
    for (const companionSlide of companionSlides) animateSlide(companionSlide);
  }
  if (slide) {
    if (mergeFollowers && canvasBoard) {
      animateEditorMerge(slide, mergeFollowers);
    } else if (mergeFollowers) {
      animateMerge(
        board, slide.face, slide.path[0], slide.path.at(-1), slide.duration, mergeFollowers, columns, slide.path,
      );
    } else {
      animateSlide(slide, board, pickedUpDiamond);
    }
  }
  if (captured.length) {
    if (slide) animateSuction(suctionTarget, captured, formationDelay, slide.duration, capturedLabels);
    if (canvasBoard && grayCost > 0) {
      const delay = slide ? editorAbsorptionDelay(formationDelay, slide.duration) + absorbedSlideMs : 0;
      animateAbsorptionCost(buttons[suctionTarget], captured.length, grayCost, delay);
    }
  }
}

const buttons = [];

function prepareCellButtons() {
  while (buttons.length > columns * rows) buttons.pop().remove();
  while (buttons.length < columns * rows) buttons.push(createCellButton(buttons.length));
  if (canvasBoard) {
    buttons.forEach((button, index) => {
      button.style.setProperty('--editor-row', Math.floor(index / columns));
    });
  }
}
function createCellButton(index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.index = index;
  const face = document.createElement('span');
  face.className = 'tile-face';
  face.style.setProperty('--ray-shimmer-speed', `${Math.round(760 + Math.random() * 700)}ms`);
  face.style.setProperty('--ray-shimmer-phase', `-${Math.round(Math.random() * 1250)}ms`);
  face.style.setProperty('--ray-rim-speed', `${Math.round(1800 + Math.random() * 1250)}ms`);
  face.style.setProperty('--ray-rim-phase', `-${Math.round(Math.random() * 2100)}ms`);
  face.style.setProperty('--ray-fade-delay', `${Math.round(Math.random() * 100)}ms`);
  button.append(face);
  button.addEventListener('click', () => {
    play(index);
    if (selected === index) showOrganFact(index);
  });
  board.append(button);
  return button;
}

function showTileFace(element, tile, { texture, shape, mergedFamily, solid = false } = {}) {
  const styledBoard = canvasBoard;
  element.classList.toggle('black-piece', tile?.kind === 'black');
  element.classList.toggle('tile-bonding-diamond', shape === 'diamond' || Boolean(editorBondingFamily && tile === tiles[editorBondingFamily]));
  element.classList.toggle('tile-pair', shape === 'circle' || Boolean(editorPairFamily && tile === tiles[editorPairFamily]));
  const color = colorBlocks ? tile?.colorBlockColor ?? tile?.color : tile?.color;
  let editorColor = color;
  if (styledBoard && tile) {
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

  const mergedTile = styledBoard && tile === tiles.fixed ? tiles[mergedFamily] : undefined;
  top.classList.toggle('editor-merged-tile', Boolean(mergedTile));
  const picture = styledBoard && (mergedTile ?? tile).actor;
  if (picture) {
    const image = document.createElement('img');
    image.className = 'editor-tile-picture';
    image.alt = '';
    image.src = '../../assets/triples/animals/' + picture;
    top.append(image);
    return;
  }

  if (texture) {
    const image = document.createElement('img');
    image.className = 'tile-texture';
    image.alt = '';
    image.src = '../../assets/triples/textures/' + texture;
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

function prepareSlide(source, target, route) {
  if (reducedMotion.matches || playgroundRenderer?.active) return null;
  const alreadyDragged = route && board.classList.contains('board-editor-canvas-active');
  return {
    face: makeSlidingFace(tiles[cells[source]], tileLabels.get(source)),
    path: (alreadyDragged ? [target, target] : route ?? [source, target]).map((index) => buttons[index]),
    duration: alreadyDragged ? 0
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

function slidePathFrames(path, end = 1) {
  const source = path[0];
  return path.map((cell, index) => ({
    transform: `translate(${cell.offsetLeft - source.offsetLeft}px, ${cell.offsetTop - source.offsetTop}px)`,
    offset: index * end / (path.length - 1),
  }));
}

function animateSlide({ face, path, duration }, surface = board, gemPickup = false) {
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
    slidePathFrames(path),
    { duration, easing: 'ease-in-out', fill: 'forwards' },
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

function mergeTiming(travel, followerCount) {
  const gather = travel + 115;
  const charge = gather + 270 + (followerCount - 1) * 235 + 50;
  const pop = charge + 154;
  return { gather, charge, pop, burst: pop + 72, reveal: pop + 133, end: pop + 205 };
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
      ordered.push({ square: follower.source, path: [square, ...path], face: follower.face, approach: follower.approach });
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
    { face: slide.face, approach: slide.path, path: [], square: target },
    ...routes,
  ];
  const animations = pieces.map(({ face, approach, path, square }) => {
    const origin = approach?.[0] ?? square;
    positionSlidingFace(surface, face, origin);
    face.classList.add('settled-tile');
    const frames = approach ? slidePathFrames(approach, travelOffset) : [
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

function animateMerge(surface, lead, source, target, travelDuration, followers, boardColumns = columns, path = [source, target]) {
  const routes = getMergeRoutes(surface, target, followers, boardColumns);
  const timing = mergeTiming(travelDuration, followers.length);
  const offset = (time) => time / timing.end;
  const lift = Math.max(22, target.offsetWidth * .4);
  const peek = Math.max(6, target.offsetWidth * .1);
  const dx = target.offsetLeft - source.offsetLeft;
  const dy = target.offsetTop - source.offsetTop;
  const animations = [];
  const faces = [lead, ...followers.map(({ face }) => face)];
  animations.push(target.firstElementChild.animate(
    [
      { opacity: 0, transform: 'scale(0)' },
      { opacity: 1, transform: 'scale(1.12)', offset: .6 },
      { opacity: 1, transform: 'scale(1)' },
    ],
    { delay: timing.reveal, duration: 270, fill: 'backwards', easing: 'ease-out' },
  ));

  positionSlidingFace(surface, lead, source);
  lead.classList.add('merge-lead', 'settled-tile');
  const travelFrames = slidePathFrames(path, offset(travelDuration));
  travelFrames.at(-1).easing = 'ease-out';
  const raised = (y, scale) => `translate(${dx}px, ${dy - y}px) scale(${scale})`;
  animations.push(lead.animate(
    [
      ...travelFrames,
      { transform: raised(lift, '1.14'), offset: offset(travelDuration + 192) },
      { transform: raised(lift, '1.14'), filter: 'brightness(1)', offset: offset(timing.charge) },
      { transform: raised(lift - 2, '1.22, 1.06'), filter: 'brightness(1.3)', offset: offset(timing.charge + 54) },
      { transform: raised(lift + 2, '1.08, 1.22'), offset: offset(timing.charge + 108) },
      { transform: raised(lift + 2, '1.18'), offset: offset(timing.pop) },
      { transform: raised(lift + 2, '1.34'), filter: 'brightness(1.55)', offset: offset(timing.burst), easing: 'ease-in' },
      { transform: raised(lift + 2, '0'), opacity: 0 },
    ],
    { duration: timing.end, fill: 'forwards' },
  ));

  for (const [index, { face, square: partner, path, approach }] of routes.entries()) {
    const origin = approach?.[0] ?? partner;
    positionSlidingFace(surface, face, origin);
    face.classList.add('settled-tile');
    face.style.zIndex = `calc(var(--editor-overlay-layer) + ${1 - index})`;
    const delay = timing.gather + index * 235;
    const x = target.offsetLeft - origin.offsetLeft;
    const y = target.offsetTop - origin.offsetTop - lift + (index + 1) * peek;
    const stacked = `translate(${x}px, ${y}px) scale(${1 - (index + 1) * .07})`;
    const frames = approach
      ? slidePathFrames(approach, offset(travelDuration))
      : [{ transform: 'translate(0, 0)', offset: 0 }];
    frames.push({ transform: frames.at(-1).transform, offset: offset(delay), easing: 'ease-in-out' });
    path.forEach((waypoint, step) => {
      const stepX = waypoint.offsetLeft - origin.offsetLeft;
      const stepY = waypoint.offsetTop - origin.offsetTop;
      frames.push({
        transform: `translate(${stepX}px, ${stepY}px)`,
        offset: offset(delay + (step + 1) * 205 / path.length),
        easing: 'ease-in-out',
      });
    });
    frames.push(
      { transform: stacked, offset: offset(delay + 270) },
      { transform: stacked, offset: offset(timing.pop), easing: 'ease-in' },
      { transform: `translate(${x}px, ${y - peek}px) scale(0)`, opacity: 0 },
    );
    animations.push(face.animate(frames, { duration: timing.end, fill: 'forwards' }));
  }

  const { layer, effects } = animateMergeConfetti(target, lift, lead.style.getPropertyValue('--tile'), timing.burst);
  animations.push(...effects);
  return new Promise((resolve) => {
    const finish = () => {
      for (const animation of animations) animation.cancel();
      for (const face of faces) face.remove();
      layer.remove();
      activeEffects.delete(finish);
      resolve();
    };
    activeEffects.add(finish);
    animations.at(-1).onfinish = finish;
  });
}

function animateMergeConfetti(target, lift, color, delay) {
  const layer = document.createElement('span');
  layer.className = 'merge-confetti-layer';
  layer.setAttribute('aria-hidden', 'true');
  const burst = document.createElement('span');
  burst.className = 'merge-confetti';
  const rect = target.getBoundingClientRect();
  burst.style.left = `${rect.left + rect.width / 2}px`;
  burst.style.top = `${rect.top + rect.height / 2 - lift}px`;
  burst.style.setProperty('--merge-color', color);
  layer.append(burst);
  document.body.append(layer);

  const flash = document.createElement('span');
  const ring = document.createElement('span');
  flash.className = 'merge-flash';
  ring.className = 'merge-ring';
  burst.append(flash, ring);
  const expand = (element, scale, duration) => element.animate(
    [{ opacity: 1, scale: .35 }, { opacity: 0, scale }],
    { delay, duration, easing: 'ease-out' },
  );
  const effects = [expand(flash, 2, 240), expand(ring, 2.6, 420)];

  for (let index = 0; index < 48; index++) {
    const particle = document.createElement('i');
    burst.append(particle);
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.max(55, rect.width * .8) * (1 + Math.random() * 1.5);
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius * .85 - 28;
    const fall = 65 + Math.random() * 80;
    const spin = Math.random() * 720 - 360;
    effects.push(particle.animate(
      [
        { opacity: 1, transform: 'scale(.55)', easing: 'cubic-bezier(.1,.8,.3,1)' },
        { opacity: 1, transform: `translate(${x}px, ${y}px) rotate(${spin / 2}deg) rotateX(${spin * .8}deg)`,
          offset: .4, easing: 'cubic-bezier(.45,0,1,1)' },
        { opacity: 0, transform: `translate(${x * 1.2}px, ${y + fall}px) rotate(${spin}deg) rotateX(${spin * 2}deg) scale(.85)` },
      ],
      { delay: delay + Math.random() * 38, duration: 610 + Math.random() * 416 },
    ));
  }
  effects.push(layer.animate([{ opacity: 1 }, { opacity: 1 }], delay + 1080));
  return { layer, effects };
}

const absorbedSlideMs = 150;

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
    label.textContent = `+${cost}`;
    label.style.left = `${destination.offsetLeft + destination.offsetWidth / 2}px`;
    label.style.top = `${destination.offsetTop}px`;
    board.append(label);
    const motion = label.animate(
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: reducedMotion.matches ? 'translateY(0)' : 'translateY(-28px)' },
      ],
      { delay: delay + index * 190, duration: 650, easing: 'ease-out', fill: 'forwards' },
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

function animateSuction(target, captured, formationDelay, travelDuration, capturedLabels) {
  const destination = buttons[target];
  if (canvasBoard) {
    animateEditorAbsorption(destination, captured, formationDelay, travelDuration, capturedLabels);
    return;
  }
  const vortex = document.createElement('span');
  vortex.className = 'suction-vortex';
  vortex.setAttribute('aria-hidden', 'true');
  destination.append(vortex);

  const timing = {
    delay: (formationDelay || travelDuration) + suctionPauseMs,
    duration: 520,
    fill: 'both',
  };
  const pulse = vortex.animate(
    [
      { transform: 'scale(.65) rotate(0deg)', opacity: 0 },
      { transform: 'scale(1.65) rotate(90deg)', opacity: 1, offset: .25 },
      { transform: 'scale(1.12) rotate(245deg)', opacity: .9, offset: .78 },
      { transform: 'scale(.32) rotate(390deg)', opacity: 0 },
    ],
    timing,
  );
  const pieces = captured.map((index) => {
    const source = buttons[index];
    const piece = document.createElement('span');
    piece.className = 'tile-face suction-piece';
    piece.setAttribute('aria-hidden', 'true');
    showTileFace(piece, tiles.fixed, capturedLabels?.get(index));
    source.append(piece);

    const dx = destination.offsetLeft - source.offsetLeft;
    const dy = destination.offsetTop - source.offsetTop;
    const motion = piece.animate(
      [
        { transform: 'translate(0, 0) scale(1)', opacity: 1, filter: 'none' },
        {
          transform: 'translate(0, 0) scale(1)',
          opacity: 1,
          filter: 'drop-shadow(0 0 5px #80ddff)',
          offset: .14,
        },
        {
          transform: `translate(${dx * .55 - dy * .24}px, ${dy * .55 + dx * .24}px) rotate(65deg) scale(.62)`,
          opacity: .95,
          filter: 'drop-shadow(0 0 10px #a48aff)',
          offset: .6,
        },
        {
          transform: `translate(${dx}px, ${dy}px) rotate(160deg) scale(.06)`,
          opacity: 0,
          filter: 'drop-shadow(0 0 12px #ddfcff)',
        },
      ],
      { ...timing, easing: 'cubic-bezier(.45, 0, .75, .6)' },
    );
    const reveal = formationDelay
      ? piece.animate([{ opacity: 0 }, { opacity: 1 }], {
          delay: formationDelay,
          duration: 100,
          fill: 'backwards',
        })
      : null;
    return { piece, motion, reveal };
  });
  const finish = () => {
    pulse.cancel();
    vortex.remove();
    for (const { piece, motion, reveal } of pieces) {
      motion.cancel();
      reveal?.cancel();
      piece.remove();
    }
    activeEffects.delete(finish);
  };
  activeEffects.add(finish);
  pulse.onfinish = finish;
}

function renderMoveCount() {
  const record = bestMoves.get(activeProfile.id);
  moveTotal.textContent = `${moves}/${moveLimit}`;
  moveRecord.hidden = record === undefined;
  moveRecord.textContent = record === undefined ? '' : `/${record}`;
  moveRecord.title = record === undefined ? '' : format(copy.bestMoves, { moves: record });
  const movesUsed = format(copy.movesUsed, { moves, limit: moveLimit });
  moveCount.setAttribute('aria-label', moveRecord.title ? `${movesUsed}. ${moveRecord.title}` : movesUsed);
}

function render(animateNewHoles = true) {
  const wasShowingResult = organFact.classList.contains('game-result');
  organFact.classList.toggle('game-result', Boolean(result));
  if (result || wasShowingResult) {
    organFact.textContent = result ? copy[result === 'win' ? 'winTitle' : 'lossTitle'] : '';
  }
  if (!playground && !organFact.textContent) {
    showBoardInstructions();
  }
  if (!playground) renderMoveCount();
  movesLabel.classList.toggle('moves-label-hidden', moves > 0);
  if (playgroundRenderer?.active) {
    playgroundRenderer.invalidate();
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
    face.classList.toggle('diamond-link-right', bondingDiamond && cells[index + 1] === tile && canCrossEdge(index, index + 1));
    face.classList.toggle('diamond-link-down', bondingDiamond && cells[index + columns] === tile && canCrossEdge(index, index + columns));
    if (newHole && animateNewHoles && !reducedMotion.matches) {
      const dust = document.createElement('span');
      dust.className = 'hole-dust';
      dust.setAttribute('aria-hidden', 'true');
      dust.addEventListener('animationend', () => dust.remove(), { once: true });
      button.append(dust);
    }
    const label = tileLabels.get(index);
    const hideLabel = label?.role !== 0 && index !== selected && !partner;
    const description = label ? label.type + (hideLabel || !label.text ? '' : ', ' + plainLabel(label.text)) : '';
    button.setAttribute(
      'aria-label',
      (tile === 'fixed'
        ? copy.fixedTile
        : tile === 'hole'
          ? copy.holeTile
          : tile === 'black'
            ? diamondCollected ? copy.poweredBlackTile : copy.blackTile
            : tile === null
              ? copy.emptyTile
              : description || format(copy.tile, { number: style.symbol })) +
        ', ' +
        format(copy.position, { row: Math.floor(index / columns) + 1, column: (index % columns) + 1 }) +
        (index === diamondPosition ? ', ' + copy.diamondTile : '') +
        (destination ? ', ' + copy.destination : '') +
        (partner ? ', ' + copy.matching : ''),
    );
    if (!isMovable(tile)) button.removeAttribute('aria-pressed');
    else button.setAttribute('aria-pressed', String(selected === index));
  });
  playgroundRenderer?.invalidate();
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

function playgroundGrid() {
  const style = getComputedStyle(board);
  const left = parseFloat(style.paddingLeft);
  const top = parseFloat(style.paddingTop);
  const columnGap = parseFloat(style.columnGap);
  const rowGap = parseFloat(style.rowGap);
  const width = board.getBoundingClientRect().width;
  const side = (width - left - parseFloat(style.paddingRight) - (columns - 1) * columnGap) / columns;
  return { left, top, side, columnGap, rowGap, height: top + rows * side +
    (rows - 1) * rowGap + parseFloat(style.paddingBottom) };
}

function playgroundCellCenter(index, grid) {
  return {
    x: grid.left + index % columns * (grid.side + grid.columnGap) + grid.side / 2,
    y: grid.top + Math.floor(index / columns) * (grid.side + grid.rowGap) + grid.side / 2,
  };
}

function pointerInBoard(event, rect, grid) {
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  return playgroundRenderer?.active ? playgroundRenderer.toBoardPoint(x, y, rect.width, rect.height, (grid ?? playgroundGrid()).side) : { x, y };
}

function cellAtPointer(event) {
  if (playgroundRenderer?.active) {
    const rect = board.getBoundingClientRect();
    const grid = playgroundGrid();
    const { left, top, side, columnGap, rowGap } = grid;
    const point = pointerInBoard(event, rect, grid);
    const x = point.x - left;
    const y = point.y - top;
    const col = Math.floor(x / (side + columnGap));
    const row = Math.floor(y / (side + rowGap));
    if (col < 0 || col >= columns || row < 0 || row >= rows ||
        x - col * (side + columnGap) > side || y - row * (side + rowGap) > side) return null;
    return row * columns + col;
  }
  const button = document.elementFromPoint(event.clientX, event.clientY)?.closest('.cell');
  return button && board.contains(button) ? Number(button.dataset.index) : null;
}

function dragTargetAtPointer(event) {
  const directHit = cellAtPointer(event);
  if (directHit !== null || event.pointerType !== 'touch') return directHit;

  const current = drag.route.at(-1);
  let target = null;
  let nearestDistance = rules.touchReleasePadding;
  const grid = playgroundRenderer?.active ? playgroundGrid() : null;
  const boardRect = grid ? board.getBoundingClientRect() : null;
  const point = grid ? pointerInBoard(event, boardRect, grid) : null;
  const clientX = point ? boardRect.left + point.x : event.clientX;
  const clientY = point ? boardRect.top + point.y : event.clientY;
  for (let index = 0; index < cells.length; index++) {
    const rect = grid ? playgroundCellRect(index, grid, boardRect) : buttons[index].getBoundingClientRect();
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

function playgroundCellRect(index, grid, boardRect) {
  const { x, y } = playgroundCellCenter(index, grid);
  const half = grid.side / 2;
  return {
    left: boardRect.left + x - half,
    right: boardRect.left + x + half,
    top: boardRect.top + y - half,
    bottom: boardRect.top + y + half,
    width: grid.side,
    height: grid.side,
  };
}

function cellCenter(index) {
  if (playgroundRenderer?.active) return playgroundCellCenter(index, playgroundGrid());
  const button = buttons[index];
  return {
    x: button.offsetLeft + button.offsetWidth / 2,
    y: button.offsetTop + button.offsetHeight / 2,
  };
}

function shortestDragRoute(source, target) {
  const unit = movingUnit(source);
  if (target === null || (!unit.includes(target) && cells[target] !== null)) return [source];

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
      if (previous.has(next) || !canMoveStep(unit, source, current, next)) continue;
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
  const current = drag.route.at(-1);
  if (target === null || target === current) return drag.route;
  const sameRow = Math.floor(current / columns) === Math.floor(target / columns);
  if (!sameRow && current % columns !== target % columns) return drag.route;
  const step = Math.sign(target - current) * (sameRow ? 1 : columns);
  const route = drag.route.slice();
  const unit = movingUnit(drag.source);
  for (let index = current; index !== target; index += step) {
    const next = index + step;
    if (!canMoveStep(unit, drag.source, index, next)) return drag.route;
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
    const { left, right, top, bottom } = buttons[index].getBoundingClientRect();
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
  const rect = board.getBoundingClientRect();
  let position = cellCenter(drag.route.at(-1));
  if (drag.grabOffset) {
    const point = pointerInBoard(event, rect);
    position = { x: point.x + drag.grabOffset.x, y: point.y + drag.grabOffset.y };
  }
  drag.ghostPosition = position;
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
  playgroundRenderer?.invalidate();
}

function startDrag(event) {
  drag.active = true;
  showOrganFact(drag.source);
  suppressClick = true;
  board.setPointerCapture(event.pointerId);
  const source = buttons[drag.source];
  if (event.pointerType === 'touch' || board.classList.contains('board-editor-canvas-active')) {
    const boardRect = board.getBoundingClientRect();
    const point = pointerInBoard({ clientX: drag.x, clientY: drag.y }, boardRect);
    const center = cellCenter(drag.source);
    drag.grabOffset = { x: center.x - point.x, y: center.y - point.y };
  }
  if (!playgroundRenderer?.active) createDomDragPreview(source);
  positionDragPreview(event);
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
  drag.trail = document.createElement('div');
  drag.trail.className = 'drag-route';
  drag.trail.setAttribute('aria-hidden', 'true');
  drag.trail.style.setProperty('--route-color', preview.style.getPropertyValue('--tile'));
  board.append(drag.trail);
}

board.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  suppressClick = false;
  if (result || playgroundRenderer?.freeCamera || playgroundRenderer?.moving) return;
  const source = playgroundRenderer?.active
    ? cellAtPointer(event)
    : Number(event.target.closest('.cell')?.dataset.index);
  if (!isMovable(cells[source])) return;
  drag = { pointerId: event.pointerId, source, x: event.clientX, y: event.clientY, active: false, route: [source] };
  if (event.pointerType === 'touch' && playgroundRenderer?.active) startDrag(event);
});

board.addEventListener('pointermove', (event) => {
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.active) {
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < rules.dragThreshold) return;
    startDrag(event);
  }
  const target = dragTargetAtPointer(event);
  updateDragRoute(target, event.pointerType);
  if (drag.route.length > 1 || Math.hypot(event.clientX - drag.x, event.clientY - drag.y) >= rules.dragThreshold) {
    drag.moved = true;
  }
  positionDragPreview(event);
});

function finishDrag() {
  if (drag?.preview) {
    drag.preview.remove();
    for (const { companion } of drag.companionPreviews) companion.remove();
    drag.trail.remove();
    buttons[drag.source].classList.remove('drag-source');
    for (const button of buttons) button.classList.remove('drag-family', 'drag-in-transit');
  }
  drag = null;
  playgroundRenderer?.invalidate();
}

board.addEventListener('pointerup', (event) => {
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.active) {
    finishDrag();
    return;
  }
  const { source, moved } = drag;
  const target = board.classList.contains('board-editor-canvas-active')
    ? forgivingDropTarget(event)
    : dragTargetAtPointer(event);
  updateDragRoute(target, event.pointerType);
  const dropRoute = drag.route;
  finishDrag();
  if (event.pointerType === 'touch' && !moved && target === source) {
    play(source);
  } else if (target !== source && target === dropRoute.at(-1)) {
    selected = source;
    play(target, dropRoute);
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

board.addEventListener('keydown', (event) => {
  if (!playgroundRenderer?.active || playgroundRenderer.freeCamera || playgroundRenderer.moving) return;
  const row = Math.floor(playgroundCursor / columns);
  const column = playgroundCursor % columns;
  const directions = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
  const direction = directions[event.key];
  if (direction) {
    event.preventDefault();
    const [rowStep, columnStep] = direction;
    const nextRow = row + rowStep;
    const nextColumn = column + columnStep;
    if (nextRow >= 0 && nextRow < rows && nextColumn >= 0 && nextColumn < columns) {
      playgroundCursor = nextRow * columns + nextColumn;
    }
    const tile = cells[playgroundCursor];
    const label = tileLabels.get(playgroundCursor);
    const description = label ? (label.kind ?? familyDisplayName(colors.indexOf(tile))) + ' tile' : {
      black: copy.blackTile, fixed: copy.fixedTile, hole: copy.holeTile,
    }[tile] ?? copy.emptyTile;
    status.textContent = description + ', ' + format(copy.position, {
      row: Math.floor(playgroundCursor / columns) + 1,
      column: playgroundCursor % columns + 1,
    });
    playgroundRenderer.invalidate();
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    play(playgroundCursor);
    if (selected === playgroundCursor) showOrganFact(playgroundCursor);
  }
});
board.addEventListener('focus', () => playgroundRenderer?.invalidate());
board.addEventListener('blur', () => playgroundRenderer?.invalidate());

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
    if (playgroundRenderer?.active) {
      if (event.detail !== 0 && !suppressClick && !playgroundRenderer.freeCamera) {
        const index = cellAtPointer(event);
        if (index !== null) {
          playgroundCursor = index;
          play(index);
          if (selected === index) showOrganFact(index);
        }
      }
      suppressClick = false;
      return;
    }
    if (!suppressClick || event.detail === 0) return;
    suppressClick = false;
    event.stopPropagation();
  },
  true,
);

const difficultyInput = document.querySelector('#difficulty');
const difficultyCurrent = document.querySelector('#difficulty-current');
const fontInput = document.querySelector('#fact-font');
const fontPreview = document.querySelector('#fact-font-preview');
const fontSizeInput = document.querySelector('#fact-font-size');
const minimalistInput = document.querySelector('#minimalist-style');
const bestMoves = new Map();
const bestMovesKey = 'triples.bestMoves.v1';
const fontSizeValue = document.querySelector('#fact-font-size-value');
const lastDifficultyIndex = difficulty.levels.length - 1;
difficultyInput.max = lastDifficultyIndex;
difficultyInput.value = difficulty.initialIndex;
fontInput.max = factFonts.length - 1;
fontInput.value = 0;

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
  for (const profile of difficultyProfiles) {
    const record = saved?.[profile.id];
    if (Number.isInteger(record) && record >= 2 && record <= profile.moveLimit) {
      bestMoves.set(profile.id, Math.min(record, bestMoves.get(profile.id) ?? Infinity));
    }
  }
}

function recordBestMoves(id, count) {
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

function showFactFont() {
  const font = factFonts[fontInput.valueAsNumber];
  updateSlider(fontInput, font);
  main.style.setProperty('--fact-font', `"${font}"`);
  fontPreview.textContent = font;
}

function showFactFontSize() {
  const size = fontSizeInput.valueAsNumber;
  updateSlider(fontSizeInput, `${size} pixels`);
  main.style.setProperty('--fact-font-size', `${size}px`);
  fontSizeValue.textContent = `${size} px`;
}

const triplesRunKey = 'triples.activeRun.v1';

function saveTriplesRun() {
  if (playground || main.hidden) return;
  const snapshot = JSON.stringify({
    difficulty: activeProfile.id,
    queuedDifficulty: difficultyProfiles[difficultyInput.valueAsNumber].id,
    factFont: factFonts[fontInput.valueAsNumber],
    factFontSize: fontSizeInput.valueAsNumber,
    minimalistStyle: minimalistInput.checked,
    columns, rows, moveLimit, groupSize, moves, merged, result, nextHole, cells,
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
  return difficultyProfiles.findIndex((profile) => profile.id === id);
}

function restoreTriplesRun(snapshot, freshBoard = false) {
  let saved;
  try {
    saved = JSON.parse(snapshot);
  } catch {
    return false;
  }
  const profileIndex = savedProfileIndex(saved?.difficulty);
  const profile = difficultyProfiles[profileIndex];
  const legacyRegularBoard = profile?.id === 'regular' && saved.columns === 7 && saved.rows === 5;
  const savedProfile = legacyRegularBoard ? { ...profile, columns: 7 } : profile;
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
  if (
    !profile || (saved.columns ?? saved.size) !== savedProfile.columns || (saved.rows ?? saved.size) !== savedProfile.rows ||
    (savedBest !== null && (!Number.isInteger(savedBest) || savedBest < 2 || savedBest > profile.moveLimit)) ||
    saved.moveLimit !== savedLimit ||
    ![3, 4].includes(saved.groupSize) || countGroups(saved.groupSize, profile) < 1 ||
    (profile.groupSize !== undefined && saved.groupSize !== profile.groupSize) ||
    !Number.isInteger(saved.moves) || saved.moves < 0 || saved.moves > savedLimit ||
    !Number.isInteger(saved.merged) || saved.merged < 0 ||
    saved.merged > countGroups(saved.groupSize, savedProfile) ||
    ![null, 'win', 'loss'].includes(saved.result) ||
    !Number.isInteger(saved.nextHole) || saved.nextHole < 0 ||
    saved.nextHole > profile.holeMilestones.length ||
    !Array.isArray(saved.cells) || saved.cells.length !== savedProfile.columns * savedProfile.rows ||
    (saved.diamondPosition != null && (!profile.diamondWindow ||
      !Number.isInteger(saved.diamondPosition) || saved.diamondPosition < 0 ||
      saved.diamondPosition >= saved.cells.length || saved.cells[saved.diamondPosition] === 'hole')) ||
    !Array.isArray(saved.roles) || saved.roles.length !== saved.cells.length ||
    saved.cells.some((tile, index) =>
      isMovable(tile) && tile !== 'black'
        ? !colors.includes(tile) || !Number.isInteger(saved.roles[index]) ||
          saved.roles[index] < 0 || saved.roles[index] >= saved.groupSize
        : ![null, 'fixed', 'hole', 'black'].includes(tile),
    )
  ) return false;

  if (!legacyRegularBoard && saved.result === 'win' && saved.merged === countGroups(saved.groupSize, profile)) {
    recordBestMoves(profile.id, saved.moves);
  }
  if (profile.groupSize === undefined) groupSizeControl.value = String(saved.groupSize);
  const queuedIndex = savedProfileIndex(saved.queuedDifficulty);
  difficultyInput.value = queuedIndex >= 0 ? queuedIndex : profileIndex;
  showDifficulty();
  fontInput.value = Math.max(0, factFonts.indexOf(saved.factFont));
  showFactFont();
  fontSizeInput.value = Number.isInteger(saved.factFontSize) ? saved.factFontSize : fontSizeInput.defaultValue;
  showFactFontSize();
  minimalistInput.checked = saved.minimalistStyle === true;
  document.body.classList.toggle('board-minimalist', minimalistInput.checked);
  if (freshBoard || legacyRegularBoard) {
    newBoard(profile);
    return true;
  }

  prepareBoard(profile);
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
  organFact.textContent = '';
  tileLabels.clear();
  cells.forEach((tile, index) => {
    if (isMovable(tile) && tile !== 'black') setTileLabel(index, colors.indexOf(tile), saved.roles[index]);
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
fontInput.addEventListener('input', () => {
  showFactFont();
  saveTriplesRun();
});
showFactFont();
fontSizeInput.addEventListener('input', () => {
  showFactFontSize();
  saveTriplesRun();
});
showFactFontSize();
minimalistInput.closest('label').hidden = playground;
minimalistInput.addEventListener('change', () => {
  document.body.classList.toggle('board-minimalist', minimalistInput.checked);
  if (!result) {
    showBoardInstructions();
    if (selected !== null) showOrganFact(selected);
  }
  saveTriplesRun();
});

const settingsDialog = document.querySelector('#settings-dialog');
const settingsOpen = document.querySelector('#settings-open');
const settingsClose = document.querySelector('#settings-close');
const settingsOffscreen = 'translateY(calc(-100% - 16px))';
let settingsEntrance;
let settingsClosing = false;

settingsOpen.addEventListener('click', () => {
  if (settingsDialog.open) return;
  settingsDialog.showModal();
  if (!reducedMotion.matches) {
    settingsEntrance = settingsDialog.animate(
      [{ transform: settingsOffscreen }, { transform: 'none' }],
      { duration: 240, easing: 'ease-out' },
    );
  }
});

function closeSettings() {
  if (!settingsDialog.open || settingsClosing) return;
  if (reducedMotion.matches) {
    settingsEntrance?.cancel();
    settingsDialog.close();
    return;
  }
  settingsClosing = true;
  const start = getComputedStyle(settingsDialog).transform;
  settingsEntrance?.cancel();
  const exit = settingsDialog.animate(
    [{ transform: start }, { transform: settingsOffscreen }],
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
  newBoard(difficultyProfiles[difficultyInput.valueAsNumber]);
  closeSettings();
});
groupSizeControl.addEventListener('change', () => newBoard());
if (htmlPlayground) {
  document.body.classList.add(notebook ? 'notebook-playground' : colorBlocks ? 'color-blocks-playground' : 'board-editor-playground');
  const title = document.getElementById('playground-style-title');
  title.textContent = notebook ? 'Math notebook' : colorBlocks ? 'Color blocks' : 'Board editor';
  title.hidden = false;
}
if (playground) {
  document.querySelector('.intro').hidden = true;
  main.hidden = false;
  document.querySelector('.move-counter').hidden = true;
  difficultyInput.closest('.settings-slider').hidden = true;
  shuffle.querySelector('span').textContent = 'Reset board';
  shuffle.title = 'Reset board';
  const reset = document.querySelector('#playground-reset');
  reset.hidden = false;
  reset.addEventListener('click', () => newBoard());
}
newBoard();

if (playground && !htmlPlayground) {
  const script = document.createElement('script');
  script.src = 'playground.bundle.js?v=actor-artwork';
  script.onload = () => {
    cancelDrag();
    playgroundRenderer = window.createTriplesPlaygroundRenderer(board, () => {
      const grid = playgroundGrid();
      const height = grid.height + 'px';
      if (board.style.height !== height) board.style.height = height;
      const activeDrag = drag?.active ? drag : null;
      const focus = activeDrag?.source ?? selected;
      const family = cells[focus];
      return {
        cells: cells.map((tile, index) => ({
          ...playgroundCellCenter(index, grid),
          size: grid.side,
          color: tiles[tile]?.color,
          hole: tile === 'hole',
          black: tile === 'black',
          raised: index === focus,
          lit: tile != null && tile !== 'black' && tile === family,
          actor: tileLabels.get(index)?.role === 0 ? tiles[tile]?.actor : undefined,
          kind: tileLabels.get(index)?.kind,
        })),
        edges: playgroundEdges,
        cursor: board.matches(':focus-visible') ? playgroundCursor : null,
        drag: activeDrag?.moved ? {
          route: activeDrag.route,
          position: activeDrag.ghostPosition,
          color: tiles[cells[activeDrag.source]].color,
          kind: tileLabels.get(activeDrag.source)?.kind,
          black: cells[activeDrag.source] === 'black',
        } : null,
      };
    }, reducedMotion);
    if (!playgroundRenderer) return;
    for (const button of buttons.splice(0)) button.remove();
    board.tabIndex = 0;
    board.setAttribute('aria-description', 'Use arrow keys to highlight a cell and Enter to select or move.');

    const cameraSettings = document.querySelector('#playground-camera-settings');
    cameraSettings.hidden = false;
    cameraSettings.addEventListener('input', (event) => {
      const slider = event.target;
      const fov = slider.name === 'fov';
      const value = slider.valueAsNumber + (fov && slider.valueAsNumber > 0 ? 14 : 0);
      const label = fov && value === 0 ? 'Orthographic' : value + '\u00b0';
      cameraSettings.querySelector(`output[for="${slider.id}"]`).value = label;
      slider.setAttribute('aria-valuetext', label);
      const setting = { [slider.name]: value };
      if (slider.id.startsWith('ray-')) playgroundRenderer.setRaySettings(setting);
      else playgroundRenderer.setCameraSettings(setting);
    });

    const cameraToggle = document.querySelector('#playground-camera');
    cameraToggle.hidden = false;
    cameraToggle.addEventListener('click', () => {
      if (playgroundRenderer.moving) return;
      const enabled = !playgroundRenderer.freeCamera;
      cancelDrag();
      playgroundRenderer.setFreeCamera(enabled);
      cameraToggle.setAttribute('aria-pressed', String(enabled));
    });
    board.querySelector('.playground-canvas').addEventListener('webglcontextlost', () => {
      board.style.height = '';
      board.removeAttribute('tabindex');
      board.removeAttribute('aria-description');
      prepareCellButtons();
      cancelDrag();
      render();
      cameraSettings.hidden = true;
      cameraToggle.hidden = true;
      cameraToggle.setAttribute('aria-pressed', 'false');
    });
  };
  document.head.append(script);
}
