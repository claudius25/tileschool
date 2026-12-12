'use strict';

function mountCanvasGame(surface) {
  const canvas = document.createElement('canvas');
  const background = document.createElement('canvas');
  const context = canvas.getContext('2d');
  const base = background.getContext('2d');
  if (!context || !base) return null;
  canvas.className = 'board-editor-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const focusStatus = document.createElement('span');
  focusStatus.className = 'canvas-cell-status';
  focusStatus.setAttribute('role', 'status');
  surface.append(canvas, focusStatus);
  surface.tabIndex = 0;

  const images = new Map();
  const openingHoles = new Map();
  let holes = new Set();
  const sampleEyes = createBlackTileEyeAnimation();
  let rect;
  let layout;
  let frame;
  let eyeTimer;
  let dirty = true;
  const highlightedSiblings = [];
  let preview;
  let motion;
  let focusIndex = null;

  function invalidate() {
    frame ??= requestAnimationFrame(paint);
  }

  function invalidateBackground() {
    dirty = true;
    invalidate();
  }

  function refreshBounds() {
    rect = surface.getBoundingClientRect();
  }

  function resize() {
    refreshBounds();
    if (!rect.width || !rect.height) return;
    const style = getComputedStyle(surface);
    const gapX = parseFloat(style.getPropertyValue('--editor-grid-line-x'));
    const gapY = parseFloat(style.getPropertyValue('--editor-grid-line-y'));
    const width = (rect.width - (columns + 1) * gapX) / columns;
    const height = (rect.height - (rows + 1) * gapY) / rows;
    const gutter = 42 + Math.max(width, height) * (Number(style.getPropertyValue('--editor-selected-scale')) - 1) / 2;
    const ratio = window.devicePixelRatio || 1;
    layout = {
      gapX, gapY, width, height, gutter, ratio,
      radius: parseFloat(style.getPropertyValue('--editor-tile-radius')),
      scale: Number(style.getPropertyValue('--editor-selected-scale')),
      partnerScale: Number(style.getPropertyValue('--editor-partner-scale')),
      font: style.getPropertyValue('--score-font-family').trim(),
      holeRadius: parseFloat(style.getPropertyValue('--editor-hole-radius')),
      holeColor: style.getPropertyValue('--editor-hole-shadow-color').trim(),
      holeOpacity: parseFloat(style.getPropertyValue('--editor-hole-shadow-opacity')) / 100,
      holeDepth: parseFloat(style.getPropertyValue('--editor-hole-shadow-depth')),
      holeFloor: parseFloat(style.getPropertyValue('--editor-hole-floor-darkness')) / 100,
      holeBlur: parseFloat(style.getPropertyValue('--editor-hole-shadow-blur')),
      holeBorder: parseFloat(style.getPropertyValue('--editor-hole-border-thickness')),
      holeBorderOpacity: parseFloat(style.getPropertyValue('--editor-hole-border-opacity')) / 100,
    };
    const cssWidth = rect.width + gutter * 2;
    const cssHeight = rect.height + gutter * 2;
    for (const layer of [canvas, background]) {
      layer.width = Math.ceil(cssWidth * ratio);
      layer.height = Math.ceil(cssHeight * ratio);
    }
    Object.assign(canvas.style, {
      inset: -gutter + 'px',
      width: cssWidth + 'px',
      height: cssHeight + 'px',
    });
    invalidateBackground();
  }

  function localPoint(clientX, clientY) {
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function cellRect(index, refresh = false) {
    if (refresh) refreshBounds();
    const { gapX, gapY, width, height } = layout;
    const left = rect.left + gapX + (index % columns) * (width + gapX);
    const top = rect.top + gapY + Math.floor(index / columns) * (height + gapY);
    return { left, top, width, height, right: left + width, bottom: top + height };
  }

  function cellCenter(index) {
    const { left, top, width, height } = cellRect(index);
    return { x: left - rect.left + width / 2, y: top - rect.top + height / 2 };
  }

  function hitTest(clientX, clientY) {
    if (!layout) return null;
    const { x, y } = localPoint(clientX, clientY);
    const { gapX, gapY, width, height } = layout;
    const col = Math.floor((x - gapX) / (width + gapX));
    const row = Math.floor((y - gapY) / (height + gapY));
    if (col < 0 || col >= columns || row < 0 || row >= rows) return null;
    if (x - gapX - col * (width + gapX) > width || y - gapY - row * (height + gapY) > height) return null;
    return row * columns + col;
  }

  function getImage(path) {
    if (!images.has(path)) {
      const image = new Image();
      image.addEventListener('load', invalidateBackground);
      image.src = '../../assets/' + path;
      images.set(path, image);
    }
    const image = images.get(path);
    return image.complete && image.naturalWidth ? image : null;
  }

  function drawImage(ctx, path, width, height, tint, outlined) {
    const image = getImage(path);
    if (!image) return;
    const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;
    drawTileArtwork(ctx, tintTileImage(image, tint), -w / 2, -h / 2, w, h, outlined);
  }

  function drawTile(ctx, tile, label, { x, y }, { scale = 1, alpha = 1, highlight, gaze = [0, 0, 1] } = {}) {
    const { width, height, radius } = layout;
    const style = tiles[tile];
    if (!style || alpha <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.roundRect(-width / 2, -height / 2, width, height, radius);
    ctx.fillStyle = style.canvasColor ?? style.color;
    ctx.fill();
    if (highlight && !linesMode) {
      ctx.strokeStyle = highlight;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    const outlined = linesMode && Boolean(highlight);
    ctx.clip();
    if (style.filledActorPath && getImage(style.filledActorPath)) {
      drawImage(ctx, style.filledActorPath, width, height, undefined, outlined);
    } else if (style.actorPath) {
      drawImage(ctx, style.actorPath, width, height, style.idleTint, outlined);
    }
    const merged = tile === 'fixed' && tiles[label?.mergedFamily];
    if (merged?.actorPath) {
      ctx.filter = 'grayscale(1)';
      ctx.globalAlpha *= .7;
      drawImage(ctx, merged.actorPath, width / 2, height / 2);
    }
    if (tile === 'black') {
      const r = Math.min(width, height) * .12;
      const [gx, gy, opening] = gaze;
      for (const eye of [-r * 1.3, r * 1.3]) {
        ctx.save();
        ctx.scale(1, opening);
        ctx.beginPath();
        ctx.ellipse(eye, 0, r, r * .85, 0, 0, Math.PI * 2);
        ctx.fillStyle = diamondCollected ? '#ffce62' : '#fff';
        ctx.fill();
        ctx.clip();
        ctx.beginPath();
        ctx.ellipse(eye + gx * r, gy * r, r * .69, r * .58, 0, 0, Math.PI * 2);
        ctx.fillStyle = style.canvasColor ?? style.color;
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function tileHighlight(tile) {
    if (tile === 'black') return '#fff';
    return tiles[tile]?.family?.canvasHighlight ?? '#202432';
  }

  function drawHole(ctx, index, depth = 1) {
    const center = cellCenter(index);
    const { width, height, holeRadius, holeFloor, holeColor, holeOpacity, holeDepth,
      holeBlur, holeBorder, holeBorderOpacity } = layout;
    const x = center.x - width / 2;
    const y = center.y - height / 2;
    const band = Math.min(height, holeDepth) * depth;
    const blur = Math.min(height - band, holeBlur * depth);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, holeRadius);
    ctx.clip();
    ctx.fillStyle = `rgb(0 0 0 / ${holeFloor * depth})`;
    ctx.fillRect(x, y + band, width, height - band);
    ctx.globalAlpha = holeOpacity;
    ctx.fillStyle = holeColor;
    ctx.fillRect(x, y, width, band);
    if (blur > 0) {
      const gradient = ctx.createLinearGradient(x, y + band, x, y + band + blur);
      gradient.addColorStop(0, holeColor);
      gradient.addColorStop(1, 'transparent');
      ctx.globalAlpha = holeOpacity * .25;
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y + band, width, blur);
    }
    const border = Math.min(holeBorder, height) * depth;
    ctx.globalAlpha = holeBorderOpacity * depth;
    ctx.fillStyle = holeColor;
    ctx.fillRect(x, y + height - border, width, border);
    ctx.restore();
  }

  function setup(ctx, layer) {
    ctx.resetTransform();
    ctx.clearRect(0, 0, layer.width, layer.height);
    const { ratio, gutter } = layout;
    ctx.setTransform(ratio, 0, 0, ratio, gutter * ratio, gutter * ratio);
  }

  function rebuildBackground() {
    setup(base, background);
    const moving = motion?.hidden;
    const dragging = preview?.unit;
    const selectedTile = cells[selected];
    const draggedTile = cells[dragging?.[0]];
    highlightedSiblings.length = 0;
    cells.forEach((tile, index) => {
      if (moving?.has(index) || dragging?.includes(index) || index === selected || tile === 'black') return;
      if (tile === 'hole') {
        if (!openingHoles.has(index)) drawHole(base, index);
      } else if (tile) {
        if (tile === selectedTile || tile === draggedTile) {
          const highlight = tileHighlight(tile);
          highlightedSiblings.push({ index, tile, highlight });
        } else {
          drawTile(base, tile, tileLabels.get(index), cellCenter(index));
        }
      }
    });
    if (diamondPosition !== null) {
      const { x, y } = cellCenter(diamondPosition);
      base.save();
      base.translate(x, y);
      drawImage(base, 'gem.png', layout.width * .58, layout.width * .58);
      base.restore();
    }
    dirty = false;
  }

  function paintDrag(gaze) {
    const centers = drag.route.map(cellCenter);
    const origin = centers[0];
    const radius = Math.max(8, Math.min(layout.width, layout.height) * .22);
    const color = tiles[cells[drag.source]].canvasColor ?? tiles[cells[drag.source]].color;
    context.save();
    context.strokeStyle = color;
    context.lineWidth = 3;
    context.lineJoin = 'round';
    context.lineCap = 'round';
    context.beginPath();
    context.rect(0, 0, rect.width, rect.height);
    context.moveTo(origin.x + radius, origin.y);
    context.arc(origin.x, origin.y, radius, 0, Math.PI * 2);
    context.clip('evenodd');
    context.beginPath();
    centers.forEach(({ x, y }, index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
    context.stroke();
    context.restore();
    context.save();
    context.beginPath();
    context.arc(origin.x, origin.y, radius - 1, 0, Math.PI * 2);
    context.strokeStyle = color;
    context.lineWidth = 2;
    context.stroke();
    context.fillStyle = '#231815';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = `300 ${radius * 1.15}px ${layout.font}`;
    context.fillText(String(centers.length - 1), origin.x, origin.y);
    context.restore();
    for (const index of preview.unit) {
      const center = cellCenter(index);
      drawTile(context, cells[index], tileLabels.get(index), {
        x: preview.position.x + center.x - origin.x,
        y: preview.position.y + center.y - origin.y,
      }, { gaze });
    }
  }

  function interpolate(from, to, p) {
    return { x: from.x + (to.x - from.x) * p, y: from.y + (to.y - from.y) * p };
  }

  function pathPosition(path, progress) {
    const step = progress * (path.length - 1);
    const index = Math.floor(step);
    return interpolate(path[index], path[Math.min(index + 1, path.length - 1)], step - index);
  }

  function animateMove({ unit, route, releaseOffset, before, labels, mergedGroup = [], captured, capturedLabels, suctionTarget, grayCost }) {
    if (reducedMotion.matches || !layout) return;
    const source = route[0];
    const target = route.at(-1);
    const travel = releaseOffset ? Math.min(150, Math.hypot(releaseOffset.x, releaseOffset.y) * 5)
      : Math.min(700, Math.max(slideDurationMs, (route.length - 1) * 85));
    const travelers = unit.map(index => {
      const destination = translatedCell(index, source, target);
      const end = cellCenter(destination);
      const path = releaseOffset
        ? [{ x: end.x + releaseOffset.x, y: end.y + releaseOffset.y }, end]
        : route.map(waypoint => cellCenter(translatedCell(index, source, waypoint)));
      return { destination, path, tile: before[index], label: labels.get(index) };
    });
    const hidden = new Set([...travelers.map(piece => piece.destination), ...mergedGroup]);
    const gather = mergedGroup.length ? editorMergeGatherMs : 0;
    const fade = mergedGroup.length ? editorMergeFadeMs : 0;
    const absorption = captured.length ? absorbedSlideMs : 0;
    const duration = travel + gather + fade + absorption + (grayCost && captured.length ? absorptionCostMs : 0);

    return new Promise(resolve => {
      const finish = () => {
        motion = null;
        activeEffects.delete(finish);
        invalidateBackground();
        resolve();
      };
      motion = { duration, hidden, finish, draw(elapsed, gaze) {
        const p = travel ? Math.min(1, elapsed / travel) : 1;
        const gathering = gather ? Math.min(1, Math.max(0, (elapsed - travel) / gather)) : 0;
        const fading = fade ? Math.min(1, Math.max(0, (elapsed - travel - gather) / fade)) : 0;
        const center = cellCenter(target);
        for (const { destination, path, tile, label } of travelers) {
          const position = pathPosition(path, 1 - (1 - p) ** 2);
          const merging = mergedGroup.includes(destination);
          drawTile(context, tile, label, merging ? interpolate(position, center, gathering) : position,
            { gaze, alpha: merging ? 1 - fading : 1 });
        }
        for (const index of mergedGroup) {
          if (travelers.some(piece => piece.destination === index)) continue;
          drawTile(context, before[index], labels.get(index), interpolate(cellCenter(index), center, gathering),
            { alpha: 1 - fading, gaze });
        }
        if (fading && !captured.includes(target)) {
          drawTile(context, cells[target], tileLabels.get(target), center, { alpha: fading });
        }
        if (!captured.length) return;
        const sinceMerge = elapsed - travel - gather - fade;
        const black = cellCenter(suctionTarget);
        for (const index of captured) {
          if (index === target && sinceMerge < 0) {
            if (fading) drawTile(context, 'fixed', capturedLabels.get(index), center, { alpha: fading });
            continue;
          }
          const progress = Math.min(1, Math.max(0, sinceMerge / absorption)) ** 2;
          drawTile(context, 'fixed', capturedLabels.get(index), interpolate(cellCenter(index), black, progress),
            { scale: 1 - progress * .65, alpha: 1 - progress });
        }
        if (grayCost && sinceMerge > absorption) {
          const p = Math.min(1, (sinceMerge - absorption) / absorptionCostMs);
          context.save();
          context.globalAlpha = 1 - p;
          context.fillStyle = '#231815';
          context.font = `800 22px ${layout.font}`;
          context.textAlign = 'center';
          context.fillText(`-${grayCost * captured.length}`, black.x, black.y - layout.height / 2 - p * 15);
          context.restore();
        }
      } };
      activeEffects.add(finish);
      invalidateBackground();
    });
  }

  function paint(now) {
    frame = undefined;
    clearTimeout(eyeTimer);
    if (!layout || main.hidden || !cells) return;
    if (motion) {
      motion.start ??= now;
      if (now - motion.start >= motion.duration) motion.finish();
    }
    for (const [index, start] of openingHoles) {
      if (now - start >= 550 || reducedMotion.matches) {
        openingHoles.delete(index);
        dirty = true;
      }
    }
    if (dirty) rebuildBackground();
    context.resetTransform();
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(background, 0, 0);
    const { ratio, gutter } = layout;
    context.setTransform(ratio, 0, 0, ratio, gutter * ratio, gutter * ratio);
    for (const [index, start] of openingHoles) {
      const p = Math.max(0, (now - start) / 550);
      drawHole(context, index, p * p * (3 - 2 * p));
    }
    const { gaze, delay } = sampleEyes(now, reducedMotion.matches);
    const black = cells.indexOf('black');
    if (black >= 0 && black !== resultTileIndex && !motion?.hidden.has(black) && !preview?.unit.includes(black)) {
      drawTile(context, 'black', tileLabels.get(black), cellCenter(black), {
        gaze,
        scale: selected === black ? layout.scale : 1,
        highlight: selected === black ? tileHighlight('black') : undefined,
      });
    }
    for (const { index, tile, highlight } of highlightedSiblings) {
      drawTile(context, tile, tileLabels.get(index), cellCenter(index), { scale: layout.partnerScale, highlight });
    }
    if (selected !== null && selected !== black && !preview?.unit.includes(selected)) {
      const tile = cells[selected];
      drawTile(context, tile, tileLabels.get(selected), cellCenter(selected),
        { scale: layout.scale, highlight: tileHighlight(tile) });
    }
    if (preview) paintDrag(gaze);
    if (motion) motion.draw(now - motion.start, gaze);
    if (focusIndex !== null) {
      const { x, y } = cellCenter(focusIndex);
      context.strokeStyle = '#231815';
      context.lineWidth = 2;
      context.strokeRect(x - layout.width / 2, y - layout.height / 2, layout.width, layout.height);
    }
    const showBlackEyes = black >= 0 && black !== resultTileIndex;
    if (motion || openingHoles.size || (showBlackEyes && !delay && !reducedMotion.matches)) invalidate();
    else if (showBlackEyes && delay > 0) eyeTimer = setTimeout(invalidate, delay);
  }

  function announceFocus() {
    if (focusIndex === null || !cells?.length) return;
    const tile = cells[focusIndex];
    const destination = selected !== null && canSlideTo(selected, focusIndex) &&
      moves + (rules.countDistance ? slideDistance(selected, focusIndex) : 1) <= moveLimit;
    const partner = isMovable(tile) && tile !== 'black' && selected !== null &&
      focusIndex !== selected && cells[selected] === tile;
    const label = cellLabel(focusIndex, destination, partner);
    if (focusStatus.textContent !== label) focusStatus.textContent = label;
  }

  surface.addEventListener('focus', () => {
    if (!surface.matches(':focus-visible')) return;
    focusIndex = selected ?? 0;
    announceFocus();
    invalidate();
  });
  surface.addEventListener('keydown', event => {
    const index = focusIndex ?? selected ?? 0;
    const row = Math.floor(index / columns);
    const col = index % columns;
    const directions = {
      ArrowLeft: col > 0 ? -1 : 0, ArrowRight: col < columns - 1 ? 1 : 0,
      ArrowUp: row > 0 ? -columns : 0, ArrowDown: row < rows - 1 ? columns : 0,
    };
    if (Object.hasOwn(directions, event.key)) {
      focusIndex = index + directions[event.key];
      announceFocus();
      invalidate();
    } else if (event.key === 'Enter' || event.key === ' ') {
      focusIndex = index;
      play(index);
    } else return;
    event.preventDefault();
  });
  surface.addEventListener('blur', () => {
    focusIndex = null;
    focusStatus.textContent = '';
    invalidate();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) motion?.finish();
    invalidate();
  });
  document.fonts.addEventListener('loadingdone', invalidate);
  const observer = new ResizeObserver(resize);
  observer.observe(surface);

  return {
    render(animateNewHoles) {
      const next = new Set(cells.flatMap((tile, index) => tile === 'hole' ? [index] : []));
      for (const index of openingHoles.keys()) {
        if (!animateNewHoles || !next.has(index)) openingHoles.delete(index);
      }
      if (animateNewHoles && !reducedMotion.matches) {
        const now = performance.now();
        for (const index of next) {
          if (!holes.has(index)) openingHoles.set(index, now);
        }
      }
      holes = next;
      if (focusIndex >= columns * rows) focusIndex = 0;
      announceFocus();
      invalidateBackground();
    },
    animateMove, refreshBounds, localPoint, cellRect, cellCenter, hitTest,
    startDrag(unit) {
      preview = { unit, position: cellCenter(unit[0]) };
      invalidateBackground();
    },
    moveDrag(event, offset) {
      const point = localPoint(event.clientX, event.clientY);
      preview.position = { x: point.x + offset.x, y: point.y + offset.y };
      invalidate();
    },
    releaseOffset(target) {
      const center = cellCenter(target);
      return { x: preview.position.x - center.x, y: preview.position.y - center.y };
    },
    endDrag() {
      preview = null;
      invalidateBackground();
    },
  };
}
