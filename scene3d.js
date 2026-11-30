/* ============================================================
   JAYAKUMAR SADHASIVAM — Full 3D WebGL & Spatial Typography Engine
   3D Text Vortex + 3D Hologram Image + Scroll Fly-Through + 3D Tilt
   ============================================================ */

import * as THREE from 'three';

const COLORS = {
  bg: 0x060a14,
  accent: 0x00e5bf,
  indigo: 0x818cf8,
  gold: 0xf5c542,
  rose: 0xfb7185,
};

const MODES = [
  { id: 'vortex', label: '3D Vortex' },
  { id: 'core', label: 'Cyber Core' },
  { id: 'lattice', label: 'Neural Lattice' },
  { id: 'knot', label: 'Torus Knot' },
];

const TEXT_TOKENS = [
  { text: 'DR. JAYAKUMAR SADHASIVAM', color: '#00e5bf' },
  { text: 'VIT SCOPE · ASSOCIATE PROF', color: '#f1f5fb' },
  { text: 'ASSISTANT DIRECTOR · CDC', color: '#f5c542' },
  { text: 'CYBERSECURITY & MALWARE', color: '#00e5bf' },
  { text: 'OPEN SOURCE · MOZILLA', color: '#818cf8' },
  { text: 'AI IN EDUCATION', color: '#f5c542' },
  { text: '10,000+ STUDENTS', color: '#00e5bf' },
  { text: '35,000+ CERTIFICATIONS', color: '#818cf8' },
  { text: '15+ YEARS ACADEMIA', color: '#fb7185' },
  { text: 'NETWORK SECURITY', color: '#00e5bf' },
];

/**
 * Create a crisp lightweight 3D holographic text plane.
 */
function create3DTextPlane(label, hexColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  // Glassmorphic cyber backing
  ctx.fillStyle = 'rgba(8, 12, 24, 0.74)';
  ctx.strokeStyle = hexColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(6, 10, canvas.width - 12, canvas.height - 20, 14);
  ctx.fill();
  ctx.stroke();

  // Subtle 3D extruded shadow + crisp foreground text
  ctx.font = '600 24px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0, 229, 191, 0.28)';
  ctx.fillText(label, canvas.width / 2 + 2.5, canvas.height / 2 + 3);
  ctx.fillStyle = hexColor;
  ctx.fillText(label, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 2;

  const geo = new THREE.PlaneGeometry(3.0, 0.56);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  return new THREE.Mesh(geo, mat);
}

/**
 * Create a detailed, lightweight 3D holographic portrait medallion from Profile-Photo.webp.
 * Uses InstancedMesh for perimeter dial ticks to keep draw calls minimal.
 */
function build3DHologramPhoto() {
  const group = new THREE.Group();
  const loader = new THREE.TextureLoader();
  const photoUrl = new URL('Profile-Photo.webp', import.meta.url).href;

  loader.load(photoUrl, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    const discGeo = new THREE.CircleGeometry(1.2, 64);
    const frontMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.96,
    });
    const frontDisc = new THREE.Mesh(discGeo, frontMat);
    frontDisc.position.z = 0.04;
    group.add(frontDisc);

    // Back holographic plate so rotating 180deg still shows a crisp mirrored portrait
    const backDisc = new THREE.Mesh(discGeo, frontMat);
    backDisc.position.z = -0.04;
    backDisc.rotation.y = Math.PI;
    group.add(backDisc);
  });

  // Metallic beveled outer bezel
  const bezelGeo = new THREE.TorusGeometry(1.26, 0.048, 16, 64);
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x0f2544,
    emissive: 0x005c4b,
    emissiveIntensity: 0.55,
    metalness: 0.82,
    roughness: 0.2,
  });
  group.add(new THREE.Mesh(bezelGeo, bezelMat));

  // Inner glowing holographic rim
  const rimGeo = new THREE.TorusGeometry(1.19, 0.014, 10, 64);
  const rimMat = new THREE.MeshBasicMaterial({
    color: COLORS.accent,
    transparent: true,
    opacity: 0.85,
  });
  group.add(new THREE.Mesh(rimGeo, rimMat));

  // Instanced 24-tick precision 3D dial around the portrait (single draw call)
  const tickCount = 24;
  const tickGeo = new THREE.BoxGeometry(0.025, 0.09, 0.04);
  const tickMat = new THREE.MeshBasicMaterial({
    color: COLORS.accent,
    transparent: true,
    opacity: 0.75,
  });
  const ticks = new THREE.InstancedMesh(tickGeo, tickMat, tickCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2;
    const r = 1.38;
    dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
    dummy.rotation.set(0, 0, a - Math.PI / 2);
    dummy.scale.setScalar(i % 6 === 0 ? 1.45 : 0.85);
    dummy.updateMatrix();
    ticks.setMatrixAt(i, dummy.matrix);
  }
  ticks.instanceMatrix.needsUpdate = true;
  group.add(ticks);

  // Dual counter-rotating 3D gyroscope rings with beacon nodes
  const gyro1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.56, 0.018, 10, 64),
    new THREE.MeshBasicMaterial({ color: COLORS.gold, transparent: true, opacity: 0.58 })
  );
  gyro1.rotation.set(0.92, 0.35, 0);
  const node1 = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.09, 0),
    new THREE.MeshBasicMaterial({ color: COLORS.gold })
  );
  node1.position.set(1.56, 0, 0);
  gyro1.add(node1);
  group.add(gyro1);

  const gyro2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.74, 0.015, 10, 64),
    new THREE.MeshBasicMaterial({ color: COLORS.indigo, transparent: true, opacity: 0.48 })
  );
  gyro2.rotation.set(-0.78, 0.65, 0.2);
  const node2 = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.08, 0),
    new THREE.MeshBasicMaterial({ color: COLORS.indigo })
  );
  node2.position.set(-1.74, 0, 0);
  gyro2.add(node2);
  group.add(gyro2);

  group.userData.gyro1 = gyro1;
  group.userData.gyro2 = gyro2;
  group.userData.ticks = ticks;
  return group;
}

