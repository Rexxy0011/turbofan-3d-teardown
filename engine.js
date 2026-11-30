import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ============================================================================
// TF-90X INTERACTIVE 3D TURBOFAN ENGINE TEARDOWN
// Procedural High-Bypass Twin-Spool Engine with PBR Studio / Dark Lab Modes,
// Clickable 3D Part Inspection Callouts, Exploded View & Afterburner Nozzle
// ============================================================================

const container = document.getElementById('canvas-container');

// Renderer setup
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
container.appendChild(renderer.domElement);

// Scene & Studio Environment
const LIGHT_BG = new THREE.Color(0xeceef1);
const DARK_BG = new THREE.Color(0x0c0f14);

const scene = new THREE.Scene();
scene.background = LIGHT_BG.clone();
scene.fog = new THREE.Fog(LIGHT_BG.clone(), 26, 60);

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;

// Camera & OrbitControls (Framed cleanly between compact sidebars)
const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(9.4, 3.6, 12.6);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 4.2;
controls.maxDistance = 30;
controls.maxPolarAngle = Math.PI * 0.54;
controls.target.set(0.4, 0.25, 0);

// Studio Lighting
const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(9, 14, 10);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 2;
keyLight.shadow.camera.far = 36;
const s = 11;
keyLight.shadow.camera.left = -s;
keyLight.shadow.camera.right = s;
keyLight.shadow.camera.top = s;
keyLight.shadow.camera.bottom = -s;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xdbe8ff, 0.9);
fillLight.position.set(-10, 6, -8);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xfff1e0, 0.85);
rimLight.position.set(-6, 4, 10);
scene.add(rimLight);

const combustorLight = new THREE.PointLight(0xff5500, 0, 9, 1.7);
combustorLight.position.set(0.85, 0.25, 0);
scene.add(combustorLight);

const afterburnerLight = new THREE.PointLight(0xff6b22, 0, 12, 1.4);
afterburnerLight.position.set(4.5, 0.25, 0);
scene.add(afterburnerLight);

