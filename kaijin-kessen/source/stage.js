import {camera,effects,film,caption,labFX,eye,retreat,blastTime} from './serial.js'
import {special} from './special.js'
import {poster} from './title.js';
import {cutin} from './cutin.js';
import {paintHit} from './impact.js';
import {detonate} from './blast.js';
import {part} from './parts.js';
export const sheets={justice:'assets/justice.webp',arenas:'assets/arenas.webp',trio:"assets/trio.webp",hideout:'assets/hideout.webp',quarry:'assets/quarry.webp',gear:'assets/gear.webp',suit:'assets/suit.webp',base:'assets/base.webp',right:'assets/right.webp'};
const images={};
const blast=new Image();blast.onload=()=>{images.blast=blast};blast.src=window.embedded?.['assets/blast.webp']||'assets/blast.webp';
const cuffs=[[90,24,83],[85,23,80],[106,22,84],[95,22,84],[89,24,86],[82,34,79],[84,33,77],[96,34,76]];
const atlas={
 head:['suit',[22,34,416,294],[482,7,279,326],[808,35,360,296],[1228,3,314,330],[1602,47,352,284]],
 body:['suit',[12,410,378,346],[405,404,377,352],[790,404,375,352],[1172,407,407,349],[1586,408,384,349]],
 left:['gear',[18,83,385,183],[425,92,373,183],[819,96,393,159],[1235,43,372,240],[1638,89,321,173]],
 leg:['gear',[72,389,301,369],[473,389,289,370],[844,387,320,368],[1240,386,308,365],[1643,389,294,363]],
 right:['right',[12,265,446,181],[461,234,391,236],[858,276,450,160],[1310,238,410,231],[1733,276,429,167]],
 base:['base',[48,168,669,484],[806,36,261,659],[1276,30,344,669],[1736,260,396,273]]
};
// Shoulder sockets in local coordinates of the 181 x 161 chest plate.
// Visible sleeve opening, then the shoulder tucked behind the far edge.
const sockets=[
 [-63,-99,57,-105],[-63,-98,55,-105],[-57,-95,52,-103],
 [-54,-96,54,-103],[-58,-96,55,-103]
];
const sizes={head:[[181,129,10],[136,152,5],[183,148,33],[151,153,3],[162,130,10]],
 left:[[159,.62],[163,.55],[169,.61],[151,.62],[137,.55]],
 right:[[164,.53],[144,.54],[173,.52],[162,.55],[148,.50]]};
