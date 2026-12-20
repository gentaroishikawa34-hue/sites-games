export const openingMS=2050,versusMS=openingMS
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>1-(1-clamp(x))**3
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
export function opening(canvas,names,ms){
 const ctx=canvas.getContext('2d'),ratio=canvas.width/1100
 ctx.save()
 ctx.setTransform(ratio,0,0,ratio,0,0)

 const shade=.24+.42*clamp((ms-versusMS+230)/230)
 ctx.fillStyle='rgba(10,6,4,'+shade+')'
 ctx.fillRect(0,0,1100,640)
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
 function ink(text,x,y,size,width,color){
  ctx.font=size+'px "Dela Gothic One",sans-serif'
  ctx.lineWidth=size*.125;ctx.strokeStyle='#170b06'
  ctx.strokeText(text,x,y+6,width);ctx.strokeText(text,x,y,width)
  ctx.fillStyle=color;ctx.fillText(text,x,y,width)
 }
 {
  const enter=reduced?1:ease(ms/240),exit=reduced?0:ease((ms-versusMS+165)/165)
  for(const side of [0,1]){
   ctx.save()
   const sign=side?1:-1
   ctx.translate(550+sign*(298+550*(1-enter+exit)),350)
   ctx.transform(1,0,-.22,1,0,0)
   ctx.fillStyle=side?'#084d54ed':'#a01c0ded'
   ctx.fillRect(-244,-89,488,178)
   ctx.fillStyle='#ffcf72'
   for(const y of [-89,84])ctx.fillRect(-244,y,488,5)
   ctx.transform(1,0,.12,1,0,0)
   const letters=Array.from(names[side]),n=Math.ceil(letters.length/2)
   if(letters.length<=7)ink(names[side],sign*12,-4,70,386,'#fff2d5')
   else{
    ink(letters.slice(0,n).join(''),sign*12,-38,55,386,'#fff2d5')
    ink(letters.slice(n).join(''),sign*12,29,55,386,'#fff2d5')
   }
   ctx.restore()
  }
  const pop=reduced?1:ease((ms-120)/190)*(1-exit)
  ctx.translate(550,350);ctx.transform(pop,0,-.15*pop,pop,0,0)
  if(pop>0)ink('VS',0,-8,145,152,'#ffcd4e')
 }
 ctx.restore()
}
