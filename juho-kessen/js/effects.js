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
function point(side){const b=parties[side].querySelector('.beast').getBoundingClientRect();return [b.x+b.width*.5,b.y+b.height*.57]}
function ring(x,y,r,color,t){
 ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.save();ctx.translate(x,y);ctx.rotate(t);
 for(const scale of [1,.92,.72]){ctx.beginPath();ctx.arc(0,0,r*scale,0,Math.PI*2);ctx.stroke()}
 for(let j=0;j<2;j++){ctx.beginPath();for(let i=0;i<4;i++){const ang=(i*2+j)*Math.PI/3;ctx.lineTo(Math.cos(ang)*r*.9,Math.sin(ang)*r*.9)}ctx.stroke()}
 for(let j=0;j<24;j++){ctx.rotate(Math.PI/12);ctx.fillRect(r*.95,0,2,2)}ctx.restore();
}
export function wait(ms,token=sequence){return new Promise(resolve=>{
 if(token!==sequence||settings.skip){resolve();return}
 const done=()=>{clearTimeout(timer);if(finish===done)finish=null;resolve()},timer=setTimeout(done,settings.simple?Math.min(ms,180):ms);finish=done;
})}
export function token(){return sequence}
export async function burst(id,side,level,hits=1,stamp=sequence){
 if(settings.skip||stamp!==sequence)return;
 const w=world.clientWidth,h=world.clientHeight,dpr=settings.simple?1:Math.min(devicePixelRatio,1.5);
 canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 const src=point(side),target=point([0,1,2,3,7,9].includes(id)?1-side:side),color=palette[id]||'#ffe7ae';
 const radius=Math.min(w,h)*.15,duration=settings.simple?180:({strong:1150,grand:1800,curse:950,finish:1900}[level]||680);
 if(!settings.reduce&&!settings.simple&&level==='grand')world.classList.add('charging');
 const start=performance.now();
 await new Promise(resolve=>{
 function frame(now){
  ctx.clearRect(0,0,w,h);
  if(stamp!==sequence||settings.skip){resolve();return}
  let t=Math.min(1,(now-start)/duration),p=Math.min(1,t*1.7),fade=Math.sin(Math.PI*t)**.45;
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fade*(settings.reduce?.52:1);ctx.fillStyle=color;ctx.strokeStyle=color;
  ctx.shadowColor=color;ctx.shadowBlur=settings.simple?0:10;
  const [x,y]=target;
  if([0,1,2,3,9].includes(id)){
   const count=id===3?hits:1;
   for(let k=0;k<count;k++){
    const q=Math.max(0,Math.min(1,t*(1.6+count*.2)-k*.2)),end=[src[0]+(x-src[0])*q,src[1]+(y-src[1])*q-Math.sin(q*Math.PI)*radius*(k*.35+.12)];
    ctx.lineWidth=id===1?radius*.24:id===2?3:5;
    let tail=id===1||id===2?0:Math.max(0,q-.27);
    ctx.beginPath();ctx.moveTo(src[0]+(x-src[0])*tail,src[1]+(y-src[1])*tail);ctx.lineTo(...end);ctx.stroke();
    ctx.beginPath();ctx.arc(...end,Math.max(3,radius*(id===1?.2:.08)),0,7);ctx.fill();
   }
   ring(...src,radius*(.45+.3*Math.sin(t*3)),color,t*2);
  }else if(id===10||id===7){
   for(let k=0;k<6;k++){ctx.beginPath();ctx.moveTo(x,y);for(let j=1;j<6;j++){const a=k*1.05+Math.sin(j*13+Math.floor(t*8))*.21;ctx.lineTo(x+Math.cos(a)*j*radius*.35,y+Math.sin(a)*j*radius*.35)}ctx.stroke()}
  }else{ring(x,y,radius*(.55+.65*p),color,t*2);if(id===5||id===8){ctx.beginPath();ctx.ellipse(x,y,radius*.9,radius*1.35,0,0,7);ctx.stroke()}}
  const count=settings.simple?12:level==='grand'?85:40;
  for(let j=0;j<count;j++){
   const a=j*2.39996,r=radius*((j*19%37)/37+.24)*(id===11?1-t:t)*1.6;
   const xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r-(id===4?t*radius:0);
   ctx.fillRect(xx,yy,1.5+j%3,1+j%2);
  }
  ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';
  if(t<1)requestAnimationFrame(frame);else{ctx.clearRect(0,0,w,h);resolve()}
 }requestAnimationFrame(frame);
 });world.classList.remove('charging');
}
export function shake(){if(!settings.reduce&&!settings.simple&&!settings.skip){world.classList.remove('shake');void world.offsetWidth;world.classList.add('shake')}}
