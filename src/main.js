
import * as THREE from 'three';
import './style.css';

/* =========================================
   NITRO RUSH V11 - COMPLETE MAIN.JS
   Mobile racing game - touch controls
========================================= */

const $ = (id) => document.getElementById(id);

const ui = {
  scene: $('scene'),
  wallet: $('wallet'),
  bestDistance: $('bestDistance'),
  ownedCount: $('ownedCount'),
  rank: $('rank'),
  missionProgress: $('missionProgress'),
  missionBar: $('missionBar'),
  coinMissionProgress: $('coinMissionProgress'),
  coinMissionBar: $('coinMissionBar'),
  carName: $('carName'),
  carClass: $('carClass'),
  carStats: $('carStats'),
  upgradeCost: $('upgradeCost'),
  buyCarBtn: $('buyCarBtn'),
  upgradeBtn: $('upgradeBtn'),
  carSelector: $('carSelector'),
  distance: $('distance'),
  speed: $('speed'),
  score: $('score'),
  nearMisses: $('nearMisses'),
  pauseBtn: $('pauseBtn'),
  nitroPercent: $('nitroPercent'),
  nitroBar: $('nitroBar'),
  leftBtn: $('leftBtn'),
  rightBtn: $('rightBtn'),
  brakeBtn: $('brakeBtn'),
  accelerateBtn: $('accelerateBtn'),
  nitroBtn: $('nitroBtn'),
  playBtn: $('playBtn'),
  retryBtn: $('retryBtn'),
  homeBtn: $('homeBtn'),
  resumeBtn: $('resumeBtn'),
  quitBtn: $('quitBtn'),
  soundBtn: $('soundBtn'),
  soundSettingBtn: $('soundSettingBtn'),
  languageBtn: $('languageBtn'),
  tiltBtn: $('tiltBtn'),
  finalScore: $('finalScore'),
  finalDistance: $('finalDistance'),
  earnedCoins: $('earnedCoins'),
  resultTitle: $('resultTitle'),
  resultIcon: $('resultIcon'),
  toast: $('toast')
};

const sections = [
  'home', 'garage', 'missions', 'settings',
  'race', 'result', 'pause'
].reduce((obj, id) => {
  obj[id] = $(id);
  return obj;
}, {});

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const random = (min, max) => min + Math.random() * (max - min);

const cars = [
  { name: 'Street Racer', class: 'D CLASS', price: 0, maxSpeed: 190, handling: 65, boost: 55, color: 0xe53935 },
  { name: 'Night Runner', class: 'C CLASS', price: 2500, maxSpeed: 220, handling: 72, boost: 65, color: 0x168cff },
  { name: 'Thunder GT', class: 'B CLASS', price: 6000, maxSpeed: 250, handling: 78, boost: 75, color: 0xffb300 },
  { name: 'Phantom X', class: 'A CLASS', price: 12000, maxSpeed: 285, handling: 85, boost: 88, color: 0x9c55ff },
  { name: 'Hyper Beast', class: 'S CLASS', price: 25000, maxSpeed: 330, handling: 92, boost: 98, color: 0x19d7a0 }
];

const defaultSave = {
  coins: 1200,
  bestDistance: 0,
  selected: 0,
  owned: [0],
  upgrades: {},
  sound: true,
  language: 'EN'
};

let save;

try {
  save = {
    ...defaultSave,
    ...JSON.parse(localStorage.getItem('nitroRushSave') || '{}')
  };
} catch {
  save = { ...defaultSave };
}

if (!Array.isArray(save.owned)) save.owned = [0];
if (!save.owned.includes(0)) save.owned.push(0);
if (!save.upgrades || typeof save.upgrades !== 'object') save.upgrades = {};
save.selected = clamp(Number(save.selected) || 0, 0, cars.length - 1);

function saveGame() {
  try {
    localStorage.setItem('nitroRushSave', JSON.stringify(save));
  } catch (error) {
    console.warn('Save unavailable:', error);
  }
}

