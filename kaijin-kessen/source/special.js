import {contact} from './choreography.js'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const tau=2*Math.PI,cos=Math.cos,sin=Math.sin
const clamp=x=>Math.max(0,Math.min(1,x)),out=x=>1-(1-clamp(x))**3
const random=n=>Math.abs(sin(87.347*n+43)*32143.75)%1
const styles={
 right:[['drill','#24bfff'],['meteor','#ff6720'],['lance','#ffe235'],['curse','#cf45ff'],['flame','#ff4909'],['shears','#d449ff'],['lance','#ffa600'],['flame','#ff284b']],
 left:[['shears','#ff233b'],['talon','#65eaff'],['moon','#46ff90'],['sonic','#6596ff'],['thunder','#ffbb19'],['sonic','#c38aff'],['talon','#ffc519'],['thunder','#65e8ff']]
}
export const styleFor=p=>p.hero?['thunder','#ffcb45']:styles[p.slot][p.index]
export function special(g,p,actor,t,tip,x,y){
 const [fx,color]=styleFor(p),dir=actor?-1:1
 const u=clamp((t-contact)/(1-contact))
 const power=clamp(t/.16)*(1-clamp((u-.55)/.42))
 if(!power)return
 g.save();g.translate(x,y);g.scale(dir,1)
 const mx=(tip[0]-x)*dir,my=tip[1]-y
 g.globalAlpha=power*(reduced?.58:1)
 g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round'
 function glow(x,y,r,alpha=1){
  if(r<1)return
  g.save();g.globalAlpha*=alpha
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,'#fff9d9');grad.addColorStop(.16,color);grad.addColorStop(1,color+'00')
  g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
 }
 function trace(w,a=1,inner='#fffde3'){
  g.save();g.globalAlpha*=a
  g.strokeStyle=color+'44';g.lineWidth=w*2.2;g.stroke()
  g.strokeStyle=color;g.lineWidth=w;g.stroke()
  g.strokeStyle=inner;g.lineWidth=w*.32;g.stroke();g.restore()
 }
 function line(x,y,X,Y,w,a=1){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);trace(w,a)
 }
 function ring(x,y,rx,ry,w,a=1,tilt=0){
  g.beginPath();g.ellipse(x,y,rx,ry,tilt,0,tau);trace(w,a)
 }
 // Swept blade: two quadratic curves tapering to sharp points.
 function blade(x,y,z,angle,bend,width,opacity){
  g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha*=opacity
  for(const [k,fill] of [[2,color+'57'],[1,color],[.42,'#fffde7']]){
   g.beginPath();g.moveTo(-z,0);g.quadraticCurveTo(0,bend-k*width,z,0)
   g.quadraticCurveTo(0,bend+k*width,-z,0);g.fillStyle=fill;g.fill()
  }
  g.restore()
 }
 function bolt(x,y,X,Y,n,w){
  g.beginPath();g.moveTo(x,y)
  for(let j=1;j<10;j++){
   const q=j/10,s=sin(Math.PI*q)*52
   g.lineTo(x+(X-x)*q+s*(random(n+j)-.5),y+(Y-y)*q+s*(random(n-j)-.5))
  }
  g.lineTo(X,Y);trace(w)
 }
 // Follow the moving weapon until impact, then leave the discharge on the target.
 if(t<contact){
  const charge=clamp(t/.22)
  glow(mx,my,45+40*charge,.72)
  if(!reduced)for(let j=0;j<10;j++){
   const ang=tau*j/10+t*3,r=16+90*((random(j)+1-t*2)%1)
   line(mx+r*cos(ang),my+r*sin(ang),mx+r*.66*cos(ang),my+r*.66*sin(ang),2,.76)
  }
 }
 const hit=t>=contact,expand=out(u),sweep=clamp((t-.24)/.22)
 switch(fx){
 case 'drill':{
  const end=hit?145*expand:mx,dy=hit?0:my
  for(let k=0;k<2;k++){
   g.beginPath()
   for(let i=0;i<=100;i++){
    const q=i/100,a=q*tau*3.5-t*39+k*Math.PI,r=(1-q)*66+8
    g.lineTo(end-(1-q)*310+cos(a)*r*.42,dy+r*sin(a))
   }
   trace(6,.92)
  }
  if(hit)for(let j=0;j<4;j++)ring(end-j*54,0,13+j*3,35+j*14,3,.65)
  break
 }
 case 'meteor':
  if(!hit){
   for(let j=0;j<4;j++)blade(mx-42,my-71,95+j*19,.89,56,20-j*3,.67)
   glow(mx,my,82)
  }else{
   const v=out(u*2)
   line(0,0,0,350*v,18,1-u)
   for(let j=0;j<3;j++)ring(0,343,48+expand*(265-j*60),8+expand*(53-j*9),6,.9-u*.8)
   for(let j=0;j<31;j++){
    const k=random(j),dx=(k-.5)*555*expand,dy=344-(90+random(j+3)*290)*expand+330*u*u
    g.save();g.translate(dx,dy);g.rotate(j+u*10);g.globalCompositeOperation='source-over'
    g.fillStyle='#36201a';g.fillRect(-7,-5,9+k*12,9+k*12);g.fillStyle='#ff9f43';g.fillRect(-7,-5,10+k*11,3);g.restore()
   }
  }
  break
 case 'lance':{
  const X=hit?330*expand:mx,Y=hit?0:my
  for(let j=-2;j<=2;j++)line(X-470,Y+j*44,X,Y,5+7*(j===0),.9)
  blade(X-140,Y,226,0,0,23,1)
  if(hit)for(let k=0;k<3;k++)ring(X-k*82,0,20,60+expand*108,5,.86,-.17)
  break
 }
 case 'curse':
  for(let j=-1;j<=1;j++){
   const q=out((t-.26-j*.022)/.29)
   blade((q-1)*290+j*35,j*33-77*(1-q),235*q,-.88,38,22,.96)
   if(hit)blade(j*40,j*30,175*expand,.86,16,13,.78)
  }
  break
 case 'flame':{
  if(t>=.3&&t<.62){
   const q=clamp((t-.30)/.16)
   line(mx,my,mx*(1-q),my*(1-q),32,1-u*2)
   for(let j=0;j<14;j++){
    const h=j/14*q
    glow(mx*(1-h),my*(1-h)+sin(j+t*75)*15,28+20*random(j),.54)
   }
  }
  if(hit)for(let j=0;j<23;j++){
   const a=j*2.4,r=expand*(50+random(j)*122)
   glow(cos(a)*r,sin(a)*r-118*u,(40+random(j+8)*63)*(1-u*.55),.96)
  }
  break
 }
 case 'shears':
  for(const k of [-1,1]){
   const open=1-sweep
   blade(-40,k*open*133,235,k*(.45+open*.16),k*46,33,clamp(t*5))
   if(hit)blade(65,k*55*expand,179*expand,k*.45,-k*15,13,1-u)
  }
  break
 case 'talon':
  for(let j=0;j<4;j++){
   const q=out((t-.24-j*.038)/.26)
   blade((q-1)*280+42*j-64,(q-1)*210,236*q,.98,-102,18,1)
  }
  if(hit)for(let j=0;j<11;j++)blade(215*expand,330*(random(j)-.5)*expand,52,j*.12-.6,35,10,.9)
  break
 case 'moon':
  if(t>.21){
   const q=out((t-.21)/.34)
   blade(-204+(q-1)*240,20,285*q,Math.PI/2-1.4*(1-q),-515,68,1)
   blade(-221+(q-1)*240,20,258*q,Math.PI/2-1.4*(1-q),-487,17,.85)
   if(hit)ring(0,10,226*expand,90*expand,4,.8,-.86)
  }
  break
 case 'sonic':
  if(t>.28)for(let j=0;j<8;j++){
   const q=clamp((t-.28-j*.033)/.18)
   if(q===0)continue
   const r=18+q*78+expand*110
   ring(mx*(1-q)+expand*(162-j*35),my*(1-q),r*(.25+expand*.28),r,5,.93,.09)
  }
  break
 case 'thunder':
  if(!hit)for(let k=0;k<4;k++)bolt(mx,my,mx+cos(k*1.57)*96,my+sin(k*1.57)*96,k*42+Math.floor(t*24),3)
  else{
   for(let k=0;k<7;k++){
    const a=k*tau/7+.4
    bolt(0,0,cos(a)*(145+140*expand),sin(a)*(145+140*expand),k*31+Math.floor(u*9),5)
   }
   ring(0,0,28+200*expand,28+200*expand,10,.8)
  }
 }
 if(hit){
  glow(0,0,135*(1-u),.95)
  if(!reduced)for(let j=0;j<26;j++){
   const a=j*2.4,r=(83+242*random(j))*(.22+expand)
   line(r*cos(a),r*sin(a)+u*u*80,r*.79*cos(a),r*.79*sin(a)+u*u*80,2+random(j+8)*3,1-u)
  }
 }
 g.restore()
}
