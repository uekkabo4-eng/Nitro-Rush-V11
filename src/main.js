
import * as THREE from 'three';
import './style.css';

/* NITRO RUSH V11 - complete, syntax-checked game controller */
const $ = (id) => document.getElementById(id);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const random = (min, max) => min + Math.random() * (max - min);

const ui = {
  scene: $('scene'), wallet: $('wallet'), bestDistance: $('bestDistance'),
  ownedCount: $('ownedCount'), rank: $('rank'), missionProgress: $('missionProgress'),
  missionBar: $('missionBar'), coinMissionProgress: $('coinMissionProgress'),
  coinMissionBar: $('coinMissionBar'), carName: $('carName'), carClass: $('carClass'),
  carStats: $('carStats'), upgradeCost: $('upgradeCost'), buyCarBtn: $('buyCarBtn'),
  upgradeBtn: $('upgradeBtn'), carSelector: $('carSelector'), distance: $('distance'),
  speed: $('speed'), score: $('score'), nearMisses: $('nearMisses'), pauseBtn: $('pauseBtn'),
  nitroPercent: $('nitroPercent'), nitroBar: $('nitroBar'), leftBtn: $('leftBtn'),
  rightBtn: $('rightBtn'), brakeBtn: $('brakeBtn'), accelerateBtn: $('accelerateBtn'),
  nitroBtn: $('nitroBtn'), playBtn: $('playBtn'), retryBtn: $('retryBtn'), homeBtn: $('homeBtn'),
  resumeBtn: $('resumeBtn'), quitBtn: $('quitBtn'), soundBtn: $('soundBtn'),
  soundSettingBtn: $('soundSettingBtn'), languageBtn: $('languageBtn'), tiltBtn: $('tiltBtn'),
  finalScore: $('finalScore'), finalDistance: $('finalDistance'), earnedCoins: $('earnedCoins'),
  resultTitle: $('resultTitle'), resultIcon: $('resultIcon'), toast: $('toast')
};

const sectionNames = ['home', 'garage', 'missions', 'settings', 'race', 'result', 'pause'];
const sections = Object.fromEntries(sectionNames.map(name => [name, $(name)]));
const cars = [
  { name: 'Street Racer', class: 'D CLASS', price: 0, maxSpeed: 190, handling: 65, boost: 55, color: 0xe53935 },
  { name: 'Night Runner', class: 'C CLASS', price: 2500, maxSpeed: 220, handling: 72, boost: 65, color: 0x168cff },
  { name: 'Thunder GT', class: 'B CLASS', price: 6000, maxSpeed: 250, handling: 78, boost: 75, color: 0xffb300 },
  { name: 'Phantom X', class: 'A CLASS', price: 12000, maxSpeed: 285, handling: 85, boost: 88, color: 0x9c55ff },
  { name: 'Hyper Beast', class: 'S CLASS', price: 25000, maxSpeed: 330, handling: 92, boost: 98, color: 0x19d7a0 }
];
const defaultSave = { coins: 1200, bestDistance: 0, selected: 0, owned: [0], upgrades: {}, sound: true, language: 'AR' };
let save;
try {
  const stored = JSON.parse(localStorage.getItem('nitroRushSave') || '{}');
  save = { ...defaultSave, ...stored };
} catch { save = { ...defaultSave }; }
if (!Array.isArray(save.owned)) save.owned = [0];
if (!save.owned.includes(0)) save.owned.push(0);
if (!save.upgrades || typeof save.upgrades !== 'object') save.upgrades = {};
save.selected = clamp(Number(save.selected) || 0, 0, cars.length - 1);

