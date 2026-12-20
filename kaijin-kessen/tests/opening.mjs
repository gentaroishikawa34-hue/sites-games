import assert from 'node:assert/strict'
globalThis.matchMedia=()=>({matches:false})
const {opening,openingMS,versusMS}=await import('../source/opening.js')
const ctx=new Proxy({fillText(text){labels.push(text)}},{get:(o,k)=>o[k]??(()=>{})})
const field={width:770,getContext:()=>ctx}
let labels=[]
const names=['朱殻ガニ','地獄の暗黒魔王ハサミ大将']
opening(field,names,550)
assert.equal(labels.slice(1,-1).join(''),names[1])
assert.equal(labels.at(-1),'VS')
assert.equal(openingMS,versusMS);console.log('VS only, no countdown')
