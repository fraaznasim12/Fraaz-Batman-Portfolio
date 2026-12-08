// Navigation drawer
const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
menu.addEventListener('click',()=>{
  const open=nav.classList.toggle('open');
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded','false');
}));

// Motion control
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
window.motionPaused=reduce.matches;
const motion=document.querySelector('#motion');
function updateMotion(){
  document.body.classList.toggle('motion-paused',window.motionPaused);
  motion.setAttribute('aria-pressed',String(window.motionPaused));
  motion.innerHTML=window.motionPaused?'RESUME MOTION <span>▷</span>':'PAUSE MOTION <span>Ⅱ</span>';
}
updateMotion();
motion.addEventListener('click',()=>{window.motionPaused=!window.motionPaused;updateMotion()});
reduce.addEventListener('change',e=>{window.motionPaused=e.matches;updateMotion()});

// Text scramble decoder for Wayne-Tech HUD moments
function scrambleText(targetEl,finalText,speed=2){
  if(!targetEl||window.motionPaused){
    if(targetEl)targetEl.textContent=finalText;
    return;
  }
  const glyphs='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·';
  let step=0;
  clearInterval(targetEl._scrambleId);
  targetEl._scrambleId=setInterval(()=>{
    step+=speed;
    targetEl.textContent=finalText.split('').map((ch,i)=>{
      if(ch===' '||ch==='·'||i<step)return ch;
      return glyphs[Math.floor(Math.random()*glyphs.length)];
    }).join('');
    if(step>=finalText.length){
      targetEl.textContent=finalText;
      clearInterval(targetEl._scrambleId);
    }
  },22);
}

// Tactical boot preloader & kinetic hero reveal
const preloader=document.querySelector('#preloader');
function finishPreloader(){
  if(!preloader||preloader.classList.contains('done'))return;
  preloader.classList.add('done');
  document.body.classList.add('intro-ready');
  const el=document.querySelector('.eyebrow');
  const textNode=el&&[...el.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
  if(textNode&&!window.motionPaused){
    const target=textNode.textContent;
    const glyphs='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·';
    let step=0;
    const id=setInterval(()=>{
      step+=2;
      textNode.textContent=target.split('').map((ch,i)=>ch===' '||ch==='·'||i<step?ch:glyphs[Math.floor(Math.random()*glyphs.length)]).join('');
      if(step>=target.length){textNode.textContent=target;clearInterval(id)}
    },22);
  }
}
if(window.motionPaused){
  finishPreloader();
}else{
  preloader?.addEventListener('click',finishPreloader,{once:true});
  setTimeout(finishPreloader,920);
}

// Scroll progress, hero exit parallax, ticker scroll-glide, section heading drift & timeline trace
const progressBar=document.querySelector('.scroll-progress span');
const timeline=document.querySelector('.timeline');
const ticker=document.querySelector('.ticker');
const driftSections=document.querySelectorAll('.section');
let scrollRAF=0;

function updateScrollFX(){
  scrollRAF=0;
  const max=document.documentElement.scrollHeight-innerHeight;
  if(progressBar&&max>0){
    progressBar.style.transform=`scaleX(${Math.min(1,Math.max(0,scrollY/max))})`;
  }
  if(!window.motionPaused){
    const heroRatio=Math.min(1,Math.max(0,scrollY/780));
    document.documentElement.style.setProperty('--scroll-hero',heroRatio.toFixed(3));
    if(ticker){
      const tx=((scrollY*0.09)%90)-45;
      ticker.style.setProperty('--ticker-x',`${tx.toFixed(1)}px`);
    }
    driftSections.forEach(sec=>{
      const r=sec.getBoundingClientRect();
      const sp=Math.max(-1,Math.min(1,(r.top-innerHeight*.35)/innerHeight));
      sec.style.setProperty('--sp',sp.toFixed(3));
    });
  }
  if(timeline){
    const r=timeline.getBoundingClientRect();
    const p=Math.min(1,Math.max(0,(innerHeight*.78-r.top)/Math.max(1,r.height)));
    timeline.style.setProperty('--tl-progress',p.toFixed(3));
  }
}
function queueScrollFX(){
  if(!scrollRAF)scrollRAF=requestAnimationFrame(updateScrollFX);
}
window.addEventListener('scroll',queueScrollFX,{passive:true});
window.addEventListener('resize',queueScrollFX,{passive:true});
updateScrollFX();

// Scroll reveal + animated stat counters
function animateCounter(el){
  if(window.motionPaused||el.dataset.counted)return;
  el.dataset.counted='1';
  const textNode=el.firstChild;
  if(!textNode||textNode.nodeType!==3)return;
  const raw=textNode.textContent.trim();
  const target=parseFloat(raw);
  if(Number.isNaN(target))return;
  const decimals=raw.includes('.')?raw.split('.')[1].length:0;
  const padZero=raw.startsWith('0')&&!raw.includes('.')&&raw.length>1;
  const start=performance.now(),dur=950;
  function tick(now){
    const p=Math.min(1,(now-start)/dur);
    const eased=1-Math.pow(1-p,3);
    const val=target*eased;
    let formatted=decimals?val.toFixed(decimals):String(Math.round(val));
    if(padZero&&formatted.length<raw.length)formatted=formatted.padStart(raw.length,'0');
    textNode.textContent=formatted;
    if(p<1)requestAnimationFrame(tick);
    else textNode.textContent=raw;
  }
  requestAnimationFrame(tick);
}

const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting){
    e.target.classList.add('visible');
    if(e.target.classList.contains('stats')){
      e.target.querySelectorAll('strong').forEach(animateCounter);
    }
    observer.unobserve(e.target);
  }
}),{threshold:.08});
document.querySelectorAll('.about-grid,.stats,.section-heading,.project,.skill-grid,.timeline article').forEach(el=>{
  el.classList.add('reveal');
  observer.observe(el);
});