function saveGame() {
  try { localStorage.setItem('nitroRushSave', JSON.stringify(save)); }
  catch (error) { console.warn('Could not save game:', error); }
}
let toastTimer;
function toast(message) {
  if (!ui.toast) return;
  ui.toast.textContent = message;
  ui.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ui.toast.classList.remove('show'), 2100);
}
function showSection(name) {
  for (const [key, element] of Object.entries(sections)) {
    if (!element) continue;
    element.classList.toggle('active', key === name);
    element.style.display = key === name ? '' : 'none';
  }
}
function updateWallet() {
  if (ui.wallet) ui.wallet.textContent = Math.floor(save.coins).toLocaleString();
  if (ui.bestDistance) ui.bestDistance.textContent = Math.floor(save.bestDistance);
  if (ui.ownedCount) ui.ownedCount.textContent = save.owned.length;
  if (ui.rank) ui.rank.textContent = save.owned.length >= 4 ? 'ELITE' : 'ROOKIE';
  if (ui.missionProgress) ui.missionProgress.textContent = `${Math.min(500, Math.floor(save.bestDistance))} / 500 m`;
  if (ui.missionBar) ui.missionBar.style.width = `${clamp(save.bestDistance / 500 * 100, 0, 100)}%`;
}
function getUpgrade(index = save.selected) { return Number(save.upgrades[index] || 0); }
function updateGarage() {
  const item = cars[save.selected];
  const level = getUpgrade();
  const cost = 500 + level * 350;
  if (ui.carName) ui.carName.textContent = item.name;
  if (ui.carClass) ui.carClass.textContent = `${item.class} · LEVEL ${level}`;
  if (ui.carStats) ui.carStats.innerHTML = `<span><b>${Math.min(99, Math.round(item.maxSpeed / 4 + level * 3))}</b> SPEED</span><span><b>${Math.min(99, item.handling + level * 2)}</b> HANDLING</span><span><b>${Math.min(99, item.boost + level * 2)}</b> NITRO</span>`;
  const owned = save.owned.includes(save.selected);
  if (ui.buyCarBtn) { ui.buyCarBtn.disabled = owned || save.coins < item.price; ui.buyCarBtn.textContent = owned ? 'OWNED' : `BUY · ${item.price.toLocaleString()}`; }
  if (ui.upgradeBtn) { ui.upgradeBtn.disabled = !owned || save.coins < cost || level >= 10; ui.upgradeBtn.textContent = level >= 10 ? 'MAX LEVEL' : `UPGRADE · ${cost} ◆`; }
  if (ui.upgradeCost) ui.upgradeCost.textContent = cost;
  if (ui.carSelector) {
    ui.carSelector.replaceChildren();
    cars.forEach((carItem, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `car-option${index === save.selected ? ' active' : ''}`;
      button.textContent = `${carItem.name}${save.owned.includes(index) ? ' ✓' : ''}`;
      button.addEventListener('click', () => { save.selected = index; saveGame(); updateGarage(); });
      ui.carSelector.appendChild(button);
    });
  }
}
ui.buyCarBtn?.addEventListener('click', () => {
  const item = cars[save.selected];
  if (save.owned.includes(save.selected)) return;
  if (save.coins < item.price) return toast('NOT ENOUGH COINS');
  save.coins -= item.price; save.owned.push(save.selected); saveGame(); updateGarage(); updateWallet(); toast('CAR UNLOCKED!');
});
ui.upgradeBtn?.addEventListener('click', () => {
  const level = getUpgrade(); const cost = 500 + level * 350;
  if (!save.owned.includes(save.selected)) return toast('BUY THIS CAR FIRST');
  if (level >= 10) return toast('MAX UPGRADE');
  if (save.coins < cost) return toast('NOT ENOUGH COINS');
  save.coins -= cost; save.upgrades[save.selected] = level + 1; saveGame(); updateGarage(); updateWallet(); toast('ENGINE UPGRADED!');
});

