import * as THREE from './assets/three.module.js';

const canvas=document.querySelector('#gotham');
try{
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
  renderer.setClearColor(0x101712,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;

  const scene=new THREE.Scene();
  scene.fog=new THREE.FogExp2(0x19221c,.0185);
  const camera=new THREE.PerspectiveCamera(42,1,.1,320);
  camera.position.set(35,24,66);

  scene.add(new THREE.AmbientLight(0xa6b69b,1.5));
  const light=new THREE.DirectionalLight(0xd9e6b4,3);
  light.position.set(-20,50,0);
  scene.add(light);
  const rim=new THREE.DirectionalLight(0x8ba9a0,2);
  rim.position.set(40,20,30);
  scene.add(rim);
  const stormLight=new THREE.PointLight(0xe6ed65,0,220);
  stormLight.position.set(10,42,-16);
  scene.add(stormLight);

  const city=new THREE.Group();
  city.position.set(19,-10,-18);
  scene.add(city);

  let seed=420;
  function rand(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}

  const mats=[0x1b241f,0x222a23,0x293128,0x141e1a].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.8,metalness:.35}));
  const edgeMat=new THREE.LineBasicMaterial({color:0x70816a,transparent:true,opacity:.15});
  const glass=new THREE.MeshBasicMaterial({color:0xb3b987,transparent:true,opacity:.5});
  const windows=new THREE.InstancedMesh(new THREE.PlaneGeometry(.16,.36),glass,4500);
  let wi=0;
  const dummy=new THREE.Object3D();

  for(let row=0;row<7;row++){
    for(let col=0;col<13;col++){
      const w=2+rand()*4,d=2+rand()*3,h=4+rand()*18;
      const x=(col-6)*6+(rand()-.5)*2,z=-row*7;
      const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mats[Math.floor(rand()*4)]);
      mesh.position.set(x,h/2,z);
      city.add(mesh);
      const edges=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry),edgeMat);
      edges.position.copy(mesh.position);
      city.add(edges);
      if(rand()>.65){
        const roof=new THREE.Mesh(new THREE.BoxGeometry(w*.65,2,d*.65),mats[0]);
        roof.position.set(x,h+1,z);
        city.add(roof);
      }
      for(let yy=1;yy<h-1;yy+=1.2){
        for(let xx=-w/2+.5;xx<w/2;xx+=.7){
          if(rand()>.48&&wi<4500){
            dummy.position.set(x+xx,yy,z+d/2+.015);
            dummy.updateMatrix();
            windows.setMatrixAt(wi++,dummy.matrix);
          }
        }
      }
    }
  }
  windows.count=wi;
  city.add(windows);

  const tower=new THREE.Group();
  tower.position.set(10,0,5);
  city.add(tower);
  for(let i=0;i<4;i++){
    const w=7-i*1.25,h=i===0?21:4;
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,5-i*.7),mats[1]);
    mesh.position.y=i===0?10.5:21+(i-.5)*4;
    tower.add(mesh);
    const e=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry),edgeMat);
    e.position.copy(mesh.position);
    tower.add(e);
  }
  for(const x of [-1.5,1.5]){
    const spire=new THREE.Mesh(new THREE.ConeGeometry(.3,8,4),mats[2]);
    spire.position.set(x,36,0);
    tower.add(spire);
  }

  // Extruded 3D Sky Bat-Signal & volumetric searchlight beam
  const shape=new THREE.Shape();
  const pts=[[-10,3],[-6,1.4],[-3.5,1.7],[-2,0],[-1.4,3],[-.5,1.7],[.5,1.7],[1.4,3],[2,0],[3.5,1.7],[6,1.4],[10,3],[8,-1],[5.5,-.2],[4.5,-3],[2.5,-2.2],[0,-5],[-2.5,-2.2],[-4.5,-3],[-5.5,-.2],[-8,-1]];
  shape.moveTo(...pts[0]);
  pts.slice(1).forEach(p=>shape.lineTo(...p));
  shape.closePath();

  const batMat=new THREE.MeshStandardMaterial({color:0xb5c246,metalness:.85,roughness:.28,emissive:0x606b14,emissiveIntensity:.75});
  const bat=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.65,bevelEnabled:true,bevelThickness:.2,bevelSize:.16,bevelSegments:2,steps:1}),batMat);
  bat.scale.setScalar(.72);
  bat.position.set(10,27,-22);
  bat.rotation.set(.08,.24,-.06);
  scene.add(bat);

  const beamMat=new THREE.MeshBasicMaterial({color:0xdce862,transparent:true,opacity:.045,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(11.5,1.1,54,24,1,true),beamMat);
  beam.position.set(17,11,-17);
  beam.rotation.set(-.18,0,.28);
  scene.add(beam);

  const moonCanvas=document.createElement('canvas');
  moonCanvas.width=256;moonCanvas.height=256;
  const ctx=moonCanvas.getContext('2d'),gradient=ctx.createRadialGradient(128,128,12,128,128,126);
  gradient.addColorStop(0,'rgba(224,235,140,.46)');
  gradient.addColorStop(.35,'rgba(193,209,153,.18)');
  gradient.addColorStop(1,'rgba(193,209,153,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
  const glowMat=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(moonCanvas),transparent:true,depthWrite:false,opacity:.85});
  const glow=new THREE.Sprite(glowMat);
  glow.position.set(10,27,-24);
  glow.scale.set(54,54,1);
  scene.add(glow);

  // Rain streaks
  const rainPositions=new Float32Array(900*6);
  for(let i=0;i<900;i++){
    const o=i*6,x=(rand()-.5)*150,y=rand()*75,z=(rand()-.5)*100;
    rainPositions.set([x,y,z,x-.15,y-1.4,z],o);
  }
  const rainGeo=new THREE.BufferGeometry();
  rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));
  const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0xa1b298,transparent:true,opacity:.14}));
  scene.add(rain);

  // Floating 3D acid-gold atmospheric embers
  const emberCount=160;
  const emberPos=new Float32Array(emberCount*3);
  for(let i=0;i<emberCount;i++){
    emberPos[i*3]=(rand()-.5)*110+12;
    emberPos[i*3+1]=rand()*50-5;
    emberPos[i*3+2]=(rand()-.5)*70-8;
  }
  const emberGeo=new THREE.BufferGeometry();
  emberGeo.setAttribute('position',new THREE.BufferAttribute(emberPos,3));
  const emberMat=new THREE.PointsMaterial({color:0xe6ed38,size:.45,transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false});
  const embers=new THREE.Points(emberGeo,emberMat);
  scene.add(embers);

  let mx=0,my=0,frame=0,last=0,visible=true,flash=0,nextLightning=5.5,scrollRatio=0;

  window.addEventListener('pointermove',e=>{
    mx=(e.clientX/innerWidth-.5)*2;
    my=(e.clientY/innerHeight-.5)*2;
  },{passive:true});

  window.addEventListener('scroll',()=>{
    scrollRatio=Math.min(1,Math.max(0,scrollY/900));
  },{passive:true});

  window.addEventListener('gotham:pulse',()=>{
    if(!window.motionPaused)flash=1;
  });

  new IntersectionObserver(es=>{visible=es[0].isIntersecting;frame=0}).observe(canvas);

  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.fov=w<700?55:42;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize',resize);
  resize();

  function animate(t){
    requestAnimationFrame(animate);
    if(!visible||document.hidden)return;
    if(window.motionPaused&&frame>1)return;
    const dt=Math.min((t-last)/1000,.04);
    last=t;frame++;

    // Periodic storm lightning + click-triggered Bat-Signal flare
    nextLightning-=dt;
    if(nextLightning<=0){
      flash=Math.max(flash,.78);
      nextLightning=5+rand()*6;
    }
    flash=Math.max(0,flash-dt*2.4);

    // Camera parallax + scroll descent
    camera.position.x+=(35+mx*3.4-camera.position.x)*.03;
    camera.position.y+=(24-my*2.2-scrollRatio*7.5-camera.position.y)*.03;
    camera.position.z+=(66-scrollRatio*14-camera.position.z)*.03;
    camera.lookAt(7+mx*.8,11-scrollRatio*3,-15);

    // Sky Bat-Signal float, sweep & glow flare
    const sweep=Math.sin(t*.00035);
    bat.rotation.y=.24+sweep*.2+mx*.1;
    bat.position.x=10+sweep*2.4;
    bat.position.y=27+Math.sin(t*.0006)*.65;
    batMat.emissiveIntensity=.75+flash*2.6;
    glow.position.x=bat.position.x;
    glow.position.y=bat.position.y;
    glowMat.opacity=.85+flash*.45;
    const glowSize=54+flash*18;
    glow.scale.set(glowSize,glowSize,1);
    beam.rotation.z=.28-sweep*.07;
    beamMat.opacity=.045+flash*.11;

    stormLight.intensity=flash*45;
    edgeMat.opacity=.15+flash*.42;
    light.intensity=3+flash*3.8;

    // Rain fall
    for(let i=1;i<rainPositions.length;i+=6){
      rainPositions[i]-=dt*17;
      rainPositions[i+3]-=dt*17;
      if(rainPositions[i]<-8){rainPositions[i]=65;rainPositions[i+3]=63.6}
    }
    rainGeo.attributes.position.needsUpdate=true;

    // Rising embers
    for(let i=0;i<emberCount;i++){
      emberPos[i*3+1]+=dt*(2.2+flash*3.5);
      emberPos[i*3]+=Math.sin(t*.001+i)*dt*.9+mx*dt*1.2;
      if(emberPos[i*3+1]>46){emberPos[i*3+1]=-4;emberPos[i*3]=(rand()-.5)*110+12}
    }
    emberGeo.attributes.position.needsUpdate=true;
    emberMat.opacity=.42+flash*.5;

    renderer.render(scene,camera);
  }
  requestAnimationFrame(animate);
  window.addEventListener('resize',()=>{frame=0});
}catch(e){
  canvas.style.display='none';
  document.querySelector('.scene-label').textContent='GOTHAM / STILL MODE';
  console.warn('3D unavailable; using static background.',e);
}
