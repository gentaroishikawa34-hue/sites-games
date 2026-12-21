import assert from 'node:assert/strict'
import {fresh,opponent,trial,targets,collect,settle,equip,restore,rival} from '../source/league.js'
import {simulate,rng} from '../source/engine.js'
import {SLOTS,rareParts} from '../source/parts.js'
Math.random=rng(917)
let g=fresh()
for(let rank=0;rank<5;rank++){
 for(let k=1;k<=targets[rank]+Number(rank===4);k++){
  assert.equal(g.rank,rank)
  assert.equal(trial(g),k>=targets[rank])
  const old=JSON.stringify(g.player)
  opponent(g);settle(g,1)
  if(!g.incident)assert.equal(JSON.stringify(g.player),old);g.incident=null
  assert.equal(g.points,k-1)
  const enemy=opponent(g)
  settle(g,0)
  const id=SLOTS.map(s=>enemy[s]).find(id=>!(g.stock[id]>=3)&&!Object.values(g.player).includes(id))
  g=restore(JSON.parse(JSON.stringify(g)))
  assert(g.pending)
  assert.equal(g.pending.promoted,k===targets[rank]+Number(rank===4))
  assert(collect(g,id))
  assert(!collect(g,id))
  if(id){assert(equip(g,id));assert(Object.values(g.player).includes(id))}
 }
 assert.equal(g.rank,rank+1)
}
assert.equal(g.wins,101)
g.level=0;opponent(g);settle(g,0);assert.equal(g.points,0)
const seen=new Set(),rand=rng(551)
g=fresh()
for(let i=0;i<6;i++){
 g.heroDefeated=true;g.rank=g.level=i
 let wins=0
 for(let j=0;j<500;j++){
  const f=rival(g,rand)
  for(const s of SLOTS)seen.add(f[s])
  wins+=simulate(g.player,f,j).winner===0
 }
 console.log(i,wins/5)
 if(i<5){g.points=targets[i]-1;for(let j=0;j<500;j++)rival(g,rand);g.points=0}
}
assert(rareParts.filter(p=>!p.hero).every(p=>seen.has(p.id)))
assert.equal(seen.size,61)
console.log('Rank, inventory and save checks passed')
for(let i=0;i<5;i++){
 const state={...fresh(),rank:i,level:i,points:targets[i]-1}
 const boss=opponent(state)
 assert(boss.boss&&!boss.hero)
 assert(SLOTS.every(slot=>boss[slot]===slot+[0,2,5,6,7][i]))
}
const legacy=restore({...fresh(),rank:5,level:5,points:15,heroDefeated:undefined})
const hero=opponent(legacy)
assert(hero.hero&&SLOTS.every(slot=>rareParts.some(p=>p.hero&&p.id===hero[slot])))
settle(legacy,1)
assert.equal(opponent(legacy).name,'バッタ男')
settle(legacy,0)
assert(legacy.ending&&legacy.heroDefeated&&!trial(legacy))
assert(collect(legacy,'heroMask')&&equip(legacy,'heroMask'))
assert(!trial(restore(JSON.parse(JSON.stringify(legacy)))))
