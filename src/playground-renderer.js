import {
  AmbientLight, Color, CylinderGeometry, DirectionalLight, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OrthographicCamera, PerspectiveCamera, Plane, PlaneGeometry, Raycaster, Scene, Vector2, Vector3,
  AdditiveBlending, DoubleSide, ShaderMaterial, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const standardShape = { width: 0.92, thickness: 0.92 };
const tileShapes = {
  Fattie: { width: 1.0, thickness: 2.65 },
  Shorty: { width: 0.5, thickness: 0.80 },
  Tallie: { width: 0.32, thickness: 5.4 },
};
const halfTileDepth = 0.23 / 2;

window.createTriplesPlaygroundRenderer = (board, readFrame, reducedMotion) => {
  let renderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.domElement.className = 'playground-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new Scene();
  const radians = Math.PI / 180;
  const cameraSettings = { x: 0, y: 0, z: 0, fov: 0 };
  const raySettings = { y: 0, z: -2 };
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 5000);
  const perspective = new PerspectiveCamera(40, 1, 0.1, 5000);
  const orbitCamera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 5000);
  const orbitPerspective = new PerspectiveCamera(40, 1, 0.1, 5000);
  const controls = new OrbitControls(orbitCamera, renderer.domElement);
  controls.enabled = false;
  const pointer = new Vector2();
  const raycaster = new Raycaster();
  const boardPlane = new Plane(new Vector3(0, 0, 1));
  const projectionPoint = new Vector3();
  controls.enablePan = false;
  controls.minZoom = 0.55;
  controls.maxZoom = 2;
  controls.addEventListener('change', invalidate);
  scene.add(new AmbientLight(0xffffff, 1.65));
  const key = new DirectionalLight(0xfff1dc, 2.2);
  key.position.set(-100, 150, 240);
  scene.add(key);

  const tileGeometry = new RoundedBoxGeometry(1, 1, 0.23, 3, 0.12);
  const rayHeight = 3.3;
  const rayFadeDuration = 280;
  const rayGeometry = new CylinderGeometry(0.51, 0.51, rayHeight, 64, 1, true);
  rayGeometry.rotateX(Math.PI / 2);
  rayGeometry.translate(0, 0, rayHeight / 2);
  const slotMaterial = new MeshBasicMaterial({ color: 0x202432 });
  const cursorMaterial = new MeshBasicMaterial({ color: 0x566681 });
  const holeGeometry = new PlaneGeometry(1.02, 1.02);
  const holeMaterial = new MeshBasicMaterial({ color: 0x010206 });
  const holes = [];
  const riverMaterial = new MeshBasicMaterial({ color: 0x357bab });
  const fenceMaterial = new MeshBasicMaterial({ color: 0xa68461 });
  const blackMarkerMaterial = new MeshBasicMaterial({ color: 0xc1c6d3 });
  const meshMaterials = new Map();
  const slots = [];
  const barriers = [];
  const pieces = new Map();
  const keysInFrame = new Set();
  const rayTime = { value: 0 };

  const dragVisuals = new Group();
  const ghostMaterial = new MeshStandardMaterial({
    transparent: true, opacity: 0.46, depthWrite: false, roughness: 0.35,
    emissiveIntensity: 0.25,
  });
  const ghost = new Mesh(tileGeometry, ghostMaterial);
  ghost.renderOrder = 2;
  const routeMaterial = new MeshBasicMaterial({
    transparent: true, opacity: 0.75, depthWrite: false,
  });
  const routeSegments = [];
  dragVisuals.add(ghost);
  dragVisuals.visible = false;
  scene.add(dragVisuals);
  let request;
  let width;
  let height;
  let disposed = false;
  let travel;
  let previousFrameTime;

  function pieceFor(id, color, black) {
    if (pieces.has(id)) return pieces.get(id);
    if (!meshMaterials.has(color)) {
      meshMaterials.set(color, new MeshStandardMaterial({
        color, roughness: 0.33, metalness: 0.12,
      }));
    }
    const body = new Mesh(tileGeometry, meshMaterials.get(color));
    const rayMaterial = new ShaderMaterial({
      uniforms: { tint: { value: new Color(color) }, time: rayTime, reveal: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 tint;
        uniform float time;
        uniform float reveal;
        varying vec2 vUv;
        void main() {
          float angle = vUv.x * 6.283185307;
          float y = vUv.y;
          float fade = 1.0 - smoothstep(0.0, 1.0, y);
          float streaks = pow(0.5 + 0.5 * sin(angle * 29.0 + sin(angle * 13.0)), 13.0);
          float reach = 0.28 + 0.72 * (0.5 + 0.5 * sin(angle * 17.0));
          float shafts = streaks * (1.0 - smoothstep(0.08, reach, y));
          float phase = fract(y * 1.65 - time * 0.65 + sin(angle * 11.0) * 0.28);
          float pulse = smoothstep(0.18, 0.37, phase) * (1.0 - smoothstep(0.40, 0.83, phase));
          shafts *= 0.55 + pulse * 0.75;
          float foot = exp(-y * 45.0);
          float intensity = fade * (0.15 + shafts * 0.57 + foot * 0.36);
          gl_FragColor = vec4(mix(tint, vec3(1.0), 0.13 + shafts * 0.41 + foot * 0.18), intensity * reveal);
        }
      `,
    });
    const group = new Group();
    const rays = new Mesh(rayGeometry, rayMaterial);
    group.add(body);
    if (black) {
      const marker = new Mesh(tileGeometry, blackMarkerMaterial);
      marker.scale.setScalar(0.13);
      marker.position.set(0, 0.02, 0.13);
      body.add(marker);
    }
    scene.add(group, rays);
    const piece = {
      group, body, rays, rayMaterial, lift: 0,
      spin: { angle: 0, speed: 0, target: 0, timeRemaining: 0, direction: Math.random() < 0.5 ? -1 : 1 },
    };
    pieces.set(id, piece);
    return piece;
  }

  function playView() {
    return cameraSettings.fov ? perspective : camera;
  }

  function configureCamera(resetOrbit) {
    const centerX = width / 2;
    const centerY = -height / 2;
    for (const view of [camera, orbitCamera]) {
      view.left = -centerX;
      view.right = centerX;
      view.top = -centerY;
      view.bottom = centerY;
      view.updateProjectionMatrix();
    }
    for (const view of [perspective, orbitPerspective]) {
      view.aspect = width / height;
      view.fov = Math.max(15, cameraSettings.fov);
      view.updateProjectionMatrix();
    }

    const play = playView();
    const tilt = cameraSettings.x * radians;
    const yaw = cameraSettings.y * radians;
    const distance = cameraSettings.fov ? height / (2 * Math.tan(20 * radians)) + height * 0.15 : 500;
    const horizontal = distance * Math.cos(tilt);
    play.position.set(
      centerX + horizontal * Math.sin(yaw),
      centerY - distance * Math.sin(tilt),
      horizontal * Math.cos(yaw),
    );
    play.lookAt(centerX, centerY, 0);
    play.rotateZ(cameraSettings.z * radians);
    play.updateMatrixWorld();

    const orbit = cameraSettings.fov ? orbitPerspective : orbitCamera;
    if (resetOrbit || controls.object !== orbit) {
      controls.object = orbit;
      orbit.position.copy(play.position);
      orbit.zoom = 0.86;
      orbit.updateProjectionMatrix();
    } else {
      orbit.position.x += centerX - controls.target.x;
      orbit.position.y += centerY - controls.target.y;
    }
    controls.target.set(centerX, centerY, 0);
    controls.update();
  }

  function toBoardPoint(x, y, canvasWidth, canvasHeight, cellSize) {
    if (!width || !height) return { x, y };
    pointer.set(x / canvasWidth * 2 - 1, 1 - y / canvasHeight * 2);
    raycaster.setFromCamera(pointer, playView());
    const depth = -cellSize * 0.45;
    boardPlane.constant = -depth;
    const hit = raycaster.ray.intersectPlane(boardPlane, projectionPoint);
    return hit ? { x: hit.x, y: -hit.y } : { x, y };
  }

  function drawDrag(frame) {
    const drag = frame.drag;
    dragVisuals.visible = Boolean(drag);
    if (!drag) return;

    const { size } = frame.cells[drag.route[0]];
    const { x, y } = drag.position;
    const shape = tileShapes[drag.kind] ?? standardShape;
    const slotTop = -size * 0.45 + halfTileDepth;
    const ghostDepth = slotTop + size * (halfTileDepth * shape.thickness + 0.02);
    ghost.position.set(x, -y, ghostDepth);
    ghost.scale.set(size * shape.width, size * shape.width, size * shape.thickness);
    ghostMaterial.color.set(drag.color);
    ghostMaterial.emissive.set(drag.black ? 0x747c94 : drag.color);

    routeMaterial.color.set(drag.color).lerp(new Color(0xffffff), drag.black ? 0.52 : 0.32);
    const thickness = Math.max(2.5, size * 0.085);
    const routeDepth = -size * 0.45 + halfTileDepth + thickness / 2;
    for (let index = 1; index < drag.route.length; index++) {
      const segmentIndex = index - 1;
      let segment = routeSegments[segmentIndex];
      if (!segment) {
        segment = new Mesh(tileGeometry, routeMaterial);
        routeSegments.push(segment);
        dragVisuals.add(segment);
      }
      const first = frame.cells[drag.route[segmentIndex]];
      const second = frame.cells[drag.route[index]];
      const fromY = -first.y;
      const toY = -second.y;
      const dx = second.x - first.x;
      const dy = toY - fromY;
      segment.visible = true;
      segment.position.set((first.x + second.x) / 2, (fromY + toY) / 2, routeDepth);
      segment.rotation.z = Math.atan2(dy, dx);
      segment.scale.set(Math.hypot(dx, dy) + thickness / 2, thickness, thickness);
    }
    for (let index = drag.route.length - 1; index < routeSegments.length; index++) {
      routeSegments[index].visible = false;
    }
  }

  function advanceRaySpin(spin, elapsed) {
    spin.timeRemaining -= elapsed;
    if (spin.timeRemaining <= 0) {
      spin.target = spin.direction * (0.04 + Math.random() * 0.23);
      spin.timeRemaining = 0.7 + Math.random() * 1.8;
    }
    const easing = 1 - Math.exp(-2.4 * elapsed);
    spin.speed += (spin.target - spin.speed) * easing;
    spin.angle = (spin.angle + spin.speed * elapsed) % (2 * Math.PI);
  }

  function draw(now) {
    request = undefined;
    const elapsed = Math.min(0.05, Math.max(0, (now - (previousFrameTime ?? now)) / 1000));
    previousFrameTime = now;
    const frame = readFrame();
    const rect = board.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    if (rect.width !== width || rect.height !== height) {
      ({ width, height } = rect);
      renderer.setSize(width, height, false);
      configureCamera(false);
    }

    const steps = travel ? travel.route.length - 1 : 0;
    const distance = travel ? Math.min(steps, Math.max(0, (now - travel.start) / travel.stepDuration)) : 0;
    const leg = Math.min(Math.floor(distance), steps - 1);
    const progress = distance - leg;
    keysInFrame.clear();
    const animateRays = !reducedMotion.matches && frame.cells.some((cell) => cell.lit);
    rayTime.value = animateRays ? (now % 120000) / 1000 : 0;
    let animating = animateRays;
    frame.cells.forEach((cell, index) => {
      const { x, y, size } = cell;
      if (!slots[index]) {
        slots[index] = new Mesh(tileGeometry, slotMaterial);
        scene.add(slots[index]);
      }
      const slot = slots[index];
      slot.material = index === frame.cursor ? cursorMaterial : slotMaterial;
      const slotDepth = -size * 0.45;
      slot.position.set(x, -y, slotDepth);
      slot.scale.set(size * 1.02, size * 1.02, 1);
      if (cell.hole) {
        if (!holes[index]) {
          holes[index] = new Mesh(holeGeometry, holeMaterial);
          scene.add(holes[index]);
        }
        holes[index].position.set(x, -y, slotDepth + halfTileDepth + 0.01);
        holes[index].scale.setScalar(size);
      }
      if (holes[index]) holes[index].visible = cell.hole;
      if (!cell.color) return;

      const id = index + ':' + cell.color;
      keysInFrame.add(id);
      const piece = pieceFor(id, cell.color, cell.black);
      const inTransit = index === travel?.route[0];
      const targetLift = cell.raised || inTransit ? size * 0.46 : 0;
      const difference = targetLift - piece.lift;
      if (reducedMotion.matches || Math.abs(difference) < 0.2) piece.lift = targetLift;
      else {
        piece.lift += difference * 0.26;
        animating = true;
      }

      let px = x;
      let py = y;
      if (inTransit) {
        const from = frame.cells[travel.route[leg]];
        const to = frame.cells[travel.route[leg + 1]];
        px = from.x + (to.x - from.x) * progress;
        py = from.y + (to.y - from.y) * progress;
      }
      // The bottom of every resting shape sits on the slot's top surface.
      const slotTop = slotDepth + halfTileDepth;
      const pieceDepth = slotTop + size * halfTileDepth * standardShape.thickness + piece.lift;
      piece.group.position.set(px, -py, pieceDepth);
      piece.group.scale.setScalar(size);
      const shape = tileShapes[cell.kind] ?? standardShape;
      const depthOffset = halfTileDepth * (shape.thickness - standardShape.thickness);
      piece.body.scale.set(shape.width, shape.width, shape.thickness);
      piece.body.position.z = depthOffset;
      piece.rays.visible = cell.lit;
      if (cell.lit) {
        piece.rayStartedAt ??= now;
        const reveal = animateRays ? Math.min(1, (now - piece.rayStartedAt) / rayFadeDuration) : 1;
        piece.rayMaterial.uniforms.reveal.value = reveal * reveal * (3 - 2 * reveal);
      } else {
        piece.rayStartedAt = undefined;
      }
      piece.rays.position.set(x, -y, slotTop);
      piece.rays.scale.setScalar(size);
      piece.rays.rotation.set(0, raySettings.y * radians, raySettings.z * radians, 'ZYX');
      if (cell.lit && animateRays) {
        advanceRaySpin(piece.spin, elapsed);
        piece.rays.rotateZ(piece.spin.angle);
      }
      if (cell.art) {
        if (!piece.art) {
          piece.art = document.createElement('img');
          piece.art.className = 'organ-art playground-art';
          piece.art.alt = '';
          board.append(piece.art);
        }
        const image = '../../assets/triples/organs/' + cell.art.image;
        if (piece.art.getAttribute('src') !== image) piece.art.src = image;
        piece.art.style.width = piece.art.style.height = `${size * shape.width * 0.83}px`;
        const artDepth = slotTop + piece.lift + size * 2 * halfTileDepth * shape.thickness;
        const point = projectionPoint.set(px, -py, artDepth).project(playView());
        piece.art.style.left = `${(point.x + 1) * width / 2}px`;
        piece.art.style.top = `${(1 - point.y) * height / 2}px`;
        piece.art.style.rotate = `${cameraSettings.z}deg`;
      } else if (piece.art) {
        piece.art.remove();
        piece.art = undefined;
      }
    });

    for (const [id, piece] of pieces) {
      if (keysInFrame.has(id)) continue;
      scene.remove(piece.group, piece.rays);
      piece.art?.remove();
      piece.rayMaterial.dispose();
      pieces.delete(id);
    }

    frame.edges.forEach(({ from, to, kind }, index) => {
      if (!barriers[index]) {
        barriers[index] = new Mesh(tileGeometry, riverMaterial);
        scene.add(barriers[index]);
      }
      const first = frame.cells[from];
      const second = frame.cells[to];
      const edge = barriers[index];
      edge.material = kind === 'river' ? riverMaterial : fenceMaterial;
      const pitch = Math.hypot(first.x - second.x, first.y - second.y);
      const gap = pitch - first.size * 1.02;
      const thickness = Math.max(2, gap * 0.62);
      const depth = kind === 'river' ? 1 : first.size * 1.6;
      const slotTop = -first.size * 0.45 + halfTileDepth;
      edge.position.set((first.x + second.x) / 2, -(first.y + second.y) / 2, slotTop + halfTileDepth * depth);
      edge.rotation.z = first.y === second.y ? Math.PI / 2 : 0;
      edge.scale.set(kind === 'fence' ? pitch : first.size * 0.92, thickness, depth);
    });
    drawDrag(frame);
    if (controls.enabled) {
      const roll = cameraSettings.z * radians;
      controls.object.rotateZ(roll);
      renderer.render(scene, controls.object);
      controls.object.rotateZ(-roll);
    } else {
      renderer.render(scene, playView());
    }
    if (travel && distance === steps) {
      const { complete } = travel;
      travel = undefined;
      complete();
    } else if (travel || animating) {
      invalidate();
    }
  }

  function invalidate() {
    if (!disposed && request === undefined) request = requestAnimationFrame(draw);
  }

  function animateRoute(route, complete) {
    if (reducedMotion.matches) {
      complete();
      return;
    }
    travel = {
      route,
      complete,
      start: performance.now(),
      stepDuration: Math.min(105, 850 / (route.length - 1)),
    };
    invalidate();
  }

  function cancelRoute() {
    travel = undefined;
    invalidate();
  }

  function setFreeCamera(enabled) {
    if (disposed) return;
    controls.enabled = enabled;
    board.classList.toggle('playground-orbit', enabled);
    if (enabled && width && height) configureCamera(true);
    invalidate();
  }

  const observer = new ResizeObserver(invalidate);
  renderer.domElement.addEventListener('webglcontextlost', () => {
    disposed = true;
    travel = undefined;
    observer.disconnect();
    controls.dispose();
    if (request !== undefined) cancelAnimationFrame(request);
    renderer.domElement.remove();
    for (const piece of pieces.values()) piece.art?.remove();
    board.classList.remove('playground-3d', 'playground-orbit');
  });
  board.prepend(renderer.domElement);
  board.classList.add('playground-3d');
  observer.observe(board);
  invalidate();
  return {
    invalidate,
    toBoardPoint,
    setRaySettings(settings) {
      Object.assign(raySettings, settings);
      invalidate();
    },
    setCameraSettings(settings) {
      Object.assign(cameraSettings, settings);
      if (width && height) configureCamera(true);
      invalidate();
    },
    setFreeCamera,
    animateRoute,
    cancelRoute,
    get moving() { return travel !== undefined; },
    get active() { return !disposed; },
    get freeCamera() { return !disposed && controls.enabled; },
  };
};