// Studio Floor & Swappable Technical Grids (Light / Dark)
const floorGeo = new THREE.PlaneGeometry(80, 80);
const floorMat = new THREE.ShadowMaterial({ opacity: 0.14 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -2.45;
floor.receiveShadow = true;
scene.add(floor);

const gridLight = new THREE.GridHelper(36, 36, 0xbec5cf, 0xd8dde4);
gridLight.position.y = -2.44;
scene.add(gridLight);

const gridDark = new THREE.GridHelper(36, 36, 0x263142, 0x161c26);
gridDark.position.y = -2.44;
gridDark.visible = false;
scene.add(gridDark);

// ============================================================================
// PART METADATA FOR CLICKABLE 3D INSPECTION CALLOUTS
// ============================================================================

const PART_SPECS = {
  spinner: {
    code: 'STAGE 01',
    title: 'Titanium Spinner Cone',
    desc: 'Aerodynamic nose cone with visual safety spiral; guides intake air smoothly into the fan root.',
    alloy: 'Ti-6Al-4V',
    op: 'N1 Sync',
    pinOffset: new THREE.Vector3(-0.1, 0.55, 0),
  },
  fan: {
    code: 'STAGE 02',
    title: '22-Blade Wide-Chord Fan',
    desc: 'Generates ~85% of total engine thrust by accelerating massive high-bypass cold airflow.',
    alloy: 'Hollow Titanium',
    op: 'Up to 3,620 RPM',
    pinOffset: new THREE.Vector3(0, 1.65, 0),
  },
  nacelle: {
    code: 'STAGE 03',
    title: 'Composite Outer Nacelle',
    desc: 'Acoustic-lined carbon cowling that channels bypass air and reduces aerodynamic drag.',
    alloy: 'CFRP Composite',
    op: '9.6:1 Bypass',
    pinOffset: new THREE.Vector3(-0.4, 2.0, 0),
  },
  lpc: {
    code: 'STAGE 04',
    title: '3-Stage LP Compressor',
    desc: 'Booster stages driven by the N1 shaft that pre-compress core air before the HP section.',
    alloy: 'Titanium Alloy',
    op: '4:1 Pressure',
    pinOffset: new THREE.Vector3(0.25, 1.05, 0),
  },
  hpc: {
    code: 'STAGE 05',
    title: '5-Stage HP Core Compressor',
    desc: 'Counter-rotating high-speed core spool compressing air up to 42:1 before fuel injection.',
    alloy: 'Nickel Superalloy',
    op: 'Up to 16,600 RPM',
    pinOffset: new THREE.Vector3(0.35, 0.95, 0),
  },
  combustor: {
    code: 'STAGE 06',
    title: 'Annular Combustion Chamber',
    desc: '16 radial fuel injectors atomize Jet-A fuel into a continuous high-energy thermal plasma ring.',
    alloy: 'Ceramic-Coated Inconel',
    op: '1,650 °C Core',
    pinOffset: new THREE.Vector3(0, 0.95, 0),
  },
  turbine: {
    code: 'STAGE 07',
    title: 'HPT & LPT Turbine Stages',
    desc: 'Single-crystal heat-resistant blades extract expansion energy to drive the coaxial N2 & N1 shafts.',
    alloy: 'CMSX-4 Superalloy',
    op: '1,180 °C EGT',
    pinOffset: new THREE.Vector3(0.4, 1.05, 0),
  },
  shaft: {
    code: 'STAGE 08',
    title: 'Coaxial Twin-Spool Shafts',
    desc: 'Concentric N1 inner shaft and N2 outer hollow shaft allow independent optimal spool speeds.',
    alloy: 'Maraging Steel',
    op: 'Dual-Axis Torque',
    pinOffset: new THREE.Vector3(0.3, 0.45, 0),
  },
  nozzle: {
    code: 'STAGE 09',
    title: 'Vectoring Afterburner Nozzle',
    desc: '16 articulated petals dynamically modulate exit area to sustain supersonic Mach shock diamonds.',
    alloy: 'Ti-Aluminide',
    op: '168 kN Max Thrust',
    pinOffset: new THREE.Vector3(0.45, 1.15, 0),
  },
};

// ============================================================================
// MATERIALS LIBRARY (PBR Metals + Heat-Tinted Alloys)
// ============================================================================

function createSpiralTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b1f26';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#f8f9fb';
  ctx.lineWidth = 28;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    ctx.moveTo(i * 110 - 150, 0);
    ctx.lineTo(i * 110 + 180, 512);
  }
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const matTitanium = new THREE.MeshStandardMaterial({
  color: 0xb8c0ca,
  metalness: 0.88,
  roughness: 0.26,
});

const matDarkAlloy = new THREE.MeshStandardMaterial({
  color: 0x2c323c,
  metalness: 0.82,
  roughness: 0.34,
});

const matBrushedSteel = new THREE.MeshStandardMaterial({
  color: 0xd4dae2,
  metalness: 0.92,
  roughness: 0.18,
});

const matInconel = new THREE.MeshStandardMaterial({
  color: 0x8e7d6c,
  metalness: 0.86,
  roughness: 0.28,
});

const matCopper = new THREE.MeshStandardMaterial({
  color: 0xc87442,
  metalness: 0.9,
  roughness: 0.24,
});

const matNacelleSolid = new THREE.MeshPhysicalMaterial({
  color: 0xf4f6f8,
  metalness: 0.12,
  roughness: 0.22,
  clearcoat: 0.65,
  clearcoatRoughness: 0.18,
  side: THREE.DoubleSide,
});

const matNacelleGlass = new THREE.MeshPhysicalMaterial({
  color: 0xd8e4f0,
  metalness: 0.05,
  roughness: 0.12,
  transmission: 0.78,
  transparent: true,
  opacity: 0.26,
  side: THREE.DoubleSide,
  depthWrite: false,
});

const matAccentRing = new THREE.MeshStandardMaterial({
  color: 0xff4d00,
  metalness: 0.35,
  roughness: 0.35,
});

const matSpinner = new THREE.MeshStandardMaterial({
  map: createSpiralTexture(),
  metalness: 0.45,
  roughness: 0.3,
});

const matCombustorGlow = new THREE.MeshStandardMaterial({
  color: 0x3b2419,
  emissive: 0xff4500,
  emissiveIntensity: 0.6,
  metalness: 0.6,
  roughness: 0.4,
});

const coreMaterials = [
  matTitanium,
  matDarkAlloy,
  matBrushedSteel,
  matInconel,
  matCopper,
  matAccentRing,
  matSpinner,
  matCombustorGlow,
];

// ============================================================================
// BUILD PROCEDURAL TURBOFAN ENGINE (Axis = X, Intake at -X, Exhaust +X)
// ============================================================================

const engineRoot = new THREE.Group();
engineRoot.position.y = 0.25;
scene.add(engineRoot);

const assemblies = [];
const assemblyMap = {};

function createAssembly(name, baseX, explodeOffset) {
  const g = new THREE.Group();
  g.position.x = baseX;
  g.userData.partKey = name;
  engineRoot.add(g);
  const entry = { name, group: g, baseX, explodeOffset };
  assemblies.push(entry);
  assemblyMap[name] = entry;
  return g;
}

function tagPartKey(obj, partKey) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.userData.partKey = partKey;
    }
  });
}

function createBladeStage({
  bladeCount,
  hubRadius,
  bladeLength,
  bladeWidth,
  bladeThickness,
  twist,
  material,
  hubMaterial = matDarkAlloy,
}) {
  const stage = new THREE.Group();

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(hubRadius, hubRadius * 0.96, bladeWidth * 1.1, 32),
    hubMaterial
  );
  hub.rotation.z = Math.PI / 2;
  hub.castShadow = true;
  hub.receiveShadow = true;
  stage.add(hub);

  const bladeGeo = new THREE.BoxGeometry(bladeThickness, bladeLength, bladeWidth);
  bladeGeo.translate(0, bladeLength * 0.5 + hubRadius * 0.92, 0);

  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.x = angle;

    const blade = new THREE.Mesh(bladeGeo, material);
    blade.rotation.y = twist;
    blade.castShadow = true;
    blade.receiveShadow = true;
    pivot.add(blade);
    stage.add(pivot);
  }
  return stage;
}

// 1. SPINNER CONE
const gSpinner = createAssembly('spinner', -2.75, -3.0);
const spinnerCone = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.95, 36), matSpinner);
spinnerCone.rotation.z = Math.PI / 2;
spinnerCone.castShadow = true;
gSpinner.add(spinnerCone);
tagPartKey(gSpinner, 'spinner');

// 2. FRONT WIDE-CHORD TITANIUM FAN
const gFan = createAssembly('fan', -2.05, -2.1);
const fanStage = createBladeStage({
  bladeCount: 22,
  hubRadius: 0.46,
  bladeLength: 1.24,
  bladeWidth: 0.34,
  bladeThickness: 0.032,
  twist: 0.52,
  material: matTitanium,
  hubMaterial: matDarkAlloy,
});
gFan.add(fanStage);

