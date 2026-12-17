'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Real swept meshes, not a textured fullscreen quad. The reference has two
// cropped loops at the left and a large folded, continuous sculpture at right.
const TAU = Math.PI * 2;
function makeLoop(rx:number, ry:number, twist:number) {
  const points = Array.from({length: 96}, (_, i) => {
    const t = i / 96 * TAU;
    const ripple = 1 + .075*Math.cos(3*t+twist);
    return new THREE.Vector3(rx*Math.cos(t)*ripple, ry*Math.sin(t)*ripple,
      .29*Math.sin(2*t+twist)+.16*Math.cos(3*t));
  });
  return new THREE.CatmullRomCurve3(points, true, 'centripetal');
}

function makeFold() {
  const points = [[2.4,5.2,.2],[.4,4.8,-.35],[-1.05,3.5,.1],[-1.45,2.0,.55],
    [-.95,.55,.75],[-1.85,-.95,.2],[-2.75,-2.4,-.35],[-2.35,-4.2,-.1],
    [-.45,-5.25,.35],[1.85,-4.4,.1],[2.35,-2.65,-.5],[1.05,-1.1,-.65],
    [1.8,.5,-.15],[3.0,2.3,.4],[3.45,4.1,.35]];
  return new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],p[1],p[2])),true,'centripetal');
}

