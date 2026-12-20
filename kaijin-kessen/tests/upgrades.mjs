import assert from 'node:assert/strict'
import {fresh,equip,collect,restore,canTake} from '../source/league.js'
import {gear,level,part,catalog,rareParts,suit} from '../source/parts.js'
import {simulate,stats} from '../source/engine.js'
let g=fresh()
delete g.player.levels
g.stock={right3:3,left1:2,body0:1}
g=restore(g)
assert.equal(level(g.player,'right3'),4)
assert.equal(level(g.player,'left1'),2)
assert(equip(g,'left1'))
assert.equal(gear(g.player,'left1').atk,24.15)
for(const p of [...Object.values(catalog).flat(),...rareParts]){
 g=fresh()
 const f=g.player,id=p.id
 function take(){g.pending={enemy:{...suit(1),[p.slot]:id}};return collect(g,id)}
 if(f[p.slot]!==id){assert(take());assert(equip(g,id))}
 for(let i=2;i<=5;i++){assert(take());assert.equal(level(f,id),i)}
 if(p.atk){
  assert(!canTake(g,id));assert(!take());assert.equal(gear(f,id).atk,+(p.atk*1.6).toFixed(2))
 }else assert(take())
 assert.equal(gear(f,id).cost,p.cost)
 const copy=restore(JSON.parse(JSON.stringify(g)))
 assert.equal(level(copy.player,id),p.atk?5:6)
 assert.deepEqual(stats(f,suit(1)),stats(copy.player,suit(1)))
 for(let seed=0;seed<15;seed++)assert(simulate(f,suit(1),seed).hp.every(Number.isInteger))
}
console.log('37 parts, weapon caps, old saves and HP passed')
