const canvas=document.querySelector('#journey-canvas'),ctx=canvas?.getContext('2d'),body=document.body,enter=document.querySelector('.enter-journey'),chapters=[...document.querySelectorAll('.chapter')],destinations=[...document.querySelectorAll('[data-destination]')],timeLabel=document.querySelector('[data-time-label]'),sceneLabel=document.querySelector('[data-scene-label]');
const scenes=[
  {sky:[18,29,33],horizon:[122,145,146],water:[18,37,42],light:[196,207,199],time:'FIRST LIGHT',name:'THE THRESHOLD'},
  {sky:[54,62,57],horizon:[170,169,143],water:[42,59,57],light:[222,211,170],time:'MORNING',name:'LIGHT / BOUNDARY'},
  {sky:[91,86,76],horizon:[190,173,142],water:[48,57,56],light:[225,204,163],time:'LATE AFTERNOON',name:'FORM / PROXIMITY'},
  {sky:[20,30,44],horizon:[91,112,137],water:[10,24,36],light:[164,190,211],time:'BLUE HOUR',name:'ORDER / FLOW'}
];
let w=0,h=0,dpr=1,travelling=false,progress=0,target=0,last=0,active=0,pointerX=0,pointerY=0;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rgb=a=>`rgb(${a.map(Math.round).join(',')})`,mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
function resize(){dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;canvas.style.width=`${w}px`;canvas.style.height=`${h}px`;ctx.setTransform(dpr,0,0,dpr,0,0)}
function currentPalette(){const p=progress*3,i=Math.min(2,Math.floor(p)),t=p-i;return{sky:mix(scenes[i].sky,scenes[i+1].sky,t),horizon:mix(scenes[i].horizon,scenes[i+1].horizon,t),water:mix(scenes[i].water,scenes[i+1].water,t),light:mix(scenes[i].light,scenes[i+1].light,t)}}
function drawFrame(depth,offset,p){const horizon=h*.51,z=((depth-progress*4+40)%40)/40,scale=.08+z*1.3,x=w/2+Math.sin(depth*1.7)*w*.18+(pointerX-w/2)*.015*z,y=horizon+z*z*h*.48,width=w*(.08+z*.54),height=h*(.12+z*.72);ctx.save();ctx.globalAlpha=(1-z)*.08+z*.42;ctx.strokeStyle=rgb(mix(p.horizon,p.light,.45));ctx.lineWidth=Math.max(1,z*5);ctx.strokeRect(x-width/2+offset,y-height,width,height);ctx.restore()}
function draw(t){if(!ctx)return;progress=lerp(progress,target,.032);const p=currentPalette(),horizon=h*.51,sky=ctx.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,rgb(p.sky));sky.addColorStop(.72,rgb(mix(p.sky,p.horizon,.58)));sky.addColorStop(1,rgb(p.horizon));ctx.fillStyle=sky;ctx.fillRect(0,0,w,horizon+2);
  const glow=ctx.createRadialGradient(w*.5+pointerX*.015,h*.38,0,w*.5,h*.38,w*.3);glow.addColorStop(0,`rgba(${p.light.join(',')},.35)`);glow.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,horizon);
  const water=ctx.createLinearGradient(0,horizon,0,h);water.addColorStop(0,rgb(mix(p.water,p.horizon,.36)));water.addColorStop(.4,rgb(p.water));water.addColorStop(1,rgb(mix(p.water,[2,6,8],.62)));ctx.fillStyle=water;ctx.fillRect(0,horizon,w,h-horizon);
  ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<34;i++){const y=horizon+Math.pow(i/33,1.65)*(h-horizon),phase=t*.00035+i*.76+progress*16,len=(12+i*2.8)*(1+Math.sin(phase)*.45),x=w*.5+Math.sin(phase*.73)*w*(.015+i/160);ctx.strokeStyle=`rgba(${p.light.join(',')},${.018+i/2200})`;ctx.lineWidth=1+i/22;ctx.beginPath();ctx.moveTo(x-len,y);ctx.lineTo(x+len,y);ctx.stroke()}ctx.restore();
  for(let i=0;i<13;i++)drawFrame(i*3.1,i%2?7:-7,p);
  ctx.save();ctx.globalAlpha=.09;ctx.fillStyle=rgb(p.light);for(let i=0;i<38;i++){const seed=i*91.17,x=(seed*13+t*.004*(i%3+1))%w,y=horizon+((seed*7+t*.002)%Math.max(1,h-horizon)),r=.4+(i%5)*.25;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}ctx.restore();
  const fog=ctx.createLinearGradient(0,h*.35,0,h*.72);fog.addColorStop(0,'rgba(255,255,255,0)');fog.addColorStop(.45,`rgba(${p.horizon.join(',')},.10)`);fog.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=fog;ctx.fillRect(0,h*.3,w,h*.5);
  requestAnimationFrame(draw)
}
function setDestination(n){n=clamp(n,0,3);target=n/3;active=n;body.style.setProperty('--progress',target);const s=scenes[n];body.style.setProperty('--environment',rgb(s.light));timeLabel.textContent=s.time;sceneLabel.textContent=s.name;chapters.forEach((c,i)=>{const on=i+1===n;c.classList.toggle('is-active',on);c.setAttribute('aria-hidden',String(!on))});destinations.forEach(b=>b.classList.toggle('is-current',Number(b.dataset.destination)===n))}
function begin(){if(travelling)return;travelling=true;body.classList.add('is-travelling');setTimeout(()=>setDestination(1),650)}
enter?.addEventListener('click',begin);destinations.forEach(b=>b.addEventListener('click',()=>{begin();setDestination(Number(b.dataset.destination))}));
addEventListener('wheel',e=>{if(!travelling){if(e.deltaY>8)begin();return}if(Math.abs(e.deltaY)<8)return;setDestination(active+(e.deltaY>0?1:-1))},{passive:true});
addEventListener('keydown',e=>{if(!travelling&&(e.key==='Enter'||e.key===' '))begin();else if(e.key==='ArrowDown'||e.key==='ArrowRight')setDestination(active+1);else if(e.key==='ArrowUp'||e.key==='ArrowLeft')setDestination(active-1)});addEventListener('pointermove',e=>{pointerX=e.clientX;pointerY=e.clientY},{passive:true});addEventListener('resize',resize);resize();requestAnimationFrame(draw);
