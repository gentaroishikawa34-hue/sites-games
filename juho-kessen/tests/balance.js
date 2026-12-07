import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inscription,normalize} from '../js/hash.js';
import {traits,types,command,names} from '../js/spell.js';
import {fighter} from '../js/creature.js';
import {duel,step,duplicate} from '../js/battle.js';
import {choose} from '../js/ai.js';
let seed=1337;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const pick=a=>a[Math.floor(random()*a.length)],count=n=>Array(n).fill(0);
const pool=[],creatures=[],tp=count(5),effects=count(11),stats=[[],[],[]];
const n=10000;
for(let i=0;i<n;i++){
 const w=['テスト','🌒','magi','石','ゑ'][i%5]+i.toString(36);
 const a=await inscription(w,'SUMMON'),b=await inscription(w,'COMMAND');
 assert.notEqual(a.hex,b.hex);const c=traits(a.bytes),s=command(b.bytes);
 creatures.push({...c,word:w});pool.push({word:w,spell:s});tp[c.type]++;effects[s.id]++;
 [c.max,c.at,c.df].forEach((v,j)=>stats[j].push(v));
}
assert.equal(normalize(' か\u3099 '),'が');assert.throws(()=>normalize('  '));assert.throws(()=>normalize('a'.repeat(201)));
assert.equal((await inscription(' か\u3099 ','COMMAND')).hex,(await inscription('が','COMMAND')).hex);
const book=JSON.parse(readFileSync(new URL('../assets/repertoire.json',import.meta.url)));
for(const x of book){const h=await inscription(x.word,'COMMAND');assert.equal(x.hex,h.hex);assert.deepEqual(x.spell,command(h.bytes))}
const games=10000,wins=count(5),appear=count(5),lengths=[],losses=[],first=[0,0,0];let cap=0;
for(let i=0;i<games;i++){
 const p=pick(creatures),e=pick(creatures),g=duel(fighter(p,p.word),fighter(e,e.word),random()<.5?0:1);
 assert.throws(()=>step(g,pool[0].spell,p.word),new RegExp(duplicate));
 while(g.winner===null){
  const a=g.sides[g.actor];
  const options=Array.from({length:14},()=>pick(pool));
  const entry=choose(g,options,i%3,random);const r=step(g,entry.spell,entry.word);
  assert.ok(g.sides.every(c=>c.hp>=0&&c.hp<=c.max));if(r.loss)losses.push(r.loss)
 }
 lengths.push(g.round);if(g.round===30)cap++;first[g.winner===2?2:g.winner===g.first?0:1]++;
 appear[p.type]++;appear[e.type]++;if(g.winner!==2)wins[g.sides[g.winner].type]++;
}
function dist(a){a.sort((x,y)=>x-y);return {min:a[0],p10:a[Math.floor(a.length*.1)],median:a[Math.floor(a.length*.5)],p90:a[Math.floor(a.length*.9)],max:a.at(-1),mean:+(a.reduce((t,x)=>t+x,0)/a.length).toFixed(2)}}
console.log(JSON.stringify({seed:1337,strings:n,hashConversions:2*n,battles:games,typeCounts:Object.fromEntries(types.map((x,i)=>[x,tp[i]])),effectCounts:Object.fromEntries(names.map((x,i)=>[x,effects[i]])),stats:stats.map(dist),damage:dist(losses),rounds:dist(lengths),firstWins:first[0],secondWins:first[1],draws:first[2],reachedRound30:cap,typeWinPercent:Object.fromEntries(types.map((x,i)=>[x,+(wins[i]*100/appear[i]).toFixed(2)]))},null,2))
