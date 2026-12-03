'use strict';

function createBlackTileEyeAnimation(random = Math.random) {
  // Gaze offsets are measured in eye radii. Timing values are in milliseconds.
  const directions = [[0, 0], [.85, 0], [0, .7], [-.85, 0], [0, -.55], [.6, .45], [-.6, .45]];
  const glanceTime = 210;
  const minHold = 1000;
  const maxHold = 3200;
  const blinkChance = .55;
  const blinkCloseTime = 95;
  const blinkOpenTime = 145;
  const still = { gaze: [0, 0, 1], delay: 0 };

  let direction = 0;
  let startedAt = -Infinity;
  let poses = [[0, ...directions[direction], 1]];

  return function sampleEyes(now, reduceMotion) {
    if (reduceMotion) return still;

    if (now >= startedAt + poses.at(-1)[0]) {
      const previous = directions[direction];
      direction = (direction + 1 + Math.floor(random() * (directions.length - 1))) % directions.length;
      const next = directions[direction];
      const holdEnd = glanceTime + minHold + random() * (maxHold - minHold);
      startedAt = now;
      poses = [[0, ...previous, 1], [glanceTime, ...next, 1], [holdEnd, ...next, 1]];
      if (random() < blinkChance) {
        poses.push([holdEnd + blinkCloseTime, ...next, .07],
          [holdEnd + blinkCloseTime + blinkOpenTime, ...next, 1]);
      }
    }

    const time = now - startedAt;
    const index = poses.findIndex(([end]) => end > time);
    const [start, ...from] = poses[index - 1];
    const [end, ...to] = poses[index];
    const progress = (time - start) / (end - start);
    const eased = progress * progress * (3 - 2 * progress);
    return {
      gaze: from.map((value, axis) => value + (to[axis] - value) * eased),
      delay: from.every((value, axis) => value === to[axis]) ? end - time : 0,
    };
  };
}
