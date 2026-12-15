'use client';
import { useEffect, useRef, useState } from 'react';
const vertex='attribute vec2 position; void main(){gl_Position=vec4(position,0.,1.);}';
const fragment=`
precision mediump float;
uniform vec2 resolution; uniform vec2 pointer; uniform float time;
float ribbon(vec2 p,vec2 center,vec2 radius,float tilt){
 p-=center;float c=cos(tilt),s=sin(tilt);p=mat2(c,-s,s,c)*p; p/=radius;
 float a=atan(p.y,p.x);float r=length(p);return abs(r-1.0-.12*sin(3.*a+time*.35))-.19;
}
void main(){
 vec2 p=(gl_FragCoord.xy-.5*resolution)/resolution.y;
 vec2 m=(pointer-.5)*.09; float t=time*.18;
 float a=ribbon(p,vec2(-.77,.26)+m,vec2(.49,.39),-.55+t*.04);
 float b=ribbon(p,vec2(.86,-.19)+m,vec2(.52,.45),.48-t*.035);
 float d=min(a,b);float body=1.-smoothstep(-.012,.009,d);
 float highlight=exp(-abs(d+.032)*37.);
 float light=.4+.6*sin(p.x*7.+p.y*9.+time*.3);
 vec3 col=vec3(.018,.035,.024)+body*vec3(.025,.23,.045)*(light+.36);
 col+=highlight*vec3(.16,.85,.065)*.55;
 col+=exp(-abs(d)*9.)*vec3(.015,.09,.015);
 float vignette=1.-smoothstep(.18,.9,length(p));col*=.65+.35*vignette;
 gl_FragColor=vec4(col,1.);
}`;
export function LiquidBackdrop({paused}:{paused:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);const [ready,setReady]=useState(false);
 useEffect(()=>{if(paused){setReady(false);return}const canvas=ref.current;if(!canvas)return;
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl||gl.isContextLost())return;
 function shader(type:number,src:string){const s=gl!.createShader(type);if(!s)return null;gl!.shaderSource(s,src);gl!.compileShader(s);if(!gl!.getShaderParameter(s,gl!.COMPILE_STATUS)){gl!.deleteShader(s);return null}return s}
 const v=shader(gl.VERTEX_SHADER,vertex),f=shader(gl.FRAGMENT_SHADER,fragment);if(!v||!f){if(v)gl.deleteShader(v);if(f)gl.deleteShader(f);return}
 const program=gl.createProgram();if(!program){gl.deleteShader(v);gl.deleteShader(f);return}
 gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);gl.deleteShader(v);gl.deleteShader(f);return}
 gl.useProgram(program);const buffer=gl.createBuffer();if(!buffer){gl.deleteProgram(program);gl.deleteShader(v);gl.deleteShader(f);return}gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
 const res=gl.getUniformLocation(program,'resolution'),pointer=gl.getUniformLocation(program,'pointer'),time=gl.getUniformLocation(program,'time');
 let x=.5,y=.5,raf=0,visible=true,lost=false,frames=0;const start=performance.now();
 const move=(e:PointerEvent)=>{x=e.clientX/innerWidth;y=1-e.clientY/innerHeight};
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting});observer.observe(canvas);
 const resize=()=>{const ratio=Math.min(devicePixelRatio,1.4);canvas.width=Math.max(1,Math.round(canvas.clientWidth*ratio));canvas.height=Math.max(1,Math.round(canvas.clientHeight*ratio));gl.viewport(0,0,canvas.width,canvas.height)};
 const onLost=(e:Event)=>{e.preventDefault();lost=true;delete canvas.dataset.rendered;delete canvas.dataset.frames;setReady(false);cancelAnimationFrame(raf)};
 const render=(now:number)=>{if(lost)return;if(visible&&!document.hidden){gl.uniform2f(res,canvas.width,canvas.height);gl.uniform2f(pointer,x,y);gl.uniform1f(time,(now-start)/1000);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(++frames===1){if(gl.getError()!==gl.NO_ERROR){lost=true;setReady(false);return}canvas.dataset.rendered='true';setReady(true);}if(frames%30===0){canvas.dataset.frames=String(frames)}}raf=requestAnimationFrame(render)};
 resize();window.addEventListener('resize',resize);window.addEventListener('pointermove',move,{passive:true});canvas.addEventListener('webglcontextlost',onLost);raf=requestAnimationFrame(render);
 return()=>{delete canvas.dataset.rendered;delete canvas.dataset.frames;cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);canvas.removeEventListener('webglcontextlost',onLost);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(v);gl.deleteShader(f)};
 },[paused]);
 return <div className="liquid-backdrop" aria-hidden="true"><canvas ref={ref} className={ready?'liquid-gl ready':'liquid-gl'}/></div>
}
