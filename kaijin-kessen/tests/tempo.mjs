import assert from 'node:assert/strict'
import {connectSteps,stepPhase,stepCut} from '../source/choreography.js'
import {simulate,damageFor} from '../source/engine.js'
import {suit,part} from '../source/parts.js'
globalThis.matchMedia=()=>({matches:false});const {versusMS,countAt}=await import("../source/opening.js")
assert.equal(countAt(versusMS-1),null)
assert.equal(countAt(versusMS),3)
const totals={attack:0,critical:0,finisher:0,links:0}
for(let seed=0;seed<1200;seed++){
 const fs=[suit(2),suit(1)]
 const r=simulate(...fs,seed)
 const events=connectSteps(r.events)
 for(const e of events){
  if(e.advance){
   assert.equal(stepPhase(e,1),stepCut)
   assert.equal(stepPhase({carry:true},0),stepCut)
   assert.equal(stepPhase({carry:true},.14),1)
   totals.links++
  }
  if(!e.damage)continue
  const base=part(fs[e.actor][e.slot]).atk
  const def=part(fs[1-e.actor].body).def
  const raw=Math.round(base*(e.critical?1.5:1)-def)
  assert.equal(e.damage,Math.round(raw*(e.kind==='finisher'?1.5:.5)))
  totals[e.kind]++
 }
}
assert(Object.values(totals).every(n=>n>0))
assert.equal(damageFor(1),1)
console.log(totals)
