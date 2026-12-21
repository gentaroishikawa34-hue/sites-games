import assert from 'node:assert/strict'
import {catalog,rareParts} from '../source/parts.js'
globalThis.matchMedia=()=>({matches:false})
const {special,styleFor}=await import('../source/special.js')
const weapons=[...catalog.right,...catalog.left]
assert.equal(new Set(weapons.map(p=>styleFor(p)[0])).size,10)
let depth=0,frames=0
const g=new Proxy({save(){depth++},restore(){assert(depth-->0)},createRadialGradient(){return {addColorStop(){}}},globalAlpha:1},{get:(o,k)=>o[k]??((...a)=>assert(a.every(Number.isFinite)))})
for(const p of [...weapons,...rareParts.filter(p=>p.atk)]){
 if(p.hero)assert.deepEqual(styleFor(p),['thunder','#ffcb45'])
 else if(p.rare)assert.deepEqual(styleFor(p),styleFor(catalog[p.slot][p.index]))
 for(const actor of [0,1])for(let i=0;i<=100;i++){
  special(g,p,actor,i/100,[actor?780:320,240],actor?300:800,220)
  assert.equal(depth,0);frames++
 }
}
console.log(frames,'weapon effect frames passed')