/**
 * Model 0: 3D Text Vortex — orbiting 3D typography + 3D holographic portrait + cyber core.
 */
function build3DTextVortex() {
  const group = new THREE.Group();

  // Central 3D holographic photo medallion
  const photo3D = build3DHologramPhoto();
  photo3D.position.set(0, 0.1, 0);
  group.add(photo3D);

  // Outer wireframe geodesic cage
  const cageGeo = new THREE.IcosahedronGeometry(2.65, 1);
  const cageMat = new THREE.MeshBasicMaterial({
    color: COLORS.accent,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  const cage = new THREE.Mesh(cageGeo, cageMat);
  group.add(cage);

  // Orbiting 3D text planes arranged in a 3D helix
  const textOrbitGroup = new THREE.Group();
  const planes = [];
  TEXT_TOKENS.forEach((item, idx) => {
    const plane = create3DTextPlane(item.text, item.color);
    const angle = (idx / TEXT_TOKENS.length) * Math.PI * 2;
    const radius = 3.5 + (idx % 3) * 0.65;
    const y = ((idx / (TEXT_TOKENS.length - 1)) - 0.5) * 4.4;

    plane.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    plane.lookAt(0, y, 0);
    plane.rotateY(Math.PI); // face outward
    textOrbitGroup.add(plane);
    planes.push({ mesh: plane, baseY: y, phase: idx * 0.7 });
  });
  group.add(textOrbitGroup);

  // Floating 3D geometric shards
  const shardGeo = new THREE.OctahedronGeometry(0.18, 0);
  const shardColors = [COLORS.accent, COLORS.indigo, COLORS.gold, COLORS.rose];
  const shards = [];
  for (let i = 0; i < 18; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: shardColors[i % shardColors.length],
      wireframe: i % 2 === 0,
    });
    const shard = new THREE.Mesh(shardGeo, mat);
    const a = (i / 18) * Math.PI * 2;
    const r = 2.4 + (i % 4) * 0.75;
    shard.position.set(Math.cos(a) * r, ((i % 5) - 2) * 0.95, Math.sin(a) * r);
    group.add(shard);
    shards.push(shard);
  }

  group.userData.update = (t, crazy) => {
    const speed = crazy ? 1.45 : 0.6;
    textOrbitGroup.rotation.y = t * 0.22 * speed;
    cage.rotation.y = -t * 0.18 * speed;
    cage.rotation.x = Math.sin(t * 0.3) * 0.2;
    photo3D.rotation.y = Math.sin(t * 0.45) * 0.35;
    if (photo3D.userData.gyro1) {
      photo3D.userData.gyro1.rotation.z = t * 0.5 * speed;
    }
    if (photo3D.userData.gyro2) {
      photo3D.userData.gyro2.rotation.z = -t * 0.36 * speed;
    }
    if (photo3D.userData.ticks) {
      photo3D.userData.ticks.rotation.z = -t * 0.12 * speed;
    }
    planes.forEach((p) => {
      p.mesh.position.y = p.baseY + Math.sin(t * 1.1 + p.phase) * (crazy ? 0.25 : 0.08);
    });
    shards.forEach((s, i) => {
      s.rotation.x = t * (0.6 + i * 0.04);
      s.rotation.y = t * (0.5 + i * 0.03);
    });
  };

  return group;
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
    emissiveIntensity: 0.55,
    metalness: 0.7,
    roughness: 0.22,
    flatShading: true,
  });
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  group.add(innerMesh);

  const wireGeo = new THREE.IcosahedronGeometry(2.2, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: COLORS.accent,
    wireframe: true,
    transparent: true,
    opacity: 0.42,
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  group.add(wireMesh);

  const rings = [];
  const ringConfigs = [
    { radius: 2.95, color: COLORS.accent, tiltX: 1.1, tiltZ: 0.3, speed: 0.5 },
    { radius: 3.4, color: COLORS.indigo, tiltX: -0.8, tiltZ: 0.9, speed: -0.35 },
    { radius: 3.85, color: COLORS.gold, tiltX: 0.45, tiltZ: -1.1, speed: 0.25 },
  ];

  ringConfigs.forEach((cfg) => {
    const ringGeo = new THREE.TorusGeometry(cfg.radius, 0.025, 12, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: 0.5,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.set(cfg.tiltX, 0, cfg.tiltZ);

    const nodeGeo = new THREE.OctahedronGeometry(0.15, 0);
    const nodeMat = new THREE.MeshBasicMaterial({ color: cfg.color });
    const node = new THREE.Mesh(nodeGeo, nodeMat);
    node.position.set(cfg.radius, 0, 0);
    ring.add(node);

    rings.push({ mesh: ring, speed: cfg.speed });
    group.add(ring);
  });

  group.userData.update = (t, crazy) => {
    const mult = crazy ? 1.5 : 1;
    innerMesh.rotation.y = t * 0.3 * mult;
    wireMesh.rotation.y = -t * 0.2 * mult;
    wireMesh.rotation.z = t * 0.12 * mult;
    rings.forEach((r) => {
      r.mesh.rotation.z += r.speed * 0.009 * mult;
    });
  };

  return group;
}

/**
 * Model 2: Neural Lattice — 3D Fibonacci sphere of glowing nodes + edge connections.
 */
function buildNeuralLattice() {
  const group = new THREE.Group();
  const nodeCount = 60;
  const radius = 3.0;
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

  const nodeGeo = new THREE.SphereGeometry(0.09, 10, 10);
  const accentMat = new THREE.MeshBasicMaterial({ color: COLORS.accent });
  const indigoMat = new THREE.MeshBasicMaterial({ color: COLORS.indigo });

  points.forEach((pt, i) => {
    const mesh = new THREE.Mesh(nodeGeo, i % 3 === 0 ? indigoMat : accentMat);
    mesh.position.copy(pt);
    group.add(mesh);
  });

  const linePositions = [];
  const maxDist = 1.7;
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
    opacity: 0.3,
  });
  group.add(new THREE.LineSegments(lineGeo, lineMat));

  const coreGeo = new THREE.IcosahedronGeometry(1.15, 2);
  const coreMat = new THREE.MeshBasicMaterial({
    color: COLORS.indigo,
    wireframe: true,
    transparent: true,
    opacity: 0.25,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  group.userData.update = (t, crazy) => {
    const mult = crazy ? 1.5 : 1;
    core.rotation.y = -t * 0.38 * mult;
    core.rotation.x = t * 0.22 * mult;
  };

  return group;
}

/**
 * Model 3: Torus Knot — sculpted cyber geometry.
 */
function buildTorusKnot() {
  const group = new THREE.Group();

  const knotGeo = new THREE.TorusKnotGeometry(1.9, 0.5, 128, 20, 2, 3);
  const knotSolidMat = new THREE.MeshStandardMaterial({
    color: 0x0f1c3a,
    emissive: 0x003d33,
    emissiveIntensity: 0.55,
    metalness: 0.78,
    roughness: 0.18,
  });
  const knotSolid = new THREE.Mesh(knotGeo, knotSolidMat);
  group.add(knotSolid);

  const knotWireMat = new THREE.MeshBasicMaterial({
    color: COLORS.accent,
    wireframe: true,
    transparent: true,
    opacity: 0.28,
  });
  const knotWire = new THREE.Mesh(knotGeo, knotWireMat);
  knotWire.scale.setScalar(1.03);
  group.add(knotWire);

  group.userData.update = (t, crazy) => {
    const mult = crazy ? 1.6 : 1;
    knotSolid.rotation.z = t * 0.16 * mult;
    knotWire.rotation.z = t * 0.16 * mult;
  };

  return group;
}

/**
 * Ambient 3D starfield / particle warp cloud.
 */
function buildParticleField(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const c1 = new THREE.Color(COLORS.accent);
  const c2 = new THREE.Color(COLORS.indigo);
  const c3 = new THREE.Color(COLORS.gold);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 38;
    positions[i3 + 1] = (Math.random() - 0.5) * 28;
    positions[i3 + 2] = (Math.random() - 0.5) * 28 - 4;

    const pick = i % 7 === 0 ? c3 : i % 2 === 0 ? c1 : c2;
    colors[i3] = pick.r;
    colors[i3 + 1] = pick.g;
    colors[i3 + 2] = pick.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.085,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });

  return new THREE.Points(geo, mat);
}

