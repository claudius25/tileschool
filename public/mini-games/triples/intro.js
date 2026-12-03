'use strict';

if (!playground) {
  const intro = document.querySelector('.intro');
  const board = intro.querySelector('.intro-board');
  const source = intro.querySelector('#intro-source');
  const target = intro.querySelector('#intro-target');
  const blackTile = intro.querySelector('#intro-black');
  const yellow = intro.querySelector('#intro-yellow');
  const blue = intro.querySelector('#intro-blue');
  const red = intro.querySelector('#intro-red');
  const gesture = intro.querySelector('.intro-gesture');
  const lessonPanel = intro.querySelector('.intro-lesson');
  const skipButton = intro.querySelector('#intro-skip');
  const skipIntroKey = 'triples.skipIntro';
  const skipIntroThreshold = 5;
  const title = intro.querySelector('#intro-title');
  const heart = TRIPLES_SETTINGS.families.find(({ id }) => id === 'group-1');
  const partners = board.querySelectorAll('.intro-partner');
  const solid = { solid: true };
  const practiceTile = (square, tile) => showTileFace(square.firstElementChild, tile, solid);
  practiceTile(source, tiles[heart.id]);
  for (const partner of partners) practiceTile(partner, tiles[heart.id]);
  for (const [square, familyId] of [
    [yellow, 'group-5'], [blue, 'group-6'], [red, 'group-10'],
  ]) {
    practiceTile(square, tiles[familyId]);
  }
  target.disabled = true;

  let drag = null;
  let absorptionMotion;
  let ignoreClick = false;
  let lesson = 1;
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
  function placePracticeTiles({ yellowAt = 4, blueAt = 7, redAt = 2, heartAt, partnerAt, targetAt = 13, blackAt }) {
    const positions = { [yellowAt]: yellow, [blueAt]: blue, [redAt]: red, [targetAt]: target, 12: source };
    const place = (index, tile, label) => {
      positions[index] = tile;
      tile.setAttribute('aria-label', `${label}, row ${Math.floor(index / 4) + 1}, column ${index % 4 + 1}`);
    };
    place(yellowAt, yellow, 'Yellow tile');
    place(blueAt, blue, 'Blue tile');
    place(redAt, red, 'Red tile');
    if (heartAt !== undefined) place(heartAt, partners[0], 'Heart');
    place(partnerAt, partners[1], lesson === 4 ? 'Gray tile' : 'Matching tile');
    if (blackAt !== undefined) place(blackAt, blackTile, 'Black tile');
    const squares = Array.from({ length: 16 }, (_, index) => {
      const square = positions[index] ?? document.createElement('span');
      if (!positions[index]) {
        square.className = 'cell empty';
        square.setAttribute('aria-hidden', 'true');
      }
      square.style.setProperty('--intro-row', Math.floor(index / 4));
      return square;
    });
    board.replaceChildren(...squares, gesture);
  }

  placePracticeTiles({ heartAt: 5, partnerAt: 9 });

  function selectTile(selected) {
    source.setAttribute('aria-pressed', String(selected));
    target.disabled = !selected;
    board.classList.toggle('has-selection', selected);
  }

  async function absorbPracticeTile(gray, destination) {
    if (!reducedMotion.matches) {
      absorptionMotion = animateAbsorbedSlide(gray.firstElementChild, [gray, destination]);
      await absorptionMotion.finished;
      absorptionMotion.cancel();
      absorptionMotion = undefined;
    }
    gray.classList.remove('fixed');
    gray.classList.add('empty');
    practiceTile(gray);
    gray.setAttribute('aria-label', 'Cleared space');
  }

  async function completeMatch(clickEvent, dragPath) {
    const duration = clickEvent || dragPath ? slideDurationMs : 0;
    const path = dragPath ?? (clickEvent
      ? lesson === 3 ? findCornerRoute(3).map((index) => board.children[index]) : [source, target]
      : [target, target]);
    board.classList.add('matched');
    for (const tile of partners) {
      tile.setAttribute('aria-hidden', 'true');
    }
    source.disabled = true;
    source.setAttribute('aria-hidden', 'true');
    target.disabled = true;
    target.classList.remove('empty');
    if (lesson === 4) {
      practiceTile(target, tiles.black);
      target.setAttribute('aria-label', 'Black tile');
      if (clickEvent && !reducedMotion.matches) {
        await animateSlide({ face: makeSlidingFace(tiles.black, solid), path, duration }, board);
      }
      if (intro.hidden) return;
      await absorbPracticeTile(partners[1], target);
    } else {
      target.classList.add('fixed');
      practiceTile(target, tiles.fixed);
      target.setAttribute('aria-label', 'Matched gray tile');
      if (!reducedMotion.matches) {
        const tile = tiles[heart.id];
        const followers = [...partners].map((partner) => ({
          face: makeSlidingFace(tile, solid),
          source: partner,
        }));
        await animateEditorMerge({ face: makeSlidingFace(tile, solid), path, duration }, followers, board, 4);
        if (intro.hidden) return;
      }
    }
    if (lesson === 5) {
      await absorbPracticeTile(target, blackTile);
      if (intro.hidden) return;
    }
    if (lesson === 5) {
      completed = true;
      recordIntroProgress(true);
      skipButton.textContent = 'PLAY';
      skipButton.focus();
    } else {
      await advanceLesson();
    }
  }

  function showCornerLesson() {
    lesson = 2;
    placePracticeTiles({ heartAt: 10, partnerAt: 9 });
    resetLesson('Make an L-shaped match');
  }

  function showRouteLesson() {
    lesson = 3;
    placePracticeTiles({ yellowAt: 9, blueAt: 13, redAt: 14, heartAt: 7, partnerAt: 11, targetAt: 3 });
    board.classList.add('route-lesson');
    resetLesson('Slide around a corner');
  }

  function showAbsorptionLesson() {
    lesson = 4;
    placePracticeTiles({ partnerAt: 9 });
    board.classList.remove('route-lesson');
    board.classList.add('absorption-lesson');
    practiceTile(partners[1], tiles.fixed);
    partners[1].classList.add('intro-gray');
    practiceTile(source, tiles.black);
    source.setAttribute('aria-label', 'Select black tile');
    resetLesson('Absorb a gray tile');
  }

  function showChainLesson() {
    lesson = 5;
    board.classList.remove('absorption-lesson');
    placePracticeTiles({ heartAt: 10, partnerAt: 9, blackAt: 14 });
    partners[1].classList.remove('intro-gray', 'empty');
    practiceTile(partners[1], tiles[heart.id]);
    practiceTile(source, tiles[heart.id]);
    source.setAttribute('aria-label', 'Select bottom-left tile');
    practiceTile(blackTile, tiles.black);
    resetLesson('Match and absorb');
  }

  function resetLesson(heading) {
    for (const tile of partners) tile.removeAttribute('aria-hidden');
    board.classList.remove('matched');
    source.disabled = false;
    source.removeAttribute('aria-hidden');
    source.style.removeProperty('--intro-slide');
    source.style.removeProperty('--intro-rise');
    selectTile(false);
    ignoreClick = false;
    target.classList.remove('fixed');
    target.classList.add('empty');
    showTileFace(target.firstElementChild);
    target.setAttribute('aria-label', 'Move selected tile here');
    title.textContent = heading;
  }

  function canPracticeStep(from, to) {
    if (to < 0 || to >= 16) return false;
    const distance = Math.abs(Math.floor(from / 4) - Math.floor(to / 4)) + Math.abs(from % 4 - to % 4);
    const square = board.children[to];
    return distance === 1 && (square === source || square.classList.contains('empty'));
  }

  function findCornerRoute(destination) {
    return findGridRoute(12, destination, 4, canPracticeStep);
  }

  function trackCornerRoute(event) {
    const { left, top } = board.getBoundingClientRect();
    const x = event.clientX - left - board.clientLeft;
    const y = event.clientY - top - board.clientTop;
    // Check lower rows first because the tiles overlap in that order.
    for (let index = 15; index >= 0; index--) {
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = board.children[index];
      if (x >= offsetLeft && x < offsetLeft + offsetWidth && y >= offsetTop && y < offsetTop + offsetHeight) {
        drag.route = extendGridRoute(drag.route, index, 4, canPracticeStep);
        break;
      }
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
      rise: source.offsetTop - target.offsetTop,
      route: [12],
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
    if (lesson === 3 && event.pointerType !== 'touch') trackCornerRoute(event);
    const slide = lesson === 3 ? dx : Math.min(drag.distance, Math.max(0, dx));
    const rise = lesson === 3 ? dy : Math.max(-drag.rise, Math.min(0, dy));
    source.style.setProperty('--intro-slide', `${slide}px`);
    source.style.setProperty('--intro-rise', `${rise}px`);
  });

  function finishDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const { x, distance, rise, route } = drag;
    drag = null;
    board.classList.remove('practicing');
    const rect = target.getBoundingClientRect();
    const padding = Math.min(TRIPLES_SETTINGS.rules.touchReleasePadding, rect.width / 4);
    const cornerRoute = lesson === 3
      ? event.pointerType === 'touch' ? findCornerRoute(3) : extendGridRoute(route, 3, 4, canPracticeStep)
      : null;
    if (
      event.type === 'pointerup' &&
      (cornerRoute ? ignoreClick && cornerRoute.at(-1) === 3 : event.clientX - x >= distance / 2) &&
      event.clientX >= rect.left - padding && event.clientX <= rect.right + padding &&
      event.clientY >= rect.top - padding && event.clientY <= rect.bottom + padding
    ) {
      source.style.setProperty('--intro-slide', `${distance}px`);
      source.style.setProperty('--intro-rise', `${-rise}px`);
      completeMatch(undefined, cornerRoute?.map((index) => board.children[index]));
    } else {
      source.style.removeProperty('--intro-slide');
      source.style.removeProperty('--intro-rise');
    }
  }

  source.addEventListener('pointerup', finishDrag);
  source.addEventListener('pointercancel', finishDrag);
  source.addEventListener('lostpointercapture', finishDrag);
  window.addEventListener('resize', () => {
    absorptionMotion?.finish();
    if (!drag) return;
    const { id } = drag;
    drag = null;
    ignoreClick = true;
    board.classList.remove('practicing');
    source.style.removeProperty('--intro-slide');
    source.style.removeProperty('--intro-rise');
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
  async function advanceLesson() {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (intro.hidden) return;

    const distance = intro.clientWidth + 24;
    if (!reducedMotion.matches) {
      const exit = lessonPanel.animate(
        [{ translate: '0' }, { translate: `${-distance}px` }],
        { duration: 220, easing: 'ease-in', fill: 'forwards' },
      );
      await exit.finished;
      exit.cancel();
      if (intro.hidden) return;
    }

    if (lesson === 1) showCornerLesson();
    else if (lesson === 2) showRouteLesson();
    else if (lesson === 3) showAbsorptionLesson();
    else showChainLesson();

    if (!reducedMotion.matches) {
      lessonPanel.inert = true;
      await lessonPanel.animate(
        [{ translate: `${distance}px` }, { translate: '0' }],
        { duration: 260, easing: 'ease-out' },
      ).finished;
      lessonPanel.inert = false;
    }
    if (!intro.hidden) title.focus({ preventScroll: true });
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

  let skipIntro = new URLSearchParams(window.location.search).get('skipIntro') === '1';
  if (window.parent === window && !skipIntro) {
    try {
      skipIntro = Number(localStorage.getItem(skipIntroKey)) >= skipIntroThreshold;
    } catch {
      // Show the intro when browser storage is unavailable.
    }
  }

  const navigation = performance.getEntriesByType('navigation')[0];
  function initializeRun(snapshot, appRefreshed = false, records = null) {
    restoreBestMoves(records);
    const freshBoard = appRefreshed || navigation?.type === 'reload';
    const restored = restoreTriplesRun(snapshot, freshBoard);
    if (!restored) renderMoveCount();
    if (restored || skipIntro) {
      openGame(false);
      saveTriplesRun();
    } else {
      intro.hidden = false;
    }
  }

  if (window.parent !== window) {
    window.addEventListener('message', (event) => {
      if (event.source !== window.parent || event.data?.type !== 'triples:restore-run') return;
      initializeRun(event.data.snapshot, event.data.freshBoard === true, event.data.bestMoves);
    });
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
