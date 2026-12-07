import {damage} from './damage.js';
export const summons=['冬玻璃','あまつゆ','朱の渡り','かげろふ','月読の庭','ニル・アスラ','うつせみ'];
export function choose(g,book,level,random=Math.random){
 const a=g.sides[g.actor],d=g.sides[1-g.actor];
 const pool=book.filter(x=>!g.used.has(x.word));
 // Fixed repertoire; select from a rotating random sample, without generating spells.
 const start=Math.floor(random()*pool.length);
 const candidates=Array.from({length:Math.min(pool.length,[1,3,6][level])},(_,i)=>pool[(start+i)%pool.length]);
 function score(x){
  const s=x.spell,atk=damage(a,d,s);
  if([0,1,2,3,9].includes(s.id))return Math.min(d.hp,atk)+(atk>=d.hp?400:0)+(s.id===9?Math.min(a.max-a.hp,atk*.6):0)-(d.status.mirror?atk*.45:0);
  if(s.id===4)return Math.min(a.max-a.hp,a.at*s.power)*(a.hp<a.max*.5?1.7:.65);
  if(s.id===10)return -350;
  const key={5:'guard',6:'attack',7:'frail',8:'mirror'}[s.id];
  if((s.id===7?d:a).status[key])return 0;
  return s.id===8?160:d.hp<300?50:(s.id===5?a.df:s.id===6?a.at:d.at)*s.power*s.duration*.9;
 }
 return candidates.reduce((best,x)=>score(x)>score(best)?x:best);
}