export async function load(progress){
 let completed=0;
 await Promise.all(Object.entries(sheets).map(async([key,path])=>{
 
 const im=new Image();
 await new Promise((ok,fail)=>{
  im.onload=ok;im.onerror=()=>fail(Error(path));im.src=window.embedded?.[path]||path;
 });
 if(key==='arenas'){
  const w=Math.floor(im.width/2),h=Math.floor(im.height/2)
  for(const [j,id] of ['dam','tunnel','roof','boss'].entries()){
   const plate=document.createElement('canvas')
   plate.width=w-6;plate.height=h-6
   plate.getContext('2d').drawImage(im,(j%2)*w+3,Math.floor(j/2)*h+3,w-6,h-6,0,0,w-6,h-6)
   soften(id,plate)
  }
 }
 // Soften the backdrop once while retaining texture at the fighters' feet.
 function soften(key,im){

  const far=document.createElement('canvas'),back=document.createElement('canvas')
  far.width=250;far.height=Math.round(far.width*640/1100);back.width=1100;back.height=640
  far.getContext('2d').drawImage(im,0,0,far.width,far.height)
  const ctx=back.getContext('2d')
  ctx.drawImage(far,0,0,1100,640)
  const fade=ctx.createLinearGradient(0,375,0,610)
  fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000d')
  ctx.globalCompositeOperation='destination-out';ctx.fillStyle=fade;ctx.fillRect(0,0,1100,640)
  ctx.globalCompositeOperation='destination-over';ctx.drawImage(im,0,0,1100,640)
  ctx.globalCompositeOperation='source-over';ctx.fillStyle=key==='hideout'?'rgba(6,10,17,.29)':'rgba(20,24,32,.16)';ctx.fillRect(0,0,1100,640)
  images[key]=back
 }
 if(key==='quarry'||key==='hideout')soften(key,im)
 else if(key!=='arenas')images[key]=im;
 progress(++completed,Object.keys(sheets).length);
 }))
}
const cache={};
const extra={
 head:[[14,19,316,310],[362,29,315,304],[709,8,278,327]],
 body:[[8,352,322,339],[346,353,324,340],[685,351,322,339]],
 right:[[5,735,323,169],[337,750,339,141],[679,730,336,165]],
 left:[[4,971,333,169],[348,959,306,184],[677,966,333,181]],
 leg:[[42,1199,276,319],[378,1199,265,319],[705,1198,291,313]]
}
sockets.push([-63,-102,56,-109],[-62,-105,58,-110],[-61,-100,57,-106])
sizes.head.push([148,139,13],[156,151,11],[129,148,10])
sizes.right.push([155,.50],[178,.52],[156,.57])
sizes.left.push([152,.48],[132,.53],[134,.50])
extra.head.push([40,2,484,444])
extra.body.push([637,2,389,455])
extra.right.push([1122,138,545,210])
extra.left.push([13,585,539,226])
extra.leg.push([702,470,338,463])
cuffs.push([101,32,98])
sockets.push([-62,-102,55,-108])
sizes.head.push([159,147,11])
sizes.right.push([148,.54])
sizes.left.push([142,.52])
function sprite(s,i){
 const key=s+i;
 if(cache[key])return cache[key];
 const [x,y,w,h]=i>=5?extra[s][i-5]:atlas[s][i+1],c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');g.drawImage(images[i===8?'justice':i>=5?'trio':atlas[s][0]],x,y,w,h,0,0,w,h);
 // Suppress low-alpha matte noise around the cutouts.
 const px=g.getImageData(0,0,w,h),d=px.data;
 for(let j=3;j<d.length;j+=4) d[j]=Math.min(255,Math.max(0,(d[j]-35)*1.22));
 // Discard the opening and the rear lip. Keep the rivets and a soft front edge.
 if(s==='leg'){
  const [cx,depth,radius]=cuffs[i];
  for(let y=0;y<62;y++)for(let x=0;x<w;x++){
   const u=Math.min(1,Math.abs(x-cx)/radius);
   const edge=depth-10*u*u+10*ease(u,.8,1);
   const j=(y*w+x)*4;
   d[j+3]*=ease(y,edge-3,edge+3);
   const shade=.7+.3*ease(y,edge,edge+16);
   for(let k=0;k<3;k++)d[j+k]*=shade;
  }
 }
 g.putImageData(px,0,0);return cache[key]=c
}
export function thumb(c,p){
 const pic=sprite(p.slot,p.index),z=Math.min(146/pic.width,110/pic.height);
 const g=c.getContext('2d');g.drawImage(pic,76-pic.width*z/2,56-pic.height*z/2,pic.width*z,pic.height*z);
}
const mix=(a,b,p)=>a+(b-a)*p;
function ease(t,a=0,b=1){let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
const motions={
 drill:[.42,0,0],smash:[-1.34,.11,1],thrust:[.29,-.04,0],rake:[-1.19,.24,1],gun:[.25,0,0],
 pinch:[.42,-.07,0],slice:[-1.3,.22,1],punch:[.53,.01,0]
};
import {contact,stepPhase} from './choreography.js';
const isAttack=e=>['attack','critical','finisher','evade'].includes(e?.kind);
const gaps=[519,594,646];
export function draw(canvas,fs,e,t,now,previous,loser,impact,solo=null,lab=false,fit=-1,venue='quarry'){
 const g=canvas.getContext('2d');const ratio=canvas.width/1100;g.setTransform(ratio,0,0,ratio,0,0);
 const attack=isAttack(e),actor=e?.actor??0,miss=e?.kind==='evade',heavy=['critical','finisher'].includes(e?.kind);
 const finisher=e?.kind==='finisher'
 const walk=stepPhase(e,t)
 const gap=mix(gaps[previous],gaps[e?.distance??previous],ease(walk,0,.96))
 g.save()
 camera(g,e,t,gap,impact)
 g.drawImage(lab?images.hideout:images[venue],0,0,1100,640)
 if(finisher){
  g.save();g.fillStyle='rgba(14,6,24,'+(.46*ease(t,0,.16)*(1-ease(t,.56,.97)))+')'
  g.fillRect(0,0,1100,640);g.restore()
 }
 const swing=attack?part(fs[actor][e.slot]):null;
 const gun=swing?.motion==='gun',launch=gun?.32:contact;
 const prep=attack?ease(t,0,.22)*(1-ease(t,.23,launch)):0;
 // Weight travels ahead of the hand. The hand retracts before the rear foot.
 const oldReach=ease(.22,.21,launch);
 const release=(from,to)=>t<=.22?ease(t,.21,launch):mix(oldReach,1,ease(t,from,to));
 const reach=attack?release(.255,launch)*(1-ease(t,heavy?.61:.56,.94)):0;
 const drive=attack?release(.22,gun?launch:.44)*(1-ease(t,.6,.99)):0;
 const hit=attack&&!miss?ease(t,contact,.565)*(1-ease(t,.60,.97)):0;
 const dodge=miss?ease(t,.2,.45)*(1-ease(t,.56,.98)):0;
 const step=Math.sin(Math.PI*walk);
 let muzzle;
 function player(f,i,portrait=false){
 const own=i===actor,dir=i?-1:1,side=j=>part(f[j]).index;
 if(loser===i||e?.kind==='episode')return
 if(e?.kind==='arrival'&&(i>actor||i===actor&&t<.25))return
 const defeated=e?.kind==='ko'&&e.hp[i]===0;
 if(defeated&&blastTime(t)>=.18)return;
 const kick=finisher&&own&&f.hero&&!portrait
 const triumph=e?.kind==='hero'&&i===1?ease(t,.63,.71):loser===1-i?1:e?.kind==='ko'&&e.hp[i]>0?ease(t,.68,.86):0;
 const stagger=defeated?retreat(t):0;
 const fall=defeated?.21*ease(blastTime(t),0,.18):0;
 const a=own?reach:0,p=own?prep:0,h=own?0:hit,d=own?0:dodge;
 const gunKick=gun&&own?hit:0;
 const bob=Math.sin((defeated?0:now)/370+i*2.7)*2.3;
 const armed=own&&attack&&!kick?e.slot:null;
 const rear=armed==='right',weapon=armed?sizes[armed][swing.index][0]:0;
 const move=gun&&!kick?0:Math.max(0,gap-weapon-237+5*ease(t,.22,.4));
 const weight=own?drive:0;
 const stride=move*weight,base=550-dir*(gap/2+85*stagger);
 const x=base+dir*(stride-20*p-32*h-21*d-11*gunKick);
 const ground=582,hip=350+103*fall+13*p+7*weight+12*h+47*d+bob-14*step;
 const tilt=-.09*triumph-.24*stagger+.33*fall+.12*weight-.13*p-(heavy?.34:.26)*h-.29*d-.08*gunKick;
 const put=(s,j,x,y,w,h)=>g.drawImage(sprite(s,j),x,y,w,h);
 function link(index,ax,ay,bx,by,w,extra){
  g.save();g.translate(ax,ay);g.rotate(Math.atan2(ay-by,ax-bx)+Math.PI/2);
  put('base',index,-w*.5,-extra,w,Math.hypot(bx-ax,by-ay)+extra*2);g.restore()
 }
 if(!portrait){
 g.save();g.translate(base+dir*stride,ground);
 const shade=g.createRadialGradient(0,0,2,0,0,207);shade.addColorStop(0,'#180e0a8f');shade.addColorStop(1,'#180e0a00');
 g.save();g.scale(1.24,.091);g.fillStyle=shade;g.fillRect(-210,-210,420,420);g.restore();g.restore();
 }
 g.save();
 if(portrait)g.translate(0,20-hip);
 else{g.translate(x,kick?-142*weight:0);g.scale(dir,1)}
 const leg=side('leg');
 for(const front of [1,-1]){
  if(kick&&front===1){
   const kneeX=98+63*a,kneeY=hip+100-128*a
   link(2,26,hip+5,kneeX,kneeY,69,19)
   g.save();g.translate(kneeX,kneeY);g.rotate(-1.32*a)
   put('leg',leg,-32,-9,109,137)
   const foot=g.getTransform().transformPoint({x:39,y:118})
   muzzle=[foot.x/ratio,foot.y/ratio];g.restore();continue
  }
  const stepping=armed&&!gun;
  let lift=Math.max(0,front*Math.sin(walk*2*Math.PI))*38+(stepping?Math.max(0,front*Math.sin(t*2*Math.PI))*26:0);
  let plant=0;
  if(stepping&&t>.22){
   // Land heel first, settle the trailing foot, then retreat to guard.
   const landing=ease(t,.22,.42),retreat=ease(t,.6,.99);
   lift=front===1?26*Math.sin(.44*Math.PI)*(1-landing)+18*Math.sin(Math.PI*retreat)
                 :16*Math.sin(Math.PI*ease(t,.23,.56))+22*Math.sin(Math.PI*ease(t,.56,.92));
   plant=front*(21*Math.sin(Math.PI*landing)+13*Math.sin(Math.PI*retreat));
  }
  if(defeated)lift+=Math.max(0,front*Math.sin(stagger*6.283))*27
  const kneel=front===-1?fall:0;
  const kx=plant+front*(91+10*weight+12*d)+4+14*p+15*h+fall*(front===1?33:81),ky=ground-123-lift+(front===1?-6:0)+kneel*86;
  g.save();g.translate(kx+front*39-62*kneel,ground-7+(front===1?-6:0));g.scale(1,.155);
  const foot=g.createRadialGradient(0,0,3,0,0,103);foot.addColorStop(0,'#160c07cc');foot.addColorStop(.5,'#170d0996');foot.addColorStop(1,'#140c0600');
  g.fillStyle=foot;g.globalAlpha=1-lift/52;g.fillRect(-106,-106,212,212);g.restore();
  link(2,front*26,hip+5,kx,ky+4,69,19);
  g.save();g.translate(kx,ky);g.rotate(1.39*kneel);g.scale(front,1);g.transform(1,0,front===1?.047:.26,1,0,0);
  // A fitted cloth knee fills the opening during flexion and walking.
  const boot=sprite('leg',leg),[center,depth,radius]=cuffs[leg];
  const scale=109/boot.width,half=radius*scale-1.4;
  g.save();g.beginPath();g.ellipse(-2,0,half-2,19,0,0,Math.PI*2);g.clip();
  const trouser=sprite('base',2);
  g.drawImage(trouser,58,392,185,182,-half,-19,half*2,39);
  const fold=g.createLinearGradient(0,-14,0,4);
  fold.addColorStop(0,'#110b0800');fold.addColorStop(1,'#080602e0');
  g.fillStyle=fold;g.fillRect(-half,-14,2*half,26);g.restore();
  g.drawImage(boot,-center*scale,-depth*137/boot.height,109,137);g.restore()
 }
 put('base',0,-60,hip-26,120,81);
 g.save();g.translate(0,hip-20);g.rotate(tilt);
 put('base',3,-53,-122,106,136);put('base',3,-35,-176,73,75);
 // Keep the sleeve anchored even when the fist crosses the chest.
 function arm(slot){
  const front=slot==='left',engaged=armed===slot;
  const j=side(slot),[length,cy]=sizes[slot][j];
  const pic=sprite(slot,j),height=length*pic.height/pic.width;
  const [nx,ny,fx,fy]=sockets[side('body')];
  const sx=front?fx:nx,sy=front?fy:ny;
  let ex=front?119:-135,ey=front?-66:-46,angle=front?-.29:1.09;
  const [wind,finish,arc]=motions[part(f[slot]).motion];
  if(engaged){
    ex=mix(mix(ex,front?77:-153,p),180,a);
    ey=mix(mix(ey,arc?-111:-42,p),-122-finish*length+(-17+finish*12)*ease(t,.22,launch),a);
    angle=mix(mix(angle,wind,p),finish-tilt,a);
    if(arc){
      const sweep=Math.sin(Math.PI*a);
      angle+=(t<contact?-.68:.39)*sweep;
      if(t>contact)ey+=29*sweep
    }
  }else{
    ex-=front?(rear?62:0)*a:12*a;ey+=front?58*a:-10*a;
    angle+=front?1.43*a:.48*a;
  }
  if(triumph){
   // The inner arm punches skyward while the outer hand braces at the hip.
   ex=mix(ex,front?158:-125,triumph)
   ey=mix(ey,front?-192:-61,triumph)
   angle=mix(angle,front?-.93:1.43,triumph)
  }
  if(defeated){
   ex=mix(ex,front?148:-151,stagger);ey=mix(ey,-144,stagger)
   angle=mix(angle,front?-.41:-2.71,stagger)
  }
  angle=mix(angle,1.14,fall);angle+=.025*bob+(engaged?-.025*bob:0)+h*.55;
  if(portrait){
   const raised=e.slot===slot;
   ex=front?99:-105;ey=raised?-42:-25;
   angle=raised?(front?-.76:-.49):(front?.83:1.06);
  }
  // Fill the tall oval behind the moving upper arm with the rounded suit shoulder.
  if(!front){
   g.save();g.translate(sx,sy);g.rotate(-.2);
   g.beginPath();g.ellipse(0,0,19,33,0,0,Math.PI*2);g.clip();
   g.drawImage(sprite('base',1),30,69,195,280,-21,-34,42,68);
   g.restore()
  }
  link(1,sx,sy,ex,ey,51,22);
  g.save();g.translate(ex,ey);g.rotate(angle);
  if(engaged&&swing.motion==='drill')g.scale(1,1+.06*Math.sin(now*.068)*a);
  g.drawImage(pic,-12,-cy*height,length,height);
  if(engaged&&(gun||finisher)){
    const pt=g.getTransform().transformPoint({x:length-14,y:0});muzzle=[pt.x/ratio,pt.y/ratio]
  }
  g.restore()
 }
 arm('left');
 put('body',side('body'),-93,-154,181,161);
 const [w,hh,offset]=sizes.head[side('head')];
 // Pivot around the neck socket, not the center of the long antennae.
 const mantis=side('head')===2;
 const joint=mantis?5:offset+8*a;
 g.save();g.translate(joint,mantis?-136:-131+bob*.5);
 g.rotate(-tilt*.58+.06*p-.13*h+.27*fall);
 put('head',side('head'),-w/2+(mantis?offset-joint:0),-hh+6,w,hh);
 if(fit>=0&&fit<=1){
  g.translate(mantis?offset-joint:0,0);eye(g,side('head'),w,hh,fit)
 }
 g.restore();
 arm('right');
 g.restore();g.restore()
 }
 if(solo!==null){
  g.save();g.translate((solo?-1:1)*gap/2,0);player(fs[solo],solo);g.restore()
 }else if(e?.kind==='hero'){
  g.save()
  g.textAlign='center';g.lineJoin='round'
  function title(str,x,y,size,color,width){
   g.font=size+'px "Dela Gothic One",sans-serif'
   g.lineWidth=11;g.strokeStyle='#100b07';g.strokeText(str,x,y,width)
   g.fillStyle=color;g.fillText(str,x,y,width)
  }
  if(t<.5){
   g.fillStyle='#011511ec';g.fillRect(0,0,1100,640)
   const z=830+250*t
   g.save();g.translate(546,236);g.scale(-1,1)
   g.globalAlpha=.16+.84*ease(t,.02,.25)
   g.drawImage(sprite('head',8),-z/2,-z*.46,z,z*.92)
   g.restore()
   g.globalCompositeOperation='lighter'
   const glint=g.createRadialGradient(437,222,0,437,222,192)
   glint.addColorStop(0,'#ffb731');glint.addColorStop(1,'#e34d0000')
   g.fillStyle=glint;g.globalAlpha=Math.sin(Math.PI*t*2)
   g.fillRect(200,0,470,460);g.fillRect(0,219,1100,5)
   g.globalCompositeOperation='source-over';g.globalAlpha=1
   g.fillStyle='#030707';g.fillRect(0,0,1100,42);g.fillRect(0,507,1100,133)
   title(e.text,550,590,51,'#fff6df',1030)
  }else{
   const drop=Math.min(1,(t-.5)/.145),u=ease(t,.645,.83)
   player(fs[0],0)
   g.save();g.translate(165*(1-drop),-620*(1-drop*drop)+24*Math.sin(Math.PI*u))
   player(fs[1],1);g.restore()
   if(t<.68)title('トォゥ！',481,254,112,'#ffdf75',605)
   if(t>=.645){
    g.save();g.translate(847,566);g.globalAlpha=1-u
    for(let j=0;j<46;j++){
     g.rotate(2.4);g.fillStyle=j%2?'#fff9be':'#ffa421'
     g.fillRect(20+u*(230+j*9),0,135*(1-u),3+j%6)
    }
    g.restore()
   }
   if(t>.68){
    g.globalAlpha=ease(t,.68,.72)*(1-ease(t,.94,1))
    g.fillStyle='#021a16d4';g.fillRect(0,366,636,173)
    g.fillStyle='#ebb855';g.fillRect(0,536,636,4)
    title('正 義 の ヒ ー ロ ー',318,411,32,'#ffdb78',575)
    title('バッタ男',318,515,105,'#fffbec',575)
   }
  }
  g.restore()
 }else{player(fs[1-actor],1-actor);player(fs[actor],actor)}
 effects(g,e,t,gap,impact,images.blast)
 if(lab&&fit>=0)labFX(g,images.blast,fit,solo)
 if(e?.kind==='ko')for(const i of [0,1]){
   if(e.hp[i]===0)detonate(g,550+(i?1:-1)*(gap/2+85*retreat(t)),blastTime(t),images.blast);
 }
 if(finisher&&muzzle)special(g,swing,actor,t,muzzle,550+(actor?-1:1)*(gap/2-49),220)
 if(!finisher&&gun&&t>=.31&&t<.53&&muzzle){
 const end=550+(actor?-1:1)*(gap/2-49+(miss?240:0)),u=ease(t,.31,contact);
 const [x,y]=muzzle;
 g.save();g.lineCap='round';g.globalCompositeOperation='lighter';
 for(const width of [17,5]){
 g.strokeStyle=width===17?'#ee6116a0':'#fff2be';g.lineWidth=width;
 g.beginPath();g.moveTo(mix(x,end,ease(t,.37,.53)),mix(y,220,ease(t,.37,.53)));g.lineTo(mix(x,end,u),mix(y,220,u));g.stroke()
 }g.restore()
 }

 g.restore()
 film(g,now,impact,e,t)
 caption(g,e,t)
 if(e?.kind==='ultimate')cutin(g,fs[actor],e,t,()=>player(fs[actor],actor,true));
 if(impact){
  const dir=impact.event.actor?-1:1;
  paintHit(g,550+dir*(gaps[impact.event.distance]/2-49),220,dir,impact.event,impact.u)
 }
}
export const showPoster=canvas=>poster(canvas,sprite)
