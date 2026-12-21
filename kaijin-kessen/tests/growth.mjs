import assert from 'node:assert/strict'
import {rival,fresh,restore,incident,settle,collect} from '../source/league.js'
import {rng,simulate,stats} from '../source/engine.js'
import {SLOTS,level} from '../source/parts.js'
for(let seed=1;seed<=500;seed++){
 let last
 for(let r=0;r<6;r++){
  const g=fresh();g.heroDefeated=true;g.level=g.rank=r
  const e=rival(g,rng(seed))
  if(last){
   for(const key of SLOTS)assert.equal(last[key],e[key])
   assert(stats(e).maxHP>stats(last).maxHP&&stats(e).e.attack>stats(last).e.attack)
  }
  last=e
 }
}
for(const outcome of [0,1,null]){
 const g=fresh();g.draws=13
 settle(g,outcome);assert(!g.incident);collect(g,null)
 settle(g,outcome);assert.equal(g.incident.battles,15)
 const restored=restore(JSON.parse(JSON.stringify(g)))
 assert.deepEqual(restored.incident,g.incident)
 assert.deepEqual(restored.player,g.player)
}
for(const n of [4,14]){
 const g=fresh();g.points=4;g.wins=n;settle(g,0)
 assert.equal(g.rank,1);assert.equal(g.incident.reason,'昇格記念')
 const copy=JSON.stringify(g);settle(g,0);assert.equal(JSON.stringify(g),copy)
}
const events=new Set()
for(let i=0;i<4;i++){
 const g=fresh();g.player.levels={right3:5,left0:5}
 incident(g,true,()=>i/4);events.add(g.incident.title)
 assert.equal(level(g.player,'right3'),5)
 if(!i)assert.equal(level(g.player,'head0'),2)
}
assert.equal(events.size,4)
Math.random=rng(18)
const fights=[0,0,0,0,0,0],wins=[0,0,0,0,0,0]
for(let j=0;j<50;j++){
 const g=fresh()
 for(let k=0;k<300;k++){
  const r=g.rank;g.enemy[r]=rival(g)
  const result=simulate(g.player,g.enemy[r],k+1+j*1000)
  fights[r]++
  settle(g,result.winner);delete g.incident
  if(g.pending){
   wins[r]++
   const f=g.pending.enemy
   const id=SLOTS.map(s=>f[s]).find(id=>Object.values(g.player).includes(id)&&level(g.player,id)<5)
   collect(g,id||null)
  }
  if(g.rank===5&&g.points>=10)break
 }
}
console.log('500 matched equipment rolls across 6 ranks, events & saves OK. Progression win %',wins.map((x,i)=>Math.round(100*x/fights[i])))