/* Three.js scene */
let renderer, camera, world, playerCar, road;
const roadLines = [], scenery = [], traffic = [], wheels = [];
let lastFrame = 0;
const game = { running: false, paused: false, finished: false, speed: 0, distance: 0, score: 0, nearMisses: 0, nitro: 100, steering: 0, accelerating: false, braking: false, usingNitro: false };
function makeMaterial(color, roughness = 0.55, metalness = 0.15) { return new THREE.MeshStandardMaterial({ color, roughness, metalness }); }
function createCar() {
  playerCar = new THREE.Group();
  const paint = makeMaterial(cars[save.selected].color, 0.25, 0.7);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.58, 3.7), paint); body.position.y = 0.72; playerCar.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.7, 1.65), makeMaterial(0x14263a, 0.18, 0.45)); cabin.position.set(0, 1.28, -0.25); playerCar.add(cabin);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.32, 0.06), new THREE.MeshBasicMaterial({ color: 0x8ebce2 })); glass.position.set(0, 1.36, -1.1); playerCar.add(glass);
  const wheelGeometry = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 12);
  for (const p of [[-0.98,0.4,-1.15],[0.98,0.4,-1.15],[-0.98,0.4,1.15],[0.98,0.4,1.15]]) {
    const wheel = new THREE.Mesh(wheelGeometry, makeMaterial(0x101014, 0.9)); wheel.rotation.z = Math.PI / 2; wheel.position.set(...p); playerCar.add(wheel); wheels.push(wheel);
  }
  for (const x of [-0.62, 0.62]) { const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.38,0.16,0.08), new THREE.MeshBasicMaterial({ color: 0xffffff })); lamp.position.set(x,0.78,-1.88); playerCar.add(lamp); }
  playerCar.position.set(0, 0, 3); world.add(playerCar);
}
function createWorld() {
  if (!ui.scene) throw new Error('Missing #scene element');
  renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(ui.scene.clientWidth || innerWidth, ui.scene.clientHeight || innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  ui.scene.replaceChildren(renderer.domElement);
  world = new THREE.Scene(); world.background = new THREE.Color(0x101a2c); world.fog = new THREE.Fog(0x101a2c, 35, 180);
  camera = new THREE.PerspectiveCamera(62, (ui.scene.clientWidth || innerWidth) / (ui.scene.clientHeight || innerHeight), 0.1, 300);
  camera.position.set(0, 5.5, 10); camera.lookAt(0, 0.7, -12);
  world.add(new THREE.HemisphereLight(0xa9c7ff, 0x20202b, 1.8));
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(-8, 15, 8); world.add(sun);
  road = new THREE.Mesh(new THREE.PlaneGeometry(18, 260), makeMaterial(0x242a33, 0.9, 0.05)); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -95); world.add(road);
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xf4f4ed });
  for (let i = 0; i < 32; i++) { const dash = new THREE.Mesh(new THREE.BoxGeometry(0.16,0.025,3.2), dashMat); dash.position.set(0,0.025,8-i*8); world.add(dash); roadLines.push(dash); }
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0xffc247 });
  for (const x of [-8.8, 8.8]) { const edge = new THREE.Mesh(new THREE.BoxGeometry(0.22,0.04,260), edgeMat); edge.position.set(x,0.03,-95); world.add(edge); }
  const buildingMats = [0x26374c,0x344154,0x202d40,0x3d4654].map(c => makeMaterial(c,0.95,0));
  for (let i=0;i<30;i++) for (const side of [-1,1]) { const h=random(7,22); const b=new THREE.Mesh(new THREE.BoxGeometry(random(5,10),h,random(6,12)),buildingMats[i%buildingMats.length]); b.position.set(side*random(13,21),h/2,-i*12-random(0,8)); world.add(b); scenery.push(b); }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300,300), makeMaterial(0x182332,1,0)); ground.rotation.x=-Math.PI/2; ground.position.set(0,-0.08,-100); world.add(ground);
  const trafficColors=[0xf2b544,0x2678cb,0xbcc4d0,0x36a889];
  for(let i=0;i<5;i++){const group=new THREE.Group();const base=new THREE.Mesh(new THREE.BoxGeometry(1.8,0.7,3.2),makeMaterial(trafficColors[i%trafficColors.length],0.35,0.4));base.position.y=0.65;group.add(base);const top=new THREE.Mesh(new THREE.BoxGeometry(1.4,0.55,1.5),makeMaterial(0x1d2c40,0.2,0.3));top.position.y=1.25;group.add(top);group.position.set(random(-5.5,5.5),0,-random(30,180));world.add(group);traffic.push(group);}
  createCar();
  window.addEventListener('resize', resizeRenderer);
}
function resizeRenderer(){ if(!renderer||!camera||!ui.scene)return; const w=ui.scene.clientWidth||innerWidth,h=ui.scene.clientHeight||innerHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix(); }
function refreshCarPaint(){ if(playerCar?.children[0]?.material) playerCar.children[0].material.color.setHex(cars[save.selected].color); }

/* Lightweight engine sound */
let audioContext, engineOscillator, engineVolume;
function initAudio(){ if(!game.sound)return; try { if(!audioContext){audioContext=new (window.AudioContext||window.webkitAudioContext)();engineOscillator=audioContext.createOscillator();engineVolume=audioContext.createGain();engineOscillator.type='sawtooth';engineOscillator.frequency.value=55;engineVolume.gain.value=0;engineOscillator.connect(engineVolume);engineVolume.connect(audioContext.destination);engineOscillator.start();} if(audioContext.state==='suspended')audioContext.resume(); } catch(e){console.warn('Audio unavailable',e);} }
function updateEngineSound(){ if(!audioContext||!engineOscillator||!engineVolume)return;engineOscillator.frequency.setTargetAtTime(48+game.speed*1.1,audioContext.currentTime,0.08);engineVolume.gain.setTargetAtTime(game.running&&!game.paused&&game.sound?0.025:0,audioContext.currentTime,0.12); }
function beep(freq=500,duration=0.08){ if(!game.sound)return;try{initAudio();if(!audioContext)return;const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.frequency.value=freq;gain.gain.setValueAtTime(0.06,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(0.001,audioContext.currentTime+duration);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+duration);}catch(e){console.warn(e);} }

