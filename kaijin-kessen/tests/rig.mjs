import {suit} from '../source/parts.js'
import assert from 'node:assert/strict'
globalThis.window={}
globalThis.Image=class{set src(x){this.onload?.()}}
globalThis.matchMedia=()=>({matches:false})
let depth=0,n=0,labels=0,arms=0
// Count sleeve image draws and check that each pose restores its canvas state.
const g=new Proxy({
 save(){depth++},restore(){assert(depth-->0)},
 getTransform(){return {transformPoint:x=>x}},fillText(){labels++},
 drawImage(c){if(c.width===261)arms++},
 createImageData:()=>({data:[]}),getImageData:()=>({data:[]}),createLinearGradient:()=>g,createRadialGradient:()=>g
},{get:(o,k)=>o[k]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>g})}
const {draw,load}=await import('../source/stage.js')
await load(()=>{})
for(let i=0;i<5;i++)for(let j=0;j<5;j++)for(let actor of [0,1])for(let slot of ['left','right'])
for(let kind of ['ultimate','attack','finisher','hold'])for(let t of [.15,.22,.43,.5,.88]){
 const f={...suit(j),body:'body'+i}
 labels=arms=0
 draw({width:1100,getContext:()=>g},[f,f],{kind,actor,slot,title:'猛禽爪',distance:1},t,100,1,-1)
 assert.equal(depth,0)
 assert.equal(arms,kind==='ultimate'?9:6)
 if(kind==='ultimate')assert(labels>=3)
 n++
}
console.log(n,'rig frames passed')
