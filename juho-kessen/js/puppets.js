// Horizontal texture strips allow a mane or a wing to move while the feet stay planted.
const portraits=[...document.querySelectorAll('.beast img')];
const rigs=portraits.map(img=>{
 const canvas=document.createElement('canvas');canvas.className='puppet';canvas.setAttribute('aria-hidden','true');
 img.after(canvas);return {img,canvas,ctx:canvas.getContext('2d'),party:img.closest('.party'),source:''};
});
const speeds=[1.6,.92,2.4,1.1,2.1];
// Joint pivots and masks in a normalized 100x100 portrait.
const joints=[
 [[39,47,3,'M0 0H61L57 23 48 35 44 47 30 45 11 62 0 64Z'],[64,41,2,'M61 0H100V52L72 47 61 37Z']],
 [[27,32,1.8,'M0 20L25 19 36 40 34 61 0 61Z'],[70,39,-2,'M67 30H100V62L73 56Z']],
 [[31,53,4,'M0 18H29L37 45 24 62 0 75Z'],[69,42,2,'M66 6H100V61L75 52Z']],
 [[56,46,3,'M0 3L52 18 61 45 40 67 0 78Z'],[69,42,-3,'M71 34L100 21V57L68 49Z']],
 [[53,48,4,'M0 0H59L57 31 65 47 48 55 26 49 0 49Z'],[68,45,-3,'M62 0H100L92 31 73 40 67 49 60 38Z'],[48,59,3,'M0 54L45 58 57 64 40 100H0Z']]
];
function layers(img,w,h,type){
 const parts=joints[type].map(([x,y,angle,d])=>{
  const piece=document.createElement('canvas');piece.width=w;piece.height=h;
  const mask=piece.getContext('2d');mask.scale(w/100,h/100);
  mask.clip(new Path2D(d));mask.drawImage(img,0,0,100,100);
  return {piece,x:x*w/100,y:y*h/100,angle:angle*Math.PI/180};
 });
 const body=document.createElement('canvas');body.width=w;body.height=h;
 const base=body.getContext('2d');base.drawImage(img,0,0,w,h);
 base.globalCompositeOperation='destination-out';
 for(const part of parts)base.drawImage(part.piece,0,0);
 return {parts,body};
}
function paint(rig,time){
 const {img,canvas,ctx,party}=rig;
 if(!img.complete||!img.naturalWidth||!ctx){canvas.hidden=true;img.style.opacity='';return}
 const type=Number(party.dataset.type??(party.classList.contains('foe')?0:2)),key=img.currentSrc;
 if(rig.source!==key){
  rig.source=key;
  const k=Math.min(1,Math.max(1,img.clientWidth)*Math.min(devicePixelRatio,1.5)/img.naturalWidth);
  canvas.width=Math.ceil(img.naturalWidth*k);canvas.height=Math.ceil(img.naturalHeight*k);rig.layers=layers(img,canvas.width,canvas.height,type);
 }
 const w=canvas.width,h=canvas.height,t=time*speeds[type]+(party.classList.contains('foe')?2:0);
 ctx.clearRect(0,0,w,h);
 ctx.drawImage(rig.layers.body,0,0);
 const active=party.classList.contains('prepare')||party.classList.contains('release');
 for(const [i,{piece,x,y,angle}] of rig.layers.parts.entries()){
  ctx.save();ctx.translate(x,y);
  ctx.rotate(angle*(Math.sin(t+i*.45)*.68+(active?.65:0)));
  ctx.scale(1.015,1.015);ctx.drawImage(piece,-x,-y);ctx.restore();
 }
 ctx.globalCompositeOperation='source-atop';
 const glint=ctx.createLinearGradient(0,h,0,0);
 const stop=.15+.65*(1+Math.sin(t*.55))/2;
 glint.addColorStop(0,'transparent');glint.addColorStop(Math.max(0,stop-.14),'transparent');
 glint.addColorStop(stop,['#ff7d181c','#fff49f48','#c2efff28','#ad77ff35','#ffdb6138'][type]);
 glint.addColorStop(Math.min(1,stop+.16),'transparent');ctx.fillStyle=glint;ctx.fillRect(0,0,w,h);
 ctx.globalCompositeOperation='source-over';canvas.hidden=false;img.style.opacity='0';
}
export function animateCreatures(settings){
 let frame,last=0;
 function draw(now){
  if(now-last>32){for(const rig of rigs)paint(rig,now/1000);last=now}
  frame=requestAnimationFrame(draw);
 }
 function configure(){
  cancelAnimationFrame(frame);
  const still=['title','result'].includes(document.body.dataset.phase)||settings.reduce||settings.simple||document.hidden;
  for(const rig of rigs){rig.canvas.hidden=true;rig.img.style.opacity=''}
  if(!still)frame=requestAnimationFrame(draw);
 }
 new MutationObserver(configure).observe(document.body,{attributes:true,attributeFilter:['data-phase']});
 const observer=new ResizeObserver(()=>{for(const rig of rigs)rig.source=''});
 for(const rig of rigs)observer.observe(rig.img);
 document.addEventListener('visibilitychange',configure);configure();return configure;
}
