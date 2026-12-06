const scene = document.getElementById('scene');
const seal = document.getElementById('seal');
const replay = document.getElementById('replay');
const card = document.getElementById('card');
const stage = document.getElementById('heartStage');
const layer = document.getElementById('petalLayer');
const music = document.getElementById('weddingMusic');
const toggle = document.getElementById('musicToggle');
const MODE = 'B';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const N = 76;
const petals = Array.from({length:N},(_,i)=>{
  const p=document.createElement('span'); p.className='petal'; layer.appendChild(p);return p;
});
let timers=[], phase='closed';
const later=(fn,ms)=>{timers.push(setTimeout(fn,reduced?0:ms));};
function clearTimers(){timers.forEach(clearTimeout);timers=[];}
function position(p,x,y,rot,scale,opacity,delay=0){
  p.style.transitionDelay=delay+'ms';p.style.left=x+'%';p.style.top=y+'%';
  p.style.transform=`translate(-50%,-50%) rotate(${rot}deg) scale(${scale})`;
  p.style.opacity=opacity;
}
// Equal arc-length distribution means the outline has no gaps at the lobes.
function heartPoint(t){return [16*Math.sin(t)**3,13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)];}
const samples=Array.from({length:1001},(_,i)=>heartPoint(i/1000*Math.PI*2));
const distances=[0];for(let i=1;i<samples.length;i++)distances.push(distances[i-1]+Math.hypot(samples[i][0]-samples[i-1][0],samples[i][1]-samples[i-1][1]));
const outline=Array.from({length:N},(_,i)=>{const d=i/N*distances.at(-1);const j=distances.findIndex(v=>v>=d);const [x,y]=samples[j];return [50+x*2.55,43-y*2.75];});
function scatter(){petals.forEach((p,i)=>position(p,50+(i%9-4)*2,48+(i%7-3)*2,i*37,.45,0));}
function formHeart(){
  phase='heart';petals.forEach((p,i)=>{const [x,y]=outline[i];position(p,x+(i%3-1)*.6,y+(i%3-1)*.45,i*43,.80+(i%5)*.06,1,(i%10)*13);});
  later(()=>stage.classList.add('heart-ready'),1250);
}
function burst(){
  phase='burst';petals.forEach((p,i)=>{const a=i/N*Math.PI*2;const r=25+(i%6)*3;position(p,50+Math.cos(a)*r,49+Math.sin(a)*r,i*29,.8+(i%4)*.09,1,(i%9)*12);});
  later(formHeart,650);
}
function openHeart(){
  phase='open-heart';
  petals.forEach((p,i)=>{
    const [x,y]=outline[i];const side=x<50?-1:1;
    // Keep selected rose petals in two curved, open arcs framing the names.
    const keep=(x<34||x>66)&&y>15&&y<80&&i%3!==0;
    if(keep){position(p,50+(x-50)*1.04,y,i*43,.68+(i%4)*.08,1,(i%8)*18);}
    else{position(p,x+side*(16+(i%4)*3),y+(y>48?1:-1)*(12+(i%5)*3),i*43+side*100,.4,0,(i%12)*28);}
  });
}
function openInvitation(){
  if(phase!=='closed')return;
  clearTimers();phase='opening';scene.classList.add('open');card.setAttribute('aria-hidden','false');seal.disabled=true;
  music.currentTime=0;music.volume=.65;music.muted=false;
  music.play().then(()=>{if(phase!=='closed'){toggle.hidden=false;toggle.textContent='🔊';}}).catch(()=>{if(phase!=='closed'){toggle.hidden=false;toggle.textContent='▶';}});
  if(reduced){formHeart();if(MODE==='C')openHeart();replay.hidden=false;}else{
    later(burst,1050);
    if(MODE==='C')later(openHeart,4100);
    later(()=>{replay.hidden=false;},MODE==='C'?5400:3000);
  }
}
function reset(){clearTimers();phase='closed';scene.classList.remove('open');stage.classList.remove('heart-ready');card.setAttribute('aria-hidden','true');seal.disabled=false;replay.hidden=true;toggle.hidden=true;music.pause();music.currentTime=0;scatter();seal.focus({preventScroll:true});}
seal.addEventListener('click',openInvitation);replay.addEventListener('click',reset);
toggle.addEventListener('click',()=>{if(music.paused){music.play().then(()=>{toggle.textContent='🔊';toggle.setAttribute('aria-label','Исклучи музика');}).catch(()=>{});}else{music.muted=!music.muted;toggle.textContent=music.muted?'🔇':'🔊';toggle.setAttribute('aria-label',music.muted?'Вклучи музика':'Исклучи музика');}});
scatter();
