/* ============================================================
   JAYAKUMAR SADHASIVAM — 3D WebGL Scene & Interactive 3D Depth
   Three.js procedural 3D models + scroll choreography + 3D card tilt
   ============================================================ */

import * as THREE from 'three';

const COLORS = {
  bg: 0x060a14,
  accent: 0x00e5bf,
  indigo: 0x818cf8,
  gold: 0xf5c542,
  border: 0x243054,
};

const MODES = [
  { id: 'core', label: 'Cyber Core' },
  { id: 'lattice', label: 'Neural Lattice' },
  { id: 'knot', label: 'Torus Knot' },
];

/**
 * Initialize the 3D WebGL backdrop scene and HUD controls.
 */
function initScene3D() {
  const canvas = document.getElementById('scene3d');
  const hud = document.getElementById('scene3dHud');
  const toggleBtn = document.getElementById('scene3dToggle');
  const toggleLabel = document.getElementById('scene3dToggleLabel');
  const toggleIcon = document.getElementById('scene3dToggleIcon');
  const modeBtn = document.getElementById('scene3dMode');
  const modeLabel = document.getElementById('scene3dModeLabel');

  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    canvas.style.display = 'none';
    if (hud) hud.style.display = 'none';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(COLORS.bg, 0.042);

  const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 12);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambientLight);

  const keyLight = new THREE.PointLight(COLORS.accent, 2.6, 40);
  keyLight.position.set(6, 5, 8);
  scene.add(keyLight);

  const fillLight = new THREE.PointLight(COLORS.indigo, 2.0, 40);
  fillLight.position.set(-7, -4, 6);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(COLORS.gold, 1.4, 35);
  rimLight.position.set(0, 8, -6);
  scene.add(rimLight);

  // Root group driven by scroll + pointer parallax
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  // Build the 3 switchable 3D models
  const models = {
    core: buildCyberCore(),
    lattice: buildNeuralLattice(),
    knot: buildTorusKnot(),
  };

  Object.values(models).forEach((group, idx) => {
    group.visible = idx === 0;
    stageGroup.add(group);
  });

  // Ambient 3D particle starfield
  const particleField = buildParticleField(420);
  scene.add(particleField);

  // State
  let modeIndex = 0;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isUserPaused = reducedMotionQuery.matches;
  let isOffscreen = false;
  let rafId = null;

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const scrollState = { progress: 0, targetProgress: 0 };

  function updateToggleUI() {
    if (!toggleBtn || !toggleLabel || !toggleIcon) return;
    if (isUserPaused) {
      toggleLabel.textContent = 'Play 3D';
      toggleBtn.setAttribute('aria-label', 'Play 3D animation');
      toggleIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
    } else {
      toggleLabel.textContent = 'Pause 3D';
      toggleBtn.setAttribute('aria-label', 'Pause 3D animation');
      toggleIcon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';
    }
  }

  function switchMode() {
    const prevKey = MODES[modeIndex].id;
    models[prevKey].visible = false;
    modeIndex = (modeIndex + 1) % MODES.length;
    const next = MODES[modeIndex];
    models[next.id].visible = true;
    if (modeLabel) modeLabel.textContent = next.label;
    renderFrame(performance.now() * 0.001, true);
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      isUserPaused = !isUserPaused;
      updateToggleUI();
      syncAnimationLoop();
    });
  }

  if (modeBtn) {
    modeBtn.addEventListener('click', switchMode);
  }

  updateToggleUI();

  // Pointer & Scroll listeners (passive)
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );

  function updateScrollTarget() {
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    scrollState.targetProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    if (isUserPaused) {
      renderFrame(0, true);
    }
  }

  window.addEventListener('scroll', updateScrollTarget, { passive: true });
  updateScrollTarget();

  // Resize handler
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderFrame(performance.now() * 0.001, true);
  });

  // Pause background WebGL rendering when hidden or off-screen
  document.addEventListener('visibilitychange', () => {
    syncAnimationLoop();
  });

  if ('contentVisibility' in document.documentElement.style) {
    canvas.addEventListener('contentvisibilityautostatechange', (event) => {
      isOffscreen = Boolean(event.skipped);
      syncAnimationLoop();
    });
  } else if ('IntersectionObserver' in window) {
    const visObserver = new IntersectionObserver((entries) => {
      isOffscreen = !entries[0].isIntersecting;
      syncAnimationLoop();
    });
    visObserver.observe(canvas);
  }

  reducedMotionQuery.addEventListener('change', (e) => {
    isUserPaused = e.matches;
    updateToggleUI();
    syncAnimationLoop();
  });

  function renderFrame(timeSec, immediate = false) {
    const lerpFactor = immediate ? 1 : 0.06;
    pointer.x += (pointer.targetX - pointer.x) * lerpFactor;
    pointer.y += (pointer.targetY - pointer.y) * lerpFactor;
    scrollState.progress += (scrollState.targetProgress - scrollState.progress) * lerpFactor;

    const p = scrollState.progress;
    const isDesktop = window.innerWidth >= 900;

    // Choreograph 3D model position across page sections
    const baseOffsetX = isDesktop ? Math.cos(p * Math.PI * 2.2) * 2.4 : 0;
    const baseOffsetY = Math.sin(p * Math.PI * 1.5) * 0.85;
    stageGroup.position.set(baseOffsetX, baseOffsetY, -p * 1.8);

    // Combine gentle idle rotation, scroll rotation, and pointer tilt
    stageGroup.rotation.y = timeSec * 0.16 + p * Math.PI * 2.5 + pointer.x * 0.35;
    stageGroup.rotation.x = Math.sin(timeSec * 0.25) * 0.12 + pointer.y * 0.22;

    // Animate active model sub-parts
    const activeKey = MODES[modeIndex].id;
    const activeModel = models[activeKey];
    if (activeModel.userData.update) {
      activeModel.userData.update(timeSec);
    }

    particleField.rotation.y = timeSec * 0.025 + pointer.x * 0.08;
    particleField.rotation.x = pointer.y * 0.05;

    renderer.render(scene, camera);
  }

  function animate(now) {
    if (isUserPaused || isOffscreen || document.hidden) {
      rafId = null;
      return;
    }
    renderFrame(now * 0.001, false);
    rafId = requestAnimationFrame(animate);
  }

  function syncAnimationLoop() {
    if (isUserPaused || isOffscreen || document.hidden) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      renderFrame(0, true);
    } else if (rafId === null) {
      rafId = requestAnimationFrame(animate);
    }
  }

  // Initial render + start loop if motion allowed
  renderFrame(0, true);
  syncAnimationLoop();
}

