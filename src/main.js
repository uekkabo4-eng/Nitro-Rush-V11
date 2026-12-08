
import * as THREE from 'three';
import './style.css';

const $ = s => document.querySelector(s);
const storeKey = 'nitro-rush-save-v2';

const defaults = {
  coins:1200,best:0,owned:[0],selected:0,upgrades:[0,0,0],
  sound:true,english:false,tilt:false,totalCoins:0,
  missionDistance:0,missionCoins:0,claimedDistance:false,claimedCoins:false
};

let save;
try {
  save = {...defaults,...JSON.parse(localStorage.getItem(storeKey)||'{}')};
} catch {
  save = {...defaults};
}

function persist(){
  localStorage.setItem(storeKey,JSON.stringify(save));
  updateHome();
}

const cars = [
  {name:'FALCON GT',class:'SPORT · R1',color:0xff3154,cost:0,speed:210,handling:72,boost:70},
  {name:'VORTEX X',class:'SUPER · R2',color:0x35c9f2,cost:1800,speed:265,handling:82,boost:85},
  {name:'PHANTOM RS',class:'HYPER · R3',color:0xb48aff,cost:4200,speed:320,handling:91,boost:100}
];

const i18n = {
  ar:{
    tagline:'سباق بلا حدود',season:'الموسم الأول · تحدي السرعة',
    heroTitle:'الطريق<br><em>ملكك الآن</em>',
    heroText:'انطلق بأقصى سرعة، تفادَ حركة المرور واجمع المكافآت.',
    best:'أفضل مسافة',garage:'الجراج',rank:'رتبتك',play:'ابدأ السباق',
    missions:'المهام',collection:'مجموعتك',garageTitle:'مرآب الأبطال',
    daily:'كل يوم تحدٍ جديد',mission1:'اقطع مسافة 500 متر',
    mission2:'اجمع 20 عملة',preferences:'تفضيلاتك',settings:'الإعدادات',
    language:'اللغة',tilt:'التحكم بإمالة الهاتف',
    tiltHint:'استخدم مستشعر الحركة للتوجيه',sound:'الصوت والمؤثرات',
    soundHint:'صوت المحرك والتنبيهات',quality:'جودة الرسومات',
    qualityHint:'تلقائي حسب أداء الجهاز',distance:'المسافة',
    speed:'السرعة',score:'النقاط',raceFinished:'انتهى السباق',
    points:'نقطة',coinsEarned:'العملات المكتسبة',
    raceAgain:'سباق جديد',home:'الرئيسية',paused:'السباق متوقف',
    continue:'استكمال السباق',quit:'إنهاء السباق'
  },
  en:{
    tagline:'RACE WITHOUT LIMITS',season:'SEASON ONE · SPEED CHALLENGE',
    heroTitle:'OWN THE<br><em>OPEN ROAD</em>',
    heroText:'Push your limits, dodge traffic and collect rewards.',
    best:'BEST DISTANCE',garage:'GARAGE',rank:'YOUR RANK',
    play:'START RACE',missions:'MISSIONS',collection:'YOUR COLLECTION',
    garageTitle:'DRIVER GARAGE',daily:'A NEW CHALLENGE EVERY DAY',
    mission1:'Drive 500 meters',mission2:'Collect 20 coins',
    preferences:'PREFERENCES',settings:'SETTINGS',language:'Language',
    tilt:'Tilt steering',tiltHint:'Use device motion to steer',
    sound:'Sound & effects',soundHint:'Engine and game sounds',
    quality:'Graphics quality',qualityHint:'Automatic device optimization',
    distance:'DISTANCE',speed:'SPEED',score:'SCORE',
    raceFinished:'RACE FINISHED',points:'POINTS',
    coinsEarned:'COINS EARNED',raceAgain:'RACE AGAIN',
    home:'HOME',paused:'RACE PAUSED',
    continue:'RESUME RACE',quit:'QUIT RACE'
  }
};

function tr(k){return (save.english?i18n.en:i18n.ar)[k]||k}

