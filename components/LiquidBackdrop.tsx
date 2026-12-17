'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { loadLiquidGeometries } from './liquidMesh';
import { createAdaptiveQuality } from './liquidQuality.mjs';

type Engine = {
 setPixelRatio:(ratio:number)=>void;
 setSize:(w:number,h:number,updateStyle?:boolean)=>void;
 render:(scene:THREE.Scene,camera:THREE.Camera)=>void;
 dispose:()=>void;
 transmissionResolutionScale?:number;
};
type EnvGenerator={fromScene:(scene:THREE.Scene,sigma?:number)=>{texture:THREE.Texture;dispose:()=>void};dispose:()=>void};

export function LiquidBackdrop({paused,variant='hero'}:{paused:boolean;variant?:'hero'|'menu'|'projects'}){
 const canvasRef=useRef<HTMLCanvasElement>(null);
 const [ready,setReady]=useState(false);
 const [forceGL,setForceGL]=useState(false);
 useEffect(()=>{
  setReady(false);
  const currentCanvas=canvasRef.current;
  if(!currentCanvas||paused||matchMedia('(max-width: 900px)').matches)return;
  const canvas:HTMLCanvasElement=currentCanvas;
  let disposed=false,stopped=false,raf=0;
  const cleanup:(()=>void)[]=[];
  const release=()=>{cancelAnimationFrame(raf);for(const fn of cleanup.splice(0).reverse()){try{fn()}catch{}}};
  const started=performance.now();
  const requested=new URLSearchParams(location.search).get('engine')==='webgpu';
  const webgpu=requested&&!forceGL&&'gpu' in navigator&&Boolean((navigator as Navigator & {gpu?:unknown}).gpu);
  function fail(reason:string){
   if(disposed||stopped)return;
   stopped=true;
   setReady(false);delete canvas.dataset.rendered;canvas.dataset.fallbackReason=reason;
   release();
   // WebGPU and WebGL require different canvas contexts. Remount a fresh canvas.
   if(webgpu)setForceGL(true);
  }
  async function start(){
   let renderer:Engine,pmrem:EnvGenerator;
   try{
    // The WebGPU bundle is loaded only for an explicit opt-in, never the default.
    if(webgpu){
     const GPU=await import('three/webgpu');if(disposed||stopped)return;
     const gpu=new GPU.WebGPURenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
     // Register disposal before awaiting initialization, and also dispose if
     // navigation happens during the init promise.
     cleanup.push(()=>gpu.dispose());
     await gpu.init();if(disposed||stopped){gpu.dispose();return}
     if(!(gpu as unknown as {backend?:{isWebGPUBackend?:boolean}}).backend?.isWebGPUBackend)throw Error('Native WebGPU unavailable');
     gpu.outputColorSpace=THREE.SRGBColorSpace;gpu.toneMapping=THREE.ACESFilmicToneMapping;gpu.toneMappingExposure=1.32;
     gpu.onDeviceLost=()=>fail('webgpu-device-lost');
     renderer=gpu;pmrem=new GPU.PMREMGenerator(gpu);
    }else{
     const gl=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
     cleanup.push(()=>gl.dispose());
     gl.outputColorSpace=THREE.SRGBColorSpace;gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.32;
     renderer=gl;pmrem=new THREE.PMREMGenerator(gl);
    }
    cleanup.push(()=>pmrem.dispose());
    canvas.dataset.engine=webgpu?'webgpu':'webgl';
    canvas.dataset.requestedEngine=requested?'webgpu':'webgl';
    if(requested&&!webgpu)canvas.dataset.fallbackReason=forceGL?'webgpu-init-or-render-failed':'webgpu-unavailable';
    const geometries=await loadLiquidGeometries();
    if(disposed||stopped){geometries.forEach(g=>g.dispose());return}
    cleanup.push(()=>geometries.forEach(g=>g.dispose()));
    const scene=new THREE.Scene();scene.background=new THREE.Color('#050807');
    const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,0,15);camera.lookAt(0,0,0);
    const room=new RoomEnvironment();cleanup.push(()=>room.dispose());
    const panels:THREE.Mesh[]=[];
    function panel(color:number,intensity:number,w:number,h:number,p:THREE.Vector3){
     const material=new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(intensity),side:THREE.DoubleSide});
     const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),material);m.position.copy(p);m.lookAt(0,0,0);room.add(m);panels.push(m);
    }
    cleanup.push(()=>panels.forEach(p=>{room.remove(p);p.geometry.dispose();(p.material as THREE.Material).dispose()}));
    panel(0xf9ffe9,9,2.5,12,new THREE.Vector3(-5,4,7));
    panel(0xffffff,7,1.1,11,new THREE.Vector3(5,-2,6));
    panel(0x63ff05,14,4,10,new THREE.Vector3(-6,-3,2));
    panel(0x09b32e,8,3,9,new THREE.Vector3(5,4,-3));
    const env=pmrem.fromScene(room,.04);cleanup.push(()=>env.dispose());scene.environment=env.texture;
    const mat=new THREE.MeshPhysicalMaterial({color:0x07431a,metalness:.79,roughness:.075,clearcoat:1,clearcoatRoughness:.035,transmission:.27,thickness:1.65,ior:1.47,attenuationColor:new THREE.Color('#44ff0e'),attenuationDistance:2.6,envMapIntensity:2.65,side:THREE.FrontSide});
    cleanup.push(()=>mat.dispose());
    const rim=new THREE.DirectionalLight(0xbaff71,2.1);rim.position.set(-5,4,4);scene.add(rim);
    const fill=new THREE.DirectionalLight(0x38ff0d,1.65);fill.position.set(6,-4,3);scene.add(fill);
    const group=new THREE.Group();scene.add(group);
    const meshes=geometries.map(g=>new THREE.Mesh(g,mat));meshes.forEach(m=>group.add(m));
    const placements=variant==='projects'?[[.25,.87,-.28],[.13,.15,.2],[.85,.55,-.09]]:[[.045,.96,-.28],[.015,.12,.2],[.93,.48,-.09]];
    const basePositions=meshes.map(()=>new THREE.Vector3());
    // One live scene, with four distinct depth/orientation compositions.
    const poses:Record<string,readonly number[]>={
     none:[0,0,0,1,0,0,0],
     home:[-.10,.34,-.12,1.08,.12,-.20,.65],
     work:[.17,-.34,.19,.94,.38,.24,-.55],
     about:[-.24,.23,-.22,1.02,-.32,-.24,.85],
     contact:[.26,.43,.25,.93,.25,.20,-.85],
     sales:[-.12,.32,-.16,1.08,.20,.12,.65],
     opslens:[.20,-.28,.16,.94,.44,-.18,-.55],
     blast:[-.22,.46,.26,1.04,.32,.26,.80],
     salinha:[.26,-.42,-.20,.91,-.28,.15,-.65],
     blohshos:[-.30,.15,.10,1.12,.12,-.30,.40],
     replica:[.12,.54,-.30,.98,-.38,-.14,.95]
    };
    const pose=[...poses.none];let activePose='none',poseProgress=1;
    const quality=createAdaptiveQuality();let frames=0,visible=true,last=0,targetX=0,targetY=0,x=0,y=0;
    const clock=new THREE.Clock();
    const resize=()=>{
     const w=Math.max(canvas.clientWidth,1),h=Math.max(canvas.clientHeight,1);
     const ratio=Math.min(window.devicePixelRatio||1,1.5)*quality.quality.resolution;
     renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
     if(renderer.transmissionResolutionScale!==undefined)renderer.transmissionResolutionScale=quality.quality.transmission;
     canvas.dataset.quality=String(quality.tier);canvas.dataset.pixelRatio=ratio.toFixed(3);
     canvas.dataset.transmissionScale=renderer.transmissionResolutionScale?.toFixed(2)??'renderer-managed';
     camera.aspect=w/h;camera.updateProjectionMatrix();
     const halfH=Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.position.z,halfW=halfH*camera.aspect;
     meshes.forEach((m,i)=>{const p=placements[i];basePositions[i].set((p[0]*2-1)*halfW,(p[1]*2-1)*halfH,i===2?-.2:0);m.position.copy(basePositions[i]);m.rotation.set(i===0?.26:-.13,i===2?-.16:.18,p[2])});
     if(variant==='menu'){group.scale.setScalar(.92);group.position.x=-.3}
    };
    const move=(e:PointerEvent)=>{targetX=(e.clientX/window.innerWidth-.5)*2;targetY=(e.clientY/window.innerHeight-.5)*2};
    const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting});io.observe(canvas);cleanup.push(()=>io.disconnect());
    const onLost=(e:Event)=>{e.preventDefault();fail('webgl-context-lost')};
    canvas.addEventListener('webglcontextlost',onLost);cleanup.push(()=>canvas.removeEventListener('webglcontextlost',onLost));
    const menu=canvas.closest('.liquid-menu');
    const projectStage=variant==='projects'?canvas.closest('.liquid-feature'):null;
    function draw(now:number){
     if(disposed||stopped)return;
     // The solid destination overlay hides the scene; do not spend GPU time behind it.
     const concealed=menu&&menu.getAttribute('data-social-preview')!=='none'&&Number(getComputedStyle(menu.querySelector('.liquid-menu-destination-shade')!).opacity)>=.95;
     if(visible&&!document.hidden&&!concealed){
      if(last&&quality.sample(now-last))resize();
      const dt=last?Math.min((now-last)/1000,.12):1/60;last=now;const t=clock.getElapsedTime();
      x+=(targetX-x)*.045;y+=(targetY-y)*.045;
      const requestedPose=projectStage?.getAttribute('data-active-project')??menu?.getAttribute('data-route-preview')??'none';
      const nextPose=Object.hasOwn(poses,requestedPose)?requestedPose:'none';
      if(nextPose!==activePose){activePose=nextPose;poseProgress=0}
      const easing=1-Math.exp(-dt*8);poseProgress+=(1-poseProgress)*easing;
      pose.forEach((value,i)=>{pose[i]=THREE.MathUtils.lerp(value,poses[activePose][i],easing)});
      group.rotation.set(-y*.035+pose[0],x*.05+pose[1],pose[2]);
      group.scale.setScalar((variant==='menu'?.92:1)*pose[3]);
      meshes.forEach((m,i)=>{
       const direction=i===1?-1:1;
       m.position.copy(basePositions[i]);m.position.x+=pose[4]*direction;m.position.y+=pose[5]*(i===2?-1:1);m.position.z+=pose[6]*(i===1?-.7:1);
       m.rotation.z=placements[i][2]+Math.sin(t*.42+i)*.055+x*.022+pose[2]*direction;
       m.rotation.y=(i===2?-.16:.18)+Math.sin(t*.31+i)*.11;m.rotation.x=(i===0?.26:-.13)+Math.cos(t*.29+i)*.06;
       m.scale.set(1+Math.sin(t*.38+i)*.025,1+Math.cos(t*.34+i)*.025,1)
      });
      try{renderer.render(scene,camera)}catch{fail('render-failed');return}
      if(stopped||disposed)return;
      if(projectStage){canvas.dataset.projectPose=activePose;canvas.dataset.projectPoseProgress=poseProgress.toFixed(3);canvas.dataset.projectPoseTransform=pose.map(v=>v.toFixed(2)).join(',')}
      if(menu){canvas.dataset.menuPose=activePose;canvas.dataset.menuPoseProgress=poseProgress.toFixed(3);canvas.dataset.menuPoseTransform=pose.map(v=>v.toFixed(2)).join(',')}
      if(++frames===1){canvas.dataset.rendered='true';canvas.dataset.geometry='swept-mesh';canvas.dataset.geometrySource='precompiled';canvas.dataset.vertices=String(geometries.reduce((n,g)=>n+g.getAttribute('position').count,0));canvas.dataset.startupMs=(performance.now()-started).toFixed(1);setReady(true)}
      if(frames%5===0){canvas.dataset.frames=String(frames);canvas.dataset.frameMs=quality.frameMs.toFixed(2);canvas.dataset.fps=(1000/Math.max(quality.frameMs,1)).toFixed(1)}
     }else if(last){last=0;quality.resetTiming()}
     raf=requestAnimationFrame(draw);
    }
    resize();window.addEventListener('resize',resize);window.addEventListener('pointermove',move,{passive:true});
    cleanup.push(()=>window.removeEventListener('resize',resize),()=>window.removeEventListener('pointermove',move));
    raf=requestAnimationFrame(draw);
   }catch{fail(webgpu?'webgpu-init-failed':'webgl-or-mesh-init-failed')}
  }
  void start();
  return()=>{disposed=true;release();for(const key of ['rendered','frames','geometry','geometrySource','vertices','engine','requestedEngine','quality','pixelRatio','transmissionScale','frameMs','fps','startupMs','fallbackReason','menuPose','menuPoseProgress','menuPoseTransform','projectPose','projectPoseProgress','projectPoseTransform'])delete canvas.dataset[key]};
 },[paused,variant,forceGL]);
 return <div className="liquid-backdrop" data-scene={variant} aria-hidden="true"><div className="liquid-art-poster"/><canvas key={forceGL?'webgl-fallback':'primary'} ref={canvasRef} className={ready?'liquid-gl ready':'liquid-gl'}/><div className="liquid-art-wash"/></div>
}
