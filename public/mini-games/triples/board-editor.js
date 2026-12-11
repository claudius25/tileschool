'use strict';

const holeAppearanceKey = 'triples.boardEditor.v1.holes';
const holeColorProperty = '--editor-hole-shadow-color';
const holeSliders = [
  ['Hole corner radius', '--editor-hole-radius', 0, 56, 4],
  ['Shadow opacity', '--editor-hole-shadow-opacity', 0, 100, 48, '%'],
  ['Top band height', '--editor-hole-shadow-depth', 1, 80, 8],
  ['Top band edge fade', '--editor-hole-shadow-blur', 0, 30, 14],
  ['Floor darkness', '--editor-hole-floor-darkness', 0, 100, 12, '%'],
  ['Bottom border thickness', '--editor-hole-border-thickness', 0, 16, 2],
  ['Bottom border opacity', '--editor-hole-border-opacity', 0, 100, 5, '%'],
];

function parseAppearance(snapshot) {
  if (typeof snapshot !== 'string' || snapshot.length >= 4096) return null;
  try {
    const settings = JSON.parse(snapshot);
    return settings && typeof settings === 'object' ? settings : null;
  } catch {
    return null;
  }
}

function restoreHoleAppearance(snapshot) {
  const settings = parseAppearance(snapshot);
  if (!settings) return;
  const style = document.body.style;
  const color = settings[holeColorProperty];
  if (typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)) {
    style.setProperty(holeColorProperty, color);
  }
  for (const [, property, min, max, , unit = 'px'] of holeSliders) {
    const value = settings[property];
    if (Number.isInteger(value) && value >= min && value <= max) {
      style.setProperty(property, value + unit);
    }
  }
}

function applyBoardColor(property, color, tileColor, highlightColor) {
  const style = document.body.style;
  style.setProperty(property, color);
  if (!tileColor) return;
  const [red, green, blue] = linearRgb(rgb(color));
  const dark = .2126 * red + .7152 * green + .0722 * blue < .22;
  const manual = dark ? 'var(--editor-dark-tile-highlight, #f4f5ff)' : 'var(--editor-highlight-color, #202432)';
  style.setProperty(property + '-highlight', highlightColor ?? manual);
  style.setProperty(property + '-auto-highlight',
    `color-mix(in oklab, ${color} 42%, ${dark ? 'white' : 'black'})`);
}

document.body.classList.add('canvas-board');
const viewport = document.createElement('div');
viewport.className = 'board-editor-viewport';
viewport.tabIndex = 0;
viewport.setAttribute('role', 'region');
viewport.setAttribute('aria-label', 'Playable board');
board.before(viewport);
viewport.append(board);

if (!boardEditor) {
  document.body.classList.add('main-canvas-board');
  document.body.classList.toggle('lines-board', linesMode);
  document.body.classList.toggle('board-editor-picture-tile-colors', !linesMode);
  applyBoardColor('--editor-black', specialTiles.black.canvasColor, true);
  applyBoardColor('--editor-gray', specialTiles.fixed.canvasColor, true);
  allFamilies.forEach(({ tileColor, canvasHighlight }, index) => {
    applyBoardColor('--editor-family-' + (index + 1), tileColor, true, canvasHighlight);
  });
  if (window.parent !== window) {
    window.addEventListener('message', (event) => {
      if (event.source === window.parent && event.data?.type === 'triples:restore-run') {
        restoreHoleAppearance(event.data.holeAppearance);
      }
    });
  } else {
    try {
      restoreHoleAppearance(localStorage.getItem(holeAppearanceKey));
    } catch {
      // Use defaults when storage is unavailable.
    }
  }
  canvasGame = mountCanvasGame(board);
  if (canvasGame) document.body.classList.add('canvas-only-board');
  else mountBoardEditorCanvas(board);
}

