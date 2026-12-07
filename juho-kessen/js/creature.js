export function fighter(traits,word){return {...traits,word,hp:traits.max,status:{},stats:{max:0,total:0,heal:0,count:1,best:''}}}
export function active(c,key){return c.status[key]?.amount||0}
export function effective(c){
 return {at:Math.round(c.at*(1+active(c,'attack')-active(c,'frail'))),df:Math.round(c.df*(1+active(c,'guard')-active(c,'exposed')))};
}
export function apply(c,key,amount,time){c.status[key]={amount,time,age:0}}
export function tick(c,old){
 for(const [key,entry] of old) if(c.status[key]===entry && --entry.time<=0)delete c.status[key];
}
export const labels={opening:'開幕結界',attack:'攻↑',guard:'守↑',frail:'攻↓',exposed:'守↓',mirror:'反射',stun:'拘束'};
