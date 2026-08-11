const year = document.getElementById('year');
year.textContent = new Date().getFullYear();

const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');
menuBtn.addEventListener('click',()=>navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>navLinks.classList.remove('open')));

const io = new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){ entry.target.classList.add('visible'); io.unobserve(entry.target); }
  });
},{threshold:.12});
document.querySelectorAll('.reveal, .skill-card').forEach(el=>io.observe(el));

// Soft procedural nature ambience. Browsers require a user gesture before audio can begin.
const soundBtn = document.getElementById('soundBtn');
const soundHint = document.getElementById('soundHint');
let ctx, master, nodes = [], chirpTimer, active = false;

function createAmbience(){
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0.055; master.connect(ctx.destination);

  // wind-like filtered noise
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*0.25;
  const noise = ctx.createBufferSource(); noise.buffer=buffer; noise.loop=true;
  const filter = ctx.createBiquadFilter(); filter.type='lowpass'; filter.frequency.value=650;
  const windGain = ctx.createGain(); windGain.gain.value=.45;
  noise.connect(filter).connect(windGain).connect(master); noise.start();
  nodes.push(noise, filter, windGain);

  // gentle brook shimmer
  [196,293.66,392].forEach((f,idx)=>{
    const osc=ctx.createOscillator(); const g=ctx.createGain();
    osc.type='sine'; osc.frequency.value=f; g.gain.value=.018/(idx+1);
    osc.connect(g).connect(master); osc.start(); nodes.push(osc,g);
  });

  const chirp=()=>{
    if(!active) return;
    const osc=ctx.createOscillator(), g=ctx.createGain();
    const now=ctx.currentTime; osc.type='sine';
    osc.frequency.setValueAtTime(1100+Math.random()*500,now);
    osc.frequency.exponentialRampToValueAtTime(1800+Math.random()*500,now+.16);
    g.gain.setValueAtTime(0,now); g.gain.linearRampToValueAtTime(.035,now+.03); g.gain.exponentialRampToValueAtTime(.001,now+.22);
    osc.connect(g).connect(master); osc.start(now); osc.stop(now+.24);
    chirpTimer=setTimeout(chirp, 4500+Math.random()*7000);
  };
  chirpTimer=setTimeout(chirp,2400);
}

soundBtn.addEventListener('click',async()=>{
  soundHint.classList.add('hide');
  if(!ctx) createAmbience();
  if(ctx.state==='suspended') await ctx.resume();
  active=!active;
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.linearRampToValueAtTime(active ? .055 : 0, ctx.currentTime+.35);
  soundBtn.setAttribute('aria-pressed',active?'true':'false');
  soundBtn.innerHTML = active ? '🔊 <span>Nature sound</span>' : '🌿 <span>Nature sound</span>';
  if(active && !chirpTimer){
    chirpTimer=setTimeout(()=>{},0);
  }
});
setTimeout(()=>soundHint.classList.add('hide'),6500);

// Falling leaves canvas
const canvas=document.getElementById('leafCanvas'), c=canvas.getContext('2d');
let leaves=[];
function resize(){canvas.width=innerWidth;canvas.height=innerHeight}
function seed(){leaves=Array.from({length:26},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,s:3+Math.random()*6,vy:.2+Math.random()*.55,vx:-.25+Math.random()*.5,r:Math.random()*Math.PI}))}
function draw(){c.clearRect(0,0,canvas.width,canvas.height);c.fillStyle='rgba(79,125,89,.7)';leaves.forEach(l=>{l.x+=l.vx+Math.sin(l.y*.01)*.2;l.y+=l.vy;l.r+=.01;if(l.y>innerHeight+20){l.y=-20;l.x=Math.random()*innerWidth}c.save();c.translate(l.x,l.y);c.rotate(l.r);c.beginPath();c.ellipse(0,0,l.s,l.s*.42,0,0,Math.PI*2);c.fill();c.restore()});requestAnimationFrame(draw)}
addEventListener('resize',()=>{resize();seed()});resize();seed();draw();