// Vary the circular section along the spline to model a polished organic
// sculpture with depth, genuine surface normals and continuous topology.
function sweptGeometry(curve:THREE.Curve<THREE.Vector3>, radius:number, phase:number) {
  const segments=144, sides=40;
  const frames=curve.computeFrenetFrames(segments,true);
  const pos:number[]=[], indices:number[]=[];
  for(let i=0;i<=segments;i++){
    const t=i/segments, center=curve.getPointAt(t);
    const n=frames.normals[i], b=frames.binormals[i];
    const width=radius*(1+.19*Math.sin(TAU*t*2+phase)+.08*Math.cos(TAU*t*3));
    for(let j=0;j<=sides;j++){
      const a=j/sides*TAU, angle=a+.2*Math.sin(TAU*t*2+phase);
      const r=width*(1+.055*Math.cos(3*a+TAU*t));
      const v=center.clone().addScaledVector(n,Math.cos(angle)*r)
        .addScaledVector(b,Math.sin(angle)*r*.9);
      pos.push(v.x,v.y,v.z);
      if(i<segments&&j<sides){
        const k=i*(sides+1)+j, q=k+sides+1;
        indices.push(k,k+1,q,q,k+1,q+1);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  // Weld normal values across duplicated seam vertices without changing the topology.
  const normal=geometry.getAttribute('normal');
  const avg=(a:number,b:number)=>{const v=new THREE.Vector3().fromBufferAttribute(normal,a)
    .add(new THREE.Vector3().fromBufferAttribute(normal,b)).normalize();normal.setXYZ(a,v.x,v.y,v.z);normal.setXYZ(b,v.x,v.y,v.z)};
  for(let i=0;i<=segments;i++)avg(i*(sides+1),i*(sides+1)+sides);
  for(let j=0;j<=sides;j++)avg(j,segments*(sides+1)+j);
  normal.needsUpdate=true;
  return geometry;
}

export function LiquidBackdrop({paused,variant='hero'}:{paused:boolean;variant?:'hero'|'menu'}){
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    setReady(false);
    const currentCanvas=canvasRef.current;
    if(!currentCanvas||paused||matchMedia('(max-width: 900px)').matches)return;
    const canvas: HTMLCanvasElement = currentCanvas;
    let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});}
    catch{return}
    const scene=new THREE.Scene();
    scene.background=new THREE.Color('#050807');
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.32;
    const camera=new THREE.PerspectiveCamera(34,1,.1,100);
    camera.position.set(0,0,15);
    camera.lookAt(0,0,0);
    const room=new RoomEnvironment();
    // Large luminous studio strips produce the long chrome reflections
    // present in the approved artwork, rather than a neon outline.
    const panels:THREE.Mesh[]=[];
    function panel(color:number,intensity:number,w:number,h:number,p:THREE.Vector3){
      const material=new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(intensity),side:THREE.DoubleSide});
      const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),material);
      m.position.copy(p);m.lookAt(0,0,0);room.add(m);panels.push(m);
    }
    panel(0xf9ffe9,9,2.5,12,new THREE.Vector3(-5,4,7));
    panel(0xffffff,7,1.1,11,new THREE.Vector3(5,-2,6));
    panel(0x63ff05,14,4,10,new THREE.Vector3(-6,-3,2));
    panel(0x09b32e,8,3,9,new THREE.Vector3(5,4,-3));
    const pmrem=new THREE.PMREMGenerator(renderer);
    const env=pmrem.fromScene(room,.04);
    scene.environment=env.texture;
    const mat=new THREE.MeshPhysicalMaterial({
      color:0x07431a,metalness:.79,roughness:.075,
      clearcoat:1,clearcoatRoughness:.035,
      transmission:.27,thickness:1.65,ior:1.47,
      attenuationColor:new THREE.Color('#44ff0e'),attenuationDistance:2.6,
      envMapIntensity:2.65,side:THREE.FrontSide
    });
    const rim=new THREE.DirectionalLight(0xbaff71,2.1);
    rim.position.set(-5,4,4);scene.add(rim);
    const fill=new THREE.DirectionalLight(0x38ff0d,1.65);
    fill.position.set(6,-4,3);scene.add(fill);
    const group=new THREE.Group();scene.add(group);
    const meshes=[
      new THREE.Mesh(sweptGeometry(makeLoop(2.9,2.35,.2),.79,.8),mat),
      new THREE.Mesh(sweptGeometry(makeLoop(2.3,1.85,1.8),.76,1.6),mat),
      new THREE.Mesh(sweptGeometry(makeFold(),.84,2.1),mat)
    ];
    meshes.forEach(m=>group.add(m));
    const placements=[[.045,.96,-.28],[.015,.12,.2],[.93,.48,-.09]];
    let raf=0,frames=0,visible=true,lost=false;
    let targetX=0,targetY=0,x=0,y=0;
    const clock=new THREE.Clock();
    const resize=()=>{
      const w=Math.max(canvas.clientWidth,1),h=Math.max(canvas.clientHeight,1);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
      renderer.setSize(w,h,false);
      camera.aspect=w/h;camera.updateProjectionMatrix();
      // Align objects to the edges as in the reference; keep the logo area clear.
      const halfH=Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.position.z;
      const halfW=halfH*camera.aspect;
      meshes.forEach((m,i)=>{
        const p=placements[i];m.position.set((p[0]*2-1)*halfW,(p[1]*2-1)*halfH,i===2?-.2:0);
        m.rotation.set(i===0?.26:-.13,i===2?-.16:.18,p[2]);
      });
      // The menu is a cropped view of the same three-dimensional visual language.
      if(variant==='menu'){group.scale.setScalar(.92);group.position.x=-.3;}
    };
    const move=(e:PointerEvent)=>{targetX=(e.clientX/window.innerWidth-.5)*2;targetY=(e.clientY/window.innerHeight-.5)*2};
    const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting});io.observe(canvas);
    const onLost=(e:Event)=>{e.preventDefault();lost=true;setReady(false);delete canvas.dataset.rendered;cancelAnimationFrame(raf)};
    function draw(){
      if(lost)return;
      const t=clock.getElapsedTime();
      if(visible&&!document.hidden){
        x+=(targetX-x)*.045;y+=(targetY-y)*.045;
        group.rotation.y=x*.05;group.rotation.x=-y*.035;
        meshes.forEach((m,i)=>{
          m.rotation.z=placements[i][2]+Math.sin(t*.42+i)*.055+x*.022;
          m.rotation.y=(i===2?-.16:.18)+Math.sin(t*.31+i)*.11;
          m.rotation.x=(i===0?.26:-.13)+Math.cos(t*.29+i)*.06;
          m.scale.set(1+Math.sin(t*.38+i)*.025,1+Math.cos(t*.34+i)*.025,1);
        });
        renderer.render(scene,camera);
        if(++frames===1){canvas.dataset.rendered='true';canvas.dataset.geometry='swept-mesh';canvas.dataset.vertices=String(meshes.reduce((n,m)=>n+m.geometry.getAttribute('position').count,0));setReady(true);}
        if(frames%30===0)canvas.dataset.frames=String(frames);
      }
      raf=requestAnimationFrame(draw);
    }
    resize();window.addEventListener('resize',resize);window.addEventListener('pointermove',move,{passive:true});
    canvas.addEventListener('webglcontextlost',onLost);raf=requestAnimationFrame(draw);
    return()=>{
      lost=true;cancelAnimationFrame(raf);io.disconnect();window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);
      canvas.removeEventListener('webglcontextlost',onLost);
      for(const key of ['rendered','frames','geometry','vertices'])delete canvas.dataset[key];
      meshes.forEach(m=>m.geometry.dispose());mat.dispose();panels.forEach(p=>{room.remove(p);p.geometry.dispose();(p.material as THREE.Material).dispose()});
      room.dispose();env.dispose();pmrem.dispose();renderer.dispose();
    };
  },[paused,variant]);
  return <div className="liquid-backdrop" data-scene={variant} aria-hidden="true"><div className="liquid-art-poster"/><canvas ref={canvasRef} className={ready?'liquid-gl ready':'liquid-gl'}/><div className="liquid-art-wash"/></div>
}
