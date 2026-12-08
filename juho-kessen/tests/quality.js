import {readFileSync} from 'node:fs';
import {inscription} from '../js/hash.js';
import {command,traits,names} from '../js/spell.js';
import {fighter} from '../js/creature.js';
import {duel,step} from '../js/battle.js';
import {choose} from '../js/ai.js';
import {resolve} from '../js/status.js';
const book=JSON.parse(readFileSync(new URL('../assets/repertoire.json',import.meta.url)));
let seed=20261208;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const sample=[],groups=names.map(name=>({name,n:0,power:0,turns:0,foeLoss:0,heal:0,selfLoss:0,maxLoss:0,maxPower:0}));
for(let i=0;i<10000;i++){
 const key='術式検証'+i,t=traits((await inscription(key,'SUMMON')).bytes),s=command((await inscription(key,'COMMAND')).bytes);
 sample.push({traits:t,key});
 // Standardized mid-HP duel, no opening ward or existing status. Direct effects only.
 const a=fighter({type:0,max:3000,at:350,df:225},'甲'),d=fighter({type:2,max:3000,at:350,df:225},'乙');
 a.hp=d.hp=1500;const r=resolve(a,d,s,key),g=groups[s.id];g.n++;g.power+=s.power;g.turns+=s.duration;
 g.foeLoss+=r.loss;g.heal+=r.gain;g.selfLoss+=r.self;g.maxLoss=Math.max(g.maxLoss,r.loss);g.maxPower=Math.max(g.maxPower,s.power)
}
const difficulty=[];
for(const [lower,higher] of [[0,1],[1,2],[0,2]]){
 let victories=0,draws=0,totalRounds=0;
 for(let k=0;k<1500;k++){
  const pair=[sample[Math.floor(rand()*sample.length)],sample[Math.floor(rand()*sample.length)]];
  for(let swap=0;swap<2;swap++){
   const g=duel(...pair.map(z=>fighter(z.traits,z.key)),k%2);
   while(g.winner===null){
    if(g.sides[g.actor].status.stun){step(g);continue}
    const entry=choose(g,book,g.actor===swap?higher:lower,rand);step(g,entry.spell,entry.word);
   }
   victories+=Number(g.winner===swap);draws+=Number(g.winner===2);totalRounds+=g.round;
  }
 }
 difficulty.push({lower,higher,games:3000,higherWins:victories,draws,averageRounds:+(totalRounds/3000).toFixed(2)})
}
console.log(JSON.stringify({conditions:'10000 neutral-state casts. AT350 DF225, half HP, dragon caster, fenrir defender. Status effects shown by mean parameter and generated duration, not counted as immediate HP.',effects:groups.map(g=>({...g,power:g.power/g.n,turns:g.turns/g.n,foeLoss:g.foeLoss/g.n,heal:g.heal/g.n,selfLoss:g.selfLoss/g.n})),difficulty},null,2))
