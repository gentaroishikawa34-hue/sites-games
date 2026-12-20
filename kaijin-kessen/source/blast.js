// The blast uses its own clock, independent of combat playback speed.
const clamp=n=>Math.max(0,Math.min(1,n));
function ramp(t,a,b){let x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
const seed=n=>Math.abs(Math.sin(n*182.27+36.1)*5197)%1;
const areas=[[9,10,601,586],[634,10,615,589],[9,616,616,618],[631,615,617,630]];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
export function detonate(g,x,t,atlas){
 if(t<.065||t>=1)return;
 g.save();g.translate(x,0);
 const bloom=1-(1-clamp((t-.065)/.21))**3;
 function cloud(i,cx,cy,r,alpha,angle=0,aspect=1){
  if(r<=0||alpha<=0||!atlas?.naturalWidth)return;
  g.save();g.translate(cx,cy);g.rotate(angle);g.globalAlpha=clamp(alpha);
  g.drawImage(atlas,...areas[i],-r,-r*aspect,r*2,r*2*aspect);g.restore()
 }
 const light=bloom*(1-ramp(t,.16,.42));
 if(!reduced){
  g.save();g.globalCompositeOperation='lighter';
  const flare=g.createRadialGradient(0,300,15,0,300,390);
  flare.addColorStop(0,'#fffbea');flare.addColorStop(.45,'#ff8a24a0');flare.addColorStop(1,'#ff610000');
  g.globalAlpha=light;g.fillStyle=flare;g.fillRect(-390,-90,780,780);g.restore()
 }
 for(let j=-1;j<=1;j+=2){
  cloud(3,j*(42+269*t),545-48*t,242*bloom,.77*(1-ramp(t,.27,.88)),j*.05,.38)
 }
 const soot=ramp(t,.19,.43)*(1-ramp(t,.47,.96));
 for(let i=0;i<6;i++){
  const side=(i%2?1:-1);
  cloud(2,side*(35+seed(i)*154*t),362+seed(i+5)*106-t*(230+seed(4+i)*197),
    (137+seed(i+7)*103)*bloom,soot*(1-.07*i),side*(.13+t*.46))
 }
 cloud(1,0,328-152*t,292*bloom,1-ramp(t,.29,.6),-.17*t);
 for(let i=0;i<5;i++){
  const a=i*2.4,r=bloom*(65+t*219),u=t-.012*i;
  cloud(i%2,Math.cos(a)*r,330+Math.sin(a)*r-t*116,(121+seed(i)*60)*bloom,ramp(u,.05,.15)*(1-ramp(u,.21,.41)),a*.55+t)
 }
 cloud(0,0,324-160*t,239*bloom,1-ramp(t,.15,.34),-.7*t);
 if(!reduced){
  for(let i=0;i<72;i++){
   const age=(t-.09-.09*seed(i))*1.95;
   if(age<=0||age>.92)continue;
   const a=seed(i+31)*6.28,v=220+seed(i+47)*710,vx=Math.cos(a)*v,vy=Math.sin(a)*v-284;
   const pos=s=>[vx*s,320+vy*s+720*s*s];
   const [px,py]=pos(age);if(py>577)continue;
   g.globalAlpha=1-ramp(age,.22,.91);
   g.beginPath();g.moveTo(px,py);g.lineTo(...pos(Math.max(0,age-.036)));
   g.lineWidth=4;g.strokeStyle='#ff6119';g.stroke();
   g.lineWidth=2;g.strokeStyle='#fff8ae';g.stroke()
  }
 }
 g.restore()
}