function applyLanguage(){
  document.documentElement.lang=save.english?'en':'ar';
  document.documentElement.dir=save.english?'ltr':'rtl';
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    el.innerHTML=tr(el.dataset.i18n);
  });
  $('#languageBtn').textContent=save.english?'English':'العربية';
  $('#tiltBtn').textContent=save.tilt?'ON':'OFF';
  $('#soundSettingBtn').textContent=save.sound?'ON':'OFF';
  $('#soundBtn').textContent=save.sound?'♫':'♪';
  updateHome();
  renderGarage();
}

function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  $('#'+id).classList.add('active');
}

function setState(next){
  state=next;
  showScreen(next);
}

function toast(msg){
  const el=$('#toast');
  el.textContent=msg;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer=setTimeout(()=>el.classList.remove('show'),1800);
}

function updateHome(){
  $('#wallet').textContent=save.coins;
  $('#bestDistance').textContent=save.best;
  $('#ownedCount').textContent=save.owned.length;
  $('#rank').textContent=save.best>5000?'PRO':save.best>1500?'RACER':'ROOKIE';
  $('#missionProgress').textContent=`${Math.min(500,save.missionDistance)} / 500 m`;
  $('#missionBar').style.width=`${Math.min(100,save.missionDistance/5)}%`;
  $('#coinMissionProgress').textContent=`${Math.min(20,save.missionCoins)} / 20`;
  $('#coinMissionBar').style.width=`${Math.min(100,save.missionCoins*5)}%`;
}

// THREE.JS WORLD
const mount=$('#scene');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x172a43);
scene.fog=new THREE.Fog(0x172a43,32,125);

const camera=new THREE.PerspectiveCamera(58,1,.1,220);
camera.position.set(0,7.2,11.5);
camera.lookAt(0,0,-7);

const renderer=new THREE.WebGLRenderer({
  antialias:true,alpha:false,powerPreference:'high-performance'
});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xb8d9ff,0x263044,2.1));

const sun=new THREE.DirectionalLight(0xffffff,2.3);
sun.position.set(-7,14,9);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
scene.add(sun);

function makeAsphalt(){
  const c=document.createElement('canvas');
  c.width=512;c.height=1024;
  const x=c.getContext('2d');
  x.fillStyle='#292e35';
  x.fillRect(0,0,512,1024);

  for(let i=0;i<18000;i++){
    const v=70+Math.random()*100;
    x.fillStyle=`rgba(${v},${v},${v},${Math.random()*.16})`;
    x.fillRect(Math.random()*512,Math.random()*1024,1+Math.random()*2,1+Math.random()*4);
  }

  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.repeat.set(2,18);
  t.anisotropy=4;
  return t;
}

const road=new THREE.Mesh(
  new THREE.PlaneGeometry(11.5,220),
  new THREE.MeshStandardMaterial({color:0x777b82,map:makeAsphalt(),roughness:.96})
);
road.rotation.x=-Math.PI/2;
road.position.set(0,-.04,-88);
road.receiveShadow=true;
scene.add(road);

const ground=new THREE.Mesh(
  new THREE.PlaneGeometry(260,260),
  new THREE.MeshStandardMaterial({color:0x152d31,roughness:1})
);
ground.rotation.x=-Math.PI/2;
ground.position.set(0,-.12,-85);
scene.add(ground);

const laneMarks=[];
for(let z=-200;z<15;z+=9){
  for(const x of [-1.92,1.92]){
    const m=new THREE.Mesh(
      new THREE.BoxGeometry(.11,.025,3.7),
      new THREE.MeshBasicMaterial({color:0xd9e3ed})
    );
    m.position.set(x,.012,z);
    scene.add(m);
    laneMarks.push(m);
  }
}

for(const x of [-5.95,5.95]){
  const rail=new THREE.Mesh(
    new THREE.BoxGeometry(.22,.65,220),
    new THREE.MeshStandardMaterial({color:0x71849b,metalness:.45,roughness:.5})
  );
  rail.position.set(x,.3,-88);
  rail.castShadow=true;
  scene.add(rail);
}