/**
 * Initialize the 3D WebGL scene, camera choreography, and HUD controls.
 */
function initScene3D() {
  const canvas = document.getElementById('scene3d');
  const hud = document.getElementById('scene3dHud');
  const toggleBtn = document.getElementById('scene3dToggle');
  const toggleLabel = document.getElementById('scene3dToggleLabel');
  const toggleIcon = document.getElementById('scene3dToggleIcon');
  const modeBtn = document.getElementById('scene3dMode');
  const modeLabel = document.getElementById('scene3dModeLabel');
  const crazyBtn = document.getElementById('scene3dCrazy');
  const crazyLabel = document.getElementById('scene3dCrazyLabel');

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

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(COLORS.bg, 0.036);

  const camera = new THREE.PerspectiveCamera(
    54,
    window.innerWidth / window.innerHeight,
    0.1,
    120
  );
  camera.position.set(0, 0, 11.5);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
  scene.add(ambientLight);

  const keyLight = new THREE.PointLight(COLORS.accent, 2.8, 45);
  keyLight.position.set(6, 5, 8);
  scene.add(keyLight);

  const fillLight = new THREE.PointLight(COLORS.indigo, 2.2, 45);
  fillLight.position.set(-7, -4, 6);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(COLORS.gold, 1.6, 40);
  rimLight.position.set(0, 8, -6);
  scene.add(rimLight);

  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const models = {
    vortex: build3DTextVortex(),
    core: buildCyberCore(),
    lattice: buildNeuralLattice(),
    knot: buildTorusKnot(),
  };

  Object.values(models).forEach((group, idx) => {
    group.visible = idx === 0;
    stageGroup.add(group);
  });

  const particleCount = window.innerWidth < 768 ? 240 : 480;
  const particleField = buildParticleField(particleCount);
  scene.add(particleField);

  let modeIndex = 0;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isUserPaused = reducedMotionQuery.matches;
  let isCrazyMode = !reducedMotionQuery.matches;
  let isOffscreen = false;
  let rafId = null;

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const scrollState = { progress: 0, targetProgress: 0 };

  function syncCrazyBodyClass() {
    document.body.classList.toggle('crazy-3d', isCrazyMode && !isUserPaused);
    if (crazyBtn && crazyLabel) {
      crazyBtn.classList.toggle('is-active', isCrazyMode);
      crazyLabel.textContent = isCrazyMode ? 'Hyper 3D' : 'Calm 3D';
    }
  }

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
    syncCrazyBodyClass();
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

  if (crazyBtn) {
    crazyBtn.addEventListener('click', () => {
      isCrazyMode = !isCrazyMode;
      syncCrazyBodyClass();
    });
  }

  updateToggleUI();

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

  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h, false);
    renderFrame(performance.now() * 0.001, true);
  });

  document.addEventListener('visibilitychange', syncAnimationLoop);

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
    if (e.matches) isCrazyMode = false;
    updateToggleUI();
    syncAnimationLoop();
  });

  function renderFrame(timeSec, immediate = false) {
    const lerpFactor = immediate ? 1 : 0.07;
    pointer.x += (pointer.targetX - pointer.x) * lerpFactor;
    pointer.y += (pointer.targetY - pointer.y) * lerpFactor;
    scrollState.progress += (scrollState.targetProgress - scrollState.progress) * lerpFactor;

    const p = scrollState.progress;
    const isDesktop = window.innerWidth >= 900;
    const amp = isCrazyMode ? 1.55 : 0.85;

    // Dramatic 3D camera sweep & parallax
    camera.position.x = pointer.x * 1.4 * amp + Math.sin(p * Math.PI * 2) * 1.2 * amp;
    camera.position.y = pointer.y * 0.9 * amp - Math.cos(p * Math.PI * 1.5) * 0.5;
    camera.position.z = 11.5 - Math.sin(p * Math.PI) * (isCrazyMode ? 2.8 : 1.0);
    camera.lookAt(0, 0, 0);

    // Stage choreography across sections
    const baseOffsetX = isDesktop ? Math.cos(p * Math.PI * 2.4) * 2.5 : 0;
    const baseOffsetY = Math.sin(p * Math.PI * 1.6) * 0.9;
    stageGroup.position.set(baseOffsetX, baseOffsetY, 0);

    stageGroup.rotation.y = timeSec * 0.18 + p * Math.PI * 3.2 + pointer.x * 0.5 * amp;
    stageGroup.rotation.x = Math.sin(timeSec * 0.28) * 0.16 * amp + pointer.y * 0.35 * amp;
    stageGroup.rotation.z = isCrazyMode ? Math.sin(p * Math.PI * 2) * 0.12 : 0;

    const activeKey = MODES[modeIndex].id;
    const activeModel = models[activeKey];
    if (activeModel.userData.update) {
      activeModel.userData.update(timeSec, isCrazyMode);
    }

    particleField.rotation.y = timeSec * (isCrazyMode ? 0.055 : 0.025) + pointer.x * 0.12;
    particleField.rotation.x = pointer.y * 0.08;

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

  renderFrame(0, true);
  syncAnimationLoop();
}