/**
 * Model 1: Cyber Core — nested icosahedra, wireframe shell, and tilted orbital rings.
 */
function buildCyberCore() {
  const group = new THREE.Group();

  const innerGeo = new THREE.IcosahedronGeometry(1.55, 1);
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0x0d1b36,
    emissive: 0x004d40,
    emissiveIntensity: 0.45,
    metalness: 0.65,
    roughness: 0.25,
    flatShading: true,
  });
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  group.add(innerMesh);

  const wireGeo = new THREE.IcosahedronGeometry(2.15, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: COLORS.accent,
    wireframe: true,
    transparent: true,
    opacity: 0.38,
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  group.add(wireMesh);

  const rings = [];
  const ringConfigs = [
    { radius: 2.9, color: COLORS.accent, tiltX: 1.1, tiltZ: 0.3, speed: 0.45 },
    { radius: 3.35, color: COLORS.indigo, tiltX: -0.8, tiltZ: 0.9, speed: -0.32 },
    { radius: 3.8, color: COLORS.gold, tiltX: 0.45, tiltZ: -1.1, speed: 0.22 },
  ];

  ringConfigs.forEach((cfg) => {
    const ringGeo = new THREE.TorusGeometry(cfg.radius, 0.022, 12, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: 0.45,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.set(cfg.tiltX, 0, cfg.tiltZ);

    // Orbiting satellite node on each ring
    const nodeGeo = new THREE.OctahedronGeometry(0.14, 0);
    const nodeMat = new THREE.MeshBasicMaterial({ color: cfg.color });
    const node = new THREE.Mesh(nodeGeo, nodeMat);
    node.position.set(cfg.radius, 0, 0);
    ring.add(node);

    rings.push({ mesh: ring, speed: cfg.speed });
    group.add(ring);
  });

  group.userData.update = (t) => {
    innerMesh.rotation.y = t * 0.28;
    wireMesh.rotation.y = -t * 0.18;
    wireMesh.rotation.z = t * 0.1;
    rings.forEach((r) => {
      r.mesh.rotation.z += r.speed * 0.008;
    });
  };

  return group;
}

/**
 * Model 2: Neural Lattice — 3D Fibonacci sphere of glowing nodes + edge connections.
 */
function buildNeuralLattice() {
  const group = new THREE.Group();
  const nodeCount = 56;
  const radius = 2.9;
  const points = [];

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < nodeCount; i++) {
    const y = 1 - (i / (nodeCount - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    points.push(
      new THREE.Vector3(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius)
    );
  }

  const nodeGeo = new THREE.SphereGeometry(0.085, 10, 10);
  const accentMat = new THREE.MeshBasicMaterial({ color: COLORS.accent });
  const indigoMat = new THREE.MeshBasicMaterial({ color: COLORS.indigo });

  points.forEach((pt, i) => {
    const mesh = new THREE.Mesh(nodeGeo, i % 3 === 0 ? indigoMat : accentMat);
    mesh.position.copy(pt);
    group.add(mesh);
  });

  // Connect nearby nodes
  const linePositions = [];
  const maxDist = 1.65;
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      if (points[i].distanceTo(points[j]) < maxDist) {
        linePositions.push(
          points[i].x, points[i].y, points[i].z,
          points[j].x, points[j].y, points[j].z
        );
      }
    }
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: COLORS.accent,
    transparent: true,
    opacity: 0.28,
  });
  group.add(new THREE.LineSegments(lineGeo, lineMat));

  // Inner core glow sphere
  const coreGeo = new THREE.IcosahedronGeometry(1.1, 2);
  const coreMat = new THREE.MeshBasicMaterial({
    color: COLORS.indigo,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  group.userData.update = (t) => {
    core.rotation.y = -t * 0.35;
    core.rotation.x = t * 0.2;
  };

  return group;
}

/**
 * Model 3: Torus Knot — sculpted cyber geometry with orbiting shards.
 */
function buildTorusKnot() {
  const group = new THREE.Group();

  const knotGeo = new THREE.TorusKnotGeometry(1.85, 0.48, 128, 20, 2, 3);
  const knotSolidMat = new THREE.MeshStandardMaterial({
    color: 0x0f1c3a,
    emissive: 0x003d33,
    emissiveIntensity: 0.5,
    metalness: 0.75,
    roughness: 0.2,
  });
  const knotSolid = new THREE.Mesh(knotGeo, knotSolidMat);
  group.add(knotSolid);

  const knotWireMat = new THREE.MeshBasicMaterial({
    color: COLORS.accent,
    wireframe: true,
    transparent: true,
    opacity: 0.24,
  });
  const knotWire = new THREE.Mesh(knotGeo, knotWireMat);
  knotWire.scale.setScalar(1.02);
  group.add(knotWire);

  group.userData.update = (t) => {
    knotSolid.rotation.z = t * 0.14;
    knotWire.rotation.z = t * 0.14;
  };

  return group;
}

/**
 * Ambient 3D starfield / particle cloud.
 */
function buildParticleField(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const c1 = new THREE.Color(COLORS.accent);
  const c2 = new THREE.Color(COLORS.indigo);
  const c3 = new THREE.Color(COLORS.gold);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 32;
    positions[i3 + 1] = (Math.random() - 0.5) * 24;
    positions[i3 + 2] = (Math.random() - 0.5) * 22 - 4;

    const pick = i % 7 === 0 ? c3 : i % 2 === 0 ? c1 : c2;
    colors[i3] = pick.r;
    colors[i3 + 1] = pick.g;
    colors[i3 + 2] = pick.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.075,
    vertexColors: true,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });

  return new THREE.Points(geo, mat);
}