const scenery=[];
const biomeNames=['city','farm','desert','coast','rail','airport'];

function makeTree(x,z){
  const g=new THREE.Group();
  const trunk=new THREE.Mesh(
    new THREE.CylinderGeometry(.16,.22,1.5,7),
    new THREE.MeshStandardMaterial({color:0x59412e})
  );
  trunk.position.y=.75;
  g.add(trunk);

  const crown=new THREE.Mesh(
    new THREE.ConeGeometry(1.05,2.7,8),
    new THREE.MeshStandardMaterial({color:0x286044,roughness:1})
  );
  crown.position.y=2.55;
  g.add(crown);
  g.position.set(x,0,z);
  return g;
}

function makeBuilding(x,z){
  const h=5+Math.random()*13;
  const w=3+Math.random()*3;
  const g=new THREE.Group();

  const b=new THREE.Mesh(
    new THREE.BoxGeometry(w,h,4),
    new THREE.MeshStandardMaterial({
      color:[0x455466,0x626b78,0x77736c][Math.floor(Math.random()*3)],
      roughness:.88
    })
  );
  b.position.y=h/2;
  g.add(b);

  for(let y=1.5;y<h-1;y+=2.2){
    for(let xx=-w/2+.65;xx<w/2;xx+=1.25){
      const win=new THREE.Mesh(
        new THREE.BoxGeometry(.58,.9,.035),
        new THREE.MeshStandardMaterial({color:0x8dc8dc,emissive:0x19384b,roughness:.25})
      );
      win.position.set(xx,y,2.02);
      g.add(win);
    }
  }
  g.position.set(x,0,z);
  return g;
}

function makeProp(biome,side,z){
  let obj;

  if(biome==='city'){
    obj=makeBuilding(side*(9+Math.random()*7),z);
  }else if(biome==='farm'||biome==='coast'){
    obj=makeTree(side*(10+Math.random()*12),z);
    obj.children[1].material.color.setHex(biome==='farm'?0x3d7438:0x247b52);
  }else if(biome==='desert'){
    obj=new THREE.Mesh(
      new THREE.DodecahedronGeometry(1+Math.random()*2,0),
      new THREE.MeshStandardMaterial({color:0xa98557,roughness:1})
    );
    obj.position.set(side*(10+Math.random()*13),.8,z);
    obj.scale.y=.5;
  }else if(biome==='rail'){
    obj=new THREE.Group();
    for(let k=0;k<5;k++){
      const pole=new THREE.Mesh(
        new THREE.BoxGeometry(.12,5,.12),
        new THREE.MeshStandardMaterial({color:0x78838c,metalness:.5})
      );
      pole.position.set(k*.8,2.5,0);
      obj.add(pole);
    }
    obj.position.set(side*10,0,z);
  }else{
    obj=new THREE.Group();
    const hangar=new THREE.Mesh(
      new THREE.BoxGeometry(8,5,8),
      new THREE.MeshStandardMaterial({color:0x89949e,metalness:.15,roughness:.8})
    );
    hangar.position.y=2.5;
    obj.add(hangar);
    obj.position.set(side*15,0,z);
  }
  return obj;
}

for(let i=0;i<36;i++){
  for(const side of [-1,1]){
    const o=makeProp('city',side,-i*8-Math.random()*6);
    scene.add(o);
    scenery.push(o);
  }
}

