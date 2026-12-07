import {healingFactor} from './bonus.js';
import {apply,active} from './creature.js';
import {hurt,heal,damage,credit} from './damage.js';
import {curses} from './spell.js';
export function resolve(a,d,s,word){
 let loss=0,gain=0,self=0,label='';
 if([0,1,2,3,9].includes(s.id)){
   loss=hurt(d,damage(a,d,s));credit(a,loss,word);
   if(s.id===9)gain=heal(a,loss*.6*healingFactor(a.type,s.id));
   if(active(d,'mirror')){self=hurt(a,loss*active(d,'mirror'));credit(d,self,d.status.mirror.word);delete d.status.mirror}
 }else if(s.id===4)gain=heal(a,a.at*s.power*healingFactor(a.type,s.id));
 else if(s.id===5)apply(a,'guard',s.power,s.duration);
 else if(s.id===6)apply(a,'attack',s.power,s.duration);
 else if(s.id===7){apply(d,'frail',s.power,s.duration);apply(d,'exposed',s.power,s.duration)}
 else if(s.id===8){apply(a,'mirror',s.power,3);a.status.mirror.word=word}
 else {label=curses[s.curse];
   switch(s.curse){
    case 0:self=hurt(a,a.at*s.power);break;
    case 1:apply(a,'frail',.3,s.duration);break;
    case 2:apply(a,'exposed',.4,s.duration);break;
    case 3:self=hurt(a,a.at*s.power*.65);apply(a,'exposed',.2,1);break;
    case 4:apply(a,'stun',1,1);break;
    case 5:for(const k of ['attack','guard','mirror'])delete a.status[k];break;
   }
 }
 return {loss,gain,self,label};
}
