const pCanvas=document.getElementById('particle-canvas');const pCtx=pCanvas.getContext('2d');
const candleCanvas=document.getElementById('candle-canvas');const candleCtx=candleCanvas.getContext('2d');
const confCanvas=document.getElementById('confetti-canvas');const cfCtx=confCanvas.getContext('2d');
const ticketStage=document.getElementById('ticket-stage');
const ticketCard=document.getElementById('ticket-card');
const ticketSecretTrigger=document.getElementById('ticket-secret-trigger');
const scratchModal=document.getElementById('scratch-modal');
const scratchClose=document.getElementById('scratch-close');
const scratchKeyButton=document.getElementById('scratch-key-button');
const scratchCanvas=document.getElementById('scratch-canvas');
const scratchCtx=scratchCanvas.getContext('2d');
const decoderModal=document.getElementById('decoder-modal');
const decoderClose=document.getElementById('decoder-close');
const decoderScreen=document.querySelector('.decoder-screen');
const decoderNoiseCanvas=document.getElementById('decoder-noise-canvas');
const decoderNoiseCtx=decoderNoiseCanvas.getContext('2d');
const decoderScreenText=document.getElementById('decoder-screen-text');
const decoderKnob=document.getElementById('decoder-knob');
const decoderFire=document.getElementById('decoder-fire');
const decoderKnobOptions=[...document.querySelectorAll('.decoder-knob-option')];
const CANVAS_SIZE=320;
let particles=[];let confetti=[];let mouse={x:-1000,y:-1000};let phase='greeting';let timer=0;let candleLit=false;let celebrationStarted=false;
let ticketVisible=false;let ticketBound=false;let ticketDrag=false;
let ticketRotX=0;let ticketRotY=0;let ticketStartX=0;let ticketStartY=0;let ticketBaseX=0;let ticketBaseY=0;
let ticketScale=1;const MIN_SCALE=0.6;const MAX_SCALE=1.6;
let scratchDrawing=false;let scratchLastPoint=null;let scratchPointerStart=null;let scratchTravel=0;let scratchKeyUnlocked=false;
let decoderShift=2;let knobDragging=false;let knobStartY=0;let knobStartValue=2;let decoderNoiseInterval=null;let decoderRevealTimeout=null;
const candle={x:160,y:175,bodyW:34,bodyH:118,wickH:18,flamePhase:0,hover:false};
function resizeAll(){pCanvas.width=window.innerWidth;pCanvas.height=window.innerHeight;confCanvas.width=window.innerWidth;confCanvas.height=window.innerHeight;candleCanvas.width=CANVAS_SIZE;candleCanvas.height=CANVAS_SIZE;const size=Math.min(window.innerWidth*0.28,window.innerHeight*0.42,260);candleCanvas.style.width=size+'px';candleCanvas.style.height=size+'px'}
resizeAll();window.addEventListener('resize',resizeAll);
function getScratchPayload(){
  const scratchCopy=document.querySelector('.scratch-reveal-copy').textContent.trim();
  const scratchCode=document.querySelector('.scratch-reveal strong').textContent.trim();
  return `${scratchCopy}\n\n${scratchCode}`;
}
function caesarShift(text,offset){
  return [...text].map(char=>{
    const code=char.charCodeAt(0);
    if(code>=65&&code<=90)return String.fromCharCode((code-65+offset+26*10)%26+65);
    if(code>=97&&code<=122)return String.fromCharCode((code-97+offset+26*10)%26+97);
    return char;
  }).join('');
}
function setScratchKeyUnlocked(unlocked){
  scratchKeyUnlocked=unlocked;
  scratchKeyButton.classList.toggle('unlocked',unlocked);
  scratchKeyButton.setAttribute('aria-hidden',unlocked?'false':'true');
}
function getScratchRevealRatioForElement(element){
  const canvasRect=scratchCanvas.getBoundingClientRect();
  const elementRect=element.getBoundingClientRect();
  const scaleX=scratchCanvas.width/canvasRect.width;
  const scaleY=scratchCanvas.height/canvasRect.height;
  const x=Math.max(0,Math.floor((elementRect.left-canvasRect.left)*scaleX));
  const y=Math.max(0,Math.floor((elementRect.top-canvasRect.top)*scaleY));
  const width=Math.min(scratchCanvas.width-x,Math.ceil(elementRect.width*scaleX));
  const height=Math.min(scratchCanvas.height-y,Math.ceil(elementRect.height*scaleY));
  if(width<=0||height<=0)return 0;
  const pixels=scratchCtx.getImageData(x,y,width,height).data;
  let cleared=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]<24)cleared++;
  return cleared/(pixels.length/4);
}
function updateScratchKeyState(){
  if(!scratchCanvas.width||!scratchCanvas.height){
    setScratchKeyUnlocked(false);
    return;
  }
  setScratchKeyUnlocked(getScratchRevealRatioForElement(scratchKeyButton)>0.4);
}
function paintScratchMask(){
  const rect=scratchCanvas.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const dpr=window.devicePixelRatio||1;
  scratchCanvas.width=Math.round(rect.width*dpr);
  scratchCanvas.height=Math.round(rect.height*dpr);
  scratchCtx.setTransform(dpr,0,0,dpr,0,0);
  scratchCtx.clearRect(0,0,rect.width,rect.height);
  const base=scratchCtx.createLinearGradient(0,0,rect.width,rect.height);
  base.addColorStop(0,'#eef1f6');
  base.addColorStop(0.34,'#bcc3ce');
  base.addColorStop(0.68,'#8f97a5');
  base.addColorStop(1,'#d9dde6');
  scratchCtx.fillStyle=base;
  scratchCtx.fillRect(0,0,rect.width,rect.height);
  scratchCtx.globalAlpha=0.22;
  for(let i=0;i<180;i++){
    const x=Math.random()*rect.width;
    const y=Math.random()*rect.height;
    const r=Math.random()*2.6+0.5;
    scratchCtx.beginPath();
    scratchCtx.arc(x,y,r,0,Math.PI*2);
    scratchCtx.fillStyle=i%2===0?'#ffffff':'#7c8593';
    scratchCtx.fill();
  }
  scratchCtx.globalAlpha=1;
  scratchCtx.fillStyle='rgba(255,255,255,0.28)';
  scratchCtx.fillRect(0,0,rect.width,rect.height*0.18);
  scratchCtx.strokeStyle='rgba(255,255,255,0.2)';
  scratchCtx.lineWidth=1.4;
  scratchCtx.strokeRect(10,10,rect.width-20,rect.height-20);
  scratchCtx.fillStyle='rgba(43,49,58,0.74)';
  scratchCtx.font=`700 ${Math.max(20,rect.width*0.055)}px "Noto Serif SC", serif`;
  scratchCtx.textAlign='center';
  scratchCtx.textBaseline='middle';
  scratchCtx.fillText('刮 开',rect.width/2,rect.height/2);
  scratchCtx.globalCompositeOperation='destination-out';
  setScratchKeyUnlocked(false);
}
function getScratchPoint(e){
  const rect=scratchCanvas.getBoundingClientRect();
  return{x:e.clientX-rect.left,y:e.clientY-rect.top};
}
function pointInsideElement(point,element){
  const rect=element.getBoundingClientRect();
  const canvasRect=scratchCanvas.getBoundingClientRect();
  const x=point.x+canvasRect.left;
  const y=point.y+canvasRect.top;
  return x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom;
}
function scratchAt(point){
  scratchCtx.beginPath();
  scratchCtx.arc(point.x,point.y,22,0,Math.PI*2);
  scratchCtx.fill();
  if(scratchLastPoint){
    scratchCtx.lineWidth=34;
    scratchCtx.lineCap='round';
    scratchCtx.lineJoin='round';
    scratchCtx.beginPath();
    scratchCtx.moveTo(scratchLastPoint.x,scratchLastPoint.y);
    scratchCtx.lineTo(point.x,point.y);
    scratchCtx.stroke();
  }
  scratchLastPoint=point;
  updateScratchKeyState();
}
function resizeDecoderNoiseCanvas(){
  const rect=decoderNoiseCanvas.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const dpr=window.devicePixelRatio||1;
  decoderNoiseCanvas.width=Math.round(rect.width*dpr);
  decoderNoiseCanvas.height=Math.round(rect.height*dpr);
  decoderNoiseCtx.setTransform(dpr,0,0,dpr,0,0);
}
function renderDecoderNoise(){
  const rect=decoderNoiseCanvas.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const w=rect.width;
  const h=rect.height;
  decoderNoiseCtx.fillStyle='#0f0f10';
  decoderNoiseCtx.fillRect(0,0,w,h);
  const image=decoderNoiseCtx.createImageData(w,h);
  for(let i=0;i<image.data.length;i+=4){
    const shade=Math.random()>0.5?235:18;
    image.data[i]=shade;
    image.data[i+1]=shade;
    image.data[i+2]=shade;
    image.data[i+3]=255;
  }
  decoderNoiseCtx.putImageData(image,0,0);
  decoderNoiseCtx.fillStyle='rgba(255,255,255,0.08)';
  for(let y=0;y<h;y+=3)decoderNoiseCtx.fillRect(0,y,w,1);
  const sweepY=Math.random()*h;
  decoderNoiseCtx.fillStyle='rgba(255,255,255,0.14)';
  decoderNoiseCtx.fillRect(0,sweepY,w,2);
  decoderNoiseCtx.fillStyle='rgba(0,0,0,0.18)';
  decoderNoiseCtx.fillRect(0,0,w,h*0.08);
  decoderNoiseCtx.fillRect(0,h*0.92,w,h*0.08);
}
function stopDecoderNoise(){
  if(decoderNoiseInterval){clearInterval(decoderNoiseInterval);decoderNoiseInterval=null;}
  if(decoderRevealTimeout){clearTimeout(decoderRevealTimeout);decoderRevealTimeout=null;}
  decoderScreen.classList.remove('signal-loss');
  decoderNoiseCanvas.classList.remove('active');
}
function startDecoderNoise(nextText){
  stopDecoderNoise();
  resizeDecoderNoiseCanvas();
  decoderScreen.classList.add('signal-loss');
  decoderNoiseCanvas.classList.add('active');
  renderDecoderNoise();
  decoderNoiseInterval=setInterval(renderDecoderNoise,90);
  decoderRevealTimeout=setTimeout(()=>{stopDecoderNoise();decoderScreenText.textContent=nextText;},2200);
}
function setDecoderShift(value){
  decoderShift=Math.max(2,Math.min(8,value));
  const angle=(decoderShift-2)*45;
  decoderKnob.style.setProperty('--knob-angle',`${angle}deg`);
  decoderKnob.setAttribute('aria-label',`破解旋钮，当前位移 ${decoderShift}`);
  decoderKnobOptions.forEach(option=>option.classList.toggle('active',Number(option.dataset.shift)===decoderShift));
}
function openDecoderModal(){
  decoderModal.classList.add('visible');
  decoderModal.setAttribute('aria-hidden','false');
  document.body.classList.add('modal-open');
  resizeDecoderNoiseCanvas();
  stopDecoderNoise();
  decoderScreenText.textContent=getScratchPayload();
  setDecoderShift(decoderShift);
}
function closeDecoderModal(){
  stopDecoderNoise();
  decoderModal.classList.remove('visible');
  decoderModal.setAttribute('aria-hidden','true');
  document.body.classList.remove('modal-open');
}
function openScratchModal(){
  scratchModal.classList.add('visible');
  scratchModal.setAttribute('aria-hidden','false');
  document.body.classList.add('modal-open');
  paintScratchMask();
}
function closeScratchModal(){
  scratchModal.classList.remove('visible');
  scratchModal.setAttribute('aria-hidden','true');
  document.body.classList.remove('modal-open');
  scratchDrawing=false;
  scratchLastPoint=null;
  scratchPointerStart=null;
  scratchTravel=0;
}
class Particle{constructor(){this.reset()}reset(){this.x=Math.random()*pCanvas.width;this.y=Math.random()*pCanvas.height;this.size=Math.random()*2.6+0.6;this.speedX=(Math.random()-0.5)*0.25;this.speedY=(Math.random()-0.5)*0.25-0.08;this.life=Math.random()*700+240;this.maxLife=this.life;this.opacity=Math.random()*0.45+0.08;const palette=['255,185,92','255,122,158','255,224,120','210,145,255'];this.color=palette[Math.floor(Math.random()*palette.length)]}update(){this.x+=this.speedX;this.y+=this.speedY;this.life--;const ratio=this.life/this.maxLife;if(ratio>0.88)this.opacity*=0.985;else if(ratio<0.18)this.opacity*=0.98;if(this.life<=0||this.x<-40||this.x>pCanvas.width+40||this.y<-40||this.y>pCanvas.height+40)this.reset()}draw(){pCtx.beginPath();pCtx.arc(this.x,this.y,this.size,0,Math.PI*2);pCtx.fillStyle=`rgba(${this.color},${Math.max(this.opacity,0.04)})`;pCtx.fill()}}
for(let i=0;i<Math.min(110,Math.floor((window.innerWidth*window.innerHeight)/11000));i++)particles.push(new Particle());
function drawCandle(){
  candleCtx.clearRect(0,0,CANVAS_SIZE,CANVAS_SIZE);
  candleCtx.save();
  candleCtx.translate(0,6*Math.sin(Date.now()*0.0012));
  candleCtx.beginPath();
  candleCtx.ellipse(candle.x,candle.y+candle.bodyH*0.53,62,16,0,0,Math.PI*2);
  candleCtx.fillStyle='rgba(0,0,0,0.18)';
  candleCtx.fill();
  const waxGrad=candleCtx.createLinearGradient(candle.x-candle.bodyW/2,candle.y-candle.bodyH/2,candle.x+candle.bodyW/2,candle.y+candle.bodyH/2);
  waxGrad.addColorStop(0,'#fff8df');
  waxGrad.addColorStop(0.45,'#ffe8b0');
  waxGrad.addColorStop(1,'#ffc86c');
  candleCtx.fillStyle=waxGrad;
  candleCtx.beginPath();
  candleCtx.roundRect(candle.x-candle.bodyW/2,candle.y-candle.bodyH/2,candle.bodyW,candle.bodyH,16);
  candleCtx.fill();
  candleCtx.beginPath();
  candleCtx.ellipse(candle.x,candle.y-candle.bodyH/2,17,6,0,0,Math.PI*2);
  candleCtx.fillStyle='rgba(255,255,240,0.92)';
  candleCtx.fill();
  candleCtx.fillStyle='rgba(255,255,255,0.32)';
  candleCtx.fillRect(candle.x-candle.bodyW/2+6,candle.y-candle.bodyH/2+10,4,candle.bodyH-18);
  candleCtx.strokeStyle='rgba(214,120,42,0.4)';
  candleCtx.lineWidth=1.2;
  candleCtx.beginPath();
  candleCtx.moveTo(candle.x,candle.y-candle.bodyH/2+2);
  candleCtx.lineTo(candle.x,candle.y-candle.bodyH/2-candle.wickH);
  candleCtx.stroke();
  if(!candleLit){
    candleCtx.beginPath();
    candleCtx.arc(candle.x,candle.y-candle.bodyH/2-candle.wickH,18+Math.sin(Date.now()*0.006)*2,0,Math.PI*2);
    candleCtx.strokeStyle='rgba(255,214,120,0.28)';
    candleCtx.lineWidth=1.5;
    candleCtx.setLineDash([4,5]);
    candleCtx.stroke();
    candleCtx.setLineDash([]);
  }
  if(candleLit){
    candle.flamePhase+=0.14;
    const flameY=candle.y-candle.bodyH/2-candle.wickH-5;
    const flick=1+Math.sin(candle.flamePhase)*0.08;
    const glow=candleCtx.createRadialGradient(candle.x,flameY,0,candle.x,flameY,56);
    glow.addColorStop(0,'rgba(255,245,185,0.95)');
    glow.addColorStop(0.18,'rgba(255,212,86,0.72)');
    glow.addColorStop(0.48,'rgba(255,145,36,0.24)');
    glow.addColorStop(1,'rgba(255,80,20,0)');
    candleCtx.beginPath();
    candleCtx.arc(candle.x,flameY,56,0,Math.PI*2);
    candleCtx.fillStyle=glow;
    candleCtx.fill();
    candleCtx.beginPath();
    candleCtx.ellipse(candle.x,flameY,11*flick,22*flick,0,0,Math.PI*2);
    const flameGrad=candleCtx.createLinearGradient(candle.x,flameY-20,candle.x,flameY+18);
    flameGrad.addColorStop(0,'rgba(255,255,235,1)');
    flameGrad.addColorStop(0.35,'rgba(255,219,97,0.95)');
    flameGrad.addColorStop(0.7,'rgba(255,145,24,0.8)');
    flameGrad.addColorStop(1,'rgba(255,92,8,0)');
    candleCtx.fillStyle=flameGrad;
    candleCtx.fill();
  }
  candleCtx.restore();
}
function startInteractPhase(){
  phase='interact';
  document.body.classList.add('hide-cursor');
  document.getElementById('lighter-cursor').classList.add('active');
  candleCanvas.style.pointerEvents='auto';
}
function startCelebration(){
  if(celebrationStarted)return;
  celebrationStarted=true;
  phase='celebrate';
  document.body.classList.remove('hide-cursor');
  document.getElementById('lighter-cursor').classList.remove('active');
  candleCanvas.style.pointerEvents='none';
  document.getElementById('disco-ball').classList.add('visible');
  confCanvas.classList.add('visible');
  for(let i=0;i<260;i++)confetti.push(makeConfetti());
  setTimeout(showTicketStage,1200);
}
function applyTicketTransform(withTransition){
  ticketCard.style.transition=withTransition?'transform .42s cubic-bezier(.2,.8,.25,1)':'none';
  ticketCard.style.transform=`perspective(1200px) rotateX(${ticketRotX}deg) rotateY(${ticketRotY}deg) scale3d(${ticketScale},${ticketScale},1)`;
}
function showTicketStage(){
  if(ticketVisible)return;
  ticketVisible=true;
  ticketStage.classList.add('visible');
  if(!ticketBound){
    bindTicketInteraction();
    ticketBound=true;
  }
  applyTicketTransform(true);
}
function bindTicketInteraction(){
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const onMove=e=>{
    if(!ticketDrag)return;
    const dx=e.clientX-ticketStartX;
    const dy=e.clientY-ticketStartY;
    ticketRotY=clamp(ticketBaseY+dx*0.42,-180,180);
    ticketRotX=clamp(ticketBaseX-dy*0.18,-22,22);
    applyTicketTransform(false);
  };
  const onUp=()=>{
    if(!ticketDrag)return;
    ticketDrag=false;
    ticketCard.classList.remove('dragging');
    const snapY=Math.abs(ticketRotY)>90?(ticketRotY>0?180:-180):0;
    ticketRotY=snapY;
    ticketRotX=0;
    applyTicketTransform(true);
  };
  ticketCard.addEventListener('pointerdown',e=>{
    if(!ticketVisible)return;
    e.preventDefault();
    ticketDrag=true;
    ticketCard.classList.add('dragging');
    ticketStartX=e.clientX;
    ticketStartY=e.clientY;
    ticketBaseX=ticketRotX;
    ticketBaseY=ticketRotY;
    ticketCard.setPointerCapture(e.pointerId);
  });
  ticketCard.addEventListener('pointermove',onMove);
  ticketCard.addEventListener('pointerup',onUp);
  ticketCard.addEventListener('pointercancel',onUp);
  ticketCard.addEventListener('lostpointercapture',onUp);
  const images=ticketCard.querySelectorAll('img');
  images.forEach(img=>img.addEventListener('error',()=>{img.style.opacity='0.35';img.style.objectFit='contain';img.style.background='linear-gradient(135deg,#2b1a30,#1a121f)';}));
  ticketStage.addEventListener('wheel',e=>{
    if(!ticketVisible)return;
    e.preventDefault();
    const delta=e.deltaY<0?1:-1;
    const step=0.1;
    ticketScale=Math.max(MIN_SCALE,Math.min(MAX_SCALE,ticketScale+delta*step));
    applyTicketTransform(true);
  },{passive:false});
}
function makeConfetti(){const colors=['#ff6b6b','#ffd93d','#6bcb77','#4d96ff','#ff8fb1','#a66cff','#ffd700','#ff9f43'];return{x:Math.random()*confCanvas.width,y:-20-Math.random()*confCanvas.height*0.7,vx:(Math.random()-0.5)*4.2,vy:1.6+Math.random()*3.1,size:4+Math.random()*7,color:colors[Math.floor(Math.random()*colors.length)],rot:Math.random()*Math.PI*2,rotSpeed:(Math.random()-0.5)*0.18,shape:Math.floor(Math.random()*3)}}
function updateConfetti(){cfCtx.clearRect(0,0,confCanvas.width,confCanvas.height);confetti.forEach(c=>{c.x+=c.vx;c.y+=c.vy;c.vy+=0.028;c.rot+=c.rotSpeed;if(c.y>confCanvas.height+30){c.y=-20;c.x=Math.random()*confCanvas.width;c.vy=1.6+Math.random()*3.1;c.vx=(Math.random()-0.5)*4.2}cfCtx.save();cfCtx.translate(c.x,c.y);cfCtx.rotate(c.rot);cfCtx.fillStyle=c.color;if(c.shape===0){cfCtx.fillRect(-c.size/2,-c.size/3,c.size,c.size*0.66)}else if(c.shape===1){cfCtx.beginPath();cfCtx.arc(0,0,c.size/2,0,Math.PI*2);cfCtx.fill()}else{cfCtx.beginPath();cfCtx.moveTo(0,-c.size/2);cfCtx.lineTo(c.size/2,c.size/2);cfCtx.lineTo(-c.size/2,c.size/2);cfCtx.closePath();cfCtx.fill()}cfCtx.restore()})}
ticketSecretTrigger.addEventListener('pointerdown',e=>{e.stopPropagation()});
ticketSecretTrigger.addEventListener('click',e=>{e.stopPropagation();openScratchModal()});
scratchClose.addEventListener('click',closeScratchModal);
scratchModal.addEventListener('click',e=>{if(e.target===scratchModal)closeScratchModal()});
scratchCanvas.addEventListener('pointerdown',e=>{scratchDrawing=true;scratchLastPoint=null;scratchTravel=0;scratchPointerStart=getScratchPoint(e);scratchCanvas.setPointerCapture(e.pointerId);scratchAt(scratchPointerStart)});
scratchCanvas.addEventListener('pointermove',e=>{if(!scratchDrawing)return;const point=getScratchPoint(e);if(scratchLastPoint){const dx=point.x-scratchLastPoint.x;const dy=point.y-scratchLastPoint.y;scratchTravel+=Math.hypot(dx,dy)}scratchAt(point)});
scratchCanvas.addEventListener('pointerup',e=>{const point=getScratchPoint(e);const shouldOpenDecoder=scratchKeyUnlocked&&scratchTravel<16&&pointInsideElement(point,scratchKeyButton);scratchDrawing=false;scratchLastPoint=null;scratchPointerStart=null;scratchTravel=0;if(shouldOpenDecoder){closeScratchModal();openDecoderModal()}});
scratchCanvas.addEventListener('pointercancel',()=>{scratchDrawing=false;scratchLastPoint=null;scratchPointerStart=null;scratchTravel=0});
scratchCanvas.addEventListener('lostpointercapture',()=>{scratchDrawing=false;scratchLastPoint=null;scratchPointerStart=null;scratchTravel=0});
decoderClose.addEventListener('click',closeDecoderModal);
decoderModal.addEventListener('click',e=>{if(e.target===decoderModal)closeDecoderModal()});
decoderKnobOptions.forEach(option=>option.addEventListener('click',()=>{setDecoderShift(Number(option.dataset.shift))}));
decoderKnob.addEventListener('pointerdown',e=>{knobDragging=true;knobStartY=e.clientY;knobStartValue=decoderShift;decoderKnob.classList.add('dragging');decoderKnob.setPointerCapture(e.pointerId)});
decoderKnob.addEventListener('pointermove',e=>{if(!knobDragging)return;setDecoderShift(knobStartValue+Math.round((knobStartY-e.clientY)/18))});
decoderKnob.addEventListener('pointerup',e=>{knobDragging=false;decoderKnob.classList.remove('dragging');decoderKnob.releasePointerCapture(e.pointerId)});
decoderKnob.addEventListener('pointercancel',()=>{knobDragging=false;decoderKnob.classList.remove('dragging')});
decoderKnob.addEventListener('wheel',e=>{e.preventDefault();setDecoderShift(decoderShift+(e.deltaY<0?1:-1))},{passive:false});
decoderFire.addEventListener('click',()=>{startDecoderNoise(caesarShift(getScratchPayload(),-decoderShift))});
document.addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;if(phase==='interact'){const lighter=document.getElementById('lighter-cursor');lighter.style.left=e.clientX+'px';lighter.style.top=e.clientY+'px'}});
candleCanvas.addEventListener('click',e=>{if(phase!=='interact'||candleLit)return;const rect=candleCanvas.getBoundingClientRect();const scaleX=CANVAS_SIZE/rect.width;const scaleY=CANVAS_SIZE/rect.height;const mx=(e.clientX-rect.left)*scaleX;const my=(e.clientY-rect.top)*scaleY;const flameX=candle.x;const flameY=candle.y-candle.bodyH/2-candle.wickH-5;const dx=mx-flameX;const dy=my-flameY;if(dx*dx+dy*dy<1200){candleLit=true;document.getElementById('bg-text').classList.add('visible');document.getElementById('bg-text').classList.add('ripple');setTimeout(startCelebration,900)}});
function animate(){timer++;pCtx.clearRect(0,0,pCanvas.width,pCanvas.height);particles.forEach(p=>{p.update();p.draw()});if(phase==='greeting'){if(timer===40)document.getElementById('greeting-text').classList.add('show');if(timer===220)document.getElementById('greeting').classList.add('fade');if(timer===320){phase='candle-enter';timer=0;document.getElementById('candle-canvas').classList.add('visible')}}else if(phase==='candle-enter'){if(timer>80)startInteractPhase()}drawCandle();if(celebrationStarted)updateConfetti();requestAnimationFrame(animate)}
animate();
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&decoderModal.classList.contains('visible'))closeDecoderModal();else if(e.key==='Escape'&&scratchModal.classList.contains('visible'))closeScratchModal();if((e.ctrlKey&&e.shiftKey&&(e.key==='I'||e.key==='J'||e.key==='C'))||(e.ctrlKey&&e.key==='u')||(e.key==='F12')||(e.ctrlKey&&e.key==='s')||(e.ctrlKey&&e.key==='p'))e.preventDefault()});
document.addEventListener('selectstart',e=>e.preventDefault());
document.addEventListener('copy',e=>e.preventDefault());
document.addEventListener('cut',e=>e.preventDefault());
document.addEventListener('dragstart',e=>e.preventDefault());
window.addEventListener('resize',()=>{if(scratchModal.classList.contains('visible'))paintScratchMask()});
window.addEventListener('resize',()=>{if(decoderModal.classList.contains('visible'))resizeDecoderNoiseCanvas()});
setDecoderShift(2);
