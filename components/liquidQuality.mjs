// Pure controller: renderer-independent, deterministic and testable.
// High-quality tier preserves original pixel ratio and transmission.
export const QUALITY_LEVELS=[
 {resolution:1,transmission:1},
 {resolution:.85,transmission:.8},
 {resolution:.7,transmission:.65},
 {resolution:.55,transmission:.5}
];
export function createAdaptiveQuality(){
 let tier=0,ema=0,count=0,slow=0,fast=0,cooldown=0;
 return {
  get tier(){return tier},
  get frameMs(){return ema},
  get quality(){return QUALITY_LEVELS[tier]},
  resetTiming(){ema=0;count=0;slow=0;fast=0},
  sample(ms){
   if(!Number.isFinite(ms)||ms<=0)return false;
   // Ignore first frames following startup/visibility changes, but react
   // promptly to sustained slowness on software/low-end renderers.
   ema=count===0?ms:ema*.8+ms*.2;count++;
   if(cooldown>0){cooldown--;return false}
   if(count<8)return false;
   slow=ema>25?slow+1:0;fast=ema<17?fast+1:0;
   if(slow>=6&&tier<QUALITY_LEVELS.length-1){tier++;slow=fast=0;cooldown=12;return true}
   if(fast>=100&&tier>0){tier--;slow=fast=0;cooldown=60;return true}
   return false;
  }
 };
}
