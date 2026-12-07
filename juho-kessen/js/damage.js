import {attackFactor,guardFactor} from './bonus.js';
import {effective} from './creature.js';
export function damage(a,d,s){
 const at=effective(a).at,df=effective(d).df*(s.id===2?.3:1);
 const base=Math.max(Math.round(at*.17),Math.round(s.power*at-df));
 return Math.round(base*attackFactor(a.type,s.id)*guardFactor(d.type)*(1-(d.status.opening?.amount||0)));
}
export function hurt(c,n){const lost=Math.min(c.hp,Math.max(0,Math.round(n)));c.hp-=lost;return lost}
export function heal(c,n){const gained=Math.min(c.max-c.hp,Math.round(n));c.hp+=gained;c.stats.heal+=gained;return gained}
export function credit(c,n,word){c.stats.total+=n;if(n>c.stats.max){c.stats.max=n;c.stats.best=word}}
