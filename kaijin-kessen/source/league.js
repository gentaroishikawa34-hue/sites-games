import {part,limit,level,gear,SLOTS,rareParts} from './parts.js'
import {pool} from './pool.js'
import {simulate} from './engine.js'
export const grades=['C','B','A','S','SS','SSS'],targets=[5,10,15,20,50],rates=[0,1,3,5,10,15]
export const trial=g=>g.level===g.rank&&g.points===targets[g.rank]-1
const build=code=>({...Object.fromEntries(SLOTS.map((s,i)=>[s,s+code[i]])),preferred:+code[5]})
const bosses=['144401','302010','223440','041230','003220']
function best(f){
 const hits=[0,1,2].map(d=>[gear(f,f.left),gear(f,f.right)].reduce((n,p)=>n+(p.range.includes(d)?p.atk:0),0))
 return hits.indexOf(Math.max(...hits))
}
export function rival(g,random=Math.random){
 const r=g.level
 if(trial(g))return build(bosses[r])
 const pick=a=>a[Math.floor(random()*a.length)]
 const rare=SLOTS.filter(()=>random()*100<rates[r])
 function draw(){
  const f=build(pick(pool[r]))
  for(const s of rare)f[s]=pick(rareParts.filter(p=>p.slot===s)).id
  f.preferred=best(f)
  return f
 }
 if(g.losses<2||r!==g.rank)return draw()
 let top=-1,enemy
 for(let j=0;j<5;j++){
  const f=draw()
  let wins=0
  for(let i=0;i<6;i++)wins+=simulate(g.player,f,Math.floor(random()*2**32)).winner===0
  if(wins>top){top=wins;enemy=f}
 }
 return enemy
}
export const fresh=()=>({player:{...build('033040'),levels:{}},rank:0,level:0,points:0,losses:0,stock:{},wins:0,defeats:0,draws:0,pending:null,enemy:{}})
export function opponent(g){return g.enemy[g.level]??=rival(g)}
export function settle(g,winner){
 if(g.pending)return
 const won=winner===0,promoted=won&&trial(g)
 const enemy=opponent(g)
 delete g.enemy[g.level]
 g[won?'wins':winner===1?'defeats':'draws']++
 if(g.level===g.rank){
  g.losses=winner===1?g.losses+1:0
  if(won)g.points++
  if(promoted){g.level=++g.rank;g.points=0}
 }
 if(won)g.pending={enemy,promoted}
}
export function owned(g,id){
 return g.player[part(id).slot]===id||g.stock[id]>0
}
export function canTake(g,id){
 return !owned(g,id)||level(g.player,id)<limit(id)
}
export function collect(g,id){
 if(!g.pending)return false
 if(id){
  if(!SLOTS.some(s=>g.pending.enemy[s]===id)||!canTake(g,id))return false
  if(owned(g,id))g.player.levels[id]=level(g.player,id)+1
  else{g.stock[id]=1;g.player.levels[id]=1}
 }
 g.pending=null
 return true
}
export function equip(g,id){
 const p=part(id)
 if(!p||!g.stock[id]||g.pending)return false
 const old=g.player[p.slot]
 if(id===old)return false
 g.stock[id]--
 g.stock[old]=1
 g.player[p.slot]=id
 g.player.preferred=best(g.player)
 return true
}
const valid=f=>f&&SLOTS.every(s=>part(f[s])?.slot===s)&&[0,1,2].includes(f.preferred)
export function restore(g){
 if(!valid(g?.player)||!Number.isInteger(g.rank)||!grades[g.rank]||!grades[g.level]||g.level>g.rank||
 !g.stock||!g.enemy||!Object.values(g.enemy).every(valid)||g.pending&&!valid(g.pending.enemy))return fresh()
 // Convert old spare counts only once, including the equipped copy.
 if(!g.player.levels){
  g.player.levels={}
  for(const [id,n] of Object.entries(g.stock)){
   if(!part(id)||!Number.isInteger(n)||n<=0)continue
   const wearing=g.player[part(id).slot]===id
   g.player.levels[id]=Math.min(limit(id),n+Number(wearing))
   g.stock[id]=wearing?0:1
  }
 }
 return g
}