const fanRing = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.035, 14, 64), matBrushedSteel);
fanRing.rotation.y = Math.PI / 2;
gFan.add(fanRing);
tagPartKey(gFan, 'fan');

// 3. OUTER NACELLE / COWLING
const gNacelle = createAssembly('nacelle', -0.6, -0.95);
const nacellePoints = [
  new THREE.Vector2(1.72, -2.1),
  new THREE.Vector2(1.94, -1.95),
  new THREE.Vector2(2.02, -1.1),
  new THREE.Vector2(1.96, 0.2),
  new THREE.Vector2(1.76, 1.35),
  new THREE.Vector2(1.52, 1.85),
];

const nacelleBottomGeo = new THREE.LatheGeometry(nacellePoints, 48, 0, Math.PI);
nacelleBottomGeo.rotateZ(-Math.PI / 2);
const nacelleBottom = new THREE.Mesh(nacelleBottomGeo, matNacelleSolid);
nacelleBottom.castShadow = true;
nacelleBottom.receiveShadow = true;
gNacelle.add(nacelleBottom);

const nacelleTopGeo = new THREE.LatheGeometry(nacellePoints, 48, Math.PI, Math.PI);
nacelleTopGeo.rotateZ(-Math.PI / 2);
const nacelleTop = new THREE.Mesh(nacelleTopGeo, matNacelleSolid);
nacelleTop.castShadow = true;
nacelleTop.receiveShadow = true;
gNacelle.add(nacelleTop);

const intakeLip = new THREE.Mesh(new THREE.TorusGeometry(1.83, 0.11, 20, 64), matBrushedSteel);
intakeLip.rotation.y = Math.PI / 2;
intakeLip.position.x = -2.02;
gNacelle.add(intakeLip);

const accentStripe = new THREE.Mesh(new THREE.TorusGeometry(2.01, 0.028, 12, 64), matAccentRing);
accentStripe.rotation.y = Math.PI / 2;
accentStripe.position.x = -1.35;
gNacelle.add(accentStripe);
tagPartKey(gNacelle, 'nacelle');

// 4. LOW-PRESSURE COMPRESSOR (LPC)
const gLPC = createAssembly('lpc', -1.05, -0.9);
const lpcStages = [];
for (let sIdx = 0; sIdx < 3; sIdx++) {
  const st = createBladeStage({
    bladeCount: 28,
    hubRadius: 0.48 + sIdx * 0.04,
    bladeLength: 0.56 - sIdx * 0.05,
    bladeWidth: 0.16,
    bladeThickness: 0.022,
    twist: 0.44,
    material: matBrushedSteel,
  });
  st.position.x = sIdx * 0.26;
  gLPC.add(st);
  lpcStages.push(st);
}
tagPartKey(gLPC, 'lpc');

// 5. HIGH-PRESSURE COMPRESSOR (HPC)
const gHPC = createAssembly('hpc', -0.05, 0.05);
const hpcStages = [];
for (let sIdx = 0; sIdx < 5; sIdx++) {
  const st = createBladeStage({
    bladeCount: 34,
    hubRadius: 0.54 + sIdx * 0.02,
    bladeLength: 0.36 - sIdx * 0.025,
    bladeWidth: 0.11,
    bladeThickness: 0.018,
    twist: -0.46,
    material: matTitanium,
    hubMaterial: matInconel,
  });
  st.position.x = sIdx * 0.18;
  gHPC.add(st);
  hpcStages.push(st);
}

for (let r = 0; r < 3; r++) {
  const rib = new THREE.Mesh(new THREE.TorusGeometry(0.95 - r * 0.04, 0.03, 12, 48), matDarkAlloy);
  rib.rotation.y = Math.PI / 2;
  rib.position.x = r * 0.36;
  gHPC.add(rib);
}
tagPartKey(gHPC, 'hpc');

// 6. ANNULAR COMBUSTION CHAMBER
const gCombustor = createAssembly('combustor', 1.15, 1.1);
const combustorOuter = new THREE.Mesh(
  new THREE.CylinderGeometry(0.86, 0.92, 0.9, 36, 1, true),
  matInconel
);
combustorOuter.rotation.z = Math.PI / 2;
combustorOuter.material.side = THREE.DoubleSide;
gCombustor.add(combustorOuter);

const combustorLiner = new THREE.Mesh(
  new THREE.CylinderGeometry(0.72, 0.75, 0.84, 36, 1, true),
  matCombustorGlow
);
combustorLiner.rotation.z = Math.PI / 2;
combustorLiner.material.side = THREE.DoubleSide;
gCombustor.add(combustorLiner);

const fuelManifold = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.032, 12, 48), matCopper);
fuelManifold.rotation.y = Math.PI / 2;
fuelManifold.position.x = -0.35;
gCombustor.add(fuelManifold);

for (let i = 0; i < 16; i++) {
  const a = (i / 16) * Math.PI * 2;
  const inj = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 10), matCopper);
  inj.position.set(-0.35, Math.cos(a) * 0.88, Math.sin(a) * 0.88);
  inj.rotation.x = a;
  gCombustor.add(inj);
}
tagPartKey(gCombustor, 'combustor');