function toast(message) {
  if (!ui.toast) return;
  ui.toast.textContent = message;
  ui.toast.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => ui.toast.classList.remove('show'), 2200);
}

function showSection(name) {
  Object.entries(sections).forEach(([key, element]) => {
    if (element) {
      element.classList.toggle('active', key === name);
      element.style.display = key === name ? '' : 'none';
    }
  });
}

function updateWallet() {
  if (ui.wallet) ui.wallet.textContent = Math.floor(save.coins).toLocaleString();
  if (ui.bestDistance) ui.bestDistance.textContent = Math.floor(save.bestDistance) + ' m';
  if (ui.ownedCount) ui.ownedCount.textContent = save.owned.length;
  if (ui.rank) ui.rank.textContent = save.owned.length >= 5 ? 'ELITE' : 'ROOKIE';
}

function getUpgrade(index = save.selected) {
  return Number(save.upgrades[index] || 0);
}

function updateGarage() {
  const car = cars[save.selected];
  if (!car) return;

  const level = getUpgrade();
  const cost = 500 + level * 350;

  if (ui.carName) ui.carName.textContent = car.name;
  if (ui.carClass) ui.carClass.textContent = car.class;

  if (ui.carStats) {
    ui.carStats.innerHTML = `
      <span><b>${Math.min(99, car.maxSpeed / 4 + level * 4)}</b> SPEED</span>
      <span><b>${Math.min(99, car.handling / 1.2 + level * 2)}</b> HANDLING</span>
      <span><b>${Math.min(99, car.boost + level * 2)}</b> NITRO</span>
    `;
  }

  const owned = save.owned.includes(save.selected);

  if (ui.buyCarBtn) {
    ui.buyCarBtn.disabled = owned || save.coins < car.price;
    ui.buyCarBtn.textContent = owned ? 'OWNED' : `BUY - ${car.price.toLocaleString()}`;
  }

  if (ui.upgradeBtn) {
    ui.upgradeBtn.disabled = !owned || save.coins < cost || level >= 10;
    ui.upgradeBtn.textContent = level >= 10 ? 'MAX LEVEL' : `UPGRADE - ${cost}`;
  }

  if (ui.upgradeCost) ui.upgradeCost.textContent = cost;

  if (ui.carSelector) {
    ui.carSelector.innerHTML = '';
    cars.forEach((item, index) => {
      const button = document.createElement('button');
      button.className = 'car-option' + (index === save.selected ? ' active' : '');
      button.textContent = item.name;
      button.addEventListener('click', () => {
        save.selected = index;
        saveGame();
        updateGarage();
      });
      ui.carSelector.appendChild(button);
    });
  }
}

ui.buyCarBtn?.addEventListener('click', () => {
  const car = cars[save.selected];
  if (!car || save.owned.includes(save.selected)) return;
  if (save.coins < car.price) return toast('NOT ENOUGH COINS');

  save.coins -= car.price;
  save.owned.push(save.selected);
  saveGame();
  updateGarage();
  updateWallet();
  toast('CAR UNLOCKED!');
});

ui.upgradeBtn?.addEventListener('click', () => {
  const level = getUpgrade();
  const cost = 500 + level * 350;

  if (!save.owned.includes(save.selected)) return toast('BUY THIS CAR FIRST');
  if (level >= 10) return toast('MAX UPGRADE');
  if (save.coins < cost) return toast('NOT ENOUGH COINS');

  save.coins -= cost;
  save.upgrades[save.selected] = level + 1;
  saveGame();
  updateGarage();
  updateWallet();
  toast('ENGINE UPGRADED!');
});

/* =========================================
   THREE.JS WORLD
========================================= */

let renderer;
let camera;
let scene;
let car;
let road;
let roadLines = [];
let scenery = [];
let traffic = [];
let wheels = [];
let animationId = 0;
let lastTime = performance.now();

const clock = new THREE.Clock();

