import {fresh,opponent,settle,collect,trial,heroTrial} from '../source/league.js'
import {SLOTS,level} from '../source/parts.js'
import {rng,simulate} from '../source/engine.js'
import assert from 'node:assert/strict'
Math.random=rng(987)
let count=Array(7).fill(0),win=count.slice(),max=0
for(let i=0;i<100;i++){
 let g=fresh(),k=0
 while(!g.heroDefeated&&k++<600){
  const enemy=opponent(g),r=heroTrial(g)?6:trial(g)?5:g.rank
  const w=simulate(g.player,enemy,1000*i+k).winner
  count[r]++
  settle(g,w)
  if(w===0){
   win[r]++
   let ids=SLOTS.map(s=>enemy[s])
   collect(g,ids.find(id=>Object.values(g.player).includes(id)&&level(g.player,id)<5)||null)
  }
  delete g.incident
 }
 max=Math.max(max,k)
 assert(g.heroDefeated)
}
console.log('C B A S SS bosses hero',count,win.map((n,i)=>Math.round(100*n/count[i])),'overall',950000/count.slice(0,5).reduce((a,b)=>a+b),'max',max)