// 7. HPT & LPT TURBINES
const gTurbine = createAssembly('turbine', 2.05, 2.15);
const hptStage = createBladeStage({
  bladeCount: 36,
  hubRadius: 0.56,
  bladeLength: 0.34,
  bladeWidth: 0.14,
  bladeThickness: 0.02,
  twist: 0.5,
  material: matInconel,
  hubMaterial: matDarkAlloy,
});
gTurbine.add(hptStage);

const lptStages = [];
for (let t = 0; t < 3; t++) {
  const lpt = createBladeStage({
    bladeCount: 30,
    hubRadius: 0.52 - t * 0.03,
    bladeLength: 0.44 + t * 0.07,
    bladeWidth: 0.16,
    bladeThickness: 0.022,
    twist: -0.48,
    material: matInconel,
  });
  lpt.position.x = 0.26 + t * 0.24;
  gTurbine.add(lpt);
  lptStages.push(lpt);
}
tagPartKey(gTurbine, 'turbine');

// 8. COAXIAL TWIN-SPOOL SHAFTS
const gShaft = createAssembly('shaft', 0.15, 0.0);
const n1Shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 5.2, 24), matBrushedSteel);
n1Shaft.rotation.z = Math.PI / 2;
gShaft.add(n1Shaft);

const n2Shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.5, 24), matCopper);
n2Shaft.rotation.z = Math.PI / 2;
n2Shaft.position.x = 0.65;
gShaft.add(n2Shaft);
tagPartKey(gShaft, 'shaft');

// 9. VECTORING AFTERBURNER NOZZLE
const gNozzle = createAssembly('nozzle', 3.15, 3.2);
const tailCone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.35, 32), matDarkAlloy);
tailCone.rotation.z = -Math.PI / 2;
tailCone.position.x = 0.15;
gNozzle.add(tailCone);

const nozzleCollar = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 0.5, 36, 1, true), matDarkAlloy);
nozzleCollar.rotation.z = Math.PI / 2;
nozzleCollar.position.x = -0.15;
nozzleCollar.material.side = THREE.DoubleSide;
gNozzle.add(nozzleCollar);

const nozzlePetals = [];
const petalCount = 16;
const petalGeo = new THREE.BoxGeometry(0.92, 0.045, 0.38);
petalGeo.translate(0.46, 0, 0);

for (let i = 0; i < petalCount; i++) {
  const angle = (i / petalCount) * Math.PI * 2;
  const ringPivot = new THREE.Group();
  ringPivot.rotation.x = angle;

  const hinge = new THREE.Group();
  hinge.position.set(0.08, 1.08, 0);
  const petal = new THREE.Mesh(petalGeo, i % 2 === 0 ? matDarkAlloy : matInconel);
  petal.castShadow = true;
  hinge.add(petal);
  ringPivot.add(hinge);
  gNozzle.add(ringPivot);
  nozzlePetals.push(hinge);
}
tagPartKey(gNozzle, 'nozzle');

// Afterburner Plume + Mach Shock Diamonds
const plumeGroup = new THREE.Group();
plumeGroup.position.x = 0.95;
gNozzle.add(plumeGroup);

const outerPlumeMat = new THREE.MeshBasicMaterial({
  color: 0xff5a1f,
  transparent: true,
  opacity: 0.0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const outerPlume = new THREE.Mesh(new THREE.ConeGeometry(0.76, 3.6, 28, 1, true), outerPlumeMat);
outerPlume.rotation.z = -Math.PI / 2;
outerPlume.position.x = 1.8;
plumeGroup.add(outerPlume);

const innerPlumeMat = new THREE.MeshBasicMaterial({
  color: 0x7cc8ff,
  transparent: true,
  opacity: 0.0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const innerPlume = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.5, 24), innerPlumeMat);
innerPlume.rotation.z = -Math.PI / 2;
innerPlume.position.x = 1.25;
plumeGroup.add(innerPlume);

const shockDiamonds = [];
for (let d = 0; d < 4; d++) {
  const dMat = new THREE.MeshBasicMaterial({
    color: 0xeaf6ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.24 - d * 0.04, 0), dMat);
  diamond.scale.set(1.9, 0.7, 0.7);
  diamond.position.x = 0.55 + d * 0.68;
  plumeGroup.add(diamond);
  shockDiamonds.push(diamond);
}

// ============================================================================
// AIRFLOW PARTICLE STREAMLINES
// ============================================================================

const particleCount = 420;
const pPositions = new Float32Array(particleCount * 3);
const pColors = new Float32Array(particleCount * 3);
const pMeta = [];

for (let i = 0; i < particleCount; i++) {
  const isCore = i < particleCount * 0.45;
  const radius = isCore ? 0.45 + Math.random() * 0.45 : 1.05 + Math.random() * 0.62;
  const angle = Math.random() * Math.PI * 2;
  const x = -4.2 + Math.random() * 9.5;
  pMeta.push({ isCore, radius, angle, speed: 0.7 + Math.random() * 0.6 });
  pPositions[i * 3] = x;
  pPositions[i * 3 + 1] = Math.cos(angle) * radius;
  pPositions[i * 3 + 2] = Math.sin(angle) * radius;
}

const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));

const particleMat = new THREE.PointsMaterial({
  size: 0.065,
  vertexColors: true,
  transparent: true,
  opacity: 0.82,
  depthWrite: false,
});

const airflowPoints = new THREE.Points(particleGeo, particleMat);
engineRoot.add(airflowPoints);

// ============================================================================
// WEB AUDIO TURBINE SYNTH
// ============================================================================

let audioCtx = null;
let turbineOsc = null;
let noiseGain = null;
let oscGain = null;
let soundEnabled = false;

