import * as THREE from 'three';
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
// The exact approved spline, section, topology and normal calculations, moved
// from the browser into the build. No LOD or change of shape.
const TAU = Math.PI * 2;
function makeLoop(rx, ry, twist) {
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
function sweptGeometry(curve, radius, phase) {
  const segments=144, sides=40;
  const frames=curve.computeFrenetFrames(segments,true);
  const pos=[], indices=[];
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
  const avg=(a,b)=>{const v=new THREE.Vector3().fromBufferAttribute(normal,a)
    .add(new THREE.Vector3().fromBufferAttribute(normal,b)).normalize();normal.setXYZ(a,v.x,v.y,v.z);normal.setXYZ(b,v.x,v.y,v.z)};
  for(let i=0;i<=segments;i++)avg(i*(sides+1),i*(sides+1)+sides);
  for(let j=0;j<=sides;j++)avg(j,segments*(sides+1)+j);
  normal.needsUpdate=true;
  return geometry;
}


const meshes=[sweptGeometry(makeLoop(2.9,2.35,.2),.79,.8),sweptGeometry(makeLoop(2.3,1.85,1.8),.76,1.6),sweptGeometry(makeFold(),.84,2.1)];
const parts=[];const header=Buffer.alloc(8);header.write('LQM1');header.writeUInt32LE(meshes.length,4);parts.push(header);
for(const mesh of meshes){
 const pos=mesh.getAttribute('position').array,norm=mesh.getAttribute('normal').array,idx=mesh.getIndex().array;
 const meta=Buffer.alloc(8);meta.writeUInt32LE(pos.length/3,0);meta.writeUInt32LE(idx.length,4);parts.push(meta);
 // Explicit little-endian encoding, independently of the build host architecture.
 for(const attr of [pos,norm]){const b=Buffer.alloc(attr.length*4);for(let i=0;i<attr.length;i++)b.writeFloatLE(attr[i],i*4);parts.push(b)}
 const b=Buffer.alloc(idx.length*2);for(let i=0;i<idx.length;i++)b.writeUInt16LE(idx[i],i*2);parts.push(b);mesh.dispose();
}
const data=Buffer.concat(parts);
await mkdir('public/assets',{recursive:true});
await writeFile('public/assets/liquid-mesh-v1.bin',data);
console.log('Precompiled Liquid meshes:',data.length,'bytes; SHA256',createHash('sha256').update(data).digest('hex'));