const game = {
  running: false,
  paused: false,
  finished: false,
  speed: 0,
  distance: 0,
  score: 0,
  nearMisses: 0,
  nitro: 100,
  steering: 0,
  accelerating: false,
  braking: false,
  usingNitro: false,
  worldZ: 0,
  spawnTimer: 0,
  sound: save.sound
};

function createRenderer() {
  if (!ui.scene) {
    console.error('Missing #scene element in index.html');
    return;
  }

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (error) {
    console.error('WebGL could not start:', error);
    toast('3D GRAPHICS NOT AVAILABLE');
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(ui.scene.clientWidth || window.innerWidth, ui.scene.clientHeight || window.innerHeight);
  renderer.shadowMap.enabled = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  ui.scene.innerHTML = '';
  ui.scene.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101a2c);
  scene.fog = new THREE.Fog(0x101a2c, 35, 180);

  camera = new THREE.PerspectiveCamera(
    62,
    (ui.scene.clientWidth || window.innerWidth) / (ui.scene.clientHeight || window.innerHeight),
    0.1,
    300
  );

  camera.position.set(0, 5.5, 10);
  camera.lookAt(0, 0.7, -12);

  const hemi = new THREE.HemisphereLight(0x9dbdff, 0x20202b, 2.0);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffffff, 2.1);
  sun.position.set(-8, 15, 8);
  scene.add(sun);

  createRoad();
  createCar();
  createEnvironment();
  createTraffic();

  window.addEventListener('resize', resizeRenderer);
}

function createRoad() {
  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x242a33,
    roughness: 0.88,
    metalness: 0.08
  });

  road = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 260),
    roadMaterial
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, -95);
  scene.add(road);

  const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xf4f4ed });

  for (let i = 0; i < 32; i++) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.025, 3.2),
      lineMaterial
    );
    line.position.set(0, 0.025, 8 - i * 8);
    scene.add(line);
    roadLines.push(line);
  }

  const edgeMaterial = new THREE.MeshBasicMaterial({ color: 0xffc247 });

  [-8.8, 8.8].forEach(x => {
    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.04, 260),
      edgeMaterial
    );
    edge.position.set(x, 0.03, -95);
    scene.add(edge);
  });
}

function createCar() {
  car = new THREE.Group();

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: cars[save.selected].color,
    metalness: 0.72,
    roughness: 0.25
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.58, 3.7),
    bodyMaterial
  );
  body.position.y = 0.72;
  car.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.7, 1.65),
    new THREE.MeshStandardMaterial({
      color: 0x18283b,
      metalness: 0.5,
      roughness: 0.2
    })
  );
  cabin.position.set(0, 1.28, -0.25);
  car.add(cabin);

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.35, 0.06),
    new THREE.MeshBasicMaterial({ color: 0x8ebce2 })
  );
  glass.position.set(0, 1.36, -1.1);
  car.add(glass);

  const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x101014 });
  const wheelGeometry = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 12);

  [
    [-0.98, 0.4, -1.15],
    [0.98, 0.4, -1.15],
    [-0.98, 0.4, 1.15],
    [0.98, 0.4, 1.15]
  ].forEach(position => {
    const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(...position);
    car.add(wheel);
    wheels.push(wheel);
  });

  const lightMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });

  [-0.62, 0.62].forEach(x => {
    const light = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.16, 0.08),
      lightMaterial
    );
    light.position.set(x, 0.78, -1.88);
    car.add(light);
  });

  car.position.set(0, 0, 3);
  scene.add(car);
}

function createEnvironment() {
  const buildingMaterials = [
    0x26374c, 0x344154, 0x202d40, 0x3d4654
  ].map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.9 }));

  for (let i = 0; i < 30; i++) {
    [-1, 1].forEach(side => {
      const height = random(7, 22);
      const building = new THREE.Mesh(
        new THREE.BoxGeometry(random(5, 10), height, random(6, 12)),
        buildingMaterials[Math.floor(Math.random() * buildingMaterials.length)]
      );

      building.position.set(
        side * random(13, 21),
        height / 2,
        -i * 12 - random(0, 8)
      );

      scene.add(building);
      scenery.push(building);
    });
  }

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 300),
    new THREE.MeshStandardMaterial({ color: 0x182332, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.08, -100);
  scene.add(ground);
}

