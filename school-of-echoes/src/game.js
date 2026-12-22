(() => {
  'use strict';
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const ui = {
    overlay: document.getElementById('overlay'),
    title: document.getElementById('overlay-title'),
    kicker: document.getElementById('overlay-kicker'),
    copy: document.getElementById('overlay-copy'),
    play: document.getElementById('play-button'),
    objective: document.getElementById('objective'),
    toast: document.getElementById('toast'),
    level: document.getElementById('level-label'),
    rescued: document.getElementById('rescued-label'),
    lives: document.getElementById('lives-label'),
    score: document.getElementById('score-label'),
    echo: document.getElementById('echo-button'),
    echoStatus: document.getElementById('echo-status'),
    boost: document.getElementById('boost-button'),
    pause: document.getElementById('pause-button'),
    mobileEcho: document.getElementById('mobile-echo'),
    mobileBoost: document.getElementById('mobile-boost')
  };

  const LEVELS = [
    {name:'FORGOTTEN REEF', babies:[{x:280,y:130},{x:500,y:490},{x:750,y:170}], switches:[{x:430,y:270}], sharks:[{x:660,y:350,range:210,speed:1.08}], rocks:[{x:260,y:300,r:48},{x:540,y:170,r:38},{x:700,y:480,r:54},{x:840,y:300,r:38}]},
    {name:'SHARK TERRITORY', babies:[{x:230,y:500},{x:500,y:110},{x:790,y:500}], switches:[{x:370,y:180},{x:650,y:430}], sharks:[{x:500,y:320,range:265,speed:1.35},{x:790,y:190,range:220,speed:1.18}], rocks:[{x:250,y:230,r:55},{x:460,y:450,r:60},{x:680,y:230,r:48},{x:830,y:390,r:45}]},
    {name:'THE LOST CITY', babies:[{x:250,y:125},{x:490,y:510},{x:805,y:155}], switches:[{x:330,y:390},{x:640,y:170},{x:740,y:440}], sharks:[{x:410,y:250,range:285,speed:1.5},{x:760,y:320,range:260,speed:1.48},{x:540,y:490,range:180,speed:1.3}], rocks:[{x:250,y:300,r:48},{x:440,y:130,r:40},{x:510,y:360,r:58},{x:700,y:280,r:48},{x:830,y:480,r:48}]}
  ];
  const keys = new Set();
  const pointerDirs = new Set();
  let state = 'menu', levelIndex = 0, level, player, echoes = [], sharks = [], babies = [], switches = [], rocks = [];
  let score = 0, lives = 3, rescued = 0, history = [], particles = [], bubbles = [], frame = 0, boostFrames = 0, boostCooldown = 0;
  const STEP_MS = 1000 / 60;
  const SHARK_R = 16;
  let toastTimer = 0, lastTime = 0, accumulator = 0, raf = 0, best = Number(localStorage.getItem('soe-best') || 0);
  let audioCtx = null;

  function sound(freq=440, duration=.09, type='sine', volume=.035) {
    try {
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = type; osc.frequency.value = freq; gain.gain.value = volume;
      gain.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + duration);
      osc.connect(gain); gain.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + duration);
    } catch (_) { /* sound is optional */ }
  }
  function toast(message) {
    ui.toast.textContent = message; ui.toast.classList.add('show'); toastTimer = 125;
  }
  function updateHud() {
    ui.level.textContent = `${String(levelIndex+1).padStart(2,'0')} / 03`;
    ui.rescued.textContent = `${rescued} / 3`;
    ui.lives.textContent = '♥ '.repeat(lives).trim() || '—';
    ui.score.textContent = String(Math.floor(score)).padStart(4,'0');
    const echoReady = history.length >= 60;
    const echoDisabled = state !== 'playing' || !echoReady || echoes.length >= 2;
    const boostDisabled = state !== 'playing' || boostCooldown > 0;
    ui.echoStatus.textContent = echoReady ? `READY · ${echoes.length}/2` : 'RECORDING';
    ui.echo.disabled = echoDisabled;
    ui.boost.disabled = boostDisabled;
    if (ui.mobileEcho) ui.mobileEcho.disabled = echoDisabled;
    if (ui.mobileBoost) ui.mobileBoost.disabled = boostDisabled;
    ui.pause.disabled = state !== 'playing' && state !== 'paused';
    ui.pause.textContent = state === 'paused' ? '▶' : 'Ⅱ';
    ui.pause.setAttribute('aria-label', state === 'paused' ? 'Resume game' : 'Pause game');
  }
  function makeLevel(index) {
    level = LEVELS[index];
    player = {x:105,y:310,vx:0,vy:0,r:15,angle:0,invuln:0};
    echoes=[];history=[];particles=[];rescued=0;boostFrames=0;boostCooldown=0;
    babies = level.babies.map((p,i)=>({...p,found:false,phase:i*2}));
    switches = level.switches.map((p,i)=>({...p,active:false,phase:i*1.7}));
    rocks = level.rocks.map(p=>({...p}));
    sharks = level.sharks.map((p,i)=>({...p,x:p.x,y:p.y,angle:Math.random()*6.28,phase:i*2,stun:0}));
    ui.objective.textContent = `${level.name}  ·  RESCUE 3 BABY FISH  ·  AWAKEN ${switches.length} ECHO CORAL`;
    updateHud();
  }
  function startGame() {
    keys.clear();pointerDirs.clear();
    score=0;lives=3;levelIndex=0;makeLevel(0);state='playing';ui.overlay.classList.add('hidden');ui.play.onclick=startGame;toast('DIVE DEEP · YOUR ECHO REMEMBERS');sound(550,.13,'sine');
    updateHud();lastTime=performance.now();accumulator=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
  }
  function showOverlay(kicker,title,copy,button) {
    ui.kicker.textContent=kicker;ui.title.innerHTML=title;ui.copy.textContent=copy;ui.play.innerHTML=button+' <span>↗</span>';ui.overlay.classList.remove('hidden');
  }
  function pauseGame() {
    if(state!=='playing')return;
    state='paused';keys.clear();pointerDirs.clear();cancelAnimationFrame(raf);
    showOverlay('TAKE A BREATH','THE CURRENT<br><em>IS STILL</em>','Your echoes are waiting. Resume when you are ready to return to the reef.','RESUME');
    ui.play.onclick=resumeGame;updateHud();
  }
  function resumeGame() {
    if(state!=='paused')return;
    state='playing';keys.clear();pointerDirs.clear();ui.overlay.classList.add('hidden');ui.play.onclick=startGame;
    updateHud();lastTime=performance.now();accumulator=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
  }
  function togglePause() {
    if(state==='playing')pauseGame();
    else if(state==='paused')resumeGame();
  }
  function createEcho() {
    if(state!=='playing'||history.length<60||echoes.length>=2)return;
    const path=history.map(p=>({x:p.x,y:p.y,angle:p.angle}));
    echoes.push({path,index:0,x:path[0].x,y:path[0].y,angle:path[0].angle,life:720,fade:0});
    score+=15;toast('ECHO RELEASED · THE PAST IS MOVING');sound(710,.15,'triangle',.045);burst(player.x,player.y,'#69fff0',18);updateHud();
  }
  function activateBoost() {
    if(state!=='playing'||boostCooldown>0)return;
    boostFrames=42;boostCooldown=210;score+=3;toast('CURRENT BOOST!');sound(260,.11,'sawtooth',.025);updateHud();
  }
  function normalizeKey(key) {
    return typeof key === 'string' ? key.toLowerCase() : '';
  }
  function inputVector() {
    let x=0,y=0;
    if(keys.has('arrowleft')||keys.has('a')||pointerDirs.has('left'))x--;
    if(keys.has('arrowright')||keys.has('d')||pointerDirs.has('right'))x++;
    if(keys.has('arrowup')||keys.has('w')||pointerDirs.has('up'))y--;
    if(keys.has('arrowdown')||keys.has('s')||pointerDirs.has('down'))y++;
    const mag=Math.hypot(x,y)||1;return{x:x/mag,y:y/mag};
  }
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
  function movePlayer() {
    const v=inputVector(), accel=boostFrames>0?.48:.29, max=boostFrames>0?5.7:3.55;
    player.vx+=(v.x*accel)-player.vx*.055;player.vy+=(v.y*accel)-player.vy*.055;
    const sp=Math.hypot(player.vx,player.vy);if(sp>max){player.vx=player.vx/sp*max;player.vy=player.vy/sp*max;}
    if(sp>.16)player.angle=Math.atan2(player.vy,player.vx);
    player.x=clamp(player.x+player.vx,28,W-28);player.y=clamp(player.y+player.vy,65,H-30);
    for(const r of rocks){const dx=player.x-r.x,dy=player.y-r.y,d=Math.hypot(dx,dy),min=r.r+player.r;if(d<min&&d>0){const push=(min-d)/d;player.x+=dx*push;player.y+=dy*push;player.vx*=.7;player.vy*=.7;}}
    history.push({x:player.x,y:player.y,angle:player.angle});if(history.length>240)history.shift();
    if(boostFrames>0)boostFrames--;if(boostCooldown>0)boostCooldown--;
  }
  function updateEchoes(){
    for(let i=echoes.length-1;i>=0;i--){const e=echoes[i];if(e.index<e.path.length){const p=e.path[e.index++];e.x=p.x;e.y=p.y;e.angle=p.angle;}e.life--;if(e.life<=0){burst(e.x,e.y,'#61f5ed',8);echoes.splice(i,1);}}
  }
  function avoidRocks(s, lookAhead = 72) {
    const fx = Math.cos(s.angle), fy = Math.sin(s.angle);
    let closest = null, bestProj = Infinity, bestLat = 0;
    for (const r of rocks) {
      const rx = r.x - s.x, ry = r.y - s.y;
      const proj = rx * fx + ry * fy;
      const clearance = r.r + SHARK_R + 18;
      if (proj > -SHARK_R && proj < lookAhead + r.r) {
        const lat = rx * (-fy) + ry * fx;
        if (Math.abs(lat) < clearance && proj - r.r < bestProj) {
          closest = r; bestProj = proj - r.r; bestLat = lat;
        }
      }
    }
    if (!closest) return null;
    const rx = closest.x - s.x, ry = closest.y - s.y;
    const steerSign = Math.abs(bestLat) > 4 ? (bestLat > 0 ? -1 : 1) : ((Math.floor(s.phase / 2) % 2) ? 1 : -1);
    const rockAng = Math.atan2(ry, rx);
    const urgency = clamp(1 - bestProj / lookAhead, 0.25, 1);
    return { angle: rockAng + steerSign * (Math.PI * 0.56), urgency };
  }
  function updateSharks(){
    for(const s of sharks){if(s.stun>0){s.stun--;continue;}let target=player,nearest=dist(s,player);for(const e of echoes){const d=dist(s,e);if(d<nearest){target=e;nearest=d;}}
      const obstacle = avoidRocks(s);
      if(nearest<s.range){const ang=Math.atan2(target.y-s.y,target.x-s.x);const desired=obstacle?turnAngle(ang,obstacle.angle,obstacle.urgency):ang;s.angle=turnAngle(s.angle,desired,obstacle?.07:.035);const speed=s.speed*(target===player?1:.86);s.x+=Math.cos(s.angle)*speed;s.y+=Math.sin(s.angle)*speed;}
      else{ if(obstacle){s.angle=turnAngle(s.angle,obstacle.angle,.065);}else{s.angle+=Math.sin(frame*.013+s.phase)*.012;}s.x+=Math.cos(s.angle)*.45;s.y+=Math.sin(s.angle)*.45;if(s.x<90||s.x>870)s.angle=Math.PI-s.angle;if(s.y<85||s.y>550)s.angle=-s.angle; }
      for(const r of rocks){const dx=s.x-r.x,dy=s.y-r.y,d=Math.hypot(dx,dy),min=r.r+SHARK_R;if(d<min&&d>0.001){const push=(min-d)/d;s.x+=dx*push;s.y+=dy*push;const tang=Math.atan2(dy,dx)+(((Math.floor(s.phase/2)%2)?1:-1)*Math.PI/2);s.angle=turnAngle(s.angle,tang,.25);}}
      s.x=clamp(s.x,55,905);s.y=clamp(s.y,75,565);
      for(const e of echoes){if(dist(s,e)<22){s.stun=60;burst(e.x,e.y,'#74fcf0',8);}}
      if(dist(s,player)<27&&player.invuln<=0){lives--;player.invuln=115;player.x=105;player.y=310;player.vx=player.vy=0;score=Math.max(0,score-40);toast('SHARK BUMP! KEEP SWIMMING');sound(110,.25,'sawtooth',.04);burst(player.x,player.y,'#ff8a9c',16);if(lives<=0){state='over';saveBest();showOverlay('THE REEF IS QUIET','ONE MORE<br><em>DIVE?</em>',`You rescued ${rescued} baby fish and scored ${Math.floor(score)} points. The reef is waiting for your next attempt.`,'TRY AGAIN');ui.play.onclick=startGame;}updateHud();}
    }
  }
  function updateObjectives(){
    for(const b of babies){if(!b.found&&dist(player,b)<26){b.found=true;rescued++;score+=100;toast('BABY FISH RESCUED!');sound(880,.12,'sine',.04);burst(b.x,b.y,'#ffe59b',18);updateHud();}}
    for(const sw of switches){if(!sw.active){let touched=dist(player,sw)<24;for(const e of echoes)if(dist(e,sw)<24)touched=true;if(touched){sw.active=true;score+=125;toast('ANCIENT CORAL AWAKENED');sound(630,.2,'triangle',.04);burst(sw.x,sw.y,'#75ffec',22);}}}
    if(rescued===3&&switches.every(s=>s.active)&&dist(player,{x:895,y:310})<46){score+=250;saveBest();if(levelIndex<2){levelIndex++;makeLevel(levelIndex);toast('REEF RESTORED · NEW WATERS AHEAD');sound(740,.24,'triangle',.05);}else{state='won';saveBest();showOverlay('THE OCEAN REMEMBERS','SCHOOL<br><em>REUNITED</em>',`You restored all three reefs with ${Math.floor(score)} points. Best score: ${best}.`,'PLAY AGAIN');ui.play.onclick=startGame;}}
  }
  function turnAngle(a,b,t){let d=((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;return a+d*t;}
  function burst(x,y,color,count=12){for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=.5+Math.random()*3;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:25+Math.random()*25,max:50,color,size:1.5+Math.random()*3});}}
  function updateParticles(){for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx;p.y+=p.vy;p.vx*=.98;p.vy*=.98;p.life--;if(p.life<=0)particles.splice(i,1);}}
  function drawBackground(){
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#07304b');g.addColorStop(.52,'#07516b');g.addColorStop(1,'#06263f');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // Subtle sun shafts
    ctx.save();ctx.globalAlpha=.065;for(let i=0;i<7;i++){ctx.fillStyle='#8bfff2';ctx.beginPath();ctx.moveTo(100+i*130,0);ctx.lineTo(155+i*130,0);ctx.lineTo(340+i*90,H);ctx.lineTo(225+i*100,H);ctx.closePath();ctx.fill();}ctx.restore();
    // Sand ripples
    ctx.save();ctx.globalAlpha=.09;ctx.strokeStyle='#7ae8d3';ctx.lineWidth=2;for(let y=520;y<620;y+=18){ctx.beginPath();for(let x=0;x<=W;x+=20){const yy=y+Math.sin(x*.018+y*.03+frame*.005)*5;if(x===0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy);}ctx.stroke();}ctx.restore();
    if(bubbles.length<65){bubbles.push({x:Math.random()*W,y:H+5,r:1+Math.random()*3,s:.35+Math.random()*.8,a:.12+Math.random()*.3});}
    ctx.save();for(let i=bubbles.length-1;i>=0;i--){const b=bubbles[i];b.y-=b.s;b.x+=Math.sin(frame*.012+b.y*.02)*.25;ctx.globalAlpha=b.a;ctx.strokeStyle='#a4f9f0';ctx.lineWidth=1;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.stroke();if(b.y<-8)bubbles.splice(i,1);}ctx.restore();
    // reef silhouette edges
    for(let side=0;side<2;side++){ctx.save();ctx.translate(side?W:0,0);ctx.scale(side?-1:1,1);ctx.globalAlpha=.7;for(let i=0;i<7;i++){drawCoral(12+(i%3)*12,120+i*75,0.55+(i%3)*.16,['#168c91','#1c657d','#8a597f'][i%3]);}ctx.restore();}
  }
  function drawCoral(x,y,scale,color){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.strokeStyle=color;ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,45);ctx.lineTo(0,0);ctx.moveTo(0,20);ctx.lineTo(-18,0);ctx.moveTo(0,28);ctx.lineTo(20,8);ctx.moveTo(0,7);ctx.lineTo(-7,-13);ctx.stroke();ctx.restore();}
  function drawRock(r){ctx.save();ctx.translate(r.x,r.y);const glow=ctx.createRadialGradient(-r.r*.2,-r.r*.3,4,0,0,r.r*1.2);glow.addColorStop(0,'#367c84');glow.addColorStop(1,'#123e54');ctx.fillStyle=glow;ctx.strokeStyle='rgba(110,231,213,.22)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,r.r*1.06,r.r*.82,.3,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(123,242,219,.13)';for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(Math.sin(i*4)*r.r*.45,Math.cos(i*8)*r.r*.35,3+i%2*2,0,Math.PI*2);ctx.fill();}ctx.restore();}
  function drawSwitch(sw){ctx.save();ctx.translate(sw.x,sw.y);const pulse=1+Math.sin(frame*.055+sw.phase)*.08;ctx.scale(pulse,pulse);ctx.shadowColor=sw.active?'#68fff0':'#4c9db9';ctx.shadowBlur=sw.active?24:10;ctx.fillStyle=sw.active?'rgba(80,255,220,.22)':'rgba(30,130,161,.23)';ctx.strokeStyle=sw.active?'#8ffff0':'#68c8db';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle=sw.active?'#c6fff3':'#8cdce5';ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(sw.active?'✦':'◇',0,1);ctx.restore();}
  function drawFish(x,y,angle,color,scale=1,alpha=1,glow=true,echo=false){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);ctx.globalAlpha=alpha;if(glow){ctx.shadowColor=color;ctx.shadowBlur=echo?20:12;}ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(0,0,19,11,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(-27,-10);ctx.lineTo(-25,10);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.fillStyle=echo?'rgba(220,255,255,.7)':'rgba(4,37,55,.72)';ctx.beginPath();ctx.ellipse(5,-2,7,4,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f5ffff';ctx.beginPath();ctx.arc(10,-3,2.5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#062b42';ctx.beginPath();ctx.arc(11,-3,1.1,0,Math.PI*2);ctx.fill();ctx.restore();}
  function drawBaby(b){if(b.found)return;const bob=Math.sin(frame*.06+b.phase)*4;drawFish(b.x,b.y+bob,Math.sin(frame*.025+b.phase)*.15,'#ffd98d',.65,1,true,false);ctx.save();ctx.strokeStyle='rgba(255,224,147,.3)';ctx.setLineDash([3,5]);ctx.beginPath();ctx.arc(b.x,b.y+bob,25,0,Math.PI*2);ctx.stroke();ctx.restore();}
  function drawShark(s){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.angle);ctx.shadowColor='#ff6d91';ctx.shadowBlur=12;ctx.fillStyle=s.stun>0?'#86eff0':'#789cae';ctx.beginPath();ctx.ellipse(0,0,25,12,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(-35,-13);ctx.lineTo(-32,13);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-2,-8);ctx.lineTo(6,-21);ctx.lineTo(12,-7);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#0b2c42';ctx.beginPath();ctx.arc(12,-3,2,0,Math.PI*2);ctx.fill();ctx.restore();}
  function drawExit(){const open=rescued===3&&switches.every(s=>s.active);ctx.save();ctx.translate(897,310);ctx.shadowColor=open?'#7effd9':'#47839c';ctx.shadowBlur=open?24:8;ctx.strokeStyle=open?'#91ffe0':'#578da1';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,28,-Math.PI/2,Math.PI/2);ctx.stroke();ctx.beginPath();ctx.arc(0,0,28,Math.PI/2,Math.PI*1.5);ctx.stroke();ctx.fillStyle=open?'rgba(92,255,214,.18)':'rgba(56,120,146,.1)';ctx.beginPath();ctx.arc(0,0,22,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle=open?'#aaffed':'#82aebb';ctx.font='9px monospace';ctx.textAlign='center';ctx.fillText(open?'OPEN':'EXIT',0,4);ctx.restore();}
  function drawParticles(){for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
  function drawWorld(){drawBackground();rocks.forEach(drawRock);switches.forEach(drawSwitch);drawExit();babies.forEach(drawBaby);echoes.forEach(e=>{drawFish(e.x,e.y,e.angle,'#72fff0',1,.42,true,true);});sharks.forEach(drawShark);if(player){if(player.invuln%14<7)drawFish(player.x,player.y,player.angle,'#72e7ff',1.12,1,true);};drawParticles();
    // Small directional hint for the exit
    if(rescued<3||!switches.every(s=>s.active)){ctx.save();ctx.fillStyle='rgba(187,238,238,.65)';ctx.font='10px monospace';ctx.textAlign='right';ctx.fillText(`EXIT SEALED · ${3-rescued} BABIES · ${switches.filter(s=>!s.active).length} CORAL`,875,355);ctx.restore();}
    if(boostFrames>0){ctx.save();ctx.globalAlpha=.3;ctx.strokeStyle='#ffe398';ctx.lineWidth=3;ctx.beginPath();ctx.arc(player.x,player.y,26+Math.sin(frame*.3)*5,0,Math.PI*2);ctx.stroke();ctx.restore();}
  }
  function tick(){frame++;movePlayer();updateEchoes();updateSharks();updateObjectives();updateParticles();if(player.invuln>0)player.invuln--;score+=.045;if(toastTimer>0){toastTimer--;if(toastTimer===0)ui.toast.classList.remove('show');}updateHud();}
  function loop(now){
    if(state!=='playing')return;
    let dt=Math.min(100,Math.max(0,now-lastTime));
    lastTime=now;
    if(Math.abs(dt-STEP_MS)<1.5)dt=STEP_MS;
    accumulator+=dt;
    while(accumulator>=STEP_MS){tick();accumulator-=STEP_MS;if(state!=='playing')break;}
    drawWorld();
    if(state==='playing')raf=requestAnimationFrame(loop);
  }
  function saveBest(){best=Math.max(best,Math.floor(score));localStorage.setItem('soe-best',String(best));}

  ui.play.onclick=startGame;
  ui.echo.addEventListener('click',createEcho);ui.boost.addEventListener('click',activateBoost);ui.pause.addEventListener('click',togglePause);
  ui.mobileEcho.addEventListener('click',createEcho);ui.mobileBoost.addEventListener('click',activateBoost);
  window.addEventListener('keydown',e=>{const k=normalizeKey(e.key);if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();keys.add(k);if(e.repeat)return;if(k==='e')createEcho();if(k===' ')activateBoost();if(k==='escape')togglePause();});
  window.addEventListener('keyup',e=>keys.delete(normalizeKey(e.key)));window.addEventListener('blur',()=>{keys.clear();pointerDirs.clear();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();pointerDirs.clear();}});
  document.querySelectorAll('[data-dir]').forEach(btn=>{const dir=btn.dataset.dir;btn.addEventListener('pointerdown',e=>{e.preventDefault();pointerDirs.add(dir);btn.setPointerCapture(e.pointerId);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(ev,()=>pointerDirs.delete(dir));});
  // Keep the game from scrolling while using touch controls.
  const mobileControls=document.querySelector('.mobile-controls');
  mobileControls.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  mobileControls.addEventListener('contextmenu',e=>e.preventDefault());
  makeLevel(0);drawWorld();updateHud();
})();