function makeCar(color=0xff3154){
  const g=new THREE.Group();
  const wheels=[];
  const paint=new THREE.MeshStandardMaterial({color,metalness:.58,roughness:.24});

  const body=new THREE.Mesh(new THREE.BoxGeometry(1.62,.48,2.95),paint);
  body.position.y=.62;
  body.castShadow=true;
  g.add(body);

  const hood=new THREE.Mesh(new THREE.BoxGeometry(1.48,.16,.85),paint);
  hood.position.set(0,.83,.91);
  g.add(hood);

  const cabin=new THREE.Mesh(
    new THREE.BoxGeometry(1.17,.58,1.45),
    new THREE.MeshStandardMaterial({color:0x142b42,metalness:.5,roughness:.17})
  );
  cabin.position.set(0,1.03,-.23);
  cabin.castShadow=true;
  g.add(cabin);

  const windshield=new THREE.Mesh(
    new THREE.BoxGeometry(1.08,.37,.05),
    new THREE.MeshStandardMaterial({color:0x8fdcff,metalness:.25,roughness:.12,transparent:true,opacity:.62})
  );
  windshield.position.set(0,1.08,.52);
  g.add(windshield);

  for(const x of [-.85,.85]){
    for(const z of [-.95,.95]){
      const wheel=new THREE.Mesh(
        new THREE.CylinderGeometry(.28,.28,.19,18),
        new THREE.MeshStandardMaterial({color:0x080a0e,roughness:.92})
      );
      wheel.rotation.z=Math.PI/2;
      wheel.position.set(x,.39,z);
      g.add(wheel);
      wheels.push(wheel);
    }
  }

  for(const x of [-.52,.52]){
    const lamp=new THREE.Mesh(
      new THREE.BoxGeometry(.31,.13,.04),
      new THREE.MeshBasicMaterial({color:0xfff0c2})
    );
    lamp.position.set(x,.68,1.5);
    g.add(lamp);

    const tail=new THREE.Mesh(
      new THREE.BoxGeometry(.3,.1,.04),
      new THREE.MeshBasicMaterial({color:0xff263e})
    );
    tail.position.set(x,.65,-1.5);
    g.add(tail);
  }

  g.userData.wheels=wheels;
  g.userData.paint=paint;
  return g;
}

const player=makeCar(cars[save.selected].color);
player.position.set(0,0,3);
scene.add(player);

const traffic=[];
const pickups=[];
const laneX=[-3.65,0,3.65];

function spawnTraffic(z){
  const palette=[0x18b8ef,0xffc536,0xa47aff,0xe6edf7,0x24c98b,0xff784f];
  const c=makeCar(palette[Math.floor(Math.random()*palette.length)]);
  c.scale.setScalar(.94);
  c.position.set(laneX[Math.floor(Math.random()*3)],0,z);
  c.userData.passed=false;
  c.userData.relative=.68+Math.random()*.12;
  scene.add(c);
  traffic.push(c);
}

function spawnPickup(z){
  const mesh=new THREE.Mesh(
    new THREE.TorusGeometry(.35,.12,8,18),
    new THREE.MeshStandardMaterial({color:0xffd34e,emissive:0x6a4300,metalness:.8,roughness:.22})
  );
  mesh.rotation.x=Math.PI/2;
  mesh.position.set(laneX[Math.floor(Math.random()*3)],1,z);
  scene.add(mesh);
  pickups.push(mesh);
}

function resetWorld(){
  traffic.forEach(o=>scene.remove(o));
  pickups.forEach(o=>scene.remove(o));
  traffic.length=0;
  pickups.length=0;
  nearMisses=combo=comboTimer=0;
  $('#nearMisses').textContent='0';

  for(let i=0;i<5;i++)spawnTraffic(-36-i*29);
  for(let i=0;i<5;i++)spawnPickup(-55-i*47);
}

// AUDIO
let audioCtx=null,engineOsc=null,engineGain=null;

function startAudio(){
  if(!save.sound)return;
  try{
    audioCtx??=new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended')audioCtx.resume();

    if(!engineOsc){
      engineOsc=audioCtx.createOscillator();
      engineGain=audioCtx.createGain();
      engineOsc.type='sawtooth';
      engineOsc.frequency.value=65;
      engineGain.gain.value=.018;
      engineOsc.connect(engineGain).connect(audioCtx.destination);
      engineOsc.start();
    }
  }catch{}
}

function beep(freq=440,duration=.08,type='sine'){
  if(!save.sound)return;
  try{
    startAudio();
    const o=audioCtx.createOscillator();
    const g=audioCtx.createGain();
    o.type=type;
    o.frequency.value=freq;
    g.gain.setValueAtTime(.06,audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime+duration);
  }catch{}
}

