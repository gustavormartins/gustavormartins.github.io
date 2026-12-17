import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createAdaptiveQuality,QUALITY_LEVELS } from '../components/liquidQuality.mjs';
const q=createAdaptiveQuality();
for(let i=0;i<160;i++)q.sample(12);assert.equal(q.tier,0,'fast GPU retains full quality');
for(let i=0;i<160;i++)q.sample(48);assert.equal(q.tier,3,'slow device reduces render budget');
assert.equal(q.quality.resolution,.55);assert.equal(q.quality.transmission,.5);
q.resetTiming();for(let i=0;i<500;i++)q.sample(12);assert.equal(q.tier,0,'sustained fast frames recover quality');
assert.equal(QUALITY_LEVELS[0].transmission,1);
const b=await readFile('public/assets/liquid-mesh-v1.bin');assert.equal(b.subarray(0,4).toString(),'LQM1');assert.equal(b.readUInt32LE(4),3);
let o=8;for(let i=0;i<3;i++){const v=b.readUInt32LE(o),n=b.readUInt32LE(o+4);o+=8;assert.equal(v,5945);assert.equal(n,34560);for(let j=0;j<v*6;j++,o+=4)assert(Number.isFinite(b.readFloatLE(o)));for(let j=0;j<n;j++,o+=2)assert(b.readUInt16LE(o)<v)}
assert.equal(o,b.length);console.log('Precompiled geometry and adaptive quality controller verified:',b.length,'bytes');
