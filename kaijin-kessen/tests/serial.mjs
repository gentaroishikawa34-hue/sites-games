import assert from 'node:assert/strict'
import {connectSteps} from '../source/choreography.js'
import {simulate} from '../source/engine.js'
import {suit} from '../source/parts.js'
globalThis.matchMedia=()=>({matches:false})
const {sequence,episode}=await import('../source/serial.js')
const chapter=episode(3,'魔王',suit(1),'C',true)
assert.match(chapter.text,/昇格決戦.*魔王/)
let warnings=0
for(let seed=0;seed<500;seed++){
 const r=simulate(suit(2),suit(1),seed)
 const events=connectSteps(r.events)
 const reel=sequence(events,['甲','乙'],r.maxHP,chapter)
 assert.deepEqual(reel.slice(0,4).map(e=>e.kind),['episode','arrival','arrival','opening'])
 const last=events.findIndex(e=>e.kind==='ko')
 assert.deepEqual(reel.slice(4).filter(e=>e.kind!=='danger'),last<0?events:events.slice(0,last+1))
 const seen=new Set()
 reel.forEach((e,i)=>{
  if(e.kind!=='danger')return
  assert(!seen.has(e.actor))
  seen.add(e.actor)
  const hp=reel[i-1].hp[e.actor]
  assert(hp>0&&hp<=r.maxHP[e.actor]*.2)
  warnings++
 })
}
assert(warnings>0)
console.log('500 battles verified',warnings)
const {captionMS,captionPhase,caption}=await import('../source/serial.js')
for(const kind of Object.keys(captionMS)){
 const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{})})
 let visible=0
 for(let ms=0;ms<captionMS[kind];ms+=10){
  const t=captionPhase(kind,ms)
  caption(ctx,{kind,text:'怪人'},t)
  if(ctx.globalAlpha===1&&t<=(kind==='danger'?.78:.85))visible+=10
 }
 assert(visible>=1300)
 assert.equal(captionPhase(kind,captionMS[kind]),1)
 console.log(kind,visible,'ms readable')
}