function toggleAudio() {
  const btn = document.getElementById('btn-audio');
  if (!soundEnabled) {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      turbineOsc = audioCtx.createOscillator();
      turbineOsc.type = 'sawtooth';
      turbineOsc.frequency.value = 260;

      const oscFilter = audioCtx.createBiquadFilter();
      oscFilter.type = 'bandpass';
      oscFilter.frequency.value = 600;
      oscFilter.Q.value = 4;

      oscGain = audioCtx.createGain();
      oscGain.gain.value = 0.025;
      turbineOsc.connect(oscFilter).connect(oscGain).connect(audioCtx.destination);
      turbineOsc.start();

      const bufferSize = audioCtx.sampleRate * 2;
      const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;

      const whiteNoise = audioCtx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const roarFilter = audioCtx.createBiquadFilter();
      roarFilter.type = 'lowpass';
      roarFilter.frequency.value = 420;

      noiseGain = audioCtx.createGain();
      noiseGain.gain.value = 0.04;
      whiteNoise.connect(roarFilter).connect(noiseGain).connect(audioCtx.destination);
      whiteNoise.start();
    } else if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    soundEnabled = true;
    btn.classList.add('active');
    btn.textContent = 'SOUND ON';
  } else {
    if (audioCtx) audioCtx.suspend();
    soundEnabled = false;
    btn.classList.remove('active');
    btn.textContent = 'SOUND OFF';
  }
}

// ============================================================================
// INTERACTIVE STATE, PART INSPECTION & DARK MODE
// ============================================================================

const state = {
  targetExplode: 0,
  currentExplode: 0,
  targetThrottle: 0.35,
  currentThrottle: 0.35,
  renderMode: 'solid',
  showAirflow: true,
  autoTour: false,
  darkMode: false,
  hudHidden: false,
  selectedPart: null,
  targetCamPos: null,
  targetCamLook: null,
};

const sliderExplode = document.getElementById('slider-explode');
const sliderThrottle = document.getElementById('slider-throttle');
const readoutExplode = document.getElementById('readout-explode');
const readoutThrottle = document.getElementById('readout-throttle');
const elThrust = document.getElementById('val-thrust');
const elBarThrust = document.getElementById('bar-thrust');
const elN1 = document.getElementById('val-n1');
const elN2 = document.getElementById('val-n2');
const elEgt = document.getElementById('val-egt');
const elNozzle = document.getElementById('val-nozzle');
const elAbStatus = document.getElementById('ab-status');
const elFps = document.getElementById('val-fps');
let fpsFrames = 0;
let fpsAccum = 0;

const calloutPin = document.getElementById('callout-pin');
const calloutCode = document.getElementById('callout-code');
const calloutTitle = document.getElementById('callout-title');
const calloutDesc = document.getElementById('callout-desc');
const calloutAlloy = document.getElementById('callout-alloy');
const calloutOp = document.getElementById('callout-op');

function selectPart(partKey) {
  state.selectedPart = partKey;
  document.querySelectorAll('#parts-list li').forEach((li) => {
    li.classList.toggle('active', li.dataset.part === partKey);
  });

  if (!partKey || !PART_SPECS[partKey]) {
    calloutPin.classList.add('hidden');
    return;
  }

  const spec = PART_SPECS[partKey];
  calloutCode.textContent = spec.code;
  calloutTitle.textContent = spec.title;
  calloutDesc.textContent = spec.desc;
  calloutAlloy.textContent = spec.alloy;
  calloutOp.textContent = spec.op;
  calloutPin.classList.remove('hidden');

  // If inspecting an internal stage while solid, switch to cutaway automatically
  if (
    ['lpc', 'hpc', 'combustor', 'turbine', 'shaft'].includes(partKey) &&
    state.renderMode === 'solid' &&
    state.currentExplode < 0.25
  ) {
    setRenderMode('cutaway');
  }
}

document.getElementById('callout-close').addEventListener('click', () => selectPart(null));

document.querySelectorAll('#parts-list li').forEach((li) => {
  li.addEventListener('click', () => {
    const key = li.dataset.part;
    selectPart(state.selectedPart === key ? null : key);
  });
});

// Raycasting for clicking directly on 3D engine parts
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 6) return; // Ignore orbit drags

  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(engineRoot.children, true);
  const validHit = hits.find((h) => h.object.userData.partKey);
  if (validHit) {
    selectPart(validHit.object.userData.partKey);
  } else {
    selectPart(null);
  }
});

// Dark / Light Studio Toggle
const btnTheme = document.getElementById('btn-theme');
btnTheme.addEventListener('click', () => {
  state.darkMode = !state.darkMode;
  document.body.classList.toggle('dark', state.darkMode);
  btnTheme.textContent = state.darkMode ? 'LIGHT MODE' : 'DARK MODE';
  btnTheme.classList.toggle('active', state.darkMode);

  const targetColor = state.darkMode ? DARK_BG : LIGHT_BG;
  scene.background.copy(targetColor);
  scene.fog.color.copy(targetColor);
  gridLight.visible = !state.darkMode;
  gridDark.visible = state.darkMode;
  floorMat.opacity = state.darkMode ? 0.32 : 0.14;
  renderer.toneMappingExposure = state.darkMode ? 1.25 : 1.12;
  matNacelleSolid.color.setHex(state.darkMode ? 0x262c36 : 0xf4f6f8);
});