function createTraffic() {
  const colors = [0xf2b544, 0x2678cb, 0xbcc4d0, 0x36a889];

  for (let i = 0; i < 5; i++) {
    const group = new THREE.Group();

    const material = new THREE.MeshStandardMaterial({
      color: colors[i % colors.length],
      metalness: 0.45,
      roughness: 0.35
    });

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.7, 3.2),
      material
    );
    base.position.y = 0.65;
    group.add(base);

    const top = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.55, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x1d2c40 })
    );
    top.position.set(0, 1.25, 0);
    group.add(top);

    group.position.set(random(-5.5, 5.5), 0, -random(30, 180));
    group.userData.passed = false;
    scene.add(group);
    traffic.push(group);
  }
}

function resizeRenderer() {
  if (!renderer || !camera || !ui.scene) return;
  const width = ui.scene.clientWidth || window.innerWidth;
  const height = ui.scene.clientHeight || window.innerHeight;
  renderer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

/* =========================================
   SOUND
========================================= */

let audioCtx = null;
let engineOsc = null;
let engineGain = null;

function initAudio() {
  if (!game.sound) return;

  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      engineOsc = audioCtx.createOscillator();
      engineGain = audioCtx.createGain();

      engineOsc.type = 'sawtooth';
      engineOsc.frequency.value = 55;
      engineGain.gain.value = 0;

      engineOsc.connect(engineGain);
      engineGain.connect(audioCtx.destination);
      engineOsc.start();
    }

    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (error) {
    console.warn('Audio unavailable:', error);
  }
}

function updateEngineSound() {
  if (!audioCtx || !engineOsc || !engineGain) return;

  const frequency = 48 + game.speed * 1.1;
  const volume = game.running && !game.paused ? 0.025 : 0;

  engineOsc.frequency.setTargetAtTime(frequency, audioCtx.currentTime, 0.08);
  engineGain.gain.setTargetAtTime(volume, audioCtx.currentTime, 0.12);
}

function beep(frequency = 500, duration = 0.08) {
  if (!game.sound) return;

  try {
    initAudio();
    if (!audioCtx) return;

    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    oscillator.connect(gain);
    gain.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (error) {
    console.warn('Sound error:', error);
  }
}

/* =========================================
   TOUCH CONTROLS
========================================= */

const heldPointers = new Map();

function releaseControls() {
  heldPointers.clear();
  game.steering = 0;
  game.accelerating = false;
  game.braking = false;
  game.usingNitro = false;
  updateControlButtons();
}

function updateControlButtons() {
  ui.leftBtn?.classList.toggle('pressed', game.steering < 0);
  ui.rightBtn?.classList.toggle('pressed', game.steering > 0);
  ui.brakeBtn?.classList.toggle('pressed', game.braking);
  ui.accelerateBtn?.classList.toggle('pressed', game.accelerating);
  ui.nitroBtn?.classList.toggle('pressed', game.usingNitro);
}

function bindHold(button, action, pointerKey) {
  if (!button) return;

  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    button.setPointerCapture?.(event.pointerId);
    heldPointers.set(event.pointerId, pointerKey);
    action(true);
    updateControlButtons();
  });

  const release = event => {
    if (!heldPointers.has(event.pointerId)) return;
    heldPointers.delete(event.pointerId);
    action(false);
    updateControlButtons();
  };

  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
  button.addEventListener('contextmenu', event => event.preventDefault());
}

bindHold(ui.leftBtn, value => {
  game.steering = value ? -1 : (game.steering === -1 ? 0 : game.steering);
}, 'left');

