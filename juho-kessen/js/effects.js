import {elements,portal,spellMark} from './glyphs.js';
const canvas=document.querySelector('#fx'),ctx=canvas.getContext('2d'),world=document.querySelector('#world');
const parties=[...document.querySelectorAll('.party')];
const palette=['#9bd7ff','#ffd183','#ffeed6','#b8c9ff','#7fffc5','#96d9ff','#ffcc7e','#cc87fe','#a6fdff','#d9a0ff','#bc6af2'];
let settings,sequence=0,finish=null,ambient;
export function skip(){sequence++;finish?.();ctx.clearRect(0,0,canvas.width,canvas.height)}
export function configure(s){settings=s;document.body.classList.toggle('simple',s.simple);document.body.classList.toggle('reduced',s.reduce);ambient?.()}
export async function init(s){
 configure(s);
 try{
  const T=await import('../vendor/three.module.js'),el=document.querySelector('#stars');
  const renderer=new T.WebGLRenderer({canvas:el,alpha:true,antialias:false,powerPreference:'low-power'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.1,30);camera.position.z=6;
  const geo=new T.BufferGeometry(),positions=new Float32Array(135*3);
  for(let i=0;i<positions.length;i++)positions[i]=(Math.random()-.5)*(i%3===0?19:7);
  geo.setAttribute('position',new T.BufferAttribute(positions,3));
  const dust=new T.Points(geo,new T.PointsMaterial({color:0xd5bb88,size:.024,transparent:true,opacity:.85,blending:T.AdditiveBlending}));scene.add(dust);
  const resize=()=>{const w=world.clientWidth,h=world.clientHeight;renderer.setPixelRatio(settings.simple?1:Math.min(devicePixelRatio,1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.render(scene,camera)};
  new ResizeObserver(resize).observe(world);
  ambient=()=>{resize();geo.setDrawRange(0,settings.simple?32:135);renderer.setAnimationLoop(settings.simple||settings.reduce||document.hidden?null:(t)=>{dust.rotation.z=Math.sin(t/18000)*.09;dust.position.y=Math.sin(t/8000)*.2;renderer.render(scene,camera)})};ambient();document.addEventListener('visibilitychange',ambient);
 }catch{document.querySelector('#stars').hidden=true}
}
export function point(side){
 const img=parties[side].querySelector('.beast img'),box=img.getBoundingClientRect();
 const height=Math.min(box.height,box.width*(img.naturalHeight||1)/(img.naturalWidth||1));
 return [box.x+box.width*.5,box.bottom-height*.48];
}
function ring(x,y,r,color,t){
 ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.save();ctx.translate(x,y);ctx.rotate(t);
 for(const scale of [1,.92,.72]){ctx.beginPath();ctx.arc(0,0,r*scale,0,Math.PI*2);ctx.stroke()}
 for(let j=0;j<2;j++){ctx.beginPath();for(let i=0;i<4;i++){const ang=(i*2+j)*Math.PI/3;ctx.lineTo(Math.cos(ang)*r*.9,Math.sin(ang)*r*.9)}ctx.stroke()}
 for(let j=0;j<24;j++){ctx.rotate(Math.PI/12);ctx.fillRect(r*.95,0,2,2)}ctx.restore();
}
export function wait(ms,token=sequence){return new Promise(resolve=>{
 if(token!==sequence||settings.skip){resolve();return}
 const done=()=>{clearTimeout(timer);if(finish===done)finish=null;resolve()},timer=setTimeout(done,settings.simple?Math.min(ms,140):ms/(settings.fast?2:1));finish=done;
})}
export function token(){return sequence}
export async function burst(id,side,level,hits=1,stamp=sequence,onImpact=()=>{}){
 let landed=false;
 function impact(){if(!landed){landed=true;onImpact()}}
 if(settings.skip||stamp!==sequence){impact();return}
 const w=world.clientWidth,h=world.clientHeight,dpr=settings.simple?1:Math.min(devicePixelRatio,1.5);
 const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
 if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
 ctx.setTransform(dpr,0,0,dpr,0,0);
 const source=point(side),target=point([0,1,2,3,7,9].includes(id)?1-side:side);
 const radius=Math.min(w*.14,h*.18),duration=(settings.simple?160:({strong:900,grand:1050,curse:620,finish:1180,summon:990}[level]||420))/(settings.fast?2:1);
 const color=palette[id]||'#ffe7ae';
 const portals=id===11?parties.map((party,i)=>({type:Number(party.dataset.type),pos:point(i)})):[];
 if(!settings.reduce&&!settings.simple&&level==='grand')world.classList.add('charging');
 const start=performance.now();
 await new Promise(resolve=>{
  function frame(now){
   ctx.clearRect(0,0,w,h);
   if(stamp!==sequence||settings.skip){impact();resolve();return}
   const t=Math.min(1,(now-start)/duration),fade=Math.sin(Math.PI*t)**.45;
   if(t>=.61)impact();
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fade*(settings.reduce?.57:.94);
   ctx.shadowBlur=settings.simple?0:8;ctx.shadowColor=color;ctx.fillStyle=color;ctx.strokeStyle=color;
   if(id===11){
    for(const {type,pos} of portals){
     ctx.save();ctx.translate(...pos);ctx.scale(radius,radius);ctx.lineWidth=.019;
     ctx.strokeStyle=ctx.shadowColor=elements[type];portal(ctx,type,t);ctx.restore();
    }
   }else{
    ctx.save();ctx.translate(...target);ctx.scale(radius,radius);ctx.lineWidth=.022;
    if(id!==12)spellMark(ctx,id,t,hits,(source[0]-target[0])/radius,(source[1]-target[1])/radius);
    ctx.restore();
    const count=settings.simple?12:level==='grand'||id===12?64:27;
    for(let j=0;j<count;j++){
     const a=j*2.39996,r=radius*((j*19%37)/37+.24)*t*1.6;
     ctx.fillRect(target[0]+Math.cos(a)*r,target[1]+Math.sin(a)*r-(id===4?t*radius:0),1.4+j%3,1+j%2);
    }
    if(id===1||id===2)ring(...source,radius*(.45+.3*Math.sin(t*3)),color,t*2);
   }
   ctx.restore();
   if(t<1)requestAnimationFrame(frame);else{ctx.clearRect(0,0,w,h);resolve()}
  }requestAnimationFrame(frame);
 });world.classList.remove('charging');
}
export function shake(){if(!settings.reduce&&!settings.simple&&!settings.skip&&!settings.noShake){world.classList.remove('shake');void world.offsetWidth;world.classList.add('shake')}}