/* Touch buttons: left is negative X, right is positive X */
const activePointers = new Map();
function releaseControls(){ activePointers.clear();game.steering=0;game.accelerating=false;game.braking=false;game.usingNitro=false;updateControlButtons(); }
function updateControlButtons(){ ui.leftBtn?.classList.toggle('pressed',game.steering<0);ui.rightBtn?.classList.toggle('pressed',game.steering>0);ui.brakeBtn?.classList.toggle('pressed',game.braking);ui.accelerateBtn?.classList.toggle('pressed',game.accelerating);ui.nitroBtn?.classList.toggle('pressed',game.usingNitro); }
function bindHold(button,key,on){ if(!button)return;button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture?.(e.pointerId);activePointers.set(e.pointerId,key);on(true);updateControlButtons();});const up=e=>{if(!activePointers.has(e.pointerId))return;activePointers.delete(e.pointerId);on(false);updateControlButtons();};button.addEventListener('pointerup',up);button.addEventListener('pointercancel',up);button.addEventListener('lostpointercapture',up);button.addEventListener('contextmenu',e=>e.preventDefault()); }
bindHold(ui.leftBtn,'left',v=>{game.steering=v?-1:(game.steering===-1?0:game.steering);});
bindHold(ui.rightBtn,'right',v=>{game.steering=v?1:(game.steering===1?0:game.steering);});
bindHold(ui.brakeBtn,'brake',v=>{game.braking=v;});
bindHold(ui.accelerateBtn,'gas',v=>{game.accelerating=v;});
bindHold(ui.nitroBtn,'nitro',v=>{game.usingNitro=v;});
window.addEventListener('blur',releaseControls);
document.addEventListener('visibilitychange',()=>{if(document.hidden){releaseControls();if(game.running&&!game.paused)pauseGame();}});

function updateHUD(){
  if(ui.distance)ui.distance.textContent=Math.floor(game.distance);
  if(ui.speed)ui.speed.textContent=Math.floor(game.speed);
  if(ui.score)ui.score.textContent=Math.floor(game.score).toLocaleString();
  if(ui.nearMisses)ui.nearMisses.textContent=game.nearMisses;
  if(ui.nitroPercent)ui.nitroPercent.textContent=`${Math.floor(game.nitro)}%`;
  if(ui.nitroBar)ui.nitroBar.style.width=`${game.nitro}%`;
  if(ui.coinMissionProgress)ui.coinMissionProgress.textContent=`${Math.min(20,Math.floor(game.score/100))} / 20`;
  if(ui.coinMissionBar)ui.coinMissionBar.style.width=`${clamp(game.score/20,0,100)}%`;
}
function resetRace(){game.speed=0;game.distance=0;game.score=0;game.nearMisses=0;game.nitro=100;game.finished=false;refreshCarPaint();if(playerCar){playerCar.position.x=0;playerCar.rotation.z=0;}traffic.forEach((v,i)=>{v.position.set(random(-5.5,5.5),0,-35-i*30);v.userData.passed=false;});roadLines.forEach((line,i)=>line.position.z=8-i*8);releaseControls();updateHUD();}
function startGame(){try{if(!renderer)createWorld();}catch(e){console.error(e);toast('3D GRAPHICS COULD NOT START');return;}initAudio();resetRace();game.running=true;game.paused=false;lastFrame=performance.now();showSection('race');beep(700,0.12);updateEngineSound();}
function pauseGame(){if(!game.running||game.paused)return;game.paused=true;releaseControls();showSection('pause');updateEngineSound();}
function resumeGame(){if(!game.running||!game.paused)return;game.paused=false;lastFrame=performance.now();showSection('race');updateEngineSound();}
function endGame(){if(game.finished)return;game.finished=true;game.running=false;game.paused=false;releaseControls();const earned=Math.max(10,Math.floor(game.distance/15)+game.nearMisses*15);save.coins+=earned;save.bestDistance=Math.max(save.bestDistance,Math.floor(game.distance));saveGame();if(ui.finalScore)ui.finalScore.textContent=Math.floor(game.score).toLocaleString();if(ui.finalDistance)ui.finalDistance.textContent=`${Math.floor(game.distance)} m`;if(ui.earnedCoins)ui.earnedCoins.textContent=`${earned} ◆`;if(ui.resultTitle)ui.resultTitle.textContent='RACE FINISHED';if(ui.resultIcon)ui.resultIcon.textContent='🏁';updateWallet();showSection('result');beep(350,0.25);updateEngineSound();}
ui.playBtn?.addEventListener('click',startGame);ui.retryBtn?.addEventListener('click',startGame);ui.pauseBtn?.addEventListener('click',pauseGame);ui.resumeBtn?.addEventListener('click',resumeGame);
ui.homeBtn?.addEventListener('click',()=>{game.running=false;game.paused=false;releaseControls();showSection('home');updateWallet();updateEngineSound();});
ui.quitBtn?.addEventListener('click',()=>{game.running=false;game.paused=false;releaseControls();showSection('home');updateWallet();updateEngineSound();});