// Hide HUD Toggle (Clean screen recording mode)
const btnHud = document.getElementById('btn-hud');
btnHud.addEventListener('click', () => {
  state.hudHidden = !state.hudHidden;
  document.body.classList.toggle('hud-hidden', state.hudHidden);
  btnHud.textContent = state.hudHidden ? 'SHOW HUD' : 'HIDE HUD';
  btnHud.classList.toggle('active', state.hudHidden);
});

sliderExplode.addEventListener('input', (e) => {
  state.autoTour = false;
  document.getElementById('btn-demo').classList.remove('active');
  state.targetExplode = parseFloat(e.target.value) / 100;
});

sliderThrottle.addEventListener('input', (e) => {
  state.autoTour = false;
  document.getElementById('btn-demo').classList.remove('active');
  state.targetThrottle = parseFloat(e.target.value) / 100;
});

function setRenderMode(mode) {
  state.renderMode = mode;
  document.querySelectorAll('.mode-btn[data-mode]').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });

  const isWire = mode === 'wireframe';
  const isXray = mode === 'xray';
  const isCutaway = mode === 'cutaway';

  coreMaterials.forEach((m) => {
    m.wireframe = isWire;
    m.transparent = isXray;
    m.opacity = isXray ? 0.38 : 1.0;
  });

  matNacelleSolid.wireframe = isWire;
  matNacelleGlass.wireframe = isWire;

  if (isCutaway) {
    nacelleTop.material = matNacelleGlass;
    nacelleBottom.material = matNacelleSolid;
  } else if (isXray) {
    nacelleTop.material = matNacelleGlass;
    nacelleBottom.material = matNacelleGlass;
  } else {
    nacelleTop.material = matNacelleSolid;
    nacelleBottom.material = matNacelleSolid;
  }
}

document.querySelectorAll('.mode-btn[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => setRenderMode(btn.dataset.mode));
});

document.getElementById('btn-airflow').addEventListener('click', (e) => {
  state.showAirflow = !state.showAirflow;
  airflowPoints.visible = state.showAirflow;
  e.currentTarget.classList.toggle('active', state.showAirflow);
});

const btnShowcase = document.getElementById('btn-showcase');
let showcaseActive = false;
let showcaseStartTime = 0;
let showcaseStepIdx = 0;

function pulseBtn(el) {
  if (!el) return;
  el.classList.add('demo-pulse');
  setTimeout(() => el.classList.remove('demo-pulse'), 220);
}

function setCamPreset(name) {
  const btn = document.querySelector(`.preset-btn[data-cam="${name}"]`);
  document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
  if (btn) {
    btn.classList.add('active');
    pulseBtn(btn);
  }
  const p = camPresets[name];
  state.targetCamPos = p.pos.clone();
  state.targetCamLook = p.look.clone();
}

function setDarkMode(enabled) {
  if (state.darkMode === enabled) return;
  btnTheme.click();
  pulseBtn(btnTheme);
}

function setSound(enabled) {
  if (soundEnabled === enabled) return;
  toggleAudio();
  pulseBtn(document.getElementById('btn-audio'));
}

const SHOWCASE_TIMELINE = [
  {
    at: 0.0,
    run: () => {
      state.autoTour = false;
      document.getElementById('btn-demo').classList.remove('active');
      setDarkMode(false);
      setRenderMode('solid');
      selectPart(null);
      setCamPreset('iso');
      state.targetExplode = 0;
      state.targetThrottle = 0.35;
      sliderExplode.value = 0;
      sliderThrottle.value = 35;
    },
  },
  {
    at: 2.0,
    run: () => {
      setRenderMode('cutaway');
      pulseBtn(document.querySelector('.mode-btn[data-mode="cutaway"]'));
      setCamPreset('side');
      state.targetExplode = 0.82;
      sliderExplode.value = 82;
    },
  },
  {
    at: 4.5,
    run: () => {
      selectPart('combustor');
      setSound(true);
    },
  },
  {
    at: 6.8,
    run: () => {
      selectPart(null);
      setRenderMode('xray');
      pulseBtn(document.querySelector('.mode-btn[data-mode="xray"]'));
      setCamPreset('intake');
    },
  },
  {
    at: 9.2,
    run: () => {
      setRenderMode('wireframe');
      pulseBtn(document.querySelector('.mode-btn[data-mode="wireframe"]'));
      setCamPreset('iso');
    },
  },
  {
    at: 11.4,
    run: () => {
      setDarkMode(true);
      setRenderMode('cutaway');
      pulseBtn(document.querySelector('.mode-btn[data-mode="cutaway"]'));
      state.targetThrottle = 1.0;
      sliderThrottle.value = 100;
    },
  },
  {
    at: 14.0,
    run: () => {
      setCamPreset('exhaust');
    },
  },
  {
    at: 16.4,
    run: () => {
      state.autoTour = true;
      const tourBtn = document.getElementById('btn-demo');
      tourBtn.classList.add('active');
      pulseBtn(tourBtn);
    },
  },
  {
    at: 18.8,
    run: () => {
      state.autoTour = false;
      document.getElementById('btn-demo').classList.remove('active');
      setSound(false);
      state.targetExplode = 0.35;
      sliderExplode.value = 35;
      state.targetThrottle = 1.0;
      sliderThrottle.value = 100;
      setCamPreset('iso');
    },
  },
  {
    at: 20.0,
    run: () => {
      stopShowcase();
    },
  },
];