if (boardEditor) {
  const editorStyle = document.body.style;
  const storageKey = holePlayground ? holeAppearanceKey
    : fourthPlayground ? 'triples.boardEditor.v1.outlined' : 'triples.boardEditor.v1';
  const controlsByKey = new Map();

  function saveAppearance() {
    const snapshot = JSON.stringify(Object.fromEntries(
      Array.from(controlsByKey, ([key, control]) => [key, control.read()]),
    ));
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'triples:save-editor', snapshot }, '*');
      return;
    }
    try {
      localStorage.setItem(storageKey, snapshot);
    } catch {
      // The editor still works when storage is unavailable.
    }
  }

  function restoreAppearance(snapshot) {
    const settings = parseAppearance(snapshot);
    if (!settings) return;
    settings['--editor-grid-line-x'] ??= settings['--editor-grid-line'];
    settings['--editor-grid-line-y'] ??= settings['--editor-grid-line'];
    for (const [key, control] of controlsByKey) control.restore(settings[key]);
  }
  const panel = document.createElement('aside');
  panel.className = 'board-editor-controls';
  panel.setAttribute('aria-label', 'Board editor');
  main.append(panel);

  function addSection(title, className) {
    const fields = document.createElement('fieldset');
    fields.className = className;
    const legend = document.createElement('legend');
    legend.textContent = title;
    fields.append(legend);
    panel.append(fields);
    return fields;
  }

  function addColor(section, title, property, initial, tileColor = false, highlightColor) {
    const label = document.createElement('label');
    label.className = 'board-editor-color';
    const text = document.createElement('span');
    text.textContent = title;
    const picker = document.createElement('input');
    picker.type = 'color';
    picker.value = initial;
    function apply() {
      applyBoardColor(property, picker.value, tileColor, highlightColor);
    }
    picker.addEventListener('input', () => {
      apply();
      saveAppearance();
    });
    controlsByKey.set(property, {
      read: () => picker.value,
      restore(value) {
        if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) return;
        picker.value = value;
        apply();
      },
    });
    apply();
    label.append(text, picker);
    section.append(label);
    return picker;
  }

  function addSlider(section, title, property, min, max, initial, unit = 'px') {
    const field = document.createElement('div');
    field.className = 'board-editor-slider';
    const heading = document.createElement('label');
    const label = document.createElement('span');
    label.textContent = title;
    const value = document.createElement('output');
    const slider = document.createElement('input');
    slider.id = property.slice(2);
    slider.type = 'range';
    slider.min = min;
    slider.max = max;
    slider.step = 1;
    slider.value = initial;
    heading.htmlFor = slider.id;
    value.htmlFor = slider.id;
    heading.append(label, value);
    const controls = document.createElement('div');
    controls.className = 'board-editor-stepper';
    const minus = document.createElement('button');
    minus.type = 'button';
    minus.textContent = '\u2212';
    minus.setAttribute('aria-label', 'Decrease ' + title.toLowerCase());
    const plus = document.createElement('button');
    plus.type = 'button';
    plus.textContent = '+';
    plus.setAttribute('aria-label', 'Increase ' + title.toLowerCase());

    function apply() {
      cancelDrag();
      for (const finish of activeEffects) finish();
      const measurement = slider.value + (unit === '%' ? '%' : ' ' + unit);
      editorStyle.setProperty(property, slider.value + unit);
      value.value = measurement;
      slider.setAttribute('aria-valuetext', measurement);
      minus.disabled = slider.valueAsNumber <= min;
      plus.disabled = slider.valueAsNumber >= max;
    }

    function commit() {
      apply();
      saveAppearance();
    }

    controlsByKey.set(property, {
      read: () => slider.valueAsNumber,
      restore(value) {
        if (!Number.isFinite(value) || value < min || value > max) return;
        slider.value = value;
        apply();
      },
    });
    slider.addEventListener('input', commit);
    minus.addEventListener('click', () => {
      slider.stepDown();
      commit();
    });
    plus.addEventListener('click', () => {
      slider.stepUp();
      commit();
    });
    controls.append(minus, slider, plus);
    field.append(heading, controls);
    section.append(field);
    apply();
  }

  function addToggle(section, title, key, initial, apply) {
    const label = document.createElement('label');
    label.className = 'board-editor-color';
    label.textContent = title;
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = initial;
    label.append(toggle);
    section.append(label);
    controlsByKey.set(key, {
      read: () => toggle.checked,
      restore(value) {
        if (typeof value !== 'boolean') return;
        toggle.checked = value;
        apply(value);
      },
    });
    toggle.addEventListener('change', () => {
      apply(toggle.checked);
      saveAppearance();
    });
    apply(initial);
  }

  if (!holePlayground) {
    const dimensions = addSection('Board appearance', 'board-editor-dimensions');
    addColor(dimensions, 'Background', '--editor-background', '#d1c2ae');
    addColor(dimensions, 'Grid lines', '--editor-grid-color', '#d1c2ae');
    addSlider(dimensions, 'Grid line thickness (X)', '--editor-grid-line-x', -16, 16, 2);
    addSlider(dimensions, 'Grid line thickness (Y)', '--editor-grid-line-y', -16, 16, 2);
    const manualHighlight = addColor(dimensions, 'Highlight border color', '--editor-highlight-color', '#202432');
    const manualDarkHighlight = addColor(dimensions, 'Dark tile highlight color', '--editor-dark-tile-highlight', '#ffffff');
    addToggle(dimensions, 'Automatic highlight colors', 'automaticHighlights', false, (enabled) => {
      document.body.classList.toggle('board-editor-auto-highlights', enabled);
      manualHighlight.disabled = enabled;
      manualDarkHighlight.disabled = enabled;
    });
    addSlider(dimensions, 'Highlight border thickness', '--editor-highlight-width', 0, 12, 1);
    addSlider(dimensions, 'Tile width', '--editor-tile-width', 24, 112, 56);
    addSlider(dimensions, 'Tile height', '--editor-tile-height', 24, 112, 80);
    addSlider(dimensions, 'Tile border radius', '--editor-tile-radius', 0, 56, 9);

    const pictureColorKey = fourthPlayground ? 'showPictureTileFill' : 'showPictureTileColors';
    addToggle(dimensions, 'Show picture tile colors', pictureColorKey, true, (visible) => {
      document.body.classList.toggle('board-editor-picture-tile-colors', visible);
    });
  }

  const hole = addSection('Hole shadow', 'board-editor-dimensions');
  addColor(hole, 'Shadow color', holeColorProperty, '#23190f');
  for (const slider of holeSliders) addSlider(hole, ...slider);

  if (holePlayground) {
    document.body.classList.add('board-editor-picture-tile-colors');
  } else {
    const palette = addSection('Tile colors', 'board-editor-palette');
    addColor(palette, 'Black tile', '--editor-black', specialTiles.black.canvasColor, true);
    addColor(palette, 'Fixed gray tiles', '--editor-gray', specialTiles.fixed.canvasColor, true);
    families.forEach((family, index) => {
      addColor(palette, familyDisplayName(family, index), '--editor-family-' + (index + 1),
        family.tileColor, true, family.canvasHighlight);
    });
  }

  if (window.parent !== window) {
    window.addEventListener('message', (event) => {
      if (event.source === window.parent && event.data?.type === 'triples:restore-editor') {
        restoreAppearance(event.data.snapshot);
      }
    });
  } else {
    try {
      restoreAppearance(localStorage.getItem(storageKey));
    } catch {
      // Use defaults when storage is unavailable.
    }
  }
  mountBoardEditorCanvas(board);
}
