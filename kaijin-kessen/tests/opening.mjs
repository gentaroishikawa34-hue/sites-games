import assert from 'node:assert/strict'
globalThis.matchMedia=()=>({matches:false})
const {opening,openingMS,versusMS,stepMS,countAt}=await import('../source/opening.js')
const ctx=new Proxy({fillText(text){labels.push(text)}},{get:(o,k)=>o[k]??(()=>{})})
const field={width:770,getContext:()=>ctx}
let labels=[]
const names=['朱殻ガニ','地獄の暗黒魔王ハサミ大将']
opening(field,names,550)
assert.equal(labels.slice(1,-1).join(''),names[1])
assert.equal(labels.at(-1),'VS')
assert.equal(countAt(versusMS-1),null)
for(let i=0;i<3;i++){
 labels=[]
 const ms=versusMS+i*stepMS
 opening(field,names,ms)
 assert.deepEqual(labels,[String(3-i)])
 assert.equal(countAt(ms+stepMS-1),3-i)
}
assert.equal(countAt(openingMS),0)
console.log('VS, long names and 3-2-1 timing OK')