function startShowcase() {
  showcaseActive = true;
  showcaseStartTime = performance.now();
  showcaseStepIdx = 0;
  btnShowcase.classList.add('active');
  SHOWCASE_TIMELINE[0].run();
  showcaseStepIdx = 1;
}

function stopShowcase() {
  showcaseActive = false;
  btnShowcase.classList.remove('active');
  btnShowcase.textContent = '20s DEMO';
}

btnShowcase.addEventListener('click', () => {
  if (showcaseActive) stopShowcase();
  else startShowcase();
});

document.getElementById('btn-demo').addEventListener('click', (e) => {
  state.autoTour = !state.autoTour;
  e.currentTarget.classList.toggle('active', state.autoTour);
});

document.getElementById('btn-audio').addEventListener('click', toggleAudio);

// Camera Presets
const camPresets = {
  iso: { pos: new THREE.Vector3(9.4, 3.6, 12.6), look: new THREE.Vector3(0.4, 0.25, 0) },
  intake: { pos: new THREE.Vector3(-9.8, 0.9, 2.4), look: new THREE.Vector3(-0.3, 0.25, 0) },
  side: { pos: new THREE.Vector3(0.5, 0.6, 14.2), look: new THREE.Vector3(0.5, 0.25, 0) },
  exhaust: { pos: new THREE.Vector3(10.6, 1.6, 3.8), look: new THREE.Vector3(1.2, 0.25, 0) },
};

document.querySelectorAll('.preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const p = camPresets[btn.dataset.cam];
    state.targetCamPos = p.pos.clone();
    state.targetCamLook = p.look.clone();
  });
});

renderer.domElement.addEventListener('dblclick', () => {
  const p = camPresets.iso;
  state.targetCamPos = p.pos.clone();
  state.targetCamLook = p.look.clone();
  document.querySelectorAll('.preset-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.cam === 'iso');
  });
});

controls.addEventListener('start', () => {
  state.targetCamPos = null;
  state.targetCamLook = null;
});

// ============================================================================
// MAIN ANIMATION LOOP
// ============================================================================

