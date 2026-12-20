import {catalog} from '../source/parts.js'
import {contact,phase,timing} from '../source/choreography.js'
globalThis.matchMedia=()=>({matches:false}); const {movementCues}=await import('../source/impact.js')
import assert from 'node:assert/strict'
let count=0
for(const weapon of [...catalog.right,...catalog.left]){
 for(const [kind,base] of [['attack',900],['evade',850],['critical',1080],['finisher',1120],['attack',1180]]){
  const c=timing(weapon.motion,base,['critical','finisher'].includes(kind),kind==='evade')
  for(let ms=0;ms<=c.wind;ms++)assert(Math.abs(phase(c,ms)-ms/base)<1e-9)
  assert(phase(c,c.hit-1)<contact && phase(c,c.hit)===contact)
  assert.equal(phase(c,c.hit+c.hold),contact)
  assert.equal(phase(c,c.duration),1)
  const strike=Math.round(c.hit-c.wind); assert(strike>=95 && strike<=150)
  for(const speed of [1,2,4])for(const fps of [30,60,120]){
   let last=0,n=0; const cues=movementCues(kind);let index=0
   for(let ms=0;ms<c.duration+1000*speed/fps;ms+=1000*speed/fps){
    const t=phase(c,ms);assert(t>=last)
    if(last<contact&&t>=contact)n++
    while(cues[index]?.[0]<=t)index++
    last=t
   }
   assert.equal(n,1);assert.equal(index,cues.length);count++
  }
 }
}
console.log(count,'weapon, clock, cue and impact checks passed')