// GAME STATE
let state='home';
let running=false,paused=false,gameOver=false;
let lane=1,desiredLane=1;
let speed=0,distance=0,score=0,nitro=100,runCoins=0;
let elapsed=0,spawnClock=0,steering=0;
let braking=false,nitroHeld=false,accelerating=false;
let nearMisses=0,combo=0,comboTimer=0,lastBiome=-1;

function clearControls(){
  accelerating=false;
  braking=false;
  nitroHeld=false;
}

function setState(next){
  state=next;
  showScreen(next);
}

function updateNitro(){
  $('#nitroPercent').textContent=Math.round(nitro)+'%';
  $('#nitroBar').style.width=nitro+'%';
}

function beginRace(){
  clearControls();
  resetWorld();
  state='race';
  showScreen('race');
  running=true;
  paused=false;
  gameOver=false;
  lane=1;
  desiredLane=1;
  speed=0;
  distance=0;
  score=0;
  nitro=100;
  runCoins=0;
  elapsed=0;
  spawnClock=0;
  player.position.x=0;
  player.rotation.z=0;
  lastBiome=-1;

  $('#distance').textContent='0';
  $('#speed').textContent='0';
  $('#score').textContent='0';

  updateNitro();
  startAudio();
  beep(660,.15);
}

function finishRace(crash=true){
  if(!running&&!paused)return;

  clearControls();
  running=false;
  paused=false;
  gameOver=true;

  const d=Math.floor(distance);
  const earned=Math.floor(d/35)+runCoins;

  save.coins+=earned;
  save.totalCoins+=runCoins;
  save.best=Math.max(save.best,d);
  save.missionDistance+=d;
  save.missionCoins+=runCoins;

  if(!save.claimedDistance&&save.missionDistance>=500){
    save.coins+=250;
    save.claimedDistance=true;
    toast(save.english?'Distance mission complete +250':'اكتملت مهمة المسافة +250');
  }

  if(!save.claimedCoins&&save.missionCoins>=20){
    save.coins+=150;
    save.claimedCoins=true;
    toast(save.english?'Coin mission complete +150':'اكتملت مهمة العملات +150');
  }

  persist();

  $('#finalScore').textContent=Math.floor(score);
  $('#finalDistance').textContent=d+' m';
  $('#earnedCoins').textContent=earned+' ◆';
  $('#resultTitle').textContent=crash?
    (save.english?'CRASH! TRY AGAIN':'اصطدام! حاول مجدداً'):
    (save.english?'NICE DRIVE!':'قيادة رائعة!');
  $('#resultIcon').textContent=crash?'💥':'🏁';

  showScreen('result');
  state='result';
  beep(crash?150:780,.25,'triangle');
}

function pauseRace(){
  if(!running)return;
  clearControls();
  running=false;
  paused=true;
  showScreen('pause');
  state='pause';
}

function resumeRace(){
  if(!paused)return;
  paused=false;
  running=true;
  showScreen('race');
  state='race';
  lastTime=performance.now();
}

function steer(dir){
  desiredLane=Math.max(0,Math.min(2,desiredLane+dir));
  beep(240,.035);
}

// MAIN BUTTONS
$('#playBtn').addEventListener('click',beginRace);
$('#retryBtn').addEventListener('click',beginRace);
$('#homeBtn').addEventListener('click',()=>{
  clearControls();
  setState('home');
  updateHome();
});
$('#pauseBtn').addEventListener('click',pauseRace);
$('#resumeBtn').addEventListener('click',resumeRace);
$('#quitBtn').addEventListener('click',()=>finishRace(false));

// STEERING
$('#leftBtn').addEventListener('pointerdown',e=>{
  e.preventDefault();
  if(running)steer(-1);
});

$('#rightBtn').addEventListener('pointerdown',e=>{
  e.preventDefault();
  if(running)steer(1);
});

