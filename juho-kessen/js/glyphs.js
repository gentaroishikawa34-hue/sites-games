// The caller sets the origin and scale. All marks below use local units.
const tau=Math.PI*2;
function path(c,points,closed=false){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(closed)c.closePath();c.stroke()
}
function ellipse(c,x,y,rx,ry,rotation=0){c.beginPath();c.ellipse(x,y,Math.max(.001,rx),Math.max(.001,ry),rotation,0,tau);c.stroke()}
function shard(c,x,y,size,angle){c.save();c.translate(x,y);c.rotate(angle);path(c,[[0,-size],[size*.38,0],[0,size*.72],[-size*.38,0]],true);c.restore()}
export const elements=['#ff9253','#ebc57a','#a4eaff','#bc93ff','#d7ed87'];
export function portal(c,type,t){
 const a=t*tau;
 ellipse(c,0,.42,.68+t*.39,.16);ellipse(c,0,.42,.55+t*.38,.12);
 for(let i=0;i<10;i++){
  const k=i*tau/10,z=(t+i*.1)%1,x=Math.cos(k+a*.24),y=Math.sin(k+a*.24);
  if(type===0){c.beginPath();c.moveTo(x*.76,.48);c.quadraticCurveTo(x*1.2,.1-z*.7,x*.6+Math.sin(a+k)*.22,-z*.94);c.stroke()}
  if(type===1)shard(c,x*.82,.5-z*1.23,.05+z*.09,k+t);
  if(type===2){path(c,[[x*.94,.46],[x*.49,.12-z*.4],[x*.77,.13-z*.28],[x*.35,-z*.9]])}
  if(type===3)ellipse(c,0,.48-z*1.25,.25+Math.sin(z*Math.PI)*.62,.09+z*.1,k*.08);
  if(type===4){for(const d of [-1,1]){c.beginPath();c.moveTo(0,.29);c.quadraticCurveTo(d*.65,-z*.12,d*(.3+z*.68),-.7*z);c.quadraticCurveTo(d*.5,-z*.2,0,.29);c.stroke()}}
 }
}
export function spellMark(c,id,t,hits,dx,dy){
 const pulse=Math.sin(t*Math.PI),sweep=(n)=>Math.min(1,Math.max(0,n));
 // Origin is target. dx/dy point back to the caster.
 if(id===0||id===1||id===2||id===3||id===9){
  if(id===9){
   for(let i=0;i<3;i++){c.beginPath();for(let j=0;j<=32;j++){
    const q=j/32,phase=q*12-t*9+i*2.1,amp=Math.sin(q*Math.PI)*.19;
    const x=dx*q,y=dy*q+Math.sin(phase)*amp;j?c.lineTo(x,y):c.moveTo(x,y)
   }c.stroke();const q=(t*1.6+i/3)%1;shard(c,dx*q,dy*q+Math.sin(q*12-t*9+i*2.1)*.12,.065,0)}
  }else{
   for(let i=0;i<(id===3?hits:1);i++){
    const q=sweep(t*(id===3?2:1.65)-i*.19),trail=sweep(q-(id===1||id===2?1:.2));
    const arc=id===3?(i%2?1:-1)*.4:0;
    c.lineWidth=id===1?.17:id===2?.025:.047;
    c.beginPath();for(let j=0;j<=18;j++){const u=trail+(q-trail)*j/18,x=dx*(1-u),y=dy*(1-u)+Math.sin(Math.PI*u)*arc;j?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
    if(id===0){c.beginPath();c.arc(dx*(1-q),dy*(1-q),.1,0,tau);c.fill()}
    if(id===1){c.lineWidth=.032;c.strokeStyle='#fff5d9';path(c,[[dx,dy],[dx*(1-q),dy*(1-q)]]);c.strokeStyle='#ff9956'}
    if(id===2)for(let j=0;j<8;j++){const k=j*tau/8;shard(c,Math.cos(k)*t*.84,Math.sin(k)*t*.84,.10,k+t)}
   }
  }
  c.lineWidth=.017;if(t>.54)ellipse(c,0,0,(t-.54)*2.08,(t-.54)*1.65);
 }else if(id===4){
  for(let i=0;i<13;i++){const k=i*2.4,q=(t+i/13)%1,x=Math.cos(k)*.67,y=.55-q*1.42;
   path(c,[[x-.045,y],[x+.045,y]]);path(c,[[x,y-.06],[x,y+.06]])}ellipse(c,0,.45,.82,.15)
 }else if(id===5){for(let i=0;i<4;i++)ellipse(c,0,0,.3+i*.15,.79+pulse*.15,i*.52)}
 else if(id===6){for(let i=-2;i<=2;i++){const y=.54-t*.99+Math.abs(i)*.08;path(c,[[i*.25-.12,y],[i*.25,y-.23],[i*.25+.12,y]])}}
 else if(id===7){for(let i=0;i<15;i++){const k=i*.49+t*2;ellipse(c,Math.cos(k)*.65,Math.sin(k)*.4+(i-7)*.035,.14,.065,k)}}
 else if(id===8){for(let i=0;i<6;i++){const k=i*tau/6+t*.4;shard(c,Math.cos(k)*.66,Math.sin(k)*.64,.28,k)}ellipse(c,0,0,.79,.79)}
 else if(id===10){for(let i=0;i<7;i++){const k=i*tau/7,pathPts=[[0,0]];for(let j=1;j<=5;j++){const b=k+Math.sin(i*9+j*5+t*16)*.2;pathPts.push([Math.cos(b)*j*.19,Math.sin(b)*j*.19])}path(c,pathPts)}}
}

// Local coordinates relative to each summoned creature.
export function gate(c,type,t,letters){
 c.save();
 const focus=Math.min(1,t*3),rise=Math.min(1,t*2),r=1.08*focus;
 c.shadowBlur=0;
 const beam=c.createLinearGradient(0,.5,0,-1.7);
 beam.addColorStop(0,elements[type]+'80');beam.addColorStop(1,elements[type]+'00');
 c.fillStyle=beam;
 c.fillRect(-r*.54,.48-rise*2.2,r*1.08,rise*2.2);
 c.translate(0,.46);c.scale(1,.36+.45*(1-focus));c.rotate(t*1.55);
 c.lineWidth=.012;
 for(const size of [r,r*.78])ellipse(c,0,0,size,size);
 for(let i=0;i<2;i++)path(c,Array.from({length:3},(_,j)=>{
  const a=tau*j/3+i*Math.PI;return [Math.cos(a)*r*.76,Math.sin(a)*r*.76]
 }),true);
 c.fillStyle='#fff6cd';c.font='.15px serif';c.textAlign='center';c.textBaseline='middle';
 for(let i=0;i<18;i++){
  c.rotate(tau/18);c.fillText(letters[i%letters.length],0,-r*.89-(1-focus)*.65);
 }
 c.restore();
}
export function accent(c,id,t,dx,dy){
 const pulse=Math.sin(t*Math.PI);
 c.save();c.shadowBlur=0;
 if(id===1||id===2){
  c.translate(dx,dy);c.scale(.48,1);c.rotate(4*t);
  for(let j=0;j<2;j++)ellipse(c,0,0,.48+.17*j,.48+.17*j);
  for(let j=0;j<12;j++){c.rotate(tau/12);path(c,[[0,.48],[.08,.64],[0,.61]],true)}
 }else if(id===5||id===8){
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   c.save();c.translate(i*.39,j*.45+(i?.22:0));c.rotate(id===8?t:0);
   path(c,Array.from({length:6},(_,k)=>[.25*Math.cos(k*tau/6),.25*Math.sin(k*tau/6)]),true);c.restore()
  }
 }else if(id===6||id===4||id===7||id===10){
  for(let i=0;i<15;i++){
   const a=tau*i/15+t,r=id===10?.8*(1-t):.7*pulse;
   shard(c,Math.sin(a)*r,id===7?.4*Math.cos(a):.74-((i*.23+t)%1)*1.6,.077,a)
  }
 }else if(t>.56){
  const r=(t-.56)*2.6;ellipse(c,0,0,r,r);ellipse(c,0,0,r*.75,r*.75);
 }
 c.restore();
}
