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
  const holeOpenTimes = new WeakMap();
  const filledPictures = new Map();
  const holeSinkDuration = 550;
  const holeReplayDelay = 2000;
  let holeReplayTimer;
  const sampleEyes = createBlackTileEyeAnimation();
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
  const gemImage = mainBoard ? loadBoardImage('gem.png') : null;

  function drawContainedImage(image, x, y, width, height, tint, outlined) {
    const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
    const imageWidth = image.naturalWidth * scale;
    const imageHeight = image.naturalHeight * scale;
    drawTileArtwork(context, tintTileImage(image, tint), x + (width - imageWidth) / 2, y + (height - imageHeight) / 2,
      imageWidth, imageHeight, outlined);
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

  function drawRouteWithCount(trail, boardStyle) {
    if (!drag?.active || drag.preview?.parentElement !== board) return;
    const source = buttons[drag.source];
    const { x, y } = cellCenter(drag.source);
    const radius = Math.max(8, Math.min(source.offsetWidth, source.offsetHeight) * .22);
    const color = getComputedStyle(drag.preview).getPropertyValue('--tile').trim();
    const borderWidth = 2;
    context.save();
    // Keep the route line out of the marker's transparent center.
    context.beginPath();
    context.rect(0, 0, board.offsetWidth, board.offsetHeight);
    context.moveTo(x + radius, y);
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.clip('evenodd');
    for (const segment of trail.children) {
      const segmentStyle = getComputedStyle(segment);
      context.save();
      context.translate(segment.offsetLeft, segment.offsetTop);
      const transform = new DOMMatrixReadOnly(segmentStyle.transform);
      context.transform(transform.a, transform.b, transform.c, transform.d, 0, 0);
      fillTile(0, -1.5, segment.offsetWidth, 3, 1.5, color);
      context.restore();
    }
    context.restore();

    const fontWeight = boardStyle.getPropertyValue('--score-font-weight').trim();
    const fontFamily = boardStyle.getPropertyValue('--score-font-family').trim();
    context.save();
    context.beginPath();
    context.arc(x, y, radius - borderWidth / 2, 0, Math.PI * 2);
    context.strokeStyle = color;
    context.lineWidth = borderWidth;
    context.stroke();
    context.fillStyle = '#231815';
    context.font = `${fontWeight} ${radius * 1.15}px ${fontFamily}`;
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
    const background = setting('background');
    const holeShadowColor = setting('hole-shadow-color');
    const holeShadowOpacity = parseFloat(setting('hole-shadow-opacity')) / 100;
    const holeShadowDepth = parseFloat(setting('hole-shadow-depth'));
    const holeShadowBlur = parseFloat(setting('hole-shadow-blur'));
    const holeFloorDarkness = parseFloat(setting('hole-floor-darkness')) / 100;
    const holeBorderThickness = parseFloat(setting('hole-border-thickness'));
    const holeBorderOpacity = parseFloat(setting('hole-border-opacity')) / 100;
    const holeRadius = parseFloat(setting('hole-radius'));
    const rowOverlap = Math.max(0, -parseFloat(setting('grid-line-y')));
    const highlights = parseFloat(setting('highlight-width')) || 0;
    const selectedScale = Number(setting('selected-scale')) || 1;
    const partnerScale = Number(setting('partner-scale')) || 1;
    let hasEyes = false;
    const { gaze, delay: eyeDelay } = sampleEyes(now, reducedMotion.matches);
    context.fillStyle = setting('grid-color');
    context.fillRect(0, 0, bounds.width, bounds.height);

    const layers = Array.from(board.querySelectorAll(':scope > :is(.cell, .sliding-tile, .drag-tile, .drag-route)'),
      (element) => {
        const rect = element.getBoundingClientRect();
        const selected = element.getAttribute('aria-pressed') === 'true' ||
          (holePlayground && element.classList.contains('drag-tile'));
        const partner = element.matches('.cell:is(.partner, .drag-family)');
        const layer = selected ? 3 : element.classList.contains('drag-tile') ? 2 : partner ? 1 : 0;
        const depth = element.classList.contains('drag-route') ? -Infinity : rect.top + rect.height / 2;
        return { element, rect, depth, selected, partner, layer, style: getComputedStyle(element) };
      });
    layers.sort((a, b) =>
      a.layer - b.layer ||
      a.depth - b.depth ||
      (Number(a.style.zIndex) || 0) - (Number(b.style.zIndex) || 0),
    );
    // Keep cell backgrounds below every tile so rounded corners reveal overlapping tiles.
    for (const { element, rect, style: layerStyle } of layers) {
      if (!element.classList.contains('cell') || !Number(layerStyle.opacity)) continue;
      const x = rect.left - bounds.left;
      const y = rect.top - bounds.top;
      fillTile(x, y, rect.width, rect.height, 0, background);
    }

    const holeRects = new Map(layers
      .filter(({ element, rect, style }) =>
        element.classList.contains('hole') && rect.width && rect.height && Number(style.opacity))
      .map(({ element, rect }) => [element, rect]));
    const holeRuns = new Map();
    const holeProgress = (button) => {
      const start = holeOpenTimes.get(button);
      if (start === undefined || reducedMotion.matches) return 1;
      return Math.min(1, Math.max(0, (now - start) / holeSinkDuration));
    };
    for (let index = 0; index < buttons.length; index++) {
      const rect = holeRects.get(buttons[index]);
      if (!rect) continue;
      const start = index;
      const rowEnd = index + columns - index % columns;
      let progress = holeProgress(buttons[index]);
      while (index + 1 < rowEnd && holeRects.has(buttons[index + 1])) {
        index++;
        progress = Math.min(progress, holeProgress(buttons[index]));
      }
      holeRuns.set(start, { rect, right: holeRects.get(buttons[index]).right, length: index - start + 1, progress });
    }

    for (const [index, { rect, right, length, progress: initialProgress }] of holeRuns) {
      let bottom = rect.bottom;
      let progress = initialProgress;
      let nextRow = index + columns;
      for (; holeRuns.get(nextRow)?.length === length; nextRow += columns) {
        const run = holeRuns.get(nextRow);
        bottom = run.rect.bottom;
        progress = Math.min(progress, run.progress);
        holeRuns.delete(nextRow);
      }
      const lowerRun = holeRuns.get(nextRow);
      const step = lowerRun && lowerRun.length < length
        ? { x: lowerRun.right - bounds.left, y: bottom - bounds.top }
        : null;
      if (step) {
        bottom = lowerRun.rect.bottom;
        progress = Math.min(progress, lowerRun.progress);
        holeRuns.delete(nextRow);
      }
      if (progress < 1 && holeReplayTimer === undefined) invalidate();
      const depth = progress * progress * (3 - 2 * progress);
      const x = rect.left - bounds.left;
      const y = rect.top - bounds.top;
      const width = right - rect.left;
      const height = bottom - rect.top - rowOverlap;
      if (height <= 0) continue;
      const top = y + rowOverlap;
      const bottomY = top + height;
      context.beginPath();
      if (step) {
        const rightX = x + width;
        const radius = Math.max(0, Math.min(holeRadius, (step.x - x) / 2,
          (rightX - step.x) / 2, (step.y - top) / 2, (bottomY - step.y) / 2));
        context.moveTo(x, top + radius);
        context.arcTo(x, top, rightX, top, radius);
        context.arcTo(rightX, top, rightX, step.y, radius);
        context.arcTo(rightX, step.y, step.x, step.y, radius);
        context.arcTo(step.x, step.y, step.x, bottomY, radius);
        context.arcTo(step.x, bottomY, x, bottomY, radius);
        context.arcTo(x, bottomY, x, top, radius);
        context.closePath();
      } else {
        context.roundRect(x, top, width, height, holeRadius);
      }
      context.save();
      context.clip();
      context.fillStyle = background;
      context.fillRect(x, top, width, height);
      const bandHeight = Math.min(holeShadowDepth, height) * depth;
      const bandBottom = top + bandHeight;
      context.fillStyle = '#000';
      context.globalAlpha = holeFloorDarkness * depth;
      context.fillRect(x, bandBottom, width, height - bandHeight);

      context.fillStyle = holeShadowColor;
      context.globalAlpha = holeShadowOpacity;
      context.fillRect(x, top, width, bandHeight);

      const fadeHeight = Math.min(holeShadowBlur * depth, height - bandHeight);
      if (fadeHeight > 0) {
        const fade = context.createLinearGradient(x, bandBottom, x, bandBottom + fadeHeight);
        fade.addColorStop(0, holeShadowColor);
        fade.addColorStop(1, 'transparent');
        context.fillStyle = fade;
        context.globalAlpha = holeShadowOpacity * .25;
        context.fillRect(x, bandBottom, width, fadeHeight);
      }
      context.fillStyle = holeShadowColor;
      context.globalAlpha = holeBorderOpacity * depth;
      const thickness = Math.min(holeBorderThickness, height) * depth;
      if (step) {
        context.fillRect(step.x, step.y - thickness, x + width - step.x, thickness);
      }
      context.fillRect(x, bottomY - thickness, step ? step.x - x : width, thickness);
      context.restore();
    }

    for (const { element, rect, selected, partner, style: layerStyle } of layers) {
      if (element.classList.contains('drag-route')) {
        drawRouteWithCount(element, style);
        continue;
      }

      const x = rect.left - bounds.left;
      const y = rect.top - bounds.top;
      const isCell = element.classList.contains('cell');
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
          const highlight = isCell && element.matches('.partner, .drag-family, .drag-source, [aria-pressed="true"]');
          const filledPath = picture?.dataset.filledPath;
          if (filledPath && !filledPictures.has(filledPath)) {
            filledPictures.set(filledPath, loadBoardImage(filledPath));
          }
          const filled = filledPictures.get(filledPath);
          const artwork = filled?.complete && filled.naturalWidth ? filled : picture;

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
          } else if (partner) {
            context.scale(partnerScale, partnerScale);
          }
          if (diamond) context.rotate(Math.PI / 4);
          if (highlight && highlights && !linesMode) {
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
          if (artwork?.complete && artwork.naturalWidth) {
            context.beginPath();
            context.roundRect(-tileWidth / 2, -tileHeight / 2, tileWidth, tileHeight, radius);
            context.clip();
            drawContainedImage(artwork, -tileWidth / 2, -tileHeight / 2, tileWidth, tileHeight,
              artwork === picture ? picture.dataset.idleTint : undefined, linesMode && highlight);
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
  board.addEventListener('hole-open', (event) => {
    holeOpenTimes.set(event.target, performance.now());
    invalidate();
  });
  board.addEventListener('replay-holes', () => {
    clearTimeout(holeReplayTimer);
    const holes = buttons.filter((button) => button.classList.contains('hole'));
    for (const button of holes) holeOpenTimes.set(button, Infinity);
    holeReplayTimer = setTimeout(() => {
      holeReplayTimer = undefined;
      const start = performance.now();
      for (const button of holes) holeOpenTimes.set(button, start);
      invalidate();
    }, holeReplayDelay);
    invalidate();
  });
  board.addEventListener('load', invalidate, true);
  board.addEventListener('focusin', invalidate);
  board.addEventListener('focusout', invalidate);
  document.fonts.addEventListener('loadingdone', invalidate);
  window.addEventListener('resize', invalidate);
  reducedMotion.addEventListener('change', invalidate);
  invalidate();
}
