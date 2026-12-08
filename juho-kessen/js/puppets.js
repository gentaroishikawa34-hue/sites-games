// Horizontal texture strips allow a mane or a wing to move while the feet stay planted.
const portraits=[...document.querySelectorAll('.beast img')];
const rigs=portraits.map(img=>{
 const canvas=document.createElement('canvas');canvas.className='puppet';canvas.setAttribute('aria-hidden','true');
 img.after(canvas);return {img,canvas,ctx:canvas.getContext('2d'),party:img.closest('.party'),source:''};
});
const speeds=[1.6,.92,2.4,1.1,2.1];
function paint(rig,time){
 const {img,canvas,ctx,party}=rig;
 if(!img.complete||!img.naturalWidth||!ctx){canvas.hidden=true;img.style.opacity='';return}
 const type=Number(party.dataset.type??(party.classList.contains('foe')?0:2)),key=img.currentSrc;
 if(rig.source!==key){
  rig.source=key;canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
 }
 const w=canvas.width,h=canvas.height,t=time*speeds[type]+(party.classList.contains('foe')?2:0);
 ctx.clearRect(0,0,w,h);
 const bands=26;
 for(let i=0;i<bands;i++){
  const y=Math.floor(h*i/bands),next=Math.floor(h*(i+1)/bands),u=i/bands;
  let shift=0,spread=0;
  switch(type){
   case 0:spread=Math.sin(t)*9*(1-u)**2;shift=Math.sin(t)*3*(1-u);break;
   case 1:shift=Math.sin(t)*1.5*(1-u);break;
   case 2:shift=Math.sin(t+u*9)*4*(1-u);break;
   case 3:shift=Math.sin(t+u*6)*9*u;spread=Math.sin(t-u*5)*4;break;
   case 4:spread=Math.sin(t)*12*(1-u);shift=Math.cos(t+u*5)*4;break;
  }
  ctx.drawImage(img,0,y,w,next-y,-spread+shift,y,w+spread*2,next-y);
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
  const still=settings.reduce||settings.simple||document.hidden;
  for(const rig of rigs){rig.canvas.hidden=true;rig.img.style.opacity=''}
  if(!still)frame=requestAnimationFrame(draw);
 }
 document.addEventListener('visibilitychange',configure);configure();return configure;
}
