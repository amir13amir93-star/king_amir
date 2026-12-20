import * as THREE from 'three';

const mount=document.querySelector('#game');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x081326); scene.fog=new THREE.Fog(0x081326,18,58);
const camera=new THREE.PerspectiveCamera(74,innerWidth/innerHeight,.1,100);
camera.position.set(0,1.65,7);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.toneMapping=THREE.ACESFilmicToneMapping;
mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9bbbe8,0x34251c,1.15));
const moon=new THREE.DirectionalLight(0x9bbcff,1.25); moon.position.set(-8,14,7); moon.castShadow=true; scene.add(moon);
const warm=new THREE.PointLight(0xff9b43,0,9); warm.position.set(0,1.8,5); scene.add(warm);

const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const wallMat=mat(0x9b8067), floorMat=mat(0x51483e), trimMat=mat(0x392d28), wood=mat(0x70472e), metal=mat(0x687786,.35,.7);
const glass= new THREE.MeshStandardMaterial({color:0x8bc9e8,transparent:true,opacity:.35,roughness:.1});
const flameMat=new THREE.MeshStandardMaterial({color:0xff5a12,emissive:0xff3b00,emissiveIntensity:2});
function box(x,y,z,sx,sy,sz,material,shadow=true){const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;scene.add(o);return o;}
function cylinder(x,y,z,rt,rb,h,material){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,16),material);o.position.set(x,y,z);o.castShadow=true;scene.add(o);return o;}

// Main floor and seven room bays connected by a central corridor.
box(0,-.16,0,30,.3,25,floorMat);
box(0,3.15,0,30,.25,25,mat(0x33394a));
const rooms=[[-9,-7],[-9,0],[-9,7],[0,-7],[0,7],[9,-7],[9,7]];
for(const [x,z] of rooms){
  // perimeter walls with open corridor-facing gaps
  box(x,1.5,z-5,8,3,.22,wallMat); box(x,1.5,z+5,8,3,.22,wallMat);
  box(x-4,1.5,z, .22,3,10,wallMat);
  if(x<8) box(x+4,1.5,z-3.5,.22,3,3,wallMat),box(x+4,1.5,z+3.5,.22,3,3,wallMat);
  // furnishings
  box(x-1,0.65,z-1.6,2.2,1.2,1.1,wood);
  box(x+1.9,.85,z+1.4,1.1,1.7,.8,mat(0x4b5967));
  box(x,2.25,z-4.86,1.8,1.05,.08,glass,false);
  box(x,1.65,z-4.8,2,.08,.12,trimMat);
}
 // corridor walkway linking rooms
box(0,-.01,0,6,.12,22,mat(0x625448));
box(-3.1,1.45,0,.18,2.9,22,wallMat); box(3.1,1.45,0,.18,2.9,22,wallMat);
// corridor side branches
for(const z of [-7,0,7]){box(-6,1.45,z,.18,2.9,5,wallMat);box(6,1.45,z,.18,2.9,5,wallMat);}
 // doors, heater and glowing fire
const heater=box(0,.65,5,1.25,1.25,.65,metal); heater.userData.action='heater';
const fire= new THREE.Mesh(new THREE.SphereGeometry(.27,18,14),flameMat);fire.position.set(0,.72,4.62);fire.scale.set(.65,1.2,.45);scene.add(fire);fire.visible=false;
const heaterGlow=new THREE.PointLight(0xff6a20,0,7);heaterGlow.position.set(0,1.1,4.5);scene.add(heaterGlow);
const drawer=box(-8,.9,-8,1.4,.22,.85,wood);drawer.userData.action='drawer';
const hammer=box(-8,.35,-8,.22,.8,.2,mat(0xc3c8d0));hammer.rotation.z=.35;hammer.visible=false;
const key= new THREE.Mesh(new THREE.TorusGeometry(.22,.055,8,20),mat(0xffd34d,.25,.7));key.position.set(9,1.2,7);key.rotation.x=Math.PI/2;key.userData.action='key';scene.add(key);
const exitDoor=box(0,1.35,-11.9,2.1,2.7,.25,mat(0x3e2418));exitDoor.userData.action='exit';
const windowObj=box(-9,1.5,-11.9,2.2,1.5,.12,glass);windowObj.userData.action='window';

// Outdoor road, trees and a colorful parked car.
box(0,-.12,-19,34,.2,10,mat(0x303943));
for(let i=0;i<15;i++){let x=-15+(i%8)*4.2,z=-26-Math.floor(i/8)*7;
cylinder(x,1.3,z,.18,.25,2.6,mat(0x60432b));let crown=new THREE.Mesh(new THREE.ConeGeometry(1.45,3.5,7),mat(i%2?0x1d603d:0x2d7545));crown.position.set(x,3.8,z);crown.castShadow=true;scene.add(crown);}
const car=new THREE.Group();scene.add(car);car.position.set(5,.25,-18);
const carBody=new THREE.Mesh(new THREE.BoxGeometry(2.4,.65,4.2),mat(0xc52d36));carBody.position.set(0,.45,0);carBody.castShadow=true;car.add(carBody);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.7,.8,2.1),mat(0x8bb8c9,.2,.2));cabin.position.set(0,1,-.25);cabin.castShadow=true;car.add(cabin);
for(const x of [-1.1,1.1])for(const z of [-1.35,1.35]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,16),mat(0x17191c));w.position.set(x,.1,z);w.rotation.z=Math.PI/2;car.add(w);}
car.visible=false;

