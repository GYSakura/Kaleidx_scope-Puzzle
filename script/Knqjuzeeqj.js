const canvas=document.getElementById('particle-canvas');const ctx=canvas.getContext('2d');
const starCanvas=document.getElementById('star-canvas');const sCtx=starCanvas.getContext('2d');
let particles=[];let mouse={x:-1000,y:-1000};
function resizeCanvas(){canvas.width=window.innerWidth;canvas.height=window.innerHeight;starCanvas.width=window.innerWidth;starCanvas.height=window.innerHeight}
resizeCanvas();window.addEventListener('resize',resizeCanvas);
class Particle{constructor(){this.reset()}reset(){this.x=Math.random()*canvas.width;this.y=Math.random()*canvas.height;this.size=Math.random()*1.8+0.4;this.speedX=(Math.random()-0.5)*0.25;this.speedY=(Math.random()-0.5)*0.25;this.opacity=Math.random()*0.4+0.1;this.targetOpacity=this.opacity;this.life=Math.random()*800+400;this.maxLife=this.life;const r=Math.random();if(r<0.3)this.color='155,109,255';else if(r<0.5)this.color='109,139,255';else this.color='200,200,230'}update(){const dx=this.x-mouse.x,dy=this.y-mouse.y;const dist=Math.sqrt(dx*dx+dy*dy);if(dist<120){const f=(120-dist)/120;this.speedX+=(dx/dist)*f*0.06;this.speedY+=(dy/dist)*f*0.06}this.speedX*=0.99;this.speedY*=0.99;this.x+=this.speedX;this.y+=this.speedY;this.life--;const lr=this.life/this.maxLife;if(lr>0.9)this.opacity=this.targetOpacity*((1-lr)/0.1);else if(lr<0.1)this.opacity=this.targetOpacity*(lr/0.1);if(this.life<=0||this.x<-50||this.x>canvas.width+50||this.y<-50||this.y>canvas.height+50)this.reset()}draw(){ctx.beginPath();ctx.arc(this.x,this.y,this.size,0,Math.PI*2);ctx.fillStyle=`rgba(${this.color},${this.color==='200,200,230'?this.opacity*0.4:this.opacity})`;ctx.fill()}}
const pCount=Math.min(80,Math.floor((canvas.width*canvas.height)/15000));for(let i=0;i<pCount;i++)particles.push(new Particle());
document.addEventListener('mousemove',(e)=>{mouse.x=e.clientX;mouse.y=e.clientY});
let textStars=[];let starPhase='boot';let phaseTimer=0;let crtIntroPulse=0;let introCompleted=false;
function getTextPositions(text){const offC=document.createElement('canvas');const offCtx=offC.getContext('2d');const fontSize=Math.min(140,window.innerWidth*0.12);offC.width=window.innerWidth;offC.height=window.innerHeight;offCtx.fillStyle='#fff';offCtx.font=`bold ${fontSize}px "Cinzel Decorative",serif`;offCtx.textAlign='center';offCtx.textBaseline='middle';offCtx.fillText(text,offC.width/2,offC.height/2);const imgData=offCtx.getImageData(0,0,offC.width,offC.height).data;const positions=[];const step=Math.max(2,Math.floor(fontSize/20));for(let y=0;y<offC.height;y+=step){for(let x=0;x<offC.width;x+=step){if(imgData[(y*offC.width+x)*4+3]>128){positions.push({x,y})}}}return positions}
function initStarText(){const positions=getTextPositions('You Find It!');const count=Math.min(positions.length,2800);const sampled=[];const stride=Math.max(1,Math.floor(positions.length/count));for(let i=0;i<positions.length&&sampled.length<count;i+=stride){sampled.push(positions[i])}const centerX=window.innerWidth/2;const centerY=window.innerHeight/2;textStars=sampled.map(p=>{const horizontalOffset=(Math.random()-0.5)*window.innerWidth*1.35;const verticalJitter=(Math.random()-0.5)*38;const lineOffset=(Math.random()-0.5)*12;return{tx:p.x,ty:p.y,x:centerX+horizontalOffset,y:centerY+verticalJitter,sx:0,sy:0,size:1.4+Math.random()*2.8,twinkle:Math.random()*Math.PI*2,twinkleSpeed:0.025+Math.random()*0.03,baseOpacity:0.48+Math.random()*0.44,opacity:0,scanOffset:lineOffset,glitch:(Math.random()-0.5)*8,settled:false}});starPhase='boot';phaseTimer=0;crtIntroPulse=0;introCompleted=false}
initStarText();window.addEventListener('resize',()=>{if(introCompleted)return;initStarText()});
function updateStarText(){phaseTimer++;crtIntroPulse+=0.045;if(starPhase==='boot'){if(phaseTimer>36){starPhase='scan';phaseTimer=0}}else if(starPhase==='scan'){let settledCount=0;const scanEase=Math.min(1,phaseTimer/88);textStars.forEach(s=>{const dx=s.tx-s.x;const dy=(s.ty+s.scanOffset)-s.y;s.x+=dx*(0.065+scanEase*0.018);s.y+=dy*(0.16+scanEase*0.026);s.twinkle+=s.twinkleSpeed;if(Math.abs(dx)<0.8&&Math.abs(dy)<0.8){s.settled=true;settledCount++;}s.opacity=Math.min(s.baseOpacity+0.18,0.12+scanEase*0.82)});if(settledCount>textStars.length*0.92||phaseTimer>110){starPhase='lock';phaseTimer=0}}else if(starPhase==='lock'){textStars.forEach(s=>{s.twinkle+=s.twinkleSpeed*1.2;s.scanOffset*=0.82;s.glitch*=0.78;s.x+=(s.tx-s.x)*0.11;s.y+=(s.ty-s.y)*0.16;s.opacity=Math.min(1,s.baseOpacity+0.18+Math.sin(crtIntroPulse+s.twinkle)*0.08)});if(phaseTimer>110){starPhase='burst';phaseTimer=0;textStars.forEach(s=>{const angle=Math.atan2(s.ty-window.innerHeight/2,s.tx-window.innerWidth/2)+(Math.random()-0.5)*0.85;const speed=2.8+Math.random()*4.4;s.sx=Math.cos(angle)*speed;s.sy=Math.sin(angle)*speed})}}else if(starPhase==='burst'){let allGone=true;textStars.forEach(s=>{s.twinkle+=s.twinkleSpeed;s.x+=s.sx;s.y+=s.sy;s.sx*=1.012;s.sy*=1.012;s.opacity-=0.015;if(s.opacity>0)allGone=false;else s.opacity=0});if(allGone){starPhase='done';introCompleted=true;document.getElementById('main-content').classList.add('visible')}}}
function drawStarText(){if(starPhase==='done')return;sCtx.clearRect(0,0,starCanvas.width,starCanvas.height);const centerX=starCanvas.width/2;const centerY=starCanvas.height/2;if(starPhase==='boot'){const bootAlpha=Math.min(1,phaseTimer/30);sCtx.save();sCtx.globalAlpha=bootAlpha*0.95;sCtx.fillStyle='rgba(255,255,255,0.95)';sCtx.fillRect(0,centerY-2,starCanvas.width,4);sCtx.shadowBlur=30;sCtx.shadowColor='rgba(130,255,214,0.8)';sCtx.fillRect(centerX-110,centerY-5,220,10);sCtx.restore();return}sCtx.save();sCtx.globalAlpha=.22;sCtx.fillStyle='rgba(12,24,19,0.2)';for(let y=0;y<starCanvas.height;y+=4)sCtx.fillRect(0,y,starCanvas.width,1);sCtx.restore();if(starPhase==='scan'||starPhase==='lock'){const sweepY=centerY-starCanvas.height*.28+((phaseTimer%140)/140)*starCanvas.height*.56;sCtx.save();sCtx.fillStyle='rgba(140,255,214,0.08)';sCtx.fillRect(0,sweepY-10,starCanvas.width,20);sCtx.fillStyle='rgba(255,255,255,0.05)';sCtx.fillRect(0,sweepY-1,starCanvas.width,2);sCtx.restore()}textStars.forEach(s=>{if(s.opacity<=0)return;const flicker=0.76+0.24*Math.sin(s.twinkle*1.3+crtIntroPulse);const o=s.opacity*flicker;const offsetX=starPhase==='scan'?Math.sin(crtIntroPulse+s.ty*0.03)*s.glitch:0;sCtx.save();sCtx.globalAlpha=o;sCtx.translate(offsetX,0);sCtx.fillStyle='rgba(214,255,241,0.88)';sCtx.beginPath();sCtx.arc(s.x,s.y,s.size*0.5,0,Math.PI*2);sCtx.fill();sCtx.beginPath();sCtx.arc(s.x,s.y,s.size*1.9,0,Math.PI*2);sCtx.fillStyle=`rgba(84,255,198,${o*0.14})`;sCtx.fill();sCtx.fillStyle=`rgba(255,110,110,${o*0.12})`;sCtx.fillRect(s.x-s.size*0.3,s.y-s.size*0.18,s.size*0.16,s.size*0.36);sCtx.fillStyle=`rgba(110,196,255,${o*0.12})`;sCtx.fillRect(s.x+s.size*0.16,s.y-s.size*0.18,s.size*0.16,s.size*0.36);sCtx.restore()});if(starPhase==='lock'){sCtx.save();sCtx.globalAlpha=0.18+Math.sin(crtIntroPulse*1.8)*0.04;sCtx.strokeStyle='rgba(184,255,228,0.34)';sCtx.lineWidth=1.2;sCtx.strokeRect(centerX-230,centerY-86,460,172);sCtx.restore();}}
const snowCanvas=document.getElementById('snow-canvas');const snowCtx=snowCanvas.getContext('2d');let snowFlicker=0;
const downloadBtn=document.getElementById('download-btn');
const downloadScreen=document.getElementById('download-screen');
const downloadLabel=document.getElementById('download-label');
const iconStream=document.getElementById('icon-stream');
const hiddenLogoTrigger=document.getElementById('hidden-logo-trigger');
const logoHintToast=document.getElementById('logo-hint-toast');
const gameModal=document.getElementById('game-modal');
const gameClose=document.getElementById('game-close');
const gameResult=document.getElementById('game-result');
const tvPoweroff=document.getElementById('tv-poweroff');
const sectionDesc=document.querySelector('.section-desc');
const gameStages=[...document.querySelectorAll('.game-stage')];
const gameProgressSteps=[...document.querySelectorAll('.game-progress-step')];
const stageIntroPanels=[...document.querySelectorAll('.stage-intro')];
const stageStartButtons=[...document.querySelectorAll('[data-start-stage]')];
const shellBoard=document.getElementById('shell-board');
const shellGame=document.getElementById('shell-game');
const shellStatus=document.getElementById('shell-status');
const shellStart=document.getElementById('shell-start');
const shellBoxes=[...document.querySelectorAll('.shell-box')];
const snakeCanvas=document.getElementById('snake-canvas');const snakeCtx=snakeCanvas.getContext('2d');
const snakePanel=snakeCanvas.parentElement;
const snakeStatus=document.getElementById('snake-status');
const snakeStart=document.getElementById('snake-start');
const pongCanvas=document.getElementById('pong-canvas');const pongCtx=pongCanvas.getContext('2d');
const pongPanel=pongCanvas.parentElement;
const pongStatus=document.getElementById('pong-status');
const pongStart=document.getElementById('pong-start');
let downloadUnlocked=false;let currentGameStage=1;
let shellSecretBox=null;let shellLocked=true;let shellShuffling=false;let shellShuffleTimer=null;
let snakeGame=null;let pongGame=null;let audioCtx=null;let lastFrame=0;
let downloadTriggered=false;let iconCycleStarted=false;
let logoHintTimer=null;
const recoveredZipPath='resources/src/recoverd_file.zip';
const iconGroups=[
  ['resources/icons/1/1.png','resources/icons/1/2.png','resources/icons/1/3.png'],
  ['resources/icons/2/1.png','resources/icons/2/2.png','resources/icons/2/3.png'],
  ['resources/icons/3/1.png','resources/icons/3/2.png','resources/icons/3/3.png','resources/icons/3/4.png'],
  ['resources/icons/4/下载.png']
];
const wait=(ms)=>new Promise(resolve=>setTimeout(resolve,ms));
function resizeSnowCanvas(){const scr=document.querySelector('.crt-screen');if(!scr)return;snowCanvas.width=scr.offsetWidth;snowCanvas.height=scr.offsetHeight}
resizeSnowCanvas();window.addEventListener('resize',resizeSnowCanvas);
function showShellSecret(){shellBoxes.forEach(box=>box.classList.toggle('revealed',box===shellSecretBox))}
function animateShellSwap(newOrder){
  const first=new Map(shellBoxes.map(box=>[box,box.getBoundingClientRect()]));
  newOrder.forEach(node=>shellBoard.appendChild(node));
  shellBoxes.forEach(box=>{
    const last=box.getBoundingClientRect();
    const prev=first.get(box);
    const dx=prev.left-last.left;
    const dy=prev.top-last.top;
    box.classList.add('moving');
    box.style.transition='none';
    box.style.transform=`translate(${dx}px,${dy}px)`;
    requestAnimationFrame(()=>{box.style.transition='transform .34s cubic-bezier(.22,.8,.2,1)';box.style.transform='translate(0,0)'});
  });
  setTimeout(()=>shellBoxes.forEach(box=>{box.classList.remove('moving');box.style.transition='';box.style.transform='';}),360);
}
function shuffleShellOrder(){
  const ordered=[...shellBoard.children];
  const i=Math.floor(Math.random()*ordered.length);
  let j=Math.floor(Math.random()*ordered.length);
  while(j===i)j=Math.floor(Math.random()*ordered.length);
  [ordered[i],ordered[j]]=[ordered[j],ordered[i]];
  animateShellSwap(ordered);
}
function resetShellGame(){clearTimeout(shellShuffleTimer);shellSecretBox=shellBoxes[Math.floor(Math.random()*shellBoxes.length)];shellLocked=true;shellShuffling=false;shellBoxes.forEach(box=>{box.disabled=false;box.classList.remove('revealed','correct','wrong','has-data');box.classList.toggle('has-data',box===shellSecretBox)});showShellSecret();shellStatus.textContent='请先记住数据所在的盒子，然后点击“开始洗牌”。';}
function startShellShuffle(){if(shellShuffling)return;resetShellGame();shellShuffling=true;shellStatus.textContent='正在打乱顺序...';setTimeout(()=>{shellBoxes.forEach(box=>box.classList.remove('revealed'));let steps=8+Math.floor(Math.random()*3);const tick=()=>{shuffleShellOrder();steps--;if(steps>0){shellShuffleTimer=setTimeout(tick,420)}else{shellShuffling=false;shellLocked=false;shellStatus.textContent='洗牌结束，点击你认为藏有数据的盒子。'}};tick()},1400)}
function completeStage(stage){if(stage!==currentGameStage)return;if(stage<3){setGameStage(stage+1)}else unlockDownload()}
function ensureAudioCtx(){if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();}
function playStageClearSound(){
  ensureAudioCtx();
  const now=audioCtx.currentTime;
  const notes=[659.25,783.99,1046.5];
  notes.forEach((freq,index)=>{
    const osc=audioCtx.createOscillator();
    const gain=audioCtx.createGain();
    osc.type='triangle';
    osc.frequency.setValueAtTime(freq,now+index*0.12);
    gain.gain.setValueAtTime(0.0001,now+index*0.12);
    gain.gain.exponentialRampToValueAtTime(0.09,now+index*0.12+0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001,now+index*0.12+0.22);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now+index*0.12);
    osc.stop(now+index*0.12+0.24);
  });
}
function closeGameModalWithPoweroff(){
  playStageClearSound();
  gameModal.classList.add('poweroff');
  tvPoweroff.setAttribute('aria-hidden','false');
  setTimeout(()=>{closeGameModal();gameModal.classList.remove('poweroff');tvPoweroff.setAttribute('aria-hidden','true');},1150);
}
function handleShellGuess(index){if(shellLocked||shellShuffling||currentGameStage!==1)return;shellLocked=true;const guessedBox=shellBoxes.find(box=>Number(box.dataset.box)===index);shellBoxes.forEach(box=>{box.classList.add('revealed');box.classList.toggle('correct',box===shellSecretBox);box.classList.toggle('wrong',box===guessedBox&&box!==shellSecretBox)});if(guessedBox===shellSecretBox){shellStatus.textContent='命中成功，已找回数据。即将进入下一关。';setTimeout(()=>completeStage(1),900)}else{shellStatus.textContent='猜错了，数据不在这个盒子里。重新开始洗牌吧。';setTimeout(resetShellGame,1000)}}
function createSnakeFood(snake){while(true){const food={x:Math.floor(Math.random()*14),y:Math.floor(Math.random()*9)};if(!snake.some(seg=>seg.x===food.x&&seg.y===food.y))return food}}
function resetSnakeGame(){snakeGame={running:false,timer:0,step:120,score:0,dir:{x:1,y:0},nextDir:{x:1,y:0},snake:[{x:4,y:4},{x:3,y:4},{x:2,y:4}],food:null};snakeGame.food=createSnakeFood(snakeGame.snake);snakeStatus.textContent='点击开始运行数据流。'}
function startSnakeGame(){resetSnakeGame();snakeGame.running=true;snakeStatus.textContent='数据流已启动，吃掉 5 个数据包。'}
function updateSnake(delta){if(!snakeGame||!snakeGame.running||currentGameStage!==2)return;snakeGame.timer+=delta;if(snakeGame.timer<snakeGame.step)return;snakeGame.timer=0;snakeGame.dir=snakeGame.nextDir;const head={x:snakeGame.snake[0].x+snakeGame.dir.x,y:snakeGame.snake[0].y+snakeGame.dir.y};if(head.x<0||head.y<0||head.x>=14||head.y>=9||snakeGame.snake.some(seg=>seg.x===head.x&&seg.y===head.y)){snakeStatus.textContent='数据流崩溃，已自动重置。';resetSnakeGame();return}snakeGame.snake.unshift(head);if(head.x===snakeGame.food.x&&head.y===snakeGame.food.y){snakeGame.score++;if(snakeGame.score>=5){snakeGame.running=false;snakeStatus.textContent='成功收集 5 个数据包，进入下一关。';setTimeout(()=>completeStage(2),900);return}snakeGame.food=createSnakeFood(snakeGame.snake);snakeStatus.textContent=`已收集 ${snakeGame.score} / 5 个数据包。`}else snakeGame.snake.pop()}
function drawSnake(){if(!snakeGame)return;const w=snakeCanvas.width,h=snakeCanvas.height,cell=28;snakeCtx.clearRect(0,0,w,h);snakeCtx.fillStyle='#07111d';snakeCtx.fillRect(0,0,w,h);snakeCtx.strokeStyle='rgba(120,180,255,0.08)';for(let x=0;x<=14;x++){snakeCtx.beginPath();snakeCtx.moveTo(x*cell,0);snakeCtx.lineTo(x*cell,h);snakeCtx.stroke()}for(let y=0;y<=9;y++){snakeCtx.beginPath();snakeCtx.moveTo(0,y*cell);snakeCtx.lineTo(w,y*cell);snakeCtx.stroke()}snakeCtx.fillStyle='#67efc2';snakeGame.snake.forEach((seg,i)=>{snakeCtx.fillStyle=i===0?'#b5fff0':'#67efc2';snakeCtx.fillRect(seg.x*cell+3,seg.y*cell+3,cell-6,cell-6)});snakeCtx.fillStyle='#ffd56b';snakeCtx.beginPath();snakeCtx.arc(snakeGame.food.x*cell+cell/2,snakeGame.food.y*cell+cell/2,cell*0.28,0,Math.PI*2);snakeCtx.fill()}
function resetPongGame(){pongGame={running:false,score:0,target:3,paddleX:pongCanvas.width/2-44,ball:{x:pongCanvas.width/2,y:pongCanvas.height/2,vx:190,vy:-160,r:10},trail:[]};pongStatus.textContent='点击开始数据对撞。'}
function startPongGame(){resetPongGame();pongGame.running=true;pongStatus.textContent='挡板反弹数据包，打过 3 个即可通关。'}
function updatePong(delta){if(!pongGame)return;const dt=delta/1000;if(!pongGame.running)return;pongGame.ball.x+=pongGame.ball.vx*dt;pongGame.ball.y+=pongGame.ball.vy*dt;pongGame.trail.unshift({x:pongGame.ball.x,y:pongGame.ball.y,life:1});pongGame.trail=pongGame.trail.slice(0,10).map(t=>({x:t.x,y:t.y,life:t.life-0.08})).filter(t=>t.life>0);if(pongGame.ball.x<pongGame.ball.r||pongGame.ball.x>pongCanvas.width-pongGame.ball.r){pongGame.ball.vx*=-1;pongGame.ball.x=Math.max(pongGame.ball.r,Math.min(pongCanvas.width-pongGame.ball.r,pongGame.ball.x))}if(pongGame.ball.y<pongGame.ball.r+8){pongGame.ball.vy=Math.abs(pongGame.ball.vy);pongGame.score++;pongStatus.textContent=`已打过 ${pongGame.score} / ${pongGame.target} 个数据包。`;pongGame.ball.x=pongCanvas.width/2;pongGame.ball.y=70;pongGame.ball.vx=(Math.random()>0.5?1:-1)*(170+Math.random()*70);pongGame.ball.vy=150+Math.random()*40;if(pongGame.score>=pongGame.target){pongGame.running=false;pongStatus.textContent='数据包已成功突围，恢复协议通过。';setTimeout(()=>completeStage(3),900)}}const paddleY=pongCanvas.height-26;const hitPaddle=pongGame.ball.y+pongGame.ball.r>=paddleY&&pongGame.ball.y+pongGame.ball.r<=paddleY+16&&pongGame.ball.x>=pongGame.paddleX&&pongGame.ball.x<=pongGame.paddleX+88&&pongGame.ball.vy>0;if(hitPaddle){const offset=(pongGame.ball.x-(pongGame.paddleX+44))/44;pongGame.ball.vy=-Math.abs(pongGame.ball.vy);pongGame.ball.vx+=offset*90}if(pongGame.ball.y>pongCanvas.height+20){pongStatus.textContent='数据包丢失，重新建立对撞。';resetPongGame()}}
function drawPong(){if(!pongGame)return;const w=pongCanvas.width,h=pongCanvas.height;pongCtx.clearRect(0,0,w,h);const grad=pongCtx.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#181126');grad.addColorStop(1,'#07131d');pongCtx.fillStyle=grad;pongCtx.fillRect(0,0,w,h);pongCtx.strokeStyle='rgba(255,255,255,0.06)';for(let y=20;y<h;y+=26){pongCtx.beginPath();pongCtx.moveTo(0,y+.5);pongCtx.lineTo(w,y+.5);pongCtx.stroke()}pongCtx.fillStyle='rgba(255,110,110,0.18)';pongCtx.fillRect(0,8,w,10);pongCtx.fillStyle='rgba(255,255,255,0.82)';pongCtx.font='700 15px \"Courier New\", monospace';pongCtx.fillText(`PASS ${pongGame.score}/${pongGame.target}`,16,24);pongCtx.fillText('FIREWALL EXIT',w-126,24);pongGame.trail.forEach(t=>{pongCtx.beginPath();pongCtx.arc(t.x,t.y,pongGame.ball.r*t.life,0,Math.PI*2);pongCtx.fillStyle=`rgba(140,244,255,${t.life*0.18})`;pongCtx.fill()});pongCtx.fillStyle='#89f4ff';pongCtx.beginPath();pongCtx.arc(pongGame.ball.x,pongGame.ball.y,pongGame.ball.r,0,Math.PI*2);pongCtx.fill();pongCtx.fillStyle='#d6f9ff';pongCtx.fillRect(pongGame.paddleX,h-26,88,12);pongCtx.fillStyle='rgba(255,255,255,0.18)';pongCtx.fillRect(pongGame.paddleX+8,h-23,72,4)}
function updatePongPaddle(clientX){
  if(!pongGame)return;
  const rect=pongCanvas.getBoundingClientRect();
  const scaleX=pongCanvas.width/rect.width;
  const x=(clientX-rect.left)*scaleX;
  pongGame.paddleX=Math.max(0,Math.min(pongCanvas.width-88,x-44));
}
function handleStageStart(stage){stageIntroPanels.forEach(panel=>panel.classList.toggle('active',false));if(stage===1)shellGame.classList.add('active');if(stage===2)snakePanel.classList.add('active');if(stage===3)pongPanel.classList.add('active');}
function setGameStage(stage){currentGameStage=Math.max(1,Math.min(3,stage));gameStages.forEach(panel=>panel.classList.toggle('active',Number(panel.dataset.stage)===currentGameStage));gameProgressSteps.forEach(step=>{const n=Number(step.dataset.step);step.classList.toggle('active',n===currentGameStage);step.classList.toggle('done',n<currentGameStage||downloadUnlocked)});stageIntroPanels.forEach(panel=>panel.classList.toggle('active',Number(panel.dataset.intro)===currentGameStage));shellGame.classList.remove('active');snakePanel.classList.remove('active');pongPanel.classList.remove('active');gameResult.textContent=downloadUnlocked?'服务器已恢复，下载功能已解锁。':`当前进行到第 ${currentGameStage} / 3 个步骤。`;if(currentGameStage===1)resetShellGame();if(currentGameStage===2)resetSnakeGame();if(currentGameStage===3)resetPongGame();}
function openGameModal(){gameModal.classList.add('visible');gameModal.setAttribute('aria-hidden','false');setGameStage(currentGameStage)}
function closeGameModal(){gameModal.classList.remove('visible');gameModal.setAttribute('aria-hidden','true')}
function unlockDownload(){downloadUnlocked=true;currentGameStage=3;downloadBtn.classList.remove('locked');downloadScreen.classList.remove('locked');downloadLabel.textContent='CLICK HERE TO DOWNLOAD';gameProgressSteps.forEach(step=>step.classList.add('done'));gameResult.textContent='服务器已恢复，下载功能已解锁。';requestAnimationFrame(()=>requestAnimationFrame(()=>closeGameModalWithPoweroff()))}
function hideLogoHintToast(){if(!logoHintToast)return;logoHintToast.classList.remove('visible')}
function showLogoHintToast(){if(!logoHintToast)return;logoHintToast.textContent='P3 is in youtu.be/';logoHintToast.classList.add('visible');clearTimeout(logoHintTimer);logoHintTimer=setTimeout(()=>hideLogoHintToast(),3200)}
function setLogoTriggerUnlocked(unlocked){if(!hiddenLogoTrigger)return;hiddenLogoTrigger.classList.toggle('is-unlocked',unlocked);hiddenLogoTrigger.setAttribute('aria-hidden',unlocked?'false':'true')}
function initializeDownloadScreen(){downloadUnlocked=false;downloadTriggered=false;downloadBtn.classList.add('locked');downloadScreen.classList.add('locked');downloadScreen.classList.remove('downloaded');downloadLabel.removeAttribute('aria-hidden');downloadLabel.textContent='SERVER DISCONNECT';if(sectionDesc)sectionDesc.textContent='点击下方按钮获取文件';if(iconStream)iconStream.replaceChildren();setLogoTriggerUnlocked(false);hideLogoHintToast()}
function triggerRecoveredFileDownload(){
  const link=document.createElement('a');
  link.href=recoveredZipPath;
  link.download='recoverd_file.zip';
  document.body.appendChild(link);
  link.click();
  link.remove();
}
function getIconSpawnStyle(groupIndex,indexInGroup){
  const rect=downloadScreen.getBoundingClientRect();
  const width=Math.max(rect.width,480);
  const height=Math.max(rect.height,260);
  const size=groupIndex===3?88+Math.random()*30:64+Math.random()*28;
  const laneBias=(indexInGroup+1)/(iconGroups[groupIndex].length+1);
  const motionTypes=['motion-horizontal','motion-rise','motion-drop'];
  const motionClass=motionTypes[Math.floor(Math.random()*motionTypes.length)];
  let startX=0;let startY=0;let driftX=0;let driftY=0;
  if(motionClass==='motion-horizontal'){
    const fromLeft=Math.random()>0.5;
    startX=fromLeft?-size-24:width+24;
    startY=Math.max(18,Math.min(height-size-18,height*(0.16+laneBias*0.56)+(Math.random()*42-21)));
    driftX=(fromLeft?1:-1)*(width+size*2);
    driftY=(Math.random()*120-60)+(groupIndex-1.5)*15;
  }else if(motionClass==='motion-rise'){
    startX=Math.max(18,Math.min(width-size-18,width*(0.12+laneBias*0.62)+(Math.random()*52-26)));
    startY=height+size+16;
    driftX=(Math.random()*180-90)+(groupIndex-1.5)*18;
    driftY=-(height+size*1.8+Math.random()*70);
  }else{
    startX=Math.max(18,Math.min(width-size-18,width*(0.18+laneBias*0.56)+(Math.random()*48-24)));
    startY=-size-20;
    driftX=(Math.random()*160-80)+(groupIndex-1.5)*12;
    driftY=height+size*1.8+Math.random()*70;
  }
  return{
    motionClass,
    size:`${size}px`,
    startX:`${startX}px`,
    startY:`${startY}px`,
    driftX:`${driftX}px`,
    driftY:`${driftY}px`,
    duration:`${10.5+Math.random()*3.8}s`,
    tilt:`${Math.random()*18-9}deg`,
    opacity:`${0.74+Math.random()*0.16}`
  };
}
function spawnFloatingIcon(src,groupIndex,indexInGroup){
  if(!iconStream)return;
  const icon=document.createElement('img');
  const style=getIconSpawnStyle(groupIndex,indexInGroup);
  icon.src=src;
  icon.alt='';
  icon.className=`floating-icon group-${groupIndex+1} ${style.motionClass}`;
  icon.style.setProperty('--icon-size',style.size);
  icon.style.setProperty('--start-x',style.startX);
  icon.style.setProperty('--start-y',style.startY);
  icon.style.setProperty('--drift-x',style.driftX);
  icon.style.setProperty('--drift-y',style.driftY);
  icon.style.setProperty('--icon-duration',style.duration);
  icon.style.setProperty('--icon-tilt',style.tilt);
  icon.style.setProperty('--icon-opacity',style.opacity);
  iconStream.appendChild(icon);
  icon.addEventListener('animationend',()=>icon.remove(),{once:true});
  return parseFloat(style.duration)*1000;
}
async function playIconCycle(){
  if(iconCycleStarted)return;
  iconCycleStarted=true;
  const perIconDelay=1180;
  while(iconCycleStarted){
    for(let groupIndex=0;groupIndex<iconGroups.length;groupIndex++){
      const group=iconGroups[groupIndex];
      let groupExitWait=0;
      for(let i=0;i<group.length;i++){
        const lifetime=spawnFloatingIcon(group[i],groupIndex,i)||0;
        groupExitWait=Math.max(groupExitWait,i*perIconDelay+lifetime);
        if(i<group.length-1)await wait(perIconDelay);
      }
      await wait(groupExitWait+(groupIndex===iconGroups.length-1?3600:1800));
    }
    await wait(4200);
  }
}
function activateDownloadedScreen(){
  downloadScreen.classList.add('downloaded');
  downloadLabel.setAttribute('aria-hidden','true');
  if(sectionDesc)sectionDesc.textContent='文件已恢复，屏幕正在解析资源轨迹';
  setLogoTriggerUnlocked(true);
  if(!iconCycleStarted)setTimeout(()=>{if(!iconCycleStarted)playIconCycle();},2600);
}
function drawSnow(){const w=snowCanvas.width;const h=snowCanvas.height;if(w===0||h===0)return;const imgData=snowCtx.createImageData(w,h);const d=imgData.data;snowFlicker++;const locked=downloadScreen.classList.contains('locked');const burst=Math.random()<(locked?0.06:0.03);const baseAlpha=locked?(110+Math.random()*70):(burst?80+Math.random()*60:20+Math.random()*15);for(let i=0;i<d.length;i+=4){const v=Math.random()*255;const mono=locked?(Math.random()>0.5?235:18):v;d[i]=locked?mono:v*0.7;d[i+1]=locked?mono:v*0.9+10;d[i+2]=locked?mono:v*0.7;d[i+3]=Math.random()*baseAlpha}if(burst){const bandY=Math.floor(Math.random()*h);const bandH=3+Math.floor(Math.random()*8);for(let y=bandY;y<Math.min(bandY+bandH,h);y++){for(let x=0;x<w;x++){const idx=(y*w+x)*4;const shade=locked?(Math.random()>0.5?255:0):(180+Math.random()*75);d[idx]=shade;d[idx+1]=locked?shade:(200+Math.random()*55);d[idx+2]=shade;d[idx+3]=60+Math.random()*120}}}snowCtx.putImageData(imgData,0,0);if(locked){snowCtx.fillStyle='rgba(255,255,255,0.08)';for(let y=0;y<h;y+=3)snowCtx.fillRect(0,y,w,1);snowCtx.fillStyle='rgba(255,255,255,0.12)';snowCtx.fillRect(0,Math.random()*h,w,2)}}
function animate(ts){const delta=lastFrame?Math.min(40,ts-lastFrame):16;lastFrame=ts;ctx.clearRect(0,0,canvas.width,canvas.height);particles.forEach(p=>{p.update();p.draw()});updateStarText();drawStarText();drawSnow();updateSnake(delta);drawSnake();updatePong(delta);drawPong();requestAnimationFrame(animate)}
animate();
downloadBtn.addEventListener('click',()=>{if(!downloadUnlocked){openGameModal();return;}if(downloadTriggered)return;const toast=document.getElementById('download-toast');downloadTriggered=true;triggerRecoveredFileDownload();toast.textContent='\u2713 \u6587\u4ef6\u5df2\u5f00\u59cb\u4e0b\u8f7d';toast.classList.add('visible');setTimeout(()=>activateDownloadedScreen(),700);setTimeout(()=>{toast.textContent='\u2713 CRT \u8d44\u6e90\u8f68\u8ff9\u626b\u63cf\u4e2d';},2500);setTimeout(()=>{toast.classList.remove('visible')},4800)});
gameClose.addEventListener('click',closeGameModal);
gameModal.addEventListener('click',e=>{if(e.target===gameModal)closeGameModal()});
stageStartButtons.forEach(btn=>btn.addEventListener('click',()=>handleStageStart(Number(btn.dataset.startStage))));
shellStart.addEventListener('click',startShellShuffle);
shellBoxes.forEach(box=>box.addEventListener('click',()=>handleShellGuess(Number(box.dataset.box))));
snakeStart.addEventListener('click',startSnakeGame);
pongStart.addEventListener('click',startPongGame);
pongCanvas.addEventListener('mousemove',e=>updatePongPaddle(e.clientX));
pongCanvas.addEventListener('click',e=>updatePongPaddle(e.clientX));
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&gameModal.classList.contains('visible'))closeGameModal();if(gameModal.classList.contains('visible')&&currentGameStage===2){const key=e.key.toLowerCase();if((key==='arrowup'||key==='w')&&snakeGame.dir.y!==1)snakeGame.nextDir={x:0,y:-1};else if((key==='arrowdown'||key==='s')&&snakeGame.dir.y!==-1)snakeGame.nextDir={x:0,y:1};else if((key==='arrowleft'||key==='a')&&snakeGame.dir.x!==1)snakeGame.nextDir={x:-1,y:0};else if((key==='arrowright'||key==='d')&&snakeGame.dir.x!==-1)snakeGame.nextDir={x:1,y:0}}if((e.ctrlKey&&e.shiftKey&&(e.key==='I'||e.key==='J'||e.key==='C'))||(e.ctrlKey&&e.key==='u')||(e.key==='F12')||(e.ctrlKey&&e.key==='s')||(e.ctrlKey&&e.key==='p'))e.preventDefault()});
document.addEventListener('selectstart',e=>e.preventDefault());
document.addEventListener('copy',e=>e.preventDefault());
document.addEventListener('cut',e=>e.preventDefault());
document.addEventListener('dragstart',e=>e.preventDefault());
if(hiddenLogoTrigger)hiddenLogoTrigger.addEventListener('click',()=>{if(!downloadTriggered)return;showLogoHintToast()});
initializeDownloadScreen();resetShellGame();resetSnakeGame();resetPongGame();
