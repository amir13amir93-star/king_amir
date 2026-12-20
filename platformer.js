/* KING AMIR Adventure — standalone platform game for game slot 8 */
function platformer(){
 const KEY='kingAmirMushroomProgressV1';
 let saved={unlocked:1,coins:0,completed:[]};
 try{saved={...saved,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
 saved.unlocked=Math.max(1,Number(saved.unlocked)||1);saved.coins=Number(saved.coins)||0;
 let raf=0,keys={},touch={left:false,right:false,jump:false},world=null,player=null,camera=0,life=3,level=1,score=0,ended=false,invuln=0,shield=0,menuMode=true,last=0;
 const season=n=>Math.floor((n-1)/100)+1, stage=n=>(n-1)%100+1;
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}};
 const stop=()=>{cancelAnimationFrame(raf);raf=0;window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);window.removeEventListener('blur',clearKeys)};
 window.stopKingAmirAdventure=stop;
 function keyDown(e){if(['ArrowLeft','ArrowRight','ArrowUp',' ','a','d','w'].includes(e.key)){e.preventDefault();}keys[e.key.toLowerCase()]=true;if(e.key===' '||e.key==='ArrowUp'||e.key.toLowerCase()==='w')touch.jump=true}
 function keyUp(e){keys[e.key.toLowerCase()]=false;if(e.key===' '||e.key==='ArrowUp'||e.key.toLowerCase()==='w')touch.jump=false}
 function clearKeys(){keys={};touch={left:false,right:false,jump:false}}
 window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);window.addEventListener('blur',clearKeys);
 function shell(){stop();window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);window.addEventListener('blur',clearKeys);area.innerHTML=`<div class="ka-wrap"><div class="ka-top"><div><b>👑 بازی قارچی KING AMIR</b><small>فصل ${season(saved.unlocked)} · مرحله ${stage(saved.unlocked)}</small></div><div class="ka-bank">🪙 ${saved.coins}</div></div><div class="ka-screen" id="kaScreen"></div><p class="ka-tip">حرکت: دکمه‌های پایین یا کلیدهای ← → | پرش: دکمه پرش یا فاصله</p><div class="ka-controls"><div><button data-key="left">◀</button><button data-key="right">▶</button></div><button class="ka-jump" data-key="jump">پرش ⬆</button></div></div>`;
 area.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;['pointerdown','touchstart','mousedown'].forEach(ev=>b.addEventListener(ev,e=>{e.preventDefault();touch[k]=true}));['pointerup','pointerleave','pointercancel','touchend','touchcancel','mouseup'].forEach(ev=>b.addEventListener(ev,e=>{e.preventDefault();touch[k]=false}))});showMenu();}
 function showMenu(){menuMode=true;const el=$('#kaScreen');let max=saved.unlocked;let start=Math.max(1,max-19);let buttons='';for(let n=start;n<=max;n++)buttons+=`<button class="ka-level" data-level="${n}">${n}${saved.completed.includes(n)?' ✓':''}</button>`;
 el.innerHTML=`<div class="ka-menu"><div class="ka-logo">🌄</div><h2>بازی قارچی KING AMIR</h2><p>از جنگل‌های اسرارآمیز عبور کن، سکه جمع کن و به پرچم پایان برس!</p><div class="ka-stats">❤️ سه جان در هر مرحله　 🪙 ${saved.coins} سکه　 🔓 تا مرحله ${max}</div><h3>مرحله‌های باز</h3><div class="ka-levels">${buttons}</div><button class="ka-start" id="kaStart">شروع مرحله ${max}</button><small>هر فصل ۱۰۰ مرحله دارد؛ مرحله بعد پس از پیروزی باز می‌شود.</small></div>`;
 el.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>startLevel(Number(b.dataset.level)));$('#kaStart').onclick=()=>startLevel(saved.unlocked);}
 function makeLevel(n){let s=stage(n),seasonNo=season(n),difficulty=Math.min(8,Math.floor((n-1)/12));let length=1900+difficulty*150;let plats=[{x:0,y:355,w:520,h:80},{x:590,y:355,w:440,h:80},{x:1100,y:355,w:length-1100,h:80}];
 for(let x=360,i=0;x<length-220;x+=230+Math.min(55,difficulty*6),i++){let y=270-((i+difficulty)%3)*42;plats.push({x:x,y,w:105+(i%2)*25,h:18})}
 let coins=[];for(let x=160;x<length-150;x+=115){let y=300-(Math.floor(x/230)%3)*38;coins.push({x,y,got:false})}
 let enemies=[];for(let x=700;x<length-300;x+=430-Math.min(100,difficulty*10))enemies.push({x,y:325,min:x-65,max:x+65,v:1.05+difficulty*.12,alive:true});
 let spikes=[];for(let x=520;x<length-240;x+=530-Math.min(100,difficulty*8))spikes.push({x,y:337,w:35,h:18});
 let items=[];if(n%3===0)items.push({x:Math.floor(length*.48),y:215,got:false,type:'shield'});if(n%5===0)items.push({x:Math.floor(length*.68),y:205,got:false,type:'heart'});
 return {length,plats,coins,enemies,spikes,items,goal:{x:length-110,y:275},boss:n%100===0?{x:length-320,y:285,hp:3,dir:1}:null,seasonNo,s};}
 function startLevel(n){if(!Number.isInteger(n)||n<1||n>saved.unlocked)return;level=n;life=3;score=0;camera=0;invuln=0;shield=0;ended=false;world=makeLevel(n);player={x:55,y:285,w:28,h:42,vx:0,vy:0,on:false,face:1};menuMode=false;drawGame();last=performance.now();raf=requestAnimationFrame(loop);}
 function drawGame(){let el=$('#kaScreen');el.innerHTML=`<canvas id="kaCanvas" width="900" height="420" aria-label="بازی ماجراجویی دوبعدی"></canvas><div class="ka-hud"><span id="kaLife">❤️❤️❤️</span><span id="kaScore">🪙 0</span><span>فصل ${season(level)} · مرحله ${stage(level)}</span></div><div class="ka-message" id="kaMessage">به سمت پرچم حرکت کن!</div>`;}
 function hit(){if(invuln>0)return;if(shield>0){shield=0;invuln=1.1;return}life--;invuln=1.4;if(life<=0){ended=true;showEnd(false)}else{player.x=Math.max(35,player.x-100);player.y=230;player.vx=0;player.vy=0;$('#kaLife').textContent='❤️'.repeat(life)+'🖤'.repeat(3-life)}}
 function showEnd(win){cancelAnimationFrame(raf);ended=true;let el=$('#kaScreen');if(win){if(!saved.completed.includes(level))saved.completed.push(level);saved.unlocked=Math.max(saved.unlocked,level+1);saved.coins+=score;save();}
 el.innerHTML=`<div class="ka-result"><div class="ka-logo">${win?'🏆':'💔'}</div><h2>${win?'مرحله را بردی!':'این بار نشد!'}</h2><p>${win?'آفرین قهرمان! مرحله بعد باز شد.':'سه جانت تمام شد؛ دوباره تلاش کن.'}</p><div class="ka-stats">${win?'🪙 سکه‌های این مرحله: '+score:'مرحله '+level+' هنوز کامل نشده است.'}</div><button class="ka-start" id="kaAgain">${win?'مرحله بعد':'تلاش دوباره'}</button><button class="ka-back" id="kaMenu">فهرست مرحله‌ها</button></div>`;
 $('#kaAgain').onclick=()=>startLevel(win?level+1:level);$('#kaMenu').onclick=showMenu;}
 function loop(t){if(ended||menuMode)return;let dt=Math.min(.032,(t-last)/1000||.016);last=t;update(dt);render();raf=requestAnimationFrame(loop)}
 function update(dt){let left=keys.arrowleft||keys.a||touch.left,right=keys.arrowright||keys.d||touch.right,jump=keys[' ']||keys.arrowup||keys.w||touch.jump;let p=player;p.vx=(right?1:0)-(left?1:0);p.vx*=210;p.x+=p.vx*dt;if(p.vx)p.face=Math.sign(p.vx);if(jump&&p.on){p.vy=-520;p.on=false}p.vy+=1250*dt;p.y+=p.vy*dt;p.x=Math.max(0,Math.min(world.length-p.w,p.x));p.on=false;
 for(let a of world.plats){if(p.x+p.w>a.x&&p.x<a.x+a.w&&p.y+p.h>=a.y&&p.y+p.h<=a.y+28&&p.vy>=0){p.y=a.y-p.h;p.vy=0;p.on=true}}
 if(p.y>470){hit();if(ended)return}
 for(let c of world.coins)if(!c.got&&Math.abs((p.x+p.w/2)-c.x)<24&&Math.abs((p.y+p.h/2)-c.y)<30){c.got=true;score++}
 for(let it of world.items)if(!it.got&&Math.abs((p.x+p.w/2)-it.x)<27&&Math.abs((p.y+p.h/2)-it.y)<30){it.got=true;if(it.type==='shield')shield=1;else life=Math.min(3,life+1);$('#kaLife').textContent='❤️'.repeat(life)}
 for(let e of world.enemies)if(e.alive){e.x+=e.v*e.dir*dt;if(e.x<e.min||e.x>e.max)e.dir*=-1;if(p.x+p.w>e.x&&p.x<e.x+30&&p.y+p.h>e.y&&p.y<e.y+30){if(p.vy>80&&p.y+p.h<e.y+20){e.alive=false;p.vy=-330;score+=2}else hit();if(ended)return}}
 for(let s of world.spikes)if(p.x+p.w>s.x&&p.x<s.x+s.w&&p.y+p.h>s.y&&p.y<s.y+s.h){hit();if(ended)return}
 if(world.boss){let b=world.boss;b.x+=b.dir*55*dt;if(b.x<world.length-410||b.x>world.length-245)b.dir*=-1;if(p.x+p.w>b.x&&p.x<b.x+58&&p.y+p.h>b.y&&p.y<b.y+65){if(p.vy>80&&p.y+p.h<b.y+22){b.hp--;p.vy=-380;if(b.hp<=0)world.boss=null}else hit();if(ended)return}}
 if(invuln>0)invuln-=dt;camera=Math.max(0,Math.min(world.length-900,p.x-300));$('#kaScore').textContent='🪙 '+score;if(p.x>world.goal.x&&(!world.boss||world.boss.hp<=0)){showEnd(true)}}
 function render(){let c=$('#kaCanvas');if(!c)return;let g=c.getContext('2d');g.clearRect(0,0,900,420);let grad=g.createLinearGradient(0,0,0,420);grad.addColorStop(0,'#73c8e8');grad.addColorStop(1,'#e1f4d0');g.fillStyle=grad;g.fillRect(0,0,900,420);g.save();g.translate(-camera,0);
 for(let i=0;i<9;i++){g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(camera+i*160+45,75+(i%3)*24,22,0,7);g.arc(camera+i*160+70,72+(i%3)*24,28,0,7);g.fill()}
 g.fillStyle='#387c55';for(let a of world.plats){g.fillRect(a.x,a.y,a.w,a.h);g.fillStyle='#76bd62';g.fillRect(a.x,a.y,a.w,8);g.fillStyle='#387c55'}
 for(let c0 of world.coins)if(!c0.got){g.fillStyle='#ffce3d';g.beginPath();g.arc(c0.x,c0.y,9,0,7);g.fill();g.strokeStyle='#fff0a0';g.stroke()}
 for(let it of world.items)if(!it.got){g.font='24px sans-serif';g.fillText(it.type==='shield'?'🛡️':'💖',it.x-12,it.y+8)}
 for(let e of world.enemies)if(e.alive){g.fillStyle='#8c4a34';g.beginPath();g.arc(e.x+15,e.y+13,14,0,7);g.fill();g.fillStyle='white';g.fillRect(e.x+7,e.y+9,5,5);g.fillRect(e.x+18,e.y+9,5,5)}
 for(let s of world.spikes){g.fillStyle='#d74b4b';g.beginPath();g.moveTo(s.x,s.y+s.h);g.lineTo(s.x+s.w/2,s.y);g.lineTo(s.x+s.w,s.y+s.h);g.fill()}
 if(world.boss){g.fillStyle='#703f91';g.fillRect(world.boss.x,world.boss.y,58,65);g.fillStyle='#fff';g.fillRect(world.boss.x+10,world.boss.y+15,9,9);g.fillRect(world.boss.x+38,world.boss.y+15,9,9);g.fillStyle='#20243a';g.fillRect(world.boss.x+9,world.boss.y-13,40,6);g.fillStyle='#e64e58';g.fillRect(world.boss.x+9,world.boss.y-13,40*(world.boss.hp/3),6)}
 g.fillStyle='#e9e9e9';g.fillRect(world.goal.x,world.goal.y,5,80);g.fillStyle='#e44c5d';g.beginPath();g.moveTo(world.goal.x+5,world.goal.y);g.lineTo(world.goal.x+48,world.goal.y+14);g.lineTo(world.goal.x+5,world.goal.y+28);g.fill();
 let p=player;g.fillStyle=invuln>0&&Math.floor(performance.now()/90)%2?'rgba(255,255,255,.35)':'#244d9b';g.fillRect(p.x,p.y,p.w,p.h);g.fillStyle='#ffd2a1';g.fillRect(p.x+5,p.y+4,19,16);g.fillStyle='#20243a';g.fillRect(p.x+(p.face>0?17:8),p.y+10,4,4);g.fillStyle='#f4c542';g.fillRect(p.x+3,p.y+24,22,6);if(shield){g.strokeStyle='#8be9ff';g.lineWidth=3;g.strokeRect(p.x-4,p.y-4,p.w+8,p.h+8)}g.restore();}
 shell();
}