// A clearly fictional, stylized pursuer silhouette; not a photorealistic likeness.
const pursuer=new THREE.Group();scene.add(pursuer);
const skin=mat(0xc99572), suit=mat(0x263e58), hair=mat(0x34302c);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.85,5,10),suit);torso.position.y=1.15;pursuer.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.36,18,16),skin);head.position.y=2.05;pursuer.add(head);
const haircap=new THREE.Mesh(new THREE.SphereGeometry(.37,18,10,0,Math.PI*2,0,Math.PI/2),hair);haircap.position.y=2.2;pursuer.add(haircap);
for(const s of [-1,1]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.7,4,8),mat(0x202a38));leg.position.set(s*.2,.35,0);pursuer.add(leg);}
pursuer.position.set(-10,0,-6);

const ray=new THREE.Raycaster();let started=false,heaterOn=false,drawerOpen=false,keyTaken=false,windowOpen=false,escaped=false,score=0,elapsed=0;
let yaw=0,pitch=0,keysDown={},touchMove={x:0,y:0},lastInteract=null;
const hud=document.querySelector('#hud'),msg=document.querySelector('#message'),scoreEl=document.querySelector('#score'),interact=document.querySelector('#interact');
function say(t){msg.textContent=t;}
function nearestAction(){ray.setFromCamera(new THREE.Vector2(0,0),camera);const hits=ray.intersectObjects(scene.children,true);for(const h of hits){let o=h.object;while(o&& !o.userData.action)o=o.parent;if(o?.userData.action && h.distance<3.3)return o;}return null;}
function updateTarget(){const a=nearestAction();lastInteract=a;interact.style.display=a?'block':'none';}
function doAction(){
 if(!lastInteract)return;const a=lastInteract.userData.action;
 if(a==='heater'&&!heaterOn){heaterOn=true;fire.visible=true;warm.intensity=2.2;heaterGlow.intensity=2.5;say('فرار کن! تعقیب‌کننده متوجه حضورت شده!');}
 else if(a==='drawer'&&!drawerOpen){drawerOpen=true;drawer.position.y=.35;hammer.visible=true;say('کشو باز شد؛ نشانه راه خروج را پیدا کن.');}
 else if(a==='key'&&!keyTaken){keyTaken=true;key.visible=false;say('کلید را پیدا کردی! به در خروجی برو.');}
 else if(a==='window'&&!windowOpen){windowOpen=true;windowObj.visible=false;say('پنجره باز شد؛ مسیر بیرون خانه نمایان شد.');}
 else if(a==='exit'){if(!keyTaken){say('در قفل است؛ کلید اتاق شماره ۷ را پیدا کن.');}else{escaped=true;endGame(true);}}
}
interact.addEventListener('click',doAction);
document.addEventListener('keydown',e=>{keysDown[e.code]=true;if(e.code==='KeyE')doAction();});
document.addEventListener('keyup',e=>keysDown[e.code]=false);
let dragging=false,px=0,py=0;
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;px=e.clientX;py=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging||!started)return;let dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;yaw-=dx*.004;pitch=Math.max(-1.1,Math.min(1.1,pitch-dy*.003));});
const pad=document.querySelector('#movePad'),knob=document.querySelector('#knob');
pad.addEventListener('pointerdown',e=>{pad.setPointerCapture(e.pointerId);movePad(e);});
pad.addEventListener('pointermove',e=>{if(e.buttons)movePad(e);});
pad.addEventListener('pointerup',()=>{touchMove={x:0,y:0};knob.style.transform='translate(0,0)';});
function movePad(e){const r=pad.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.max(1,Math.hypot(dx,dy)),k=Math.min(34,len);touchMove={x:dx/len*k/34,y:dy/len*k/34};knob.style.transform=`translate(${touchMove.x*34}px,${touchMove.y*34}px)`;}
function endGame(win){started=false;document.querySelector('#end').style.display='flex';document.querySelector('#endTitle').textContent=win?'آفرین! فرار کردی':'شما باختید!';document.querySelector('#endText').textContent=`امتیاز شما: ${Math.floor(score)} | ${win?'مرحله خانه را با موفقیت تمام کردی.':'تعقیب‌کننده به تو رسید.'}`;}
document.querySelector('#startBtn').onclick=()=>{document.querySelector('#start').style.display='none';hud.style.display='block';started=true;camera.position.set(0,1.65,7);yaw=Math.PI;};
document.querySelector('#restartBtn').onclick=()=>location.reload();
function animate(dt){
 if(started){
  elapsed+=dt;score+=dt*2;scoreEl.textContent='امتیاز: '+Math.floor(score).toLocaleString('fa-IR');
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  let f=(keysDown.KeyW?1:0)-(keysDown.KeyS?1:0)-touchMove.y;
  let r=(keysDown.KeyD?1:0)-(keysDown.KeyA?1:0)+touchMove.x;
  const speed=keysDown.ShiftLeft?5.4:3.3;camera.position.addScaledVector(forward,f*speed*dt);camera.position.addScaledVector(right,r*speed*dt);
  camera.position.x=THREE.MathUtils.clamp(camera.position.x,-13.7,13.7);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-22,11);
  camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);
  updateTarget();
  if(heaterOn){
   const target=new THREE.Vector3(camera.position.x,0,camera.position.z);
   const dir=target.clone().sub(pursuer.position);dir.y=0;
   if(dir.length()>1.4){dir.normalize();pursuer.position.addScaledVector(dir,dt*(1.0+Math.min(elapsed/90,.65)));pursuer.rotation.y=Math.atan2(dir.x,dir.z);}
   if(pursuer.position.distanceTo(target)<1.15){endGame(false);}
   if(elapsed>22&&!keyTaken)say('کلید داخل اتاق شماره ۷ است؛ به سمت بخش شرقی خانه برو.');
  }
 }
 renderer.render(scene,camera);
}
let prev=performance.now();renderer.setAnimationLoop(now=>{const dt=Math.min((now-prev)/1000,.04);prev=now;animate(dt);});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
