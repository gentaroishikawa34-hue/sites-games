import assert from 'node:assert/strict'
import {catalog,suit,gear} from '../source/parts.js'
import {simulate,stats} from '../source/engine.js'
import {fresh,restore} from '../source/league.js'
for(const a of catalog.leg)for(const b of catalog.leg)for(const preferred of [0,2]){
 const pair=[a,b].map(p=>({...suit(0),leg:p.id,preferred}))
 const event=simulate(...pair,1).events.find(e=>e.chance!==undefined)
 const [x,y]=event.actor?[b,a]:[a,b]
 const diff=preferred===0?x.approach-y.escape:x.escape-y.approach
 assert.equal(event.chance,Math.min(.90,.65+.035*diff))
 assert(!('move' in a || 'hold' in a))
 assert(!gear(pair[0],a.id,2).note.includes('移動'))
}
let g=fresh()
g.player.base={move:3}
g.player.levels.leg4=3
for(let i=0;i<2;i++){
 g=restore(JSON.parse(JSON.stringify(g)))
 assert.deepEqual(g.player.base,{approach:3,escape:3})
 assert.equal(stats(g.player).approach,14.7)
 assert.equal(stats(g.player).escape,12.1)
}
console.log('128 checks + old saves OK')
