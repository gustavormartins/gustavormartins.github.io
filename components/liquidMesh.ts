import * as THREE from 'three';
let cached:Promise<ArrayBuffer>|undefined;
const ASSET='/assets/liquid-mesh-v1.bin';
function getBytes(){
 if(!cached)cached=fetch(ASSET,{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('Liquid mesh HTTP '+r.status);return r.arrayBuffer()}).catch(e=>{cached=undefined;throw e});
 return cached;
}
export async function loadLiquidGeometries(){
 const bytes=await getBytes();const view=new DataView(bytes);
 if(bytes.byteLength<8||view.getUint32(0,false)!==0x4c514d31||view.getUint32(4,true)!==3)throw Error('Invalid Liquid mesh header');
 let offset=8;const geometries:THREE.BufferGeometry[]=[];
 try{
  for(let i=0;i<3;i++){
   if(offset+8>bytes.byteLength)throw Error('Truncated Liquid mesh');
   const vertices=view.getUint32(offset,true),indices=view.getUint32(offset+4,true);offset+=8;
   if(vertices!==5945||indices!==34560||offset+vertices*24+indices*2>bytes.byteLength)throw Error('Invalid Liquid mesh dimensions');
   const pos=new Float32Array(vertices*3),normal=new Float32Array(vertices*3),index=new Uint16Array(indices);
   // Copy into per-scene buffers: disposing a scene cannot mutate the cache.
   for(const arr of [pos,normal])for(let j=0;j<arr.length;j++,offset+=4)arr[j]=view.getFloat32(offset,true);
   for(let j=0;j<index.length;j++,offset+=2)index[j]=view.getUint16(offset,true);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(normal,3));g.setIndex(new THREE.BufferAttribute(index,1));g.computeBoundingSphere();geometries.push(g);
  }
  if(offset!==bytes.byteLength)throw Error('Unexpected Liquid mesh bytes');
  return geometries;
 }catch(e){geometries.forEach(g=>g.dispose());throw e}
}
