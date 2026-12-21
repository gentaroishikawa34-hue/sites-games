import {catalog,rareParts,suit} from '../source/parts.js'
import {simulate,rng} from '../source/engine.js'
import {fresh,rival} from '../source/league.js'
const rand=rng(659),g=fresh()
const enemies=Array.from({length:500},()=>({...rival(g,rand),base:{}}))
for(const slot of ['right','left']){
 for(const p of [...catalog[slot],...rareParts.filter(p=>p.slot===slot)]){
 const rates=p.range.map(preferred=>{
 let wins=0
 for(const [i,b] of enemies.entries()){
 const a={...suit(0),preferred,leg:process.argv.includes('--specialist')?(preferred===2?'leg3':'leg7'):'leg6',right:preferred===2?'right4':'right3',left:preferred===2?'left3':'left1',[slot]:p.id}
 for(const side of [0,1])wins+=simulate(...(side?[b,a]:[a,b]),i+245).winner===side
 }
 return wins/10
 })
 console.log(p.name,rates)
 }
}