/**
 * Attach interactive CSS 3D perspective tilt + specular glare to cards.
 */
function initCard3DTilt() {
  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!supportsFinePointer || reducedMotion) return;

  const SELECTOR =
    '.hero-photo-wrapper, .expertise-card, .portfolio-card, .article-card, .os-card, .stat-item';

  function bindCard(el) {
    if (el.dataset.tilt3dBound) return;
    el.dataset.tilt3dBound = '1';
    el.classList.add('card-3d');

    const maxTilt = el.classList.contains('hero-photo-wrapper') ? 12 : 7;

    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const rotateY = (nx - 0.5) * maxTilt * 2;
      const rotateX = (0.5 - ny) * maxTilt * 2;

      el.style.setProperty('--rx', `${rotateX.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${rotateY.toFixed(2)}deg`);
      el.style.setProperty('--gx', `${(nx * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${(ny * 100).toFixed(1)}%`);
    });

    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  }

  document.querySelectorAll(SELECTOR).forEach(bindCard);

  // Observe dynamically rendered article cards
  const articlesGrid = document.getElementById('articlesGrid');
  if (articlesGrid && 'MutationObserver' in window) {
    const obs = new MutationObserver(() => {
      articlesGrid.querySelectorAll('.article-card').forEach(bindCard);
    });
    obs.observe(articlesGrid, { childList: true });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initScene3D();
  initCard3DTilt();
});
