import * as THREE from './assets/three.module.js';

const stage=document.querySelector('.guardian-stage');
const canvas=document.querySelector('#guardian');

if(stage&&canvas){
  let surgeTimer=0,pulse=0;
  window.addEventListener('gotham:pulse',()=>{
    if(window.motionPaused)return;
    pulse=1;
    stage.classList.add('surging');
    clearTimeout(surgeTimer);
    surgeTimer=setTimeout(()=>stage.classList.remove('surging'),480);
  });

  try{
    const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
    renderer.setClearColor(0,0);
    renderer.outputColorSpace=THREE.SRGBColorSpace;

    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(36,1,.1,100);
    camera.position.set(0,0,14);

    const root=new THREE.Group();
    scene.add(root);

    scene.add(new THREE.AmbientLight(0xd4ddd0,1.2));
    const rimGold=new THREE.DirectionalLight(0xe6ed38,2.8);
    rimGold.position.set(4,4,6);
    scene.add(rimGold);

    // Counter-rotating 3D Wayne-Tech arc rings framing the clean portrait
    const ringGroup=new THREE.Group();
    root.add(ringGroup);

    const arcMat=new THREE.MeshBasicMaterial({color:0xe6ed38,transparent:true,opacity:.32,side:THREE.DoubleSide});
    const arcDimMat=new THREE.MeshBasicMaterial({color:0x96a648,transparent:true,opacity:.22,side:THREE.DoubleSide});
    for(let i=0;i<4;i++){
      const arc=new THREE.Mesh(new THREE.RingGeometry(3.65,3.78,40,1,i*Math.PI*.5+.18,Math.PI*.3),arcMat);
      ringGroup.add(arc);
    }
    const outerRing=new THREE.Mesh(new THREE.RingGeometry(4.02,4.06,64),arcDimMat);
    ringGroup.add(outerRing);

    // 7 Real 3D flapping bats orbiting outside the portrait perimeter
    const wingShape=new THREE.Shape();
    wingShape.moveTo(0,0);
    wingShape.quadraticCurveTo(.32,.18,.68,.06);
    wingShape.lineTo(.45,-.18);
    wingShape.quadraticCurveTo(.22,-.08,0,-.22);
    wingShape.closePath();
    const wingGeo=new THREE.ShapeGeometry(wingShape);
    const batBodyGeo=new THREE.ConeGeometry(.07,.24,4);
    const batMat=new THREE.MeshStandardMaterial({color:0x101311,emissive:0x424a12,emissiveIntensity:.65,roughness:.4,metalness:.65,side:THREE.DoubleSide});

    const bats=[];
    for(let i=0;i<7;i++){
      const b=new THREE.Group();
      const body=new THREE.Mesh(batBodyGeo,batMat);
      body.rotation.x=Math.PI*.5;
      b.add(body);
      const lw=new THREE.Mesh(wingGeo,batMat);
      lw.scale.x=-1;
      const rw=new THREE.Mesh(wingGeo,batMat);
      b.add(lw,rw);
      b.scale.setScalar(.42+(i%3)*.15);
      root.add(b);
      bats.push({
        group:b,lw,rw,
        angle:(Math.PI*2*i)/7,
        speed:.4+(i%3)*.14,
        rx:3.4+(i%3)*.45,
        ry:2.4+(i%2)*.7,
        yOffset:(i-3)*.45,
        phase:i*1.3
      });
    }

    // Drifting acid-gold 3D embers around the avatar
    const emberCount=40;
    const emberPos=new Float32Array(emberCount*3);
    for(let i=0;i<emberCount;i++){
      emberPos[i*3]=(Math.random()-.5)*7.5;
      emberPos[i*3+1]=(Math.random()-.5)*7.5;
      emberPos[i*3+2]=(Math.random()-.5)*2.2;
    }
    const emberGeo=new THREE.BufferGeometry();
    emberGeo.setAttribute('position',new THREE.BufferAttribute(emberPos,3));
    const emberMat=new THREE.PointsMaterial({color:0xe6ed38,size:.09,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false});
    root.add(new THREE.Points(emberGeo,emberMat));

    let tx=0,ty=0,px=0,py=0,visible=true,renderOnce=true,elapsed=0,last=performance.now();

    window.addEventListener('pointermove',e=>{
      if(window.motionPaused)return;
      const r=stage.getBoundingClientRect();
      const ox=r.left+r.width*.5,oy=r.top+r.height*.5;
      tx=THREE.MathUtils.clamp((e.clientX-ox)/(innerWidth*.65),-1,1);
      ty=THREE.MathUtils.clamp((e.clientY-oy)/(innerHeight*.75),-1,1);
    },{passive:true});

    window.addEventListener('pointerleave',()=>{tx=ty=0});

    function resize(){
      const cw=stage.clientWidth,ch=stage.clientHeight;
      if(!cw||!ch)return;
      renderer.setSize(cw,ch,false);
      camera.aspect=cw/ch;
      camera.position.z=cw/ch<.78?16.2:14;
      camera.updateProjectionMatrix();
      renderOnce=true;
    }
    new ResizeObserver(resize).observe(stage);
    new IntersectionObserver(es=>{visible=es[0].isIntersecting;renderOnce=true}).observe(stage);
    resize();

    function draw(now){
      requestAnimationFrame(draw);
      const dt=Math.min((now-last)/1000,.04);
      last=now;
      if(!visible||document.hidden)return;
      if(window.motionPaused&&!renderOnce)return;
      if(!window.motionPaused)elapsed+=dt;

      const t=elapsed;
      pulse=Math.max(0,pulse-dt*2.1);
      px+=(tx-px)*.08;
      py+=(ty-py)*.08;

      // Only background 3D rings & bats shift with cursor; the portrait img remains completely still & unstretched
      ringGroup.rotation.z=t*.22+pulse*.55;
      ringGroup.rotation.y=px*.22;
      ringGroup.rotation.x=py*.15;
      outerRing.rotation.z=-t*.35;
      arcMat.opacity=.32+pulse*.58;
      arcDimMat.opacity=.22+pulse*.35;

      for(const b of bats){
        b.angle+=dt*(b.speed+pulse*1.9);
        const radBoost=1+pulse*.22;
        const bx=Math.cos(b.angle)*b.rx*radBoost+px*.5;
        const by=Math.sin(b.angle*.7)*b.ry*.45+b.yOffset-py*.4;
        const bz=Math.sin(b.angle)*1.5;
        b.group.position.set(bx,by,bz);
        b.group.rotation.y=-b.angle+Math.PI*.5;
        b.group.rotation.z=Math.cos(b.angle)*.25;
        const flap=Math.sin(t*(10+pulse*10)+b.phase)*.75;
        b.lw.rotation.z=-flap;
        b.rw.rotation.z=flap;
      }
      batMat.emissiveIntensity=.65+pulse*2.2;

      for(let i=0;i<emberCount;i++){
        emberPos[i*3+1]+=dt*(.5+pulse*1.4);
        emberPos[i*3]+=Math.sin(t+i)*dt*.15;
        if(emberPos[i*3+1]>3.8)emberPos[i*3+1]=-3.8;
      }
      emberGeo.attributes.position.needsUpdate=true;
      emberMat.opacity=.45+pulse*.5;

      renderer.render(scene,camera);
      renderOnce=false;
    }
    requestAnimationFrame(draw);
  }catch(error){
    canvas.hidden=true;
    console.warn('3D bat ring overlay unavailable',error);
  }
}