// 3D holographic card tilt & glare (desktop fine pointer)
if(matchMedia('(pointer: fine)').matches){
  document.querySelectorAll('.project, .skill-grid > div').forEach(card=>{
    card.addEventListener('pointermove',e=>{
      if(window.motionPaused)return;
      const r=card.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width;
      const y=(e.clientY-r.top)/r.height;
      const rx=((.5-y)*13).toFixed(2)+'deg';
      const ry=((x-.5)*15).toFixed(2)+'deg';
      card.classList.add('tilting');
      card.style.setProperty('--rx',rx);
      card.style.setProperty('--ry',ry);
      card.style.setProperty('--gx',(x*100).toFixed(1)+'%');
      card.style.setProperty('--gy',(y*100).toFixed(1)+'%');
    });
    card.addEventListener('pointerleave',()=>{
      card.classList.remove('tilting');
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  });
}

// Click Bat-Background Light-Up, Bat-Signal Ripples, Batarang Particles & Reticle
const batBg=document.querySelector('#bat-bg');
const fxCanvas=document.querySelector('#fx-canvas');
const fxCtx=fxCanvas?.getContext('2d');
let litTimer=0;

function lightUpBatBg(x,y){
  if(!batBg)return;
  batBg.style.setProperty('--bx',((x/innerWidth)*100).toFixed(1)+'%');
  batBg.style.setProperty('--by',((y/innerHeight)*100).toFixed(1)+'%');
  batBg.style.setProperty('--brot',(((x/innerWidth)-.5)*12).toFixed(2)+'deg');
  batBg.classList.remove('lit');
  void batBg.offsetWidth;
  batBg.classList.add('lit');
  clearTimeout(litTimer);
  litTimer=setTimeout(()=>batBg.classList.remove('lit'),620);
}

if(fxCanvas&&fxCtx){
  const fine=matchMedia('(pointer: fine)').matches;
  let fw=0,fh=0,dpr=1;
  const rings=[],sparks=[];
  const pointer={x:-999,y:-999,tx:-999,ty:-999,hover:false,active:false};

  function resizeFX(){
    dpr=Math.min(devicePixelRatio,1.75);
    fw=innerWidth;fh=innerHeight;
    fxCanvas.width=Math.round(fw*dpr);
    fxCanvas.height=Math.round(fh*dpr);
    fxCtx.setTransform(dpr,0,0,dpr,0,0);
  }
  window.addEventListener('resize',resizeFX);
  resizeFX();

  function drawBatShape(ctx,x,y,scale,rot,alpha,strokeOnly){
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(rot);
    ctx.scale(scale,scale);
    ctx.beginPath();
    ctx.moveTo(-10,-4);
    ctx.quadraticCurveTo(-6,-2,-3.5,-2.2);
    ctx.lineTo(-2,-0.5);
    ctx.lineTo(-1.4,-3.2);
    ctx.lineTo(-0.4,-1.8);
    ctx.lineTo(0.4,-1.8);
    ctx.lineTo(1.4,-3.2);
    ctx.lineTo(2,-0.5);
    ctx.lineTo(3.5,-2.2);
    ctx.quadraticCurveTo(6,-2,10,-4);
    ctx.lineTo(7.9,0.5);
    ctx.quadraticCurveTo(5.4,-0.8,4.5,2.2);
    ctx.quadraticCurveTo(1.8,0.8,0,4.2);
    ctx.quadraticCurveTo(-1.8,0.8,-4.5,2.2);
    ctx.quadraticCurveTo(-5.4,-0.8,-7.9,0.5);
    ctx.closePath();
    if(strokeOnly){
      ctx.strokeStyle=`rgba(230,237,56,${alpha})`;
      ctx.lineWidth=1.2/Math.max(.5,scale);
      ctx.stroke();
    }else{
      ctx.fillStyle=`rgba(230,237,56,${alpha})`;
      ctx.fill();
    }
    ctx.restore();
  }

  if(fine){
    window.addEventListener('pointermove',e=>{
      pointer.tx=e.clientX;
      pointer.ty=e.clientY;
      pointer.active=true;
      pointer.hover=Boolean(e.target.closest('a,button,[data-project],.project'));
      if(pointer.x<-500){pointer.x=pointer.tx;pointer.y=pointer.ty}
    },{passive:true});
    window.addEventListener('pointerleave',()=>{pointer.active=false});
  }

  window.addEventListener('pointerdown',e=>{
    if(window.motionPaused)return;
    const x=e.clientX,y=e.clientY;
    lightUpBatBg(x,y);
    window.dispatchEvent(new CustomEvent('gotham:pulse',{detail:{x,y}}));

    const isAction=Boolean(e.target.closest('a,button,[data-project],.project'));
    rings.push({x,y,r:6,max:isAction?150:105,life:1,batScale:1.4,rot:(Math.random()-.5)*.35});
    const count=isAction?14:8;
    for(let i=0;i<count;i++){
      const ang=(Math.PI*2*i)/count+(Math.random()-.5)*.4;
      const spd=(isAction?2.6:1.7)+Math.random()*3.2;
      sparks.push({
        x,y,
        vx:Math.cos(ang)*spd,
        vy:Math.sin(ang)*spd-0.6,
        life:1,
        spin:Math.random()*Math.PI,
        vSpin:(Math.random()-.5)*.28,
        isBat:i%3===0,
        size:isAction?3.2:2.4
      });
    }
  });

  function renderFX(){
    requestAnimationFrame(renderFX);
    if(window.motionPaused||document.hidden){
      fxCtx.clearRect(0,0,fw,fh);
      return;
    }
    fxCtx.clearRect(0,0,fw,fh);

    if(fine&&pointer.active){
      pointer.x+=(pointer.tx-pointer.x)*.24;
      pointer.y+=(pointer.ty-pointer.y)*.24;
      const rad=pointer.hover?20:14;
      fxCtx.save();
      fxCtx.strokeStyle=pointer.hover?'rgba(230,237,56,.62)':'rgba(230,237,56,.26)';
      fxCtx.lineWidth=1;
      fxCtx.beginPath();
      fxCtx.arc(pointer.x,pointer.y,rad,0,Math.PI*2);
      fxCtx.stroke();
      fxCtx.restore();
    }

    for(let i=rings.length-1;i>=0;i--){
      const rg=rings[i];
      rg.life-=0.032;
      rg.r+=(rg.max-rg.r)*.14;
      rg.batScale+=0.26;
      if(rg.life<=0){rings.splice(i,1);continue}
      fxCtx.save();
      const grad=fxCtx.createRadialGradient(rg.x,rg.y,0,rg.x,rg.y,rg.r);
      grad.addColorStop(0,`rgba(230,237,56,${rg.life*.26})`);
      grad.addColorStop(1,'rgba(230,237,56,0)');
      fxCtx.fillStyle=grad;
      fxCtx.beginPath();
      fxCtx.arc(rg.x,rg.y,rg.r,0,Math.PI*2);
      fxCtx.fill();

      fxCtx.strokeStyle=`rgba(230,237,56,${rg.life*.75})`;
      fxCtx.lineWidth=1.5;
      fxCtx.beginPath();
      fxCtx.arc(rg.x,rg.y,rg.r*.72,0,Math.PI*2);
      fxCtx.stroke();
      fxCtx.restore();

      drawBatShape(fxCtx,rg.x,rg.y,rg.batScale,rg.rot,rg.life*.8,true);
    }

    for(let i=sparks.length-1;i>=0;i--){
      const sp=sparks[i];
      sp.x+=sp.vx;
      sp.y+=sp.vy;
      sp.vy+=0.08;
      sp.vx*=0.97;
      sp.spin+=sp.vSpin;
      sp.life-=0.032;
      if(sp.life<=0){sparks.splice(i,1);continue}
      if(sp.isBat){
        drawBatShape(fxCtx,sp.x,sp.y,.52,sp.spin,sp.life*.9,false);
      }else{
        fxCtx.fillStyle=`rgba(230,237,56,${sp.life*.9})`;
        fxCtx.fillRect(sp.x,sp.y,sp.size,sp.size);
      }
    }
  }
  requestAnimationFrame(renderFX);
}

// Mission detail modal with Batcomputer decrypt open/close animation
const projects={
  accessmap:{
    title:'AccessMap',
    description:'Intelligent Physical Accessibility Discovery & Verification Platform — Java 21, Spring Boot 3.4, React 18 + TypeScript, PostgreSQL/PostGIS, MapLibre GL JS, and Three.js.',
    details:[
      'Replaces ambiguous binary accessibility flags with a Four-State Verification Model (AVAILABLE, NOT_AVAILABLE, UNKNOWN, NOT_VERIFIED), peer community audits, dispute queues, and EXIF-stripped photo evidence stored on Cloudflare R2.',
      'Executes sub-50ms PostGIS (ST_DWithin + GiST) geodetic spatial queries, paired with MapLibre GL JS vector mapping, one-touch GPS detection, real-time SSE notifications, and a retrieval-grounded multilingual AI assistant (Hindi, English, Spanish).',
      'Delivers interactive Three.js / React Three Fiber 3D architectural spatial cutaways (with 2D SVG fallback), WCAG 2.1 AA contrast, Spring Security 6 + JWT 4-tier RBAC, Flyway migrations, and 119 passing backend tests.'
    ],
    url:'https://github.com/fraaznasim12/WAYZA-Smart-Nearby-Discovery-Implementation'
  },
  vision:{
    title:'Vision',
    description:'Full Stack Movie Website — Java, Spring Boot, React, REST APIs, MySQL.',
    details:[
      'Built a full stack movie discovery platform where users can browse, search, and view details for movies through a responsive interface.',
      'Developed backend REST APIs in Java and Spring Boot to handle movie data, search, and filtering with a layered architecture (controller, service, repository).',
      'Designed relational database schemas and integrated them with Spring Data JPA for efficient data access.',
      'Built reusable frontend components and connected them to backend APIs, with GitHub used for version control.'
    ],
    url:'https://github.com/fraaznasim12'
  },
  agritech:{
    title:'AGRITECH',
    description:'Crop and Environmental Insights for Farmers — Python, Machine Learning, Pandas, Scikit-learn.',
    details:[
      'Designed a data-driven solution that helps farmers understand crop suitability and environmental conditions to support better agricultural decisions.',
      'Analyzed environmental and crop data such as soil, rainfall, and temperature to identify patterns and generate actionable recommendations.',
      'Trained and evaluated machine learning models to predict suitable crops from input conditions.',
      'Presented the solution as a finalist at the TechSprint Hackathon.'
    ],
    url:'https://github.com/fraaznasim12'
  }
};

const dialog=document.querySelector('dialog');
function closeDialog(){
  if(!dialog.open||dialog.classList.contains('closing'))return;
  if(window.motionPaused){dialog.close();return}
  dialog.classList.add('closing');
  dialog.addEventListener('animationend',()=>{
    dialog.classList.remove('closing');
    dialog.close();
  },{once:true});
}

document.querySelectorAll('[data-project]').forEach(b=>b.addEventListener('click',()=>{
  const p=projects[b.dataset.project];
  const titleEl=document.querySelector('#dialog-title');
  document.querySelector('#dialog-description').textContent=p.description;
  document.querySelector('#dialog-details').replaceChildren(...p.details.map(t=>{
    const li=document.createElement('li');
    li.textContent=t;
    return li;
  }));
  document.querySelector('#dialog-link').href=p.url;
  dialog.classList.remove('closing');
  dialog.showModal();
  scrambleText(titleEl,p.title,1);
}));
dialog.querySelector('.close').addEventListener('click',closeDialog);
dialog.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
dialog.addEventListener('click',e=>{
  if(e.target===dialog){
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();
  }
});

// Copy email & dynamic copyright year
document.querySelector('#copy-email').addEventListener('click',async()=>{
  const s=document.querySelector('#copy-status');
  try{
    await navigator.clipboard.writeText('fraaznasim07@gmail.com');
    s.textContent='Email copied: fraaznasim07@gmail.com';
  }catch{
    s.textContent='fraaznasim07@gmail.com';
  }
});
document.querySelector('#year').textContent=new Date().getFullYear();