bindHold(ui.rightBtn, value => {
  game.steering = value ? 1 : (game.steering === 1 ? 0 : game.steering);
}, 'right');

bindHold(ui.brakeBtn, value => game.braking = value, 'brake');
bindHold(ui.accelerateBtn, value => game.accelerating = value, 'gas');
bindHold(ui.nitroBtn, value => game.usingNitro = value, 'nitro');

window.addEventListener('blur', releaseControls);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    releaseControls();
    if (game.running) pauseGame();
  }
});

/* =========================================
   GAME FLOW
========================================= */

function resetRace() {
  game.speed = 0;
  game.distance = 0;
  game.score = 0;
  game.nearMisses = 0;
  game.nitro = 100;
  game.worldZ = 0;
  game.spawnTimer = 0;
  game.finished = false;

  if (car) {
    car.position.x = 0;
    car.rotation.z = 0;
    car.children[0].material.color.setHex(cars[save.selected].color);
  }

  traffic.forEach((vehicle, index) => {
    vehicle.position.set(random(-5.5, 5.5), 0, -35 - index * 30);
    vehicle.userData.passed = false;
  });

  roadLines.forEach((line, index) => {
    line.position.z = 8 - index * 8;
  });

  releaseControls();
  updateHUD();
}

function startGame() {
  if (!renderer) createRenderer();
  if (!renderer) return;

  initAudio();
  resetRace();

  game.running = true;
  game.paused = false;
  lastTime = performance.now();

  showSection('race');
  clock.start();
  beep(700, 0.12);
  updateEngineSound();
}

function pauseGame() {
  if (!game.running || game.paused) return;
  game.paused = true;
  releaseControls();
  showSection('pause');
  updateEngineSound();
}

function resumeGame() {
  if (!game.running || !game.paused) return;
  game.paused = false;
  lastTime = performance.now();
  showSection('race');
  updateEngineSound();
}

function endGame() {
  if (game.finished) return;

  game.finished = true;
  game.running = false;
  game.paused = false;
  releaseControls();

  const earned = Math.max(10, Math.floor(game.distance / 15) + game.nearMisses * 15);
  save.coins += earned;
  save.bestDistance = Math.max(save.bestDistance, Math.floor(game.distance));
  saveGame();

  if (ui.finalScore) ui.finalScore.textContent = Math.floor(game.score).toLocaleString();
  if (ui.finalDistance) ui.finalDistance.textContent = Math.floor(game.distance) + ' m';
  if (ui.earnedCoins) ui.earnedCoins.textContent = earned.toLocaleString();
  if (ui.resultTitle) ui.resultTitle.textContent = 'RACE FINISHED';
  if (ui.resultIcon) ui.resultIcon.textContent = '🏁';

  updateWallet();
  showSection('result');
  beep(350, 0.3);
  updateEngineSound();
}

ui.playBtn?.addEventListener('click', startGame);
ui.retryBtn?.addEventListener('click', startGame);
ui.pauseBtn?.addEventListener('click', pauseGame);
ui.resumeBtn?.addEventListener('click', resumeGame);

ui.homeBtn?.addEventListener('click', () => {
  game.running = false;
  game.paused = false;
  releaseControls();
  showSection('home');
  updateWallet();
  updateEngineSound();
});

ui.quitBtn?.addEventListener('click', () => {
  game.running = false;
  game.paused = false;
  releaseControls();
  showSection('home');
  updateEngineSound();
});

/* =========================================
   GAME UPDATE
========================================= */

function updateRoad(delta, movement) {
  roadLines.forEach(line => {
    line.position.z += movement * delta;

    if (line.position.z > 12) {
      line.position.z -= 256;
    }
  });

  scenery.forEach(building => {
    building.position.z += movement * delta;

    if (building.position.z > 20) {
      building.position.z -= 360;
    }
  });
}

function updateTraffic(delta, movement) {
  traffic.forEach(vehicle => {
    vehicle.position.z += movement * delta * 0.85;

  
