'use strict';

function mountBoardEditorCanvas(board) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  canvas.className = 'board-editor-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  board.prepend(canvas);
  board.classList.add('board-editor-canvas-active');

  let frame = null;
  let eyeTimer;
  const eyeStart = performance.now();
  // Time, horizontal gaze, vertical gaze, and eyelid opening.
  const eyePoses = [
    [0, .85, 0, .5],
    [180, .85, 0, 1],
    [450, 0, .7, 1],
    [3750, 0, .7, 1],
    [3900, 0, .7, .07],
    [4070, 0, 0, 1],
    [7350, 0, 0, 1],
    [7550, -.85, 0, 1],
    [8100, -.85, 0, 1],
    [8280, -.85, 0, .5],
    [9000, -.85, 0, .5],
    [9250, .85, 0, .5],
  ];
  function invalidate() {
    frame ??= requestAnimationFrame(paint);
  }

  function loadBoardImage(filename) {
    const image = new Image();
    image.addEventListener('load', invalidate);
    image.src = '../../assets/' + filename;
    return image;
  }
  const mainBoard = document.body.classList.contains('main-canvas-board');
  const blockedSign = mainBoard ? loadBoardImage('xsign.png') : null;
  const gemImage = mainBoard ? loadBoardImage('gem.png') : null;

  function drawContainedImage(image, x, y, width, height) {
    const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
    const imageWidth = image.naturalWidth * scale;
    const imageHeight = image.naturalHeight * scale;
    context.drawImage(image, x + (width - imageWidth) / 2, y + (height - imageHeight) / 2,
      imageWidth, imageHeight);
  }

  function fillTile(x, y, width, height, radius, color) {
    context.beginPath();
    context.roundRect(x, y, width, height, Math.max(0, radius));
    context.fillStyle = color;
    context.fill();
  }

  function drawEyes(size, color, powered, gazeX, gazeY, opening) {
    const radius = size * .12;
    for (const x of [-radius * 1.3, radius * 1.3]) {
      context.save();
      context.translate(x, 0);
      context.scale(1, opening);
      context.beginPath();
      context.ellipse(0, 0, radius, radius * .85, 0, 0, 2 * Math.PI);
      context.fillStyle = powered ? '#ffce62' : '#fff';
      context.fill();
      context.clip();
      context.beginPath();
      context.ellipse(gazeX * radius, gazeY * radius, radius * .69, radius * .58, 0, 0, 2 * Math.PI);
      context.fillStyle = color;
      context.fill();
      context.restore();
    }
  }

  function drawDragCount() {
    if (!drag?.active || drag.preview?.parentElement !== board) return;
    const source = buttons[drag.source];
    const { x, y } = cellCenter(drag.source);
    const radius = Math.max(8, Math.min(source.offsetWidth, source.offsetHeight) * .22);
    const color = getComputedStyle(drag.preview).getPropertyValue('--tile').trim();
    const [red, green, blue] = linearRgb(rgb(color));
    const luminance = .2126 * red + .7152 * green + .0722 * blue;
    context.save();
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
    context.fillStyle = luminance > .18 ? '#000' : '#fff';
    context.font = `700 ${radius * 1.15}px system-ui`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(String(drag.route.length - 1), x, y);
    context.restore();
  }

  function paint(now) {
    frame = null;
    clearTimeout(eyeTimer);
    const bounds = board.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const surface = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const width = Math.ceil(surface.width * ratio);
    const height = Math.ceil(surface.height * ratio);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    context.resetTransform();
    context.clearRect(0, 0, width, height);
    const scaleX = width / surface.width;
    const scaleY = height / surface.height;
    context.setTransform(scaleX, 0, 0, scaleY,
      (bounds.left - surface.left) * scaleX, (bounds.top - surface.top) * scaleY);
    const style = getComputedStyle(board);
    const setting = (key) => style.getPropertyValue('--editor-' + key).trim();
    const gemSquare = gemImage && board.querySelector(':scope > .cell:is(.diamond, .gem-pickup)');
    const poweredEyes = diamondCollected && !gemSquare?.classList.contains('gem-pickup');
    const showPictures = !document.body.classList.contains('board-minimalist');
    const background = setting('background');
    const highlights = parseFloat(setting('highlight-width')) || 0;
    const selectedScale = Number(setting('selected-scale')) || 1;
    const partnerLift = parseFloat(setting('partner-lift')) || 0;
    let hasEyes = false;
    let eyeDelay = 0;
    let gaze = [0, 0, 1];
    if (!reducedMotion.matches) {
      const time = Math.max(0, now - eyeStart) % eyePoses.at(-1)[0];
      const index = eyePoses.findIndex(([end]) => end > time);
      const [start, ...from] = eyePoses[index - 1];
      const [end, ...to] = eyePoses[index];
      const progress = (time - start) / (end - start);
      const eased = progress * progress * (3 - 2 * progress);
      gaze = from.map((value, axis) => value + (to[axis] - value) * eased);
      if (from.every((value, axis) => value === to[axis])) eyeDelay = end - time;
    }
    context.fillStyle = setting('grid-color');
    context.fillRect(0, 0, bounds.width, bounds.height);

    const layers = Array.from(board.querySelectorAll(':scope > :is(.cell, .sliding-tile, .drag-tile, .drag-route)'),
      (element) => {
        const rect = element.getBoundingClientRect();
        const selected = element.getAttribute('aria-pressed') === 'true';
        const depth = element.classList.contains('drag-route') ? -Infinity : rect.top + rect.height / 2;
        return { element, rect, depth, selected, style: getComputedStyle(element) };
      });
    layers.sort((a, b) => a.depth - b.depth || (Number(a.style.zIndex) || 0) - (Number(b.style.zIndex) || 0));
    // Keep cell backgrounds below every tile so rounded corners reveal overlapping tiles.
    for (const { element, rect, style: layerStyle } of layers) {
      if (!element.classList.contains('cell') || !Number(layerStyle.opacity)) continue;
      fillTile(rect.left - bounds.left, rect.top - bounds.top, rect.width, rect.height, 0,
        element.classList.contains('hole') && !blockedSign?.naturalWidth ? '#080a10' : background);
    }

    for (const { element, rect, selected, style: layerStyle } of layers) {
      if (element.classList.contains('drag-route')) {
        for (const segment of element.children) {
          const segmentStyle = getComputedStyle(segment);
          context.save();
          context.translate(segment.offsetLeft, segment.offsetTop);
          const transform = new DOMMatrixReadOnly(segmentStyle.transform);
          context.transform(transform.a, transform.b, transform.c, transform.d, 0, 0);
          fillTile(0, -1.5, segment.offsetWidth, 3, 1.5, segmentStyle.backgroundColor);
          context.restore();
        }
        drawDragCount();
        continue;
      }

      const x = rect.left - bounds.left;
      const y = rect.top - bounds.top;
      const isCell = element.classList.contains('cell');
      if (element.classList.contains('hole') && blockedSign?.naturalWidth) {
        drawContainedImage(blockedSign, x, y, rect.width, rect.height);
      }
      if (!element.matches('.empty, .hole')) {
        const face = isCell ? element.firstElementChild : element;
        const faceStyle = isCell ? getComputedStyle(face) : layerStyle;
        const opacity = Number(layerStyle.opacity) * (isCell ? Number(faceStyle.opacity) : 1);
        const top = face.querySelector('.tile-top');
        if (top && rect.width && rect.height && opacity > 0 && faceStyle.visibility !== 'hidden') {
          const picture = top.querySelector('.editor-tile-picture');
          const diamond = !picture && face.classList.contains('tile-bonding-diamond');
          const round = !picture && face.classList.contains('tile-pair');
          const scaleX = rect.width / element.offsetWidth;
          const scaleY = rect.height / element.offsetHeight;
          const tileWidth = top.offsetWidth;
          const tileHeight = top.offsetHeight;
          const topStyle = getComputedStyle(top);
          const color = topStyle.backgroundColor;
          const radius = round ? tileWidth / 2 : parseFloat(topStyle.borderTopLeftRadius) || 0;
          const hasPicture = showPictures && picture?.complete && picture.naturalWidth;
          const highlight = isCell && element.matches('.partner, .drag-family, .drag-source, [aria-pressed="true"]');

          context.save();
          context.translate(x + rect.width / 2, y + rect.height / 2);
          context.scale(scaleX, scaleY);
          context.globalAlpha = opacity;
          context.filter = layerStyle.filter;
          if (face.classList.contains('diamond-link-right')) {
            fillTile(0, -rect.height * .07, rect.width + Number.parseFloat(setting('grid-line-x')),
              rect.height * .14, 0, color);
          }
          if (face.classList.contains('diamond-link-down')) {
            fillTile(-rect.width * .07, 0, rect.width * .14,
              rect.height + Number.parseFloat(setting('grid-line-y')), 0, color);
          }
          if (selected) {
            context.scale(selectedScale, selectedScale);
          } else if (element.classList.contains('partner')) {
            context.translate(0, -partnerLift);
          }
          if (diamond) context.rotate(Math.PI / 4);
          if (highlight && highlights) {
            context.beginPath();
            context.roundRect(-tileWidth / 2 - highlights, -tileHeight / 2 - highlights,
              tileWidth + 2 * highlights, tileHeight + 2 * highlights, radius + highlights);
            context.roundRect(-tileWidth / 2, -tileHeight / 2, tileWidth, tileHeight, radius);
            context.fillStyle = topStyle.color;
            context.fill('evenodd');
          }
          fillTile(-tileWidth / 2, -tileHeight / 2, tileWidth, tileHeight, radius, color);
          if (!picture && face.classList.contains('black-piece')) {
            hasEyes = true;
            drawEyes(Math.min(tileWidth, tileHeight), color, poweredEyes, ...gaze);
          }
          if (top.classList.contains('editor-merged-tile')) {
            context.filter = layerStyle.filter === 'none' ? 'grayscale(1)' : layerStyle.filter + ' grayscale(1)';
            context.globalAlpha *= .7;
            context.scale(.5, .5);
          }
          if (hasPicture) {
            context.beginPath();
            context.roundRect(-tileWidth / 2, -tileHeight / 2, tileWidth, tileHeight, radius);
            context.clip();
            drawContainedImage(picture, -tileWidth / 2, -tileHeight / 2, tileWidth, tileHeight);
          }
          context.restore();
        }
      }
      if (isCell && element.matches(':focus-visible')) {
        context.strokeStyle = '#fff';
        context.lineWidth = 2;
        context.strokeRect(x + 2, y + 2, rect.width - 4, rect.height - 4);
      }
    }

    if (gemSquare && gemImage.naturalWidth) {
      const rect = gemSquare.getBoundingClientRect();
      const diameter = Math.min(rect.width, rect.height) * .63;
      const centerX = rect.left - bounds.left + rect.width / 2;
      const centerY = rect.top - bounds.top + rect.height / 2;
      fillTile(centerX - diameter / 2, centerY - diameter / 2,
        diameter, diameter, diameter / 2, setting('black'));
      const size = diameter * .74;
      drawContainedImage(gemImage, centerX - size / 2, centerY - size / 2, size, size);
    }

    if (layers.some(({ element }) => element.getAnimations().some(
      (animation) => animation.pending || animation.playState === 'running',
    ))) {
      invalidate();
    }
    if (hasEyes && !reducedMotion.matches) {
      if (eyeDelay > 0) eyeTimer = setTimeout(invalidate, eyeDelay);
      else invalidate();
    }
  }

  const observer = new MutationObserver(invalidate);
  observer.observe(board, { subtree: true, childList: true, attributes: true });
  observer.observe(document.body, { attributes: true });
  new ResizeObserver(invalidate).observe(board);
  board.addEventListener('load', invalidate, true);
  board.addEventListener('focusin', invalidate);
  board.addEventListener('focusout', invalidate);
  window.addEventListener('resize', invalidate);
  reducedMotion.addEventListener('change', invalidate);
  invalidate();
}
