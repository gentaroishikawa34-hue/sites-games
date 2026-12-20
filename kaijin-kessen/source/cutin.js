import {part,names} from './parts.js';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const ink='#170e09';
export function titleFor(name,weapon){
 return name.trim()||weapon.name
}
export function cutin(g,f,e,t,drawPortrait){
 const right=e.actor===1,dir=right?-1:1;
 const head=part(f.head).index;
 const reveal=reduced?1:ease((t-.14)/.12)*(1-ease((t-.87)/.13));
 if(!reveal)return;
 g.save();
 g.fillStyle='rgba(12,6,3,'+(.72*reveal)+')';g.fillRect(0,0,1100,640);
 g.translate(right?1100:0,0);g.scale(dir,1);
 // Diagonal iris and optical sunburst behind the actor.
 const top=360-284*reveal,bot=360+284*reveal;
 g.beginPath();g.moveTo(0,top);g.lineTo(1100,top-80);g.lineTo(1100,bot-80);g.lineTo(0,bot);g.closePath();
 g.strokeStyle=ink;g.lineWidth=23;g.stroke();g.strokeStyle='#ffcb62';g.lineWidth=9;g.stroke();g.clip();
 const grad=g.createRadialGradient(235,305,12,235,305,840);
 grad.addColorStop(0,'#ffe590');grad.addColorStop(.33,'#e42514');grad.addColorStop(.78,'#ae180d');grad.addColorStop(1,'#570b07');
 g.fillStyle=grad;g.fillRect(0,0,1100,640);
 g.save();g.translate(235,305);g.rotate(reduced?0:t*.09);
 for(let j=0;j<49;j++){
  g.rotate(2*Math.PI/49);g.fillStyle=j%3?'#190303b9':'#ffdb733d';
  g.beginPath();g.moveTo(0,0);g.lineTo(1120,-28);g.lineTo(1120,24);g.fill()
 }
 g.restore();
 const inPos=reduced?1:ease((t-.14)/.16);
 // Reuse the battle rig, including neck, undersuit, sleeves and waist.
 g.save();g.translate(224-305*(1-inPos),525);
 const zoom=reduced?1.55:1.48+.11*t;
 g.scale(zoom,zoom);
 drawPortrait();
 g.restore();
 g.translate(795+(1-inPos)*280,293);g.scale(dir,1);g.rotate(-.066*dir);
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 function label(txt,y,sz,max,color){
  g.save();g.translate(0,y);g.transform(1,0,-.12,1,0,0);
  g.font=sz+'px "Dela Gothic One",sans-serif';
  g.strokeStyle=ink;g.lineWidth=sz*.16;g.strokeText(txt,5,7,max);g.strokeText(txt,0,0,max);
  g.fillStyle=color;g.fillText(txt,0,0,max);g.restore()
 }
 g.fillStyle=ink;g.fillRect(-198,-195,396,61);
 g.font='37px "Dela Gothic One",sans-serif';g.fillStyle='#ffdf94';
 g.fillText(f.name?.trim()||names[head],0,-166,370);
 label('必殺！',-55,123,484,'#ffde47');
 const chars=Array.from(e.title);
 if(chars.length<=6)label(e.title,86,103,524,'#fff7d9');
 else{
  const n=Math.ceil(chars.length/2);
  label(chars.slice(0,n).join(''),55,83,510,'#fff7d9');
  label(chars.slice(n).join(''),144,83,510,'#fff7d9')
 }
 g.restore()
}