document.querySelectorAll('[data-screen]').forEach(button=>button.addEventListener('click',()=>{const target=button.dataset.screen;if(sections[target]){showSection(target);if(target==='garage')updateGarage();updateWallet();}}));
ui.soundBtn?.addEventListener('click',()=>{save.sound=!save.sound;game.sound=save.sound;saveGame();if(ui.soundSettingBtn)ui.soundSettingBtn.textContent=save.sound?'ON':'OFF';if(save.sound)initAudio();updateEngineSound();});
ui.soundSettingBtn?.addEventListener('click',()=>ui.soundBtn?.click());
ui.languageBtn?.addEventListener('click',()=>{save.language=save.language==='AR'?'EN':'AR';saveGame();ui.languageBtn.textContent=save.language==='AR'?'العربية':'ENGLISH';toast(save.language==='AR'?'تم اختيار العربية':'English selected');});
ui.tiltBtn?.addEventListener('click',()=>{const enabled=ui.tiltBtn.dataset.enabled!=='true';ui.tiltBtn.dataset.enabled=String(enabled);ui.tiltBtn.textContent=enabled?'ON':'OFF';toast(enabled?'TILT CONTROL ENABLED':'TILT CONTROL DISABLED');});

function updateWorld(dt){
  const selected=cars[save.selected],level=getUpgrade();
  const maxSpeed=selected.maxSpeed+level*8;
  let target=game.accelerating?maxSpeed:Math.max(75,game.speed-30);
  if(game.braking)target=0;
  if(game.usingNitro&&game.nitro>0&&!game.braking){target=Math.min(maxSpeed+85,target+75);game.nitro=Math.max(0,game.nitro-30*dt);}else{game.nitro=Math.min(100,game.nitro+8*dt);}
  game.speed+=(target-game.speed)*Math.min(1,dt*(game.braking?4:1.6));
  const movement=game.speed*0.12;
  game.distance+=game.speed*dt/3.6;
  game.score+=game.speed*dt*0.45;
  if(playerCar){playerCar.position.x=clamp(playerCar.position.x+game.steering*dt*(3.2+game.speed/65),-6.2,6.2);playerCar.rotation.z+=( -game.steering*0.13-playerCar.rotation.z)*Math.min(1,dt*5);}
  wheels.forEach(w=>w.rotation.x-=movement*dt*0.12);
  roadLines.forEach(line=>{line.position.z+=movement*dt;if(line.position.z>12)line.position.z-=256;});
  scenery.forEach(b=>{b.position.z+=movement*dt;if(b.position.z>20)b.position.z-=360;});
  traffic.forEach(vehicle=>{vehicle.position.z+=movement*dt*0.85;if(vehicle.position.z>12){vehicle.position.z=-random(90,190);vehicle.position.x=random(-5.5,5.5);vehicle.userData.passed=false;}if(!vehicle.userData.passed&&vehicle.position.z>0){vehicle.userData.passed=true;if(Math.abs(vehicle.position.x-(playerCar?.position.x||0))<1.8){endGame();}else if(Math.abs(vehicle.position.x-(playerCar?.position.x||0))<3.2){game.nearMisses++;game.score+=100;}}});
  if(camera&&playerCar){camera.position.x+=(playerCar.position.x*0.35-camera.position.x)*Math.min(1,dt*2);camera.lookAt(playerCar.position.x*0.2,0.7,-12);}
  updateHUD();updateEngineSound();
}
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-lastFrame)/1000||0,0.05);lastFrame=now;if(game.running&&!game.paused&&!game.finished)updateWorld(dt);if(renderer&&world&&camera)renderer.render(world,camera);}

/* Initial screen and startup */
showSec
