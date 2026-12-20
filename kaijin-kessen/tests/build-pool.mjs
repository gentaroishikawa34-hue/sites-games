import {suit,part,SLOTS} from '../source/parts.js'
import {rng,simulate} from '../source/engine.js'
import {writeFileSync} from 'node:fs'
const random=rng(91827),pick=n=>Math.floor(random()*n)
function make(n){
 const f=suit(0)
 for(const slot of SLOTS){f[slot]=slot+n%5;n=Math.floor(n/5)}
 const damage=[0,1,2].map(d=>[f.right,f.left].reduce((v,id)=>v+(part(id).range.includes(d)?part(id).atk:0),0))
 f.preferred=damage.indexOf(Math.max(...damage))
 return f
}
const pool=Array.from({length:3125},(_,i)=>make(i)),refs=Array.from({length:80},()=>pool[pick(3125)])
const score=f=>refs.reduce((v,b,i)=>v+(simulate(f,b,7213+i).winner===0),0)
const sorted=pool.map(f=>[f,score(f)]).sort((a,b)=>a[1]-b[1])
const pack=f=>SLOTS.map(s=>part(f[s]).index).join('')+f.preferred
writeFileSync('source/pool.js','export const pool='+JSON.stringify([0,430,1070,1760,2450,2945].map((a,i)=>sorted.slice(a,a+[400,580,660,660,480,180][i]).map(([f])=>pack(f))))+'\n')
