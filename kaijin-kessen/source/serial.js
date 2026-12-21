import {part} from './parts.js'
export const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
export const clamp=x=>Math.max(0,Math.min(1,x))
export function ramp(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const rand=n=>Math.abs(Math.sin(n*43.712+1.65)*44751)%1
// Keep the smoke and zoom at their original speed. Hold the fully visible caption.
const baseMS={episode:1450,arrival:1550,danger:690}
export const captionMS={episode:2450,arrival:2800,danger:1900}
export function captionPhase(kind,ms){
 const base=baseMS[kind],hold=captionMS[kind]-base
 return clamp((ms-Math.min(hold,Math.max(0,ms-base*.7)))/base)
}
export function episode(n,name,f,rank,boss){
 const weapon=part(f[n%2?'right':'left']).name
 const title=boss?'昇格決戦！　'+name+'の挑戦状':[
  '死闘！　'+name+'の罠','恐怖！　'+weapon+'の怪人','襲来！　'+name,'激突！　'+rank+'級の刺客','危うし！　必殺の'+weapon
 ][(n+part(f.head).index)%5]
 return {kind:'episode',number:n,text:title,actor:0,distance:1}
}
export function sequence(events,versus,max,chapter){
 const out=[chapter,...versus.map((text,actor)=>({kind:'arrival',text,actor,distance:1})),
  {kind:'opening',actor:0,distance:1,versus,text:versus.join(' VS ')}]
 const seen=[false,false]
 for(const e of events){
  out.push(e)
  if(e.kind==='ko')break
  if(!e.hp||e.hp.some(x=>x<=0)||!['attack','critical','finisher','cost'].includes(e.kind))continue
  const i=e.kind==='cost'?e.actor:1-e.actor
  if(!seen[i]&&e.hp[i]<=max[i]*.2){
   seen[i]=true
   out.push({kind:'danger',actor:i,distance:e.distance,text:versus[i]+'、絶体絶命！'})
  }
 }
 return out
}
export const prelude=k=>['episode','arrival','hero','opening'].includes(k)
export const blastTime=t=>clamp((t-.43)/.57)
export const retreat=t=>ramp(t,.09,.5)
export function camera(g,e,t,gap,impact){
 if(quiet||!e)return
 const dir=e.actor?-1:1,kind=e.kind
 let zoom=0,x=550,y=320,shake=0
 if(kind==='arrival'||kind==='danger'||kind==='ultimate'){
  zoom=kind==='arrival'?1.65*ramp(t,.37,.58)*(1-ramp(t,.85,1)):kind==='danger'?1.95*ramp(t,0,.23)*(1-ramp(t,.78,1)):1.8*ramp(t,0,.14)
  x=550-dir*(gap/2-15);y=139
 }else if(kind==='ko'){
  zoom=.32*(1-ramp(t,.28,.51));x=550+dir*gap/2;y=265
  shake=12*ramp(t,.46,.51)*(1-ramp(t,.51,.64))
 }else if(kind==='move'){
  zoom=.09*ramp(t,0,.55)*(e.advance?1:1-ramp(t,.6,1));x=550-dir*170
 }else if(['attack','critical','evade','finisher'].includes(kind)){
  zoom=(e.carry?.09:0)*(1-ramp(t,0,.24))+.075*ramp(t,0,.43)*(1-ramp(t,.6,1))
  x=550-dir*170+dir*300*ramp(t,.13,.46)
 }
 if(impact&&kind!=='ko'){
  const u=impact.u,big=impact.event.kind!=='attack'
  shake=(big?10:5)*(1-ramp(u,0,.36))
  if(big){zoom+=.25*(1-ramp(u,.08,.65));x=550+(impact.event.actor?-1:1)*205;y=235}
 }
 zoom+=shake/140
 const frame=Math.floor((impact?.u??t)*100)
 g.translate((rand(frame)-.5)*shake-x*zoom,(rand(frame+8)-.5)*shake-y*zoom)
 g.scale(1+zoom,1+zoom)
}
function cloud(g,atlas,x,y,r,a,rot,aspect=1,dark=false){
 if(!atlas?.naturalWidth||a<=0||r<=0)return
 g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha*=clamp(a)
 g.drawImage(atlas,dark?9:631,dark?616:615,dark?616:617,dark?618:630,-r,-r*aspect,2*r,2*r*aspect);g.restore()
}
export function smoke(g,atlas,x,t){
 for(let j=0;j<10;j++){
  const q=clamp((t-rand(j)*.095)/.8),k=j%2?1:-1
  cloud(g,atlas,x+k*(20+q*rand(j+11)*290),535-q*(370+rand(j)*610),ramp(q,0,.2)*(137+q*160),.95*(1-ramp(q,.37,.91)),k*q*.42,1.17)
 }
}
export function squib(g,atlas,x,y,t,big=true,fire=false){
 if(t<0||t>1)return
 const r=big?110:52
 cloud(g,atlas,x+32*t,y-102*t,r*(.18+t),.66*(1-t),.44*t)
 if(fire&&atlas?.naturalWidth&&t<.65){
  const size=88*Math.sin(Math.PI*t/.65)
  g.drawImage(atlas,9,10,601,586,x-size,y-size,size*2,size*2)
 }
 if(quiet)return
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter'
 for(let i=0;i<(big?25:9);i++){
  const a=rand(i)*6.28,s=r*(1+rand(i+6)*2)
  const u=t*(1.4+rand(i)*.6),v=Math.max(0,u-.105)
  if(u>1)continue
  g.globalAlpha=1-u;g.beginPath()
  for(const p of [v,u])g.lineTo(Math.cos(a)*p*s,Math.sin(a)*p*s+172*p*p-105*p)
  g.strokeStyle='#ff711b';g.lineWidth=5;g.stroke();g.strokeStyle='#ffffd4';g.lineWidth=2;g.stroke()
 }
 g.restore()
}
export function effects(g,e,t,gap,impact,atlas){
 const dir=e?.actor?-1:1,kind=e?.kind
 if(kind==='arrival')smoke(g,atlas,550-dir*gap/2,t)
 if(kind==='evade'&&t>.4){
  const q=(t-.4)/.6
  cloud(g,atlas,550+dir*(gap/2+135),530-80*q,150*Math.sqrt(q),.83*(1-q),-.3*dir,.64)
 }
 if(impact){
  const {event,u}=impact,x=550+(event.actor?-1:1)*(gap/2-18)
  squib(g,atlas,x,223,u,event.kind!=='attack')
  if(event.kind==='finisher'){
   squib(g,atlas,x-42,282,(u-.12)*1.4,true,true)
   squib(g,atlas,x+34,193,(u-.32)*1.5,true,true)
  }
 }
 if(kind==='ko')for(const i of [0,1])if(e.hp[i]===0){
  const x=550+(i?1:-1)*(gap/2+85*retreat(t))
  for(const [at,dx,dy] of [[.01,0,239],[.15,-39,207],[.26,47,252],[.35,0,311]]){
   squib(g,atlas,x+dx,dy,(t-at)*5,true,at>.1)
  }
  if(t>.66)cloud(g,atlas,x,320-340*(t-.66),187,.62*ramp(t,.66,.82),t*.3,1.15,true)
 }
}
export function caption(g,e,t){
 if(!e)return
 const chapter=e.kind==='episode'
 if(!chapter&&e.kind!=='arrival'&&e.kind!=='danger')return
 g.save()
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 function text(str,x,y,size,color,width){
  g.font=size+'px "Dela Gothic One",sans-serif';g.lineWidth=10;g.strokeStyle='#190b06'
  g.strokeText(str,x,y,width);g.fillStyle=color;g.fillText(str,x,y,width)
 }
 if(chapter){
  g.fillStyle='#140e0a8c';g.fillRect(0,0,1100,640)
  g.globalAlpha=ramp(t,0,.1)*(1-ramp(t,.86,1))
  text('第 '+e.number+' 話',550,203,48,'#ffcb6d',620)
  g.fillStyle='#f0a949';g.fillRect(409,254,282,4)
  text(e.text,550,350,82,'#fff6d0',1004)
 }else{
  g.globalAlpha=ramp(t,e.kind==='arrival'?.46:.1,.61)*(1-ramp(t,.87,1))
  text(e.text,550,516,76,'#fa4027',938)
 }
 g.restore()
}
let grain
export function film(g,now,impact,e,t){
 if(!quiet&&impact?.event.kind==='finisher'&&impact.u<.105){
  g.save();g.globalCompositeOperation='saturation';g.fillStyle='#888';g.fillRect(0,0,1100,640)
  g.globalCompositeOperation='difference';g.fillStyle='#fff';g.fillRect(0,0,1100,640);g.restore()
 }
 if(!grain){
  grain=document.createElement('canvas');grain.width=320;grain.height=200
  const c=grain.getContext('2d'),pixels=c.createImageData(320,200)
  for(let j=0;j<pixels.data.length;j+=4){pixels.data[j]=pixels.data[j+1]=pixels.data[j+2]=rand(j)*255;pixels.data[j+3]=255}
  c.putImageData(pixels,0,0)
 }
 const n=quiet?0:Math.floor(now/64)
 g.save();g.globalAlpha=.046;g.drawImage(grain,-rand(n)*120,-rand(n+1)*96,1230,740)
 g.fillStyle='#e4ab67';g.globalAlpha=.036;g.fillRect(0,0,1100,640)
 if(!quiet&&rand(n)<.06){g.fillStyle='#fffecc';g.globalAlpha=.18;g.fillRect(rand(n+72)*1100,45,1.4,466)}
 if(!quiet&&e?.kind==='ko'&&t>.47&&t<.55){g.globalAlpha=.36*Math.sin((t-.47)*39);g.fillStyle='#fff2c8';g.fillRect(0,0,1100,640)}
 g.restore()
}
export function labFX(g,atlas,t,side){
 if(t<0||t>1)return
 g.save();g.globalAlpha=1-ramp(t,.65,1)
 const wave=quiet?.4:.5+.5*Math.cos(t*11)
 for(const x of [54,1046]){
  let l=g.createRadialGradient(x,130,0,x,130,205)
  l.addColorStop(0,'#ff3519');l.addColorStop(1,'#ff000000')
  g.globalAlpha=(1-ramp(t,.55,1))*wave;g.fillStyle=l;g.fillRect(x-205,0,410,340)
 }
 g.restore()
 for(const k of [-1,1])cloud(g,atlas,550+k*(72+t*163),555-90*t,162*Math.sqrt(t),1-t,k*.1,.57)
 if(quiet||t>.63)return
 g.save();g.globalAlpha=Math.sin(Math.PI*t/.63)
 g.globalCompositeOperation='lighter'
 for(const k of [-1,1]){
  g.beginPath()
  for(let i=0;i<22;i++){
   const u=i/21
   g.lineTo(550+k*(145+45*Math.sin(u*3.14)+84*(rand(i+k*117+Math.floor(t*23))-0.5)),98+455*u)
  }
  g.strokeStyle='#398cfa';g.lineWidth=7;g.stroke();g.strokeStyle='#d5ffff';g.lineWidth=2;g.stroke()
 }
 g.restore()
}
export function eye(g,index,w,h,t){
 if(t<.28||t>1)return
 const points=[[.79,.33],[.54,.51],[.51,.43],[.55,.58],[.6,.37],[.71,.43],[.45,.47],[.65,.51],[.59,.46]]
 const [x,y]=points[index]
 g.save();g.translate(w*(x-.5),h*(y-1)+6)
 g.globalAlpha=Math.sin(Math.PI*(t-.28)/.72);g.globalCompositeOperation='lighter'
 const glow=g.createRadialGradient(0,0,1,0,0,32)
 glow.addColorStop(0,'#fffbe2');glow.addColorStop(.22,'#ff6b13');glow.addColorStop(1,'#ff250000')
 g.fillStyle=glow;g.fillRect(-32,-32,64,64);g.fillStyle='#ffe484';g.fillRect(-36,-1,72,2)
 g.restore()
}
