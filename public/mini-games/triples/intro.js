'use strict';

if (factPlayground) {
  main.hidden = false;
  newBoard();
} else if (!playground) {
  const intro = document.querySelector('.intro');
  const board = intro.querySelector('.intro-board');
  const source = intro.querySelector('#intro-source');
  const target = intro.querySelector('#intro-target');
  const gesture = intro.querySelector('.intro-gesture');
  const skipButton = intro.querySelector('#intro-skip');
  const skipIntroKey = 'triples.skipIntro';
  const skipIntroThreshold = 5;
  const title = intro.querySelector('#intro-title');
  const practiceColumns = 5;
  const practiceCells = practiceColumns ** 2;
  const partners = [...board.querySelectorAll('.intro-partner')];
  const solid = { solid: true };
  const practiceTile = (square, tile) => showTileFace(square.firstElementChild, tile, solid);
  const settledTiles = new Map();
  const blackDestination = 14;
  const lessons = [
    { family: 'group-5', name: 'yellow', source: 16, target: 17, partners: [7, 12], heading: 'Line up three yellow tiles vertically' },
    { family: 'group-6', name: 'blue', source: 20, target: 21, partners: [22, 23], heading: 'Line up three blue tiles horizontally' },
    { family: 'group-4', name: 'green', source: 5, target: 9, partners: [3, 4], heading: 'Make an L shape with the green tiles' },
    { family: 'black', name: 'black', source: 13, target: blackDestination, absorb: 9, heading: 'Move the black tile next to a gray tile' },
    { family: 'lion', name: 'orange', source: 0, target: 19, partners: [23, 24], winding: true, autoAbsorb: true, heading: 'Join the orange tiles next to the black tile' },
  ];

  let drag = null;
  let ignoreClick = false;
  let lessonIndex = 0;
  let completed = false;
  let cornerTaps = 0;
  let firstCornerTap = 0;

  document.addEventListener('pointerup', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    if (event.clientX < 0 || event.clientX > 44 || event.clientY < 0 || event.clientY > 44) {
      cornerTaps = 0;
      return;
    }
    if (cornerTaps === 0 || event.timeStamp - firstCornerTap > 1200) {
      firstCornerTap = event.timeStamp;
      cornerTaps = 0;
    }
    if (++cornerTaps !== 3) return;
    cornerTaps = 0;

    if (window.parent !== window) {
      window.parent.postMessage('triples:reset-storage', '*');
      return;
    }
    try {
      localStorage.removeItem(skipIntroKey);
      sessionStorage.removeItem(triplesRunKey);
      const url = new URL(window.location.href);
      url.searchParams.delete('skipIntro');
      window.location.replace(url.href);
    } catch {
      // Storage may be disabled for this page.
    }
  });
  function positionLabel(label, index) {
    return `${label}, row ${Math.floor(index / practiceColumns) + 1}, column ${index % practiceColumns + 1}`;
  }

  function showLesson() {
    const lesson = lessons[lessonIndex];
    const positions = new Map(settledTiles);
    positions.set(lesson.source, source);
    positions.set(lesson.target, target);
    source.setAttribute('aria-label', positionLabel(`Select ${lesson.name} tile`, lesson.source));
    const tile = tiles[lesson.family];
    practiceTile(source, tile);
    const appearing = [source];
    lesson.partners?.forEach((index, partnerIndex) => {
      const partner = partners[partnerIndex];
      positions.set(index, partner);
      partner.setAttribute('aria-label', positionLabel(`${lesson.name} tile`, index));
      partner.removeAttribute('aria-hidden');
      practiceTile(partner, tile);
      appearing.push(partner);
    });

    const squares = Array.from({ length: practiceCells }, (_, index) => {
      const square = positions.get(index) ?? document.createElement('span');
      if (!positions.has(index)) {
        square.className = 'cell empty';
        square.setAttribute('aria-hidden', 'true');
      }
      square.style.setProperty('--intro-row', Math.floor(index / practiceColumns));
      return square;
    });
    gesture.style.gridArea = `${Math.floor(lesson.source / practiceColumns) + 1} / ${lesson.source % practiceColumns + 1} / span 1 / span 1`;
    gesture.style.setProperty('--intro-slide-steps', lesson.target % practiceColumns - lesson.source % practiceColumns);
    board.replaceChildren(...squares, gesture);
    board.classList.remove('matched');
    board.classList.toggle('route-lesson', Boolean(lesson.winding));
    source.disabled = false;
    source.removeAttribute('aria-hidden');
    clearDragOffset();
    selectTile(false);
    ignoreClick = false;
    target.classList.remove('fixed');
    target.classList.add('empty');
    practiceTile(target);
    target.setAttribute('aria-label', 'Move selected tile here');
    title.textContent = lesson.heading;
    if (!reducedMotion.matches) {
      for (const square of appearing) {
        square.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 850, easing: 'ease-out' });
      }
    }
  }

  function selectTile(selected) {
    source.setAttribute('aria-pressed', String(selected));
    target.disabled = !selected;
    board.classList.toggle('has-selection', selected);
  }

  function clearDragOffset() {
    source.style.removeProperty('--intro-slide');
    source.style.removeProperty('--intro-rise');
  }

  function canPracticeStep(from, to) {
    return to >= 0 && to < practiceCells && adjacent(from, to, practiceColumns) &&
      (board.children[to] === source || board.children[to].classList.contains('empty'));
  }

  function trackPracticeRoute(event) {
    const rect = board.getBoundingClientRect();
    const x = event.clientX - rect.left - board.clientLeft;
    const y = event.clientY - rect.top - board.clientTop;
    for (let index = practiceCells - 1; index >= 0; index--) {
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = board.children[index];
      if (x >= offsetLeft && x < offsetLeft + offsetWidth && y >= offsetTop && y < offsetTop + offsetHeight) {
        drag.route = extendGridRoute(drag.route, index, practiceColumns, canPracticeStep);
        return;
      }
    }
  }

  async function absorbPracticeTile(gray, destination) {
    if (!reducedMotion.matches) {
      const motion = animateAbsorbedSlide(gray.firstElementChild, [gray, destination]);
      await motion.finished;
      motion.cancel();
    }
    gray.classList.remove('fixed');
    gray.classList.add('empty');
    practiceTile(gray);
    gray.setAttribute('aria-hidden', 'true');
  }

  async function advanceLesson(index, tile, label) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    if (intro.hidden) return;
    const settled = document.createElement('span');
    settled.className = 'cell fixed';
    settled.setAttribute('role', 'img');
    settled.setAttribute('aria-label', positionLabel(label, index));
    const face = document.createElement('span');
    face.className = 'tile-face';
    settled.append(face);
    practiceTile(settled, tile);
    settledTiles.set(index, settled);
    lessonIndex++;
    showLesson();
    title.focus({ preventScroll: true });
  }

  async function completeMatch(clickEvent) {
    const lesson = lessons[lessonIndex];
    const tile = tiles[lesson.family];
    const route = clickEvent && lesson.winding
      ? findGridRoute(lesson.source, lesson.target, practiceColumns, canPracticeStep)
      : null;
    const path = route ? route.map((index) => board.children[index]) : clickEvent ? [source, target] : [target, target];
    const duration = route ? (route.length - 1) * 90 : clickEvent ? slideDurationMs : 0;
    board.classList.add('matched');
    source.disabled = true;
    source.setAttribute('aria-hidden', 'true');
    target.disabled = true;
    target.classList.remove('empty');

    if (lesson.absorb !== undefined) {
      const gray = settledTiles.get(lesson.absorb);
      practiceTile(target, tile);
      target.setAttribute('aria-label', 'Black tile');
      if (!reducedMotion.matches) {
        if (clickEvent) await animateSlide({ face: makeSlidingFace(tile, solid), path, duration }, board);
      }
      if (intro.hidden) return;
      await absorbPracticeTile(gray, target);
      settledTiles.delete(lesson.absorb);
      await advanceLesson(lesson.target, tile, 'Black tile');
      return;
    }

    target.classList.add('fixed');
    practiceTile(target, tiles.fixed);
    target.setAttribute('aria-label', 'Matched gray tile');
    for (const partner of partners) partner.setAttribute('aria-hidden', 'true');
    if (!reducedMotion.matches) {
      const followers = partners.map((partner) => ({ face: makeSlidingFace(tile, solid), source: partner }));
      await animateEditorMerge({ face: makeSlidingFace(tile, solid), path, duration }, followers, board, practiceColumns);
    }
    if (intro.hidden) return;
    if (lesson.autoAbsorb) {
      await absorbPracticeTile(target, settledTiles.get(blackDestination));
      if (intro.hidden) return;
      completed = true;
      recordIntroProgress(true);
      skipButton.textContent = 'PLAY';
      skipButton.focus({ preventScroll: true });
    } else {
      await advanceLesson(lesson.target, tiles.fixed, 'Matched gray tile');
    }
  }

  source.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    ignoreClick = false;
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      distance: target.offsetLeft - source.offsetLeft,
      route: [lessons[lessonIndex].source],
    };
    source.setPointerCapture(event.pointerId);
  });

  source.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.hypot(dx, dy) >= TRIPLES_SETTINGS.rules.dragThreshold) {
      ignoreClick = true;
      board.classList.add('practicing');
    }
    if (!ignoreClick) return;
    const { winding } = lessons[lessonIndex];
    if (winding && event.pointerType !== 'touch') trackPracticeRoute(event);
    const slide = winding ? dx : Math.min(drag.distance, Math.max(0, dx));
    source.style.setProperty('--intro-slide', `${slide}px`);
    if (winding) source.style.setProperty('--intro-rise', `${dy}px`);
  });

  function finishDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const { x, distance, route } = drag;
    drag = null;
    board.classList.remove('practicing');
    const rect = target.getBoundingClientRect();
    const padding = Math.min(TRIPLES_SETTINGS.rules.touchReleasePadding, rect.width / 4);
    const lesson = lessons[lessonIndex];
    const dropRoute = lesson.winding
      ? event.pointerType === 'touch'
        ? findGridRoute(lesson.source, lesson.target, practiceColumns, canPracticeStep)
        : extendGridRoute(route, lesson.target, practiceColumns, canPracticeStep)
      : null;
    if (
      event.type === 'pointerup' && ignoreClick &&
      (dropRoute ? dropRoute.at(-1) === lesson.target : event.clientX - x >= distance / 2) &&
      event.clientX >= rect.left - padding && event.clientX <= rect.right + padding &&
      event.clientY >= rect.top - padding && event.clientY <= rect.bottom + padding
    ) {
      completeMatch();
    } else {
      clearDragOffset();
    }
  }

  source.addEventListener('pointerup', finishDrag);
  source.addEventListener('pointercancel', finishDrag);
  source.addEventListener('lostpointercapture', finishDrag);
  window.addEventListener('resize', () => {
    if (!drag) return;
    const { id } = drag;
    drag = null;
    ignoreClick = true;
    board.classList.remove('practicing');
    clearDragOffset();
    if (source.hasPointerCapture(id)) source.releasePointerCapture(id);
  });
  source.addEventListener('click', (event) => {
    if (!ignoreClick || event.detail === 0) {
      const selected = source.getAttribute('aria-pressed') !== 'true';
      selectTile(selected);
      if (selected && event.detail === 0) target.focus();
    }
  });
  target.addEventListener('click', completeMatch);
  function openGame(focusPlay = true) {
    intro.hidden = true;
    document.querySelector('main').hidden = false;
    if (focusPlay) {
      saveTriplesRun();
      document.querySelector('#settings-open').focus();
    }
  }
  function recordIntroProgress(finished = false) {
    if (window.parent !== window) {
      window.parent.postMessage(finished ? 'triples:complete-intro' : 'triples:skip-intro', '*');
    } else {
      try {
        const count = Number(localStorage.getItem(skipIntroKey)) || 0;
        const nextCount = finished ? skipIntroThreshold : Math.min(count + 1, skipIntroThreshold);
        localStorage.setItem(skipIntroKey, String(nextCount));
      } catch {
        // The game still opens when browser storage is unavailable.
      }
    }
  }

  skipButton.addEventListener('click', () => {
    if (!completed) recordIntroProgress();
    openGame();
  });

  let skipIntro = canvasPlayground || new URLSearchParams(window.location.search).get('skipIntro') === '1';
  if (window.parent === window && !skipIntro) {
    try {
      skipIntro = Number(localStorage.getItem(skipIntroKey)) >= skipIntroThreshold;
    } catch {
      // Show the intro when browser storage is unavailable.
    }
  }

  const navigation = performance.getEntriesByType('navigation')[0];
  function initializeRun(snapshot, appRefreshed = false, records = null, domain = null) {
    restoreBestMoves(records);
    const freshBoard = appRefreshed || navigation?.type === 'reload';
    const requestedDomain = freshBoard && Object.hasOwn(colorsByDomain, domain) ? domain : null;
    const restored = restoreTriplesRun(snapshot, freshBoard, requestedDomain);
    if (!restored) {
      const startDomain = requestedDomain ?? 'animals';
      newBoard(difficultyProfiles[difficulty.initialIndex], startDomain);
    }
    if (restored || skipIntro) {
      openGame(false);
      saveTriplesRun();
    } else {
      intro.hidden = false;
      showLesson();
    }
  }

  if (window.parent !== window) {
    window.addEventListener('message', (event) => {
      if (event.source !== window.parent || event.data?.type !== 'triples:restore-run') return;
      initializeRun(event.data.snapshot, event.data.freshBoard === true, event.data.bestMoves, event.data.domain);
    });
    window.parent.postMessage('triples:ready', '*');
  } else {
    let snapshot = null;
    let records = null;
    try {
      snapshot = sessionStorage.getItem(triplesRunKey);
    } catch {
      // Storage may be disabled for this page.
    }
    try {
      records = localStorage.getItem(bestMovesKey);
    } catch {
      // Play remains available without saved records.
    }
    initializeRun(snapshot, false, records);
  }
}
