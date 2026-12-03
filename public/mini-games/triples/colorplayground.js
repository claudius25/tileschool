'use strict';

const palette = document.querySelector('#palette');
const swatches = Object.entries(TILE_COLORS);
const columns = 6;
const tileCount = Math.ceil((swatches.length + 8) / columns) * columns;

function showSwatch(tile, text, color) {
  tile.style.setProperty('--swatch', color);
  text.className = 'value';
  text.textContent = color;
}

for (let index = 0; index < tileCount; index++) {
  const tile = document.createElement('div');
  tile.className = 'tile';
  const text = document.createElement('span');
  tile.append(text);

  if (index < swatches.length) {
    const [name, color] = swatches[index];
    tile.title = `${name} ${color}`;
    showSwatch(tile, text, color);
  } else {
    const picker = document.createElement('input');
    picker.type = 'color';
    picker.value = '#d1c2ae';
    picker.setAttribute('aria-label', `Custom color ${index - swatches.length + 1}`);
    text.className = 'add';
    text.textContent = '+';
    text.setAttribute('aria-hidden', 'true');
    picker.addEventListener('input', () => showSwatch(tile, text, picker.value));
    picker.addEventListener('change', () => showSwatch(tile, text, picker.value));
    tile.append(picker);
  }

  palette.append(tile);
}
