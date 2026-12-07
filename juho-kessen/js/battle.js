import {tick} from './creature.js';
import {resolve} from './status.js';
export const duplicate='その呪文は既に魔力を失っている。';
export function duel(p,e,first){
 const second=first===0?e:p;second.status.opening={amount:.5,time:1};
 return {sides:[p,e],first,actor:first,round:1,half:0,used:new Set([p.word,e.word]),winner:null};
}
export function step(g,spell,word){
 const a=g.sides[g.actor],d=g.sides[1-g.actor],old=Object.entries(a.status);
 if(g.winner!==null)throw Error('決戦は終了しました。');
 let event={skip:true};
 if(!a.status.stun){
   if(g.used.has(word))throw Error(duplicate);
   g.used.add(word);a.stats.count++;event=resolve(a,d,spell,word);
 }
 delete d.status.opening;
 tick(a,old);
 if(!a.hp||!d.hp)g.winner=a.hp===d.hp?2:a.hp?g.actor:1-g.actor;
 else if(g.half===1&&g.round===30){
   const delta=g.sides[0].hp*g.sides[1].max-g.sides[1].hp*g.sides[0].max;
   g.winner=delta===0?2:delta>0?0:1;
 }
 if(g.winner===null){g.actor=1-g.actor;g.half=1-g.half;if(!g.half)g.round++}
 return event;
}