const clock = new THREE.Clock();
const projVec = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  fpsFrames++;
  fpsAccum += dt;
  if (fpsAccum >= 0.4) {
    elFps.textContent = Math.round(fpsFrames / fpsAccum);
    fpsFrames = 0;
    fpsAccum = 0;
  }

  if (showcaseActive) {
    const tSec = (performance.now() - showcaseStartTime) / 1000;
    const rem = Math.max(0, 20 - tSec);
    btnShowcase.textContent = `DEMO ${rem.toFixed(0)}s`;
    while (showcaseStepIdx < SHOWCASE_TIMELINE.length && tSec >= SHOWCASE_TIMELINE[showcaseStepIdx].at) {
      SHOWCASE_TIMELINE[showcaseStepIdx].run();
      showcaseStepIdx++;
    }
  }

  if (state.autoTour) {
    const cycle = (Math.sin(elapsed * 0.55 - Math.PI / 2) + 1) * 0.5;
    state.targetExplode = cycle;
    state.targetThrottle = 0.25 + ((Math.sin(elapsed * 0.85) + 1) * 0.5) * 0.75;
    sliderExplode.value = (state.targetExplode * 100).toFixed(1);
    sliderThrottle.value = Math.round(state.targetThrottle * 100);
    camera.position.x = Math.cos(elapsed * 0.22) * 12.2;
    camera.position.z = Math.sin(elapsed * 0.22) * 12.2;
    camera.position.y = 2.8 + Math.sin(elapsed * 0.35) * 1.1;
    controls.target.set(0.3, 0.25, 0);
  }

  state.currentExplode += (state.targetExplode - state.currentExplode) * Math.min(1, dt * 6.5);
  state.currentThrottle += (state.targetThrottle - state.currentThrottle) * Math.min(1, dt * 3.8);

  const t = state.currentThrottle;
  const ex = state.currentExplode;

  for (const a of assemblies) {
    a.group.position.x = a.baseX + a.explodeOffset * ex;
  }

  const n1AngularVel = (2.2 + t * 24.0) * dt;
  const n2AngularVel = (4.8 + t * 44.0) * dt;

  gSpinner.rotation.x += n1AngularVel;
  fanStage.rotation.x += n1AngularVel;
  lpcStages.forEach((st) => (st.rotation.x += n1AngularVel));
  lptStages.forEach((st) => (st.rotation.x -= n1AngularVel * 0.95));
  hpcStages.forEach((st) => (st.rotation.x -= n2AngularVel));
  hptStage.rotation.x += n2AngularVel;

  const glowIntensity = 0.35 + t * 3.2 + Math.sin(elapsed * 28) * 0.15 * t;
  matCombustorGlow.emissiveIntensity = glowIntensity;
  combustorLight.intensity = t * (state.darkMode ? 8.5 : 5.0);

  const isAfterburner = t > 0.78;
  const abFactor = Math.max(0, (t - 0.78) / 0.22);
  const petalAngle = -0.32 + t * 0.24 + abFactor * 0.14;
  for (const hinge of nozzlePetals) {
    hinge.rotation.z = petalAngle;
  }

  const flicker = 0.92 + Math.sin(elapsed * 55) * 0.08;
  outerPlumeMat.opacity = abFactor * (state.darkMode ? 0.8 : 0.62) * flicker;
  outerPlume.scale.set(1, 0.55 + abFactor * 0.75 * flicker, 1);

  innerPlumeMat.opacity = abFactor * (state.darkMode ? 0.92 : 0.78) * flicker;
  innerPlume.scale.set(1, 0.5 + abFactor * 0.72 * flicker, 1);

  shockDiamonds.forEach((d, idx) => {
    d.material.opacity = abFactor * (0.88 - idx * 0.16) * flicker;
    d.position.x = 0.5 + idx * (0.58 + abFactor * 0.16);
  });
  afterburnerLight.intensity = abFactor * (state.darkMode ? 14.0 : 9.0) * flicker;

  // Airflow Particles
  if (state.showAirflow) {
    const posArr = particleGeo.attributes.position.array;
    const colArr = particleGeo.attributes.color.array;
    const flowVel = (2.8 + t * 14.5) * dt;

    for (let i = 0; i < particleCount; i++) {
      const m = pMeta[i];
      let x = posArr[i * 3] + flowVel * m.speed;
      if (x > 5.8 + ex * 2.5) x = -4.2 - ex * 2.5;

      const swirl = x > -2.0 ? (0.4 + t * 2.2) * dt * (m.isCore ? 1.5 : 0.6) : 0;
      m.angle += swirl;

      let r = m.radius;
      if (m.isCore && x > -1.2 && x < 2.8) r *= 0.85;

      posArr[i * 3] = x;
      posArr[i * 3 + 1] = Math.cos(m.angle) * r;
      posArr[i * 3 + 2] = Math.sin(m.angle) * r;

      if (m.isCore && x > 0.6) {
        const heat = Math.min(1, (x - 0.6) / 1.8);
        colArr[i * 3] = 0.15 + heat * 0.85;
        colArr[i * 3 + 1] = 0.78 - heat * 0.45;
        colArr[i * 3 + 2] = 0.95 - heat * 0.85;
      } else {
        colArr[i * 3] = 0.12;
        colArr[i * 3 + 1] = 0.66;
        colArr[i * 3 + 2] = 0.94;
      }
    }
    particleGeo.attributes.position.needsUpdate = true;
    particleGeo.attributes.color.needsUpdate = true;
  }

  // Update 3D-Projected Inspection Callout Position
  if (state.selectedPart && assemblyMap[state.selectedPart]) {
    const entry = assemblyMap[state.selectedPart];
    const spec = PART_SPECS[state.selectedPart];
    projVec.set(
      entry.group.position.x + spec.pinOffset.x,
      engineRoot.position.y + spec.pinOffset.y,
      spec.pinOffset.z
    );
    projVec.project(camera);
    const sx = (projVec.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
    calloutPin.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
  }

  // Update Audio Synth
  if (soundEnabled && turbineOsc && oscGain && noiseGain) {
    turbineOsc.frequency.setTargetAtTime(190 + t * 620, audioCtx.currentTime, 0.05);
    oscGain.gain.setTargetAtTime(0.012 + t * 0.03, audioCtx.currentTime, 0.05);
    noiseGain.gain.setTargetAtTime(0.015 + t * 0.09 + abFactor * 0.08, audioCtx.currentTime, 0.05);
  }

  // Smooth Camera Preset Transition
  if (state.targetCamPos && state.targetCamLook) {
    camera.position.lerp(state.targetCamPos, Math.min(1, dt * 5.5));
    controls.target.lerp(state.targetCamLook, Math.min(1, dt * 5.5));
    if (camera.position.distanceTo(state.targetCamPos) < 0.04) {
      state.targetCamPos = null;
      state.targetCamLook = null;
    }
  }

  // Live Telemetry DOM
  const thrustKN = 14 + t * 112 + abFactor * 42;
  const n1Rpm = Math.round(780 + t * 2840);
  const n2Rpm = Math.round(4200 + t * 12400);
  const egtC = Math.round(380 + t * 540 + abFactor * 260);
  const nozzlePct = Math.round(58 + t * 28 + abFactor * 14);
  const exPct = Math.round(ex * 100);
  const thrPct = Math.round(t * 100);

  elThrust.textContent = thrustKN.toFixed(1);
  elBarThrust.style.width = `${Math.min(100, (thrustKN / 168) * 100)}%`;
  elN1.textContent = n1Rpm.toLocaleString();
  elN2.textContent = n2Rpm.toLocaleString();
  elEgt.textContent = egtC.toLocaleString();
  elNozzle.textContent = nozzlePct;
  readoutExplode.textContent = `${exPct}%`;

  const modeLabel = isAfterburner ? 'AFTERBURNER' : thrPct < 20 ? 'IDLE' : thrPct > 65 ? 'MAX CLIMB' : 'CRUISE';
  readoutThrottle.textContent = `${thrPct}% ${modeLabel}`;

  elAbStatus.textContent = isAfterburner ? 'AFTERBURNER' : 'NOMINAL';
  elAbStatus.classList.toggle('afterburner', isAfterburner);

  controls.update();
  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Keyboard shortcuts for quick demo & recording control
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (k === '1') setRenderMode('solid');
  else if (k === '2') setRenderMode('cutaway');
  else if (k === '3') setRenderMode('xray');
  else if (k === '4') setRenderMode('wireframe');
  else if (k === 'd') btnTheme.click();
  else if (k === 'h') btnHud.click();
  else if (k === 'p') btnShowcase.click();
  else if (k === ' ') {
    e.preventDefault();
    document.getElementById('btn-demo').click();
  } else if (k === 'r') {
    const p = camPresets.iso;
    state.targetCamPos = p.pos.clone();
    state.targetCamLook = p.look.clone();
    selectPart(null);
  } else if (k === 'escape') {
    selectPart(null);
  }
});
