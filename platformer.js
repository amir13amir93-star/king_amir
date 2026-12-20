/* KING AMIR Adventure — standalone platform game for game slot 8 */
function platformer(){
 const KEY='kingAmirMushroomProgressV1';
 let saved={unlocked:1,coins:0,completed:[]};
 try{saved={...saved,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
 saved.unlocked=Math.max(1,Number(saved.unlocked)||1);saved.coins=Math.max(0,Number(saved.coins)||0);saved.completed=Array.isArray(saved.completed)?saved.completed.map(Number).filter(n=>Number.isInteger(n)&&n>0):[];saved.lastPlayed=Math.min(saved.unlocked,Math.max(1,Number(saved.lastPlayed)||saved.unlocked));
 let raf=0,keys={},touch={left:false,right:false,jump:false},world=null,player=null,camera=0,life=3,level=1,score=0,ended=false,invuln=0,shield=0,menuMode=true,last=0;
 const season=n=>Math.floor((n-1)/100)+1, stage=n=>(n-1)%100+1;
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}};
 const stop=()=>{cancelAnimationFrame(raf);raf=0;window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);window.removeEventListener('blur',clearKeys)};
 window.stopKingAmirAdventure=stop;
 function keyDown(e){if(['ArrowLeft','ArrowRight','ArrowUp',' ','a','d','w'].includes(e.key)){e.preventDefault();}keys[e.key.toLowerCase()]=true;if(e.key===' '||e.key==='ArrowUp'||e.key.toLowerCase()==='w')touch.jump=true}
 function keyUp(e){keys[e.key.toLowerCase()]=false;if(e.key===' '||e.key==='ArrowUp'||e.key.toLowerCase()==='w')touch.jump=false}
 function clearKeys(){keys={};touch={left:false,right:false,jump:false}}
 window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);window.addEventListener('blur',clearKeys);window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){clearKeys();save()}});
 function shell(){stop();window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);window.addEventListener('blur',clearKeys);area.innerHTML=`<div class="ka-wrap"><div class="ka-top"><div><b>👑 بازی قارچی KING AMIR</b><small>فصل ${season(saved.unlocked)} · مرحله ${stage(saved.unlocked)}</small></div><div class="ka-bank">🪙 ${saved.coins}</div></div><div class="ka-screen" id="kaScreen"></div><p class="ka-tip">حرکت: دکمه‌های پایین یا کلیدهای ← → | پرش: دکمه پرش یا فاصله</p><div class="ka-controls"><div><button data-key="left">◀</button><button data-key="right">▶</button></div><button class="ka-jump" data-key="jump">پرش ⬆</button></div></div>`;
 area.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;['pointerdown','touchstart','mousedown'].forEach(ev=>b.addEventListener(ev,e=>{e.preventDefault();touch[k]=true}));['pointerup','pointerleave','pointercancel','touchend','touchcancel','mouseup'].forEach(ev=>b.addEventListener(ev,e=>{e.preventDefault();touch[k]=false}))});showMenu();}
 function showMenu(){menuMode=true;const el=$('#kaScreen');let max=saved.unlocked;let resume=Math.min(max,Math.max(1,Number(saved.lastPlayed)||max));let start=Math.max(1,max-19);let buttons='';for(let n=start;n<=max;n++)buttons+=`<button class="ka-level" data-level="${n}">${n}${saved.completed.includes(n)?' ✓':''}</button>`;
 el.innerHTML=`<div class="ka-menu"><div class="ka-logo">🌄</div><h2>بازی قارچی KING AMIR</h2><p>از جنگل‌های اسرارآمیز عبور کن، سکه جمع کن و به پرچم پایان برس!</p><div class="ka-stats">❤️ سه جان در هر مرحله　 🪙 ${saved.coins} سکه　 🔓 تا مرحله ${max}</div><h3>مرحله‌های باز</h3><div class="ka-levels">${buttons}</div><button class="ka-start" id="kaStart">ادامه از مرحله ${resume}</button><small>هر فصل ۱۰۰ مرحله دارد؛ مرحله بعد پس از پیروزی باز می‌شود.</small></div>`;
 el.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>startLevel(Number(b.dataset.level)));$('#kaStart').onclick=()=>startLevel(resume);}
 function makeLevel(n){
  const s=stage(n),seasonNo=season(n),difficulty=Math.min(18,n-1);
  const length=2100+Math.min(2400,difficulty*115);
  // Deterministic per-stage generator: each stage has a distinct layout and enemy mix.
  let seed=(n*9301+49297)%233280;
  const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
  const plats=[{x:0,y:355,w:430,h:80},{x:length-330,y:355,w:330,h:80}];
  let x=390;
  while(x<length-360){
   const gap=65+Math.min(75,difficulty*3)+rnd()*35;
   const w=105+rnd()*75;
   const y=275-rnd()*(75+Math.min(70,difficulty*3));
   plats.push({x,y,w,h:18});
   if(difficulty>3&&rnd()<.34) plats.push({x:x+35,y:y-72-rnd()*25,w:75+rnd()*35,h:16});
   x+=w+gap;
  }
  const coins=[];
  for(const a of plats){if(a.w>90&&rnd()<.9){const count=Math.max(1,Math.floor(a.w/48));for(let j=0;j<count;j++)coins.push({x:a.x+24+j*38,y:a.y-28,got:false})}}
  const enemies=[];
  const groundSpots=[];
  for(let ex=540;ex<length-390;ex+=Math.max(230,440-difficulty*9))groundSpots.push(ex);
  groundSpots.forEach((ex,i)=>{
   if(rnd()<Math.min(.95,.55+difficulty*.018)) enemies.push({type:'walker',x:ex,y:325,min:ex-55,max:ex+65,v:1.05+difficulty*.10,dir:1,alive:true});
   // Bees are introduced after the opening stages, then become more frequent and faster.
   if(n>=4&&((i+n)%Math.max(2,6-Math.floor(difficulty/5))===0)) enemies.push({type:'bee',x:ex+90,y:205-rnd()*45,min:ex+45,max:ex+180,v:1.35+difficulty*.13,dir:1,baseY:205-rnd()*45,alive:true,phase:rnd()*6.28});
  });
  const spikes=[];
  for(let sx=470; sx<length-360; sx+=Math.max(270,560-difficulty*11)) if(rnd()<.48+Math.min(.35,difficulty*.025))spikes.push({x:sx,y:337,w:34+Math.min(18,difficulty),h:18});
  const items=[];
  if(n%3===0)items.push({x:Math.floor(length*.42),y:190,got:false,type:'shield'});
  if(n%5===0)items.push({x:Math.floor(length*.72),y:185,got:false,type:'heart'});
  if(n>=8&&n%4===0)items.push({x:Math.floor(length*.56),y:145,got:false,type:'boost'});
  return {length,plats,coins,enemies,spikes,items,goal:{x:length-105,y:275},boss:n%100===0?{x:length-320,y:285,hp:3+Math.floor(n/100),maxHp:3+Math.floor(n/100),dir:1}:null,seasonNo,s,difficulty,theme:(Math.floor((n-1)/5)%5)};
 }
 function startLevel(n){if(!Number.isInteger(n)||n<1||n>saved.unlocked)return;level=n;saved.lastPlayed=n;save();life=3;score=0;camera=0;invuln=0;shield=0;ended=false;world=makeLevel(n);player={x:55,y:285,w:28,h:42,vx:0,vy:0,on:false,face:1};menuMode=false;drawGame();last=performance.now();raf=requestAnimationFrame(loop);}
 function drawGame(){let el=$('#kaScreen');el.innerHTML=`<canvas id="kaCanvas" width="900" height="420" aria-label="بازی ماجراجویی دوبعدی"></canvas><div class="ka-hud"><span id="kaLife">❤️❤️❤️</span><span id="kaScore">🪙 0</span><span>فصل ${season(level)} · مرحله ${stage(level)}</span></div><div class="ka-message" id="kaMessage">به سمت پرچم حرکت کن!</div>`;}
 function hit(){if(invuln>0)return;if(shield>0){shield=0;invuln=1.1;return}life--;invuln=1.4;if(life<=0){ended=true;showEnd(false)}else{player.x=Math.max(35,player.x-100);player.y=230;player.vx=0;player.vy=0;$('#kaLife').textContent='❤️'.repeat(life)+'🖤'.repeat(3-life)}}
 function showEnd(win){cancelAnimationFrame(raf);ended=true;let el=$('#kaScreen');if(win){if(!saved.completed.includes(level))saved.completed.push(level);saved.unlocked=Math.max(saved.unlocked,level+1);saved.lastPlayed=level+1;saved.coins+=score;save();}else{saved.lastPlayed=level;save();}
 el.innerHTML=`<div class="ka-result"><div class="ka-logo">${win?'🏆':'💔'}</div><h2>${win?'مرحله را بردی!':'این بار نشد!'}</h2><p>${win?'آفرین قهرمان! مرحله بعد باز شد.':'سه جانت تمام شد؛ دوباره تلاش کن.'}</p><div class="ka-stats">${win?'🪙 سکه‌های این مرحله: '+score:'مرحله '+level+' هنوز کامل نشده است.'}</div><button class="ka-start" id="kaAgain">${win?'مرحله بعد':'تلاش دوباره'}</button><button class="ka-back" id="kaMenu">فهرست مرحله‌ها</button></div>`;
 $('#kaAgain').onclick=()=>startLevel(win?level+1:level);$('#kaMenu').onclick=showMenu;}
 function loop(t){if(ended||menuMode)return;let dt=Math.min(.032,(t-last)/1000||.016);last=t;update(dt,t);render();raf=requestAnimationFrame(loop)}
 function update(dt,t){let left=keys.arrowleft||keys.a||touch.left,right=keys.arrowright||keys.d||touch.right,jump=keys[' ']||keys.arrowup||keys.w||touch.jump;let p=player;p.vx=(right?1:0)-(left?1:0);p.vx*=210;p.x+=p.vx*dt;if(p.vx)p.face=Math.sign(p.vx);if(jump&&p.on){p.vy=-520;p.on=false}p.vy+=1250*dt;p.y+=p.vy*dt;p.x=Math.max(0,Math.min(world.length-p.w,p.x));p.on=false;
 for(let a of world.plats){if(p.x+p.w>a.x&&p.x<a.x+a.w&&p.y+p.h>=a.y&&p.y+p.h<=a.y+28&&p.vy>=0){p.y=a.y-p.h;p.vy=0;p.on=true}}
 if(p.y>470){hit();if(ended)return}
 for(let c of world.coins)if(!c.got&&Math.abs((p.x+p.w/2)-c.x)<24&&Math.abs((p.y+p.h/2)-c.y)<30){c.got=true;score++}
 for(let it of world.items)if(!it.got&&Math.abs((p.x+p.w/2)-it.x)<27&&Math.abs((p.y+p.h/2)-it.y)<30){it.got=true;if(it.type==='shield')shield=1;else if(it.type==='boost')p.vy=-610;else life=Math.min(3,life+1);$('#kaLife').textContent='❤️'.repeat(life)}
 for(let e of world.enemies)if(e.alive){e.x+=e.v*e.dir*dt;if(e.x<e.min||e.x>e.max)e.dir*=-1;if(e.type==='bee')e.y=e.baseY+Math.sin(t/260+e.phase)*24;const ew=e.type==='bee'?34:30,eh=e.type==='bee'?25:30;if(p.x+p.w>e.x&&p.x<e.x+ew&&p.y+p.h>e.y&&p.y<e.y+eh){if(p.vy>80&&p.y+p.h<e.y+eh*.65){e.alive=false;p.vy=-350;score+=e.type==='bee'?3:2}else hit();if(ended)return}}
 for(let s of world.spikes)if(p.x+p.w>s.x&&p.x<s.x+s.w&&p.y+p.h>s.y&&p.y<s.y+s.h){hit();if(ended)return}
 if(world.boss){let b=world.boss;b.x+=b.dir*55*dt;if(b.x<world.length-410||b.x>world.length-245)b.dir*=-1;if(p.x+p.w>b.x&&p.x<b.x+58&&p.y+p.h>b.y&&p.y<b.y+65){if(p.vy>80&&p.y+p.h<b.y+22){b.hp--;p.vy=-380;if(b.hp<=0)world.boss=null}else hit();if(ended)return}}
 if(invuln>0)invuln-=dt;camera=Math.max(0,Math.min(world.length-900,p.x-300));$('#kaScore').textContent='🪙 '+score;if(p.x>world.goal.x&&(!world.boss||world.boss.hp<=0)){showEnd(true)}}
 function render(){let c=$('#kaCanvas');if(!c)return;let g=c.getContext('2d');g.clearRect(0,0,900,420);let grad=g.createLinearGradient(0,0,0,420);const skies=[['#73c8e8','#e1f4d0'],['#f6b56e','#f7e3a8'],['#283c78','#9badd4'],['#8bd2c2','#e1f4d0'],['#c2a0df','#f3d9ec']][world.theme];grad.addColorStop(0,skies[0]);grad.addColorStop(1,skies[1]);g.fillStyle=grad;g.fillRect(0,0,900,420);g.save();g.translate(-camera,0);
 for(let i=0;i<9;i++){g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(camera+i*160+45,75+(i%3)*24,22,0,7);g.arc(camera+i*160+70,72+(i%3)*24,28,0,7);g.fill()}
 g.fillStyle='#387c55';for(let a of world.plats){g.fillRect(a.x,a.y,a.w,a.h);g.fillStyle='#76bd62';g.fillRect(a.x,a.y,a.w,8);g.fillStyle='#387c55'}
 for(let c0 of world.coins)if(!c0.got){g.fillStyle='#ffce3d';g.beginPath();g.arc(c0.x,c0.y,9,0,7);g.fill();g.strokeStyle='#fff0a0';g.stroke()}
 for(let it of world.items)if(!it.got){g.font='24px sans-serif';g.fillText(it.type==='shield'?'🛡️':'💖',it.x-12,it.y+8)}
 for(let e of world.enemies)if(e.alive){if(e.type==='bee'){g.fillStyle='#f4c542';g.beginPath();g.ellipse(e.x+17,e.y+13,16,11,0,0,Math.PI*2);g.fill();g.fillStyle='#292929';g.fillRect(e.x+7,e.y+4,5,18);g.fillRect(e.x+20,e.y+4,5,18);g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.ellipse(e.x+10,e.y-1,8,5,-.5,0,7);g.ellipse(e.x+25,e.y-1,8,5,.5,0,7);g.fill();g.fillStyle='#222';g.fillRect(e.x+23,e.y+10,3,3)}else{g.fillStyle='#8c4a34';g.beginPath();g.arc(e.x+15,e.y+13,14,0,7);g.fill();g.fillStyle='white';g.fillRect(e.x+7,e.y+9,5,5);g.fillRect(e.x+18,e.y+9,5,5)}}
 for(let s of world.spikes){g.fillStyle='#d74b4b';g.beginPath();g.moveTo(s.x,s.y+s.h);g.lineTo(s.x+s.w/2,s.y);g.lineTo(s.x+s.w,s.y+s.h);g.fill()}
 if(world.boss){g.fillStyle='#703f91';g.fillRect(world.boss.x,world.boss.y,58,65);g.fillStyle='#fff';g.fillRect(world.boss.x+10,world.boss.y+15,9,9);g.fillRect(world.boss.x+38,world.boss.y+15,9,9);g.fillStyle='#20243a';g.fillRect(world.boss.x+9,world.boss.y-13,40,6);g.fillStyle='#e64e58';g.fillRect(world.boss.x+9,world.boss.y-13,40*(world.boss.hp/(world.boss.maxHp||3)),6)}
 g.fillStyle='#e9e9e9';g.fillRect(world.goal.x,world.goal.y,5,80);g.fillStyle='#e44c5d';g.beginPath();g.moveTo(world.goal.x+5,world.goal.y);g.lineTo(world.goal.x+48,world.goal.y+14);g.lineTo(world.goal.x+5,world.goal.y+28);g.fill();
 let p=player;g.save();if(invuln>0&&Math.floor(performance.now()/90)%2)g.globalAlpha=.35;/* original KING AMIR mushroom hero */g.fillStyle='#f2d1a2';g.beginPath();if(typeof g.roundRect==='function'){g.roundRect(p.x+6,p.y+15,17,22,5)}else{g.moveTo(p.x+11,p.y+15);g.lineTo(p.x+18,p.y+15);g.quadraticCurveTo(p.x+23,p.y+15,p.x+23,p.y+20);g.lineTo(p.x+23,p.y+32);g.quadraticCurveTo(p.x+23,p.y+37,p.x+18,p.y+37);g.lineTo(p.x+11,p.y+37);g.quadraticCurveTo(p.x+6,p.y+37,p.x+6,p.y+32);g.lineTo(p.x+6,p.y+20);g.quadraticCurveTo(p.x+6,p.y+15,p.x+11,p.y+15)}g.fill();g.fillStyle='#c73543';g.beginPath();g.ellipse(p.x+14.5,p.y+14,17,11,0,Math.PI,Math.PI*2);g.fill();g.fillStyle='#fff4df';g.beginPath();g.arc(p.x+8,p.y+9,4,0,7);g.arc(p.x+20,p.y+7,4,0,7);g.fill();g.fillStyle='#20243a';g.fillRect(p.x+(p.face>0?17:9),p.y+20,3,4);g.fillStyle='#315b9d';g.fillRect(p.x+5,p.y+34,8,7);g.fillRect(p.x+16,p.y+34,8,7);g.restore();if(shield){g.strokeStyle='#8be9ff';g.lineWidth=3;g.strokeRect(p.x-4,p.y-4,p.w+8,p.h+8)}g.restore();}
 shell();
}