/**
 * Attach interactive CSS 3D perspective tilt + specular glare across cards & text blocks.
 */
function initCard3DTilt() {
  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!supportsFinePointer || reducedMotion) return;

  const SELECTOR = [
    '.hero-content',
    '.hero-photo-wrapper',
    '.section-title',
    '.about-text p',
    '.timeline-item',
    '.expertise-card',
    '.portfolio-card',
    '.article-card',
    '.listing-card',
    '.article-header h1',
    '.article-body h2',
    '.article-body blockquote',
    '.article-nav-btn',
    '.os-card',
    '.stat-item',
    '.testimonial-card',
    '.contact-link',
  ].join(', ');

  function bindCard(el) {
    if (el.dataset.tilt3dBound) return;
    el.dataset.tilt3dBound = '1';
    el.classList.add('card-3d');

    const isHero = el.classList.contains('hero-photo-wrapper') || el.classList.contains('hero-content');
    const maxTilt = isHero ? 12 : 9;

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

  const articlesGrid = document.getElementById('articlesGrid');
  if (articlesGrid && 'MutationObserver' in window) {
    const obs = new MutationObserver(() => {
      articlesGrid.querySelectorAll('.article-card').forEach(bindCard);
    });
    obs.observe(articlesGrid, { childList: true });
  }

  const ticker = document.getElementById('testimonialTicker');
  if (ticker && 'MutationObserver' in window) {
    const obs = new MutationObserver(() => {
      ticker.querySelectorAll('.testimonial-card').forEach(bindCard);
    });
    obs.observe(ticker, { childList: true });
  }

  const listingGrid = document.querySelector('.listing-grid');
  if (listingGrid && 'MutationObserver' in window) {
    const obs = new MutationObserver(() => {
      listingGrid.querySelectorAll('.listing-card').forEach(bindCard);
    });
    obs.observe(listingGrid, { childList: true });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initScene3D();
  initCard3DTilt();
});
