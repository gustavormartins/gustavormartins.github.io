'use client';
import {useEffect,useRef,useState} from 'react';
const ART='/assets/liquid-original.png';
const vertex='attribute vec2 position; varying vec2 uv; void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}';
const fragment=`precision mediump float;
varying vec2 uv;
uniform sampler2D art;
uniform vec2 crop;
uniform vec2 pointer;
uniform float time;
void main(){
 vec2 p=(vec2(uv.x,1.-uv.y)-.5)*crop+.5;
 vec2 edge=sin(p*3.14159265);
 vec2 delta=(pointer-.5)*.009+vec2(sin(time*.34+p.y*5.),cos(time*.31+p.x*5.))*.002;
 p=clamp(p+delta*edge,vec2(0.),vec2(1.));
 gl_FragColor=texture2D(art,p);
}`;
export function LiquidBackdrop({paused}:{paused:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);const [ready,setReady]=useState(false);
 useEffect(()=>{
  setReady(false);if(paused||matchMedia('(max-width: 900px)').matches)return;
  const canvas=ref.current;if(!canvas)return;
  let cancelled=false,raf=0;let dispose=()=>{};
  const image=new Image();
  image.onload=()=>{
   if(cancelled)return;
   const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
   if(!gl||gl.isContextLost())return;
   const make=(type:number,source:string)=>{const s=gl.createShader(type);if(!s)return null;gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null}return s};
   const vs=make(gl.VERTEX_SHADER,vertex),fs=make(gl.FRAGMENT_SHADER,fragment);if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return}
   const program=gl.createProgram(),buffer=gl.createBuffer(),texture=gl.createTexture();
   if(!program||!buffer||!texture){gl.deleteShader(vs);gl.deleteShader(fs);return}
   gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);gl.deleteBuffer(buffer);gl.deleteTexture(texture);gl.deleteShader(vs);gl.deleteShader(fs);return}
   gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
   const a=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.uniform1i(gl.getUniformLocation(program,'art'),0);
   const crop=gl.getUniformLocation(program,'crop'),pointer=gl.getUniformLocation(program,'pointer'),time=gl.getUniformLocation(program,'time');
   let x=.5,y=.5,visible=true,frames=0,lost=false;const start=performance.now();
   const resize=()=>{const dpr=Math.min(devicePixelRatio,1.4);canvas.width=Math.max(1,Math.round(canvas.clientWidth*dpr));canvas.height=Math.max(1,Math.round(canvas.clientHeight*dpr));gl.viewport(0,0,canvas.width,canvas.height);const aspect=canvas.width/canvas.height,source=image.width/image.height;gl.uniform2f(crop,Math.min(1,aspect/source),Math.min(1,source/aspect));};
   const move=(e:PointerEvent)=>{x=e.clientX/innerWidth;y=e.clientY/innerHeight};
   const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting});io.observe(canvas);
   const onLost=(e:Event)=>{e.preventDefault();lost=true;setReady(false);delete canvas.dataset.rendered;cancelAnimationFrame(raf)};
   const draw=(now:number)=>{if(cancelled||lost)return;if(visible&&!document.hidden){gl.uniform2f(pointer,x,y);gl.uniform1f(time,(now-start)/1000);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(++frames===1){if(gl.getError()!==gl.NO_ERROR){setReady(false);return}canvas.dataset.rendered='true';setReady(true)}if(frames%30===0)canvas.dataset.frames=String(frames)}raf=requestAnimationFrame(draw)};
   resize();window.addEventListener('resize',resize);window.addEventListener('pointermove',move,{passive:true});canvas.addEventListener('webglcontextlost',onLost);raf=requestAnimationFrame(draw);
   dispose=()=>{io.disconnect();window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);canvas.removeEventListener('webglcontextlost',onLost);gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs)};
  };image.src=ART;
  return()=>{cancelled=true;image.onload=null;cancelAnimationFrame(raf);delete canvas.dataset.rendered;delete canvas.dataset.frames;dispose()};
 },[paused]);
 return <div className="liquid-backdrop" aria-hidden="true"><div className="liquid-art-poster"/><canvas ref={ref} className={ready?'liquid-gl ready':'liquid-gl'}/><div className="liquid-art-wash"/></div>
}