// GAS BUTTON
const gasBtn=$('#accelerateBtn');

gasBtn.addEventListener('pointerdown',e=>{
  e.preventDefault();
  if(!running)return;
  accelerating=true;
  gasBtn.setPointerCapture?.(e.pointerId);
});

function releaseGas(){
  accelerating=false;
}

['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>{
  gasBtn.addEventListener(ev,releaseGas);
});

// BRAKE BUTTON
const brakeBtn=$('#brakeBtn');

brakeBtn.addEventListener('pointerdown',e=>{
  e.preventDefault();
  if(!running)return;
  braking=true;
  brakeBtn.setPointerCapture?.(e.pointerId);
});

function releaseBrake(){
  braking=false;
}

['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>{
  brakeBtn.addEventListener(ev,releaseBrake);
});

// NITRO BUTTON
const nitroBtn=$('#nitroBtn');

nitroBtn.addEventListener('pointerdown',e=>{
  e.preventDefault();
  if(!running)return;
  nitroHeld=true;
  nitroBtn.setPointerCapture?.(e.pointerId);
});

function releaseNitro(){
  nitroHeld=false;
}

['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>{
  nitroBtn.addEventListener(ev,releaseNitro);
});

// SAFETY: RELEASE ALL HELD CONTROLS
window.addEventListener('pointerup',clearControls);
window.addEventListener('pointercancel',clearControls);
window.addEventListener('blur',clearControls);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)clearControls();
});

// SWIPE STEERING
let touchStart=null;

renderer.domElement.addEventListener('pointerdown',e=>{
  touchStart={x:e.clientX,y:e.clientY};
});

renderer.domElement.addEventListener('pointerup',e=>{
  if(!touchStart||state!=='race')return;
  const dx=e.clientX-touchStart.x;
  if(Math.abs(dx)>28)steer(dx>0?1:-1);
  touchStart=null;
});

// NAVIGATION
document.querySelectorAll('[data-screen]').forEach(b=>{
  b.addEventListener('click',()=>{
    const target=b.dataset.screen;
    clearControls();
    if(target==='garage')renderGarage();
    setState(target);
  });
});

// SETTINGS
$('#soundBtn').addEventListener('click',()=>{
  save.sound=!save.sound;
  persist();
  applyLanguage();
  if(save.sound)startAudio();
});

$('#soundSettingBtn').addEventListener('click',()=>{
  save.sound=!save.sound;
  persist();
  applyLanguage();
  if(save.sound)startAudio();
});

$('#languageBtn').addEventListener('click',()=>{
  save.english=!save.english;
  persist();
  applyLanguage();
});

$('#tiltBtn').addEventListener('click',async()=>{
  if(!save.tilt&&typeof DeviceOrientationEvent!=='undefined'&&
     typeof DeviceOrientationEvent.requestPermission==='function'){
    try{
      const p=await DeviceOrientationEvent.requestPermission();
      if(p!=='granted'){
        toast('لم يتم السماح بمستشعر الحركة');
        return;
      }
    }catch{
      toast('المستشعر غير متاح');
      return;
    }
  }

  save.tilt=!save.tilt;
  persist();
  applyLanguage();
  toast(save.tilt?'Tilt steering ON':'Tilt steering OFF');
});

window.addEventListener('deviceorientation',e=>{
  if(!save.tilt||!running||e.gamma===null)return;
  steering=THREE.MathUtils.clamp(e.gamma/24,-1,1);
  desiredLane=steering<-.35?0:steering>.35?2:1;
});

// GARAGE
function renderGarage(){
  const car=cars[save.selected];
  const up=save.upgrades[save.selected]||0;

  $('#carName').textContent=car.name;
  $('#carClass').textContent=car.class;

  $('#carStats').innerHTML=`
    <span><b>${Math.min(99,car.speed+up*8)}</b> SPEED</span>
    <span><b>${Math.min(99,car.handling+up*3)}</b> HANDLING</span>
    <span><b>${Math.min(99,car.boost+up*2)}</b> NITR
