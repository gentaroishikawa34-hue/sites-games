import {fallback} from "./software.js"
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=s=>document.querySelector(s),canvas=$('canvas'),menu=$('dialog'),title=$('main'),vol=$('input')
const scene=new T.Scene(),camera=new T.OrthographicCamera(),gl=canvas.getContext("webgl2",{antialias:true}),r=gl?new T.WebGLRenderer({canvas,context:gl}):fallback(canvas)
const pi=Math.PI,rand=Math.random,pick=a=>a[Math.floor(rand()*a.length)],limit=x=>Math.max(0,Math.min(1,x)),V=T.Vector3
scene.background=new T.Color(0xb5e4ff)
let dirty=true,quality=Math.min(devicePixelRatio,1.65)
function resize(){let a=innerWidth/innerHeight,h=Math.max(23,29/Math.max(.87,a)),w=h*a
Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2,near:.1,far:180})
camera.position.set(18,38,50);camera.lookAt(0,0,-6.15);camera.updateProjectionMatrix();camera.updateMatrixWorld()
if(gl)r.setDrawingBufferSize(innerWidth,innerHeight,quality);else r.setSize(innerWidth,innerHeight,false);dirty=false}
onresize=()=>{dirty=true};resize()
scene.add(new T.HemisphereLight(0xfffaff,0xd3dcff,1.72))
let sun=new T.DirectionalLight(0xffefd5,2.12);sun.position.set(-12,24,11);scene.add(sun);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,far:80});sun.shadow.normalBias=.035
const white=0xfffcf0,black=0x192332,steel=0x91a4b4,glass=0x224462,red=0xed2525,gold=0xffbe12,blue=0x167de2,green=0x54bc43
function put(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
function group(p,x=0,y=0,z=0){return put(p,new T.Group(),x,y,z)}
const geo={},mats={},paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.42})
function part(p,g,c,x,y,z){let mat=c.isMaterial?c:mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.35});let o=put(p,new T.Mesh(g,mat),x,y,z);o.castShadow=o.receiveShadow=true;return o}
function box(p,c,x,y,z,w,h,d,b=0){let k=[w,h,d,b];return part(p,geo[k]??=b&&(gl||p!==town&&w<6)?new RoundedBoxGeometry(w,h,d,1,b):new T.BoxGeometry(w,h,d),c,x,y,z)}
function cyl(p,c,x,y,z,a,h,b=a){return part(p,geo['c'+[a,h,b]]??=new T.CylinderGeometry(a,b,h,16),c,x,y,z)}
function ball(p,c,x,y,z,a){return part(p,geo['s'+a]??=new T.DodecahedronGeometry(a,0),c,x,y,z)}
function merge(p){let list=[];for(let o of [...p.children])if(o.isMesh&&!o.material.isMeshBasicMaterial&&!o.keep){
o.updateMatrix();let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);g.deleteAttribute('uv');let a=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3),c=o.material.color;for(let i=0;i<a.count;i++)a.setXYZ(i,c.r,c.g,c.b);g.setAttribute('color',a);list.push(g);p.remove(o)}
if(list.length){let o=part(p,mergeGeometries(list),paint,0,0,0);o.keep=true}}
const town=group(scene),B=(...a)=>box(town,...a),sides=[-1,1],lights=[],bars=[],bells=[]
B(0x92cc68,0, -.24,0,160,.4,160)
B(0x535e70,0,-.08,0,150,.16,7.4);B(0x535e70,0,-.081,0,7.4,.16,150)
for(let k=0;k<4;k++){
let p=group(town);p.rotation.y=k*pi/2
let b=(...a)=>box(p,...a)
for(let j=0;j<10;j++)b(white,-3.06+j*.68,.012,4.38,.39,.02,1.22)
b(white,1.79,.014,5.35,3.36,.02,.19)
for(let j=6;j<48;j+=2.5)b(white,0,.013,j,.084,.02,1.32)
for(let i of sides)b(white,i*3.47,.014,25,.09,.02,40)
b(0xd0c8bd,24,.04,24,40.6,.16,40.6);b(0xeee5d7,4.32,.14,4.32,1.24,.1,1.24,.05)
for(let j=0;j<20;j++){b(gold,4.6,.135,5+j,.28,.02,.94);b(gold,5+j,.135,4.6,.94,.02,.28)}
cyl(p,steel,3.96,1.58,4, .082,3.05);b(steel,3.32,3.08,4,1.35,.1,.1);b(black,2.46,3.04,4,1.62,.65,.36,.11)
for(let n=0;n<3;n++){let m=new T.MeshBasicMaterial();cyl(p,m,2+n*.46,3.05,4,.19,.42).rotation.x=pi/2;lights.push({m,n,axis:1-k%2})}
merge(p)}
function tree(x,z,h=1){cyl(town,0x916134,x,1,z,.15,2);for(let j=0;j<8;j++)ball(town,[0x479928,0x73b830,0x97d937][j%3],x+Math.sin(j*4)*.52,1.94+j*.18*h,z+Math.cos(j*4)*.5,.8*h)
B(0xf1e6cf,x,.25,z,2,.42,1.6,.12);B(0x589731,x,.54,z,1.86,.26,1.46,.1);for(let j=0;j<14;j++)ball(town,pick([0xff5594,white,gold]),x+rand()*1.7-.85,.71,z+rand()*1.2-.6,.116)}
function house(x,z,c,h){let p=group(town,x,.13,z);if(z>0)p.rotation.y=pi
let b=(...a)=>box(p,...a);b(0xffebca,0,h/2,0,6,h,5,.09);b(c,0,h,0,6.38,.32,5.35,.07)
for(let i=-2;i<=2;i++){b(glass,i,1.2,2.51,.91,2.15,.09);b(0x81bee1,i,1.75,2.57,.82,.74,.04);for(let j=0;j<3;j++)b(pick([gold,white,red,green]),i+j*.26-.26,.8,2.6,.18,.42,.09)
if(h>4)b(glass,i,4,2.51,.74,1.26,.07)}
for(let j=0;j<13;j++)b(j%2?white:c,j*.46-2.76,2.64,2.86,.46,.17,1.04).rotation.x=.27
b(white,1,h+.36,0,2,.55,1.45,.07);merge(p)}
for(let i of sides){for(let j=0;j<5;j++){house(i*(10+j*7),-8,pick([blue,red,0x169a81]),j%2?5.4:3.2);house(i*(14+j*7),10,red,3.2);house(i*(7+j*6.5),-24,blue,4+rand()*6);tree(i*(6+j*6.9),-5.14)}
if(i==1){tree(6,7);tree(-6,11);tree(10,5);tree(-12,5)}tree(i*5.3,-16)}
B(0x487b91,-9,2.61,5.25,3.7,.21,1.82,.1);for(let i of sides)cyl(town,steel,-9+i*1.5,1.36,5.92,.08,2.55)
B(0xaf6634,-9,.67,5.51,3,.18,.7);B(0xaf6634,-9,1,5.85,3,.68,.14);cyl(town,blue,-6.62,1.27,4.58,.07,2.5);cyl(town,blue,-6.62,2.42,4.58,.43,.12).rotation.x=pi/2;B(white,-6.62,2.45,4.66,.52,.26,.04)
const rail=-14.5,high=-18
B(0xb2bac3,0,3.39,high,120,.68,3.4)
for(let j=-44;j<=44;j+=8)if(Math.abs(j)>3)B(steel,j,1.6,high,1.08,3.2,2)
for(let z of [rail,high]){let y=z===rail?.04:3.76
for(let j=-44;j<45;j+=.62)if(z===high||Math.abs(j)>3.7)B(0x79594b,j,y,z,.26,.2,2.65)
for(let i of sides)B(steel,0,y+.1,z+i*.82,115,.12,.12)}
for(let i of sides){let x=i*3.87,z=rail-i*1.92
for(let j=0;j<12;j++)B(j%2?black:gold,x,j*.3+.2,z,.21,.31,.21)
for(let s of sides){for(let j=-3;j<=3;j++)B(j%2?gold:black,x+j*.15,3.48+j*s*.15,z,.23,.2,.21).rotation.z=s*pi/4
let m=new T.MeshBasicMaterial();bells.push(m);cyl(town,black,x+s*.28,2.54,z,.28,.32).rotation.x=pi/2;cyl(town,m,x+s*.28,2.54,z,.19,.35).rotation.x=pi/2}
let arm=group(town,x,1.1,z);bars.push({arm,i});for(let j=0;j<14;j++)box(arm,j%2?black:gold,-i*(j+.5)*.27,0,0,.272,.12,.12);merge(arm)}
merge(town);town.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial&&!bars.some(b=>b.arm===o.parent))o.fixed=true})
const names='car kei sport police fire ambulance bus taxi truck dump mixer garbage bike trailer classic'.split(' '),lengths=[3.8,3.15,4,4,4.8,4.6,5.4,3.9,4.9,4.7,5,4.8,2.36,6,3.88],pool=names.map(()=>[]),cars=[],models=globalThis.KURUMA_MODELS||{},loader=new GLTFLoader()
function make(t){
let root=group(scene),body=group(root),L=lengths[t],f=L/2,w=t==12?.65:L>4.5?1.98:1.76,c=[pick([blue,red,white,0x31baab]),pick([gold,0xff7277,0x61ceef]),0xff4624,white,red,white,white,gold,blue,gold,gold,0x41b788,red,0x2356ba,0x854141][t],b=(...a)=>box(body,...a),wheels=[],lamp=new T.MeshBasicMaterial(),stop=new T.MeshBasicMaterial(),blink=sides.map(()=>new T.MeshBasicMaterial()),beacon=new T.MeshBasicMaterial(),tool=group(body),large=[4,8,9,10,11,13].includes(t),van=t==5||t==6
if(!gl)box(root,0x394154,.14,.045,-.1,L+.14,.02,w+.28);let base=t==12?.42:t==2?.64:.84,roof=t==2?1.2:van?2.48:large?2.34:t==1?1.88:1.62
b(t==3?black:c,0,base/2+.36,0,L,base,w,.16);b(black,0,.39,0,L-.15,.16,w*.9,.05)
if(t==12){b(black,-.33,1,0,1,.24,.56,.12);b(steel,.7,1.27,0,.13,.18,1);ball(body,blue,0,1.42,0,.47);ball(body,white,.17,2,0,.39);b(glass,.46,2,0,.22,.26,.55,.08)}
else{
let x=large?f-.83:van?-.08:t==14?-.52:-.13,l=large?1.6:van?L-.21:t==1?2.73:t==14?1.87:2.51
b(glass,x,(roof+base+.24)/2,0,l,roof-base-.23,w-.11,.23)
b(c,x,roof,0,l-.24,.16,w-.12,.08)
for(let i of sides){
b(c,x,base+.22,i*(w/2-.025),l,.29,.1,.04)
for(let j=0;j<=(van?5:2);j++)b(c,x+(l-.3)*(j/(van?5:2)-.5),(roof+base+.29)/2,i*(w/2-.062),.095,roof-base-.29,.055)
b(black,x+l*.39,base+.5,i*w*.54,.22,.15,.17,.04)
b(steel,x-.36,base+.18,i*w*.5,.26,.055,.044)
if(van)b(t==5?red:green,0,.94,i*w*.5,L-.15,.2,.04)
}
b(black,f,.74,0,.056,.34,w*.45);b(white,f+.04,.56,0,.04,.16,.36);b(steel,f,.84,0,.08,.05,w*.46)
if(t==14)for(let i of sides)b(black,0,.64,i*.83,L-.22,.35,.36,.16)
if([3,4,5,7].includes(t)){b(beacon,x,roof+.21,0,.43,.26,t==7?.7:1.34,.11);b(white,x,roof+.08,0,.5,.08,1.35)}
if(t==6){b(steel,-.7,roof+.13,0,2,.21,1.2,.1);tool.position.set(1.34,1.4,-1);box(tool,glass,0,0,0,.9,1.83,.09);box(tool,white,0,-.49,-.06,.84,.64,.08)}
if(large){let d=L-1.77,q=-.85
if(t==10){tool.position.set(q,1.84,0);for(let i of sides){cyl(tool,white,i*.62,0,0,i==1?.65:.49,1.22,1).rotation.z=-i*pi/2}box(tool,blue,0,.85,0,.49,.33,.32);tool.rotation.z=.19}
else if(t==9){tool.position.set(-f,1,0);box(tool,gold,d/2,.53,0,d,1.13,w,.07);box(tool,black,d/2,1.1,0,d-.19,.06,w-.18);for(let i of sides)for(let j=0;j<5;j++)box(tool,0xf29400,.25+j*.56,.5,i,.1,.96,.09)}
else{b(t==4||t==11?c:0xe8ecf0,q,1.76,0,d,1.94,w,.13)
for(let i of sides){for(let j=0;j<8;j++)b(steel,-f+.25+j*d/8,1.83,i*.99,.058,1.22,.044)
if(t==4){b(steel,q,2.89,i*.42,d+.5,.12,.1);b(gold,q,1.14,i,d,.11,.06)}}
if(t==4)for(let j=0;j<10;j++)b(white,-f+j*.32,2.89,0,.07,.08,.87)
if(t==11){tool.position.set(-f,2.6,0);box(tool,0x1c786b,0,-.76,0,.26,1.53,w-.16,.09)}}}}
for(let i of sides){b(lamp,f,.93,i*w*.34,.09,.21,w*.21,.04);b(stop,-f,.88,i*w*.32,.06,.21,w*.24);b(blink[(i+1)/2],f-.13,.9,i*w*.49,.19,.14,.07)}
for(let i of (t==12?[0]:sides))for(let j of (L>=4.7?[-1,-.48,1]:sides)){
let steering=group(root,j*(f-.72)*(t==12?1.65:1),.39,i*w*.46),wheel=group(steering)
cyl(wheel,black,0,0,0,.39,.28).rotation.x=pi/2
for(let a of i?[i]:sides){cyl(wheel,steel,0,0,a*.15,.244,.034).rotation.x=pi/2;box(wheel,black,0,0,a*.176,.28,.079,.04)}
merge(wheel);wheels.push({steering,wheel,front:j>0})}
merge(tool);merge(body)
if(models[names[t]])loader.load(models[names[t]],g=>{body.visible=false;wheels.forEach(a=>a.steering.visible=false);root.add(g.scene);root.userData.glb=g.scene})
return {root,body,tool,wheels,lamp,stop,blink,beacon,L,t}}
let time=0,playing=false,closed=false,next=[1,5,9,13],convoy=-1
// distance s measured from start of arc. heading angles clockwise in XZ.
function spawn(k,t,s,turn=pick([-1,0,0,0,1])){
let a=pool[t].pop()||make(t);a.root.visible=true
if(t==13)turn=1;if(t==6&&k==2)turn=0
let radius=4+turn*1.77
Object.assign(a,{s,k,turn,radius,len:turn?radius*pi/2:8,out:(k+turn+4)%4,v:0,speed:(t==12||t==2?4.8:a.L>4.5?3.16:3.88)+rand()*.54,fx:0,work:0,waiting:0,checked:false,called:false,pending:false,pass:false,priority:[3,4,5].includes(t)&&rand()<.34,bus:t==6,flash:0})
cars.push(a);pose(a)}
function pose(a){
let {k,s,turn,len,radius}=a,h=k*pi/2,u=Math.max(0,Math.min(len,s)),d=turn*u/radius
let x=-4+Math.min(s,0)+(turn?radius*Math.sin(u/radius):u)+Math.max(0,s-len)*Math.cos(d),z=-1.77+turn*radius*(1-Math.cos(d))+Math.max(0,s-len)*Math.sin(d)
a.root.position.set(x*Math.cos(h)-z*Math.sin(h),0,z*Math.cos(h)+x*Math.sin(h));a.root.rotation.y=-h-d}
spawn(0,4,3,0);cars[0].pass=true;spawn(0,6,-5,0);spawn(1,5,-4.05,0);spawn(2,7,-4,0);spawn(3,3,-3.64,0);
function signal(k){let t=(time+9*(k%2))%18;return t<6.5?0:t<7.6?1:2}
function traffic(dt){
for(let l of lights)l.m.color.setHex(l.n==signal(l.axis)?[0x00ff96,0xffce01,0xff2412][l.n]:0x39434a)
for(let k=0;k<4;k++)if(time>next[k]&&cars.filter(a=>a.k===k&&a.s<0).length<3&&!cars.some(a=>a.k==k&&a.s< -25)){
let t=convoy==k?4:pick([0,0,0,1,1,2,3,4,5,6,7,8,9,10,11,12,13,rand()<.2?14:0])
convoy=convoy==k?-1:t==4&&rand()<.34?k:convoy
spawn(k,t,-34);next[k]=time+(convoy==k?2.6:11+rand()*13)}
for(let a of [...cars]){
let {s,k,out,L,len,t,turn}=a,e=s-len,half=L/2,gap=90,near=s<0,stopLine=-1.55-half
let hold=p=>{if(p>=s-.001)gap=Math.min(gap,p-s)}
for(let b of cars)if(b!=a){
if(k==b.k&&b.s>s&&near&&b.s<b.len+1)gap=Math.min(gap,b.s-half-b.L/2-.84-s)
if(out==b.out&&b.s>=b.len&&b.s-b.len>e)hold(len+b.s-b.len-half-b.L/2-.92)
}
if(!a.pass&&near){
let busy=cars.some(b=>b!=a&&b.pass&&b.s<b.len+b.L/2+.28&&!(b.turn<=0&&turn<=0&&b.k==(k+2)%4))
if(s>=stopLine-.4)a.waiting+=dt
let yieldTo=cars.some(b=>(turn>0||b.turn>0)&&b.k==(k+2)%4&&b.s<0&&b.s>=-1.95-b.L/2&&b.work<=time&&!b.pass&&!(b.out==3&&closed)&&b.waiting+12*b.priority>a.waiting+12*a.priority+.1)
if(signal(k)||busy||yieldTo||(out==3&&closed)||cars.some(b=>b.out==out&&b.s>=b.len&&b.s-b.len<L+b.L/2+1))hold(stopLine)
else if(s>=stopLine-.32&&gap>.2&&a.work<=time)a.pass=true
if(!a.pass)hold(stopLine);if(k==1&&s< -9){let line=-12.85-half
if(closed||cars.some(b=>b!=a&&b.k==1&&b.s>s&&b.s<0))hold(line)
if(!a.checked&&s<=line+.01){hold(line);if(s>line-.04)a.checked=true}}
}
if(out==3&&e>=0){let line=len+8.25-half;if(closed||!a.checked){hold(line);if(s>line-.04)a.checked=true}}
if(a.bus&&out==2&&e>0&&e<5.1){hold(len+5);if(e>4.94){a.bus=false;a.pending=true}}
if(a.pending&&((!a.pass&&s<stopLine+.1&&(k!=1||s< -18||s>=stopLine-.15))||(e>half+.4&&(out!=3||e>13+half)))){
a.pending=false;a.work=time+1.9;effect(t==6?'door':'work',pan(a.root))}
let target=a.work>time?0:Math.min(a.speed,Math.sqrt(8*Math.max(0,gap)),turn&&s>-2&&e<0?2.55:10)
let brake=target<a.v-.02
a.v+=Math.max(-6*dt,Math.min(3*dt,target-a.v));a.s+=Math.max(0,Math.min(gap,a.v*dt));pose(a)
if(e>36){a.root.visible=false;pool[t].push(a);cars.splice(cars.indexOf(a),1);continue}
let on=a.fx>time,run=on||(a.priority&&s>-10&&e<6),work=Math.sin(pi*limit((a.work-time)/1.9))
a.lamp.color.setHex(on?0xffff68:0xfff6df);a.stop.color.setHex(brake||a.v<.2?0xff1709:0x9d1718)
a.beacon.color.setHex(t==7?on?gold:white:run&&Math.sin(time*14)>0?0xffd2bf:0xef0013)
a.blink.forEach((m,i)=>m.color.setHex(turn==2*i-1&&s>-11&&e<0&&time%1<.5?gold:0xa55018))
a.body.position.y=on&&[2,12].includes(t)?.048*Math.sin(time*59):0
a.body.rotation.z+=((brake?-.043:0)-a.body.rotation.z)*.16
a.wheels.forEach(o=>{o.wheel.rotation.z-=dt*a.v/.39;o.steering.rotation.y=o.front&&s>0&&e<0?-.39*turn:0})
if(t==6)a.tool.position.x=1.34-work*.86
if(t==9||t==11)a.tool.rotation.z=work*(t==9?.64:-1.2)
if(t==10)a.tool.rotation.x+=dt*(on?9:1)
if(a.priority&&s>-9&&!a.called){effect(t,pan(a.root));a.called=true}
}}
let ac,master,noise,voices=[],lastTap=-1
const samples={},running=new Map()
let lastMix=-1
async function loadClip(name){
 try{
  const res=await fetch('audio/'+name+'.mp3')
  if(!res.ok)throw Error(res.status)
  const buf=await ac.decodeAudioData(await res.arrayBuffer())
  if(name==='idle'||name==='diesel'){
   // Crossfade the tail into the start of the loop.
   const data=buf.getChannelData(0),n=Math.floor(buf.sampleRate*.18)
   for(let i=0;i<n;i++)data[buf.length-n+i]=data[buf.length-n+i]*(1-i/n)+data[i]*i/n
  }
  samples[name]=buf
 }catch(e){console.warn('Audio fallback',name,e)}
}
function voice(name,loop=false){
 let src=ac.createBufferSource(),gain=ac.createGain(),pos=ac.createStereoPanner()
 src.buffer=samples[name];src.loop=loop
 if(loop){src.loopStart=.18;src.loopEnd=src.buffer.duration}
 gain.gain.value=0;src.connect(gain).connect(pos).connect(master)
 src.onended=()=>{src.disconnect();gain.disconnect();pos.disconnect()}
 return {src,gain,pos}
}
function engines(){
 if(!ac||time-lastMix<.075)return
 lastMix=time
 const now=ac.currentTime,near=[]
 for(let a of cars){
  let q=a.root.position.clone();q.y=1;q.project(camera)
  let strength=limit((1.2-Math.max(Math.abs(q.x),Math.abs(q.y)))*3)
  if(strength>0)near.push({a,strength,x:q.x,score:strength*(.45+a.v/4)/(1+q.lengthSq())})
 }
 near.sort((a,b)=>b.score-a.score);near.length=Math.min(near.length,4)
 for(let [a,v] of running)if(!near.some(n=>n.a===a)){
  v.gain.gain.setTargetAtTime(0,now,.065);v.src.stop(now+.32);running.delete(a)
 }
 for(let {a,strength,x} of near){
  let heavy=[4,6,8,9,10,11,13].includes(a.t),name=heavy?'diesel':'idle'
  if(!samples[name])continue
  let v=running.get(a)
  if(!v){v=voice(name,true);v.src.start(now,.25+rand()*4);running.set(a,v)}
  const speed=limit(a.v/a.speed),rising=limit((speed-(v.old??speed))*12)
  v.old=speed
  v.src.playbackRate.setTargetAtTime((a.t==12?1.45:heavy?.86:1)+.56*speed+.19*rising,now,.14)
  v.gain.gain.setTargetAtTime(strength*(.085+.19*speed+.05*rising)*(heavy?.74:1),now,.11)
  v.pos.pan.setTargetAtTime(Math.max(-1,Math.min(1,x)),now,.09)
 }
}
function playClip(t,x,now){
 const name=t===2?'rev':[10,12].includes(t)?'motor':[0,1,6,7,8,9,13,14].includes(t)?'horn':null
 if(!name||!samples[name])return false
 const rate=[1,1.21,1,1,1,1,.72,1.07,.65,.59,.69,1,1.3,.52,.88][t]
 const duration=samples[name].duration/rate
 if(voices.filter(end=>end>now).length>=5)return true
 let v=voice(name)
 v.pos.pan.value=x;v.src.playbackRate.value=rate
 v.gain.gain.value=(name==='horn'?.64:.47)*(1-.25*Math.abs(x))
 v.src.start(now);voices.push(now+duration)
 return true
}

function audio(){
if(!ac){ac=new AudioContext();for(let name of ["idle","diesel","rev","motor","horn"])loadClip(name);master=ac.createGain();let comp=ac.createDynamicsCompressor();master.connect(comp).connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rand()*2-1}
master.gain.value=+vol.value;ac.resume()}
vol.oninput=()=>master.gain.setTargetAtTime(+vol.value,ac.currentTime,.04)
function pan(o){return Math.max(-1,Math.min(1,o.position.clone().project(camera).x))}
function effect(t,x=0){
if(!ac||ac.state!='running')return
let now=ac.currentTime;voices=voices.filter(v=>v>now);if(voices.length>8||playClip(t,x,now))return
let p=ac.createStereoPanner();p.pan.value=x;p.connect(master)
function note(freq,d,v=.14,start=0,type='sine',cut=1400){
let o=freq?ac.createOscillator():ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter(),at=start+now
if(freq){o.type=type;let list=[freq].flat();list.forEach((f,i)=>o.frequency.linearRampToValueAtTime(f,at+i*d/Math.max(1,list.length-1)))}else{o.buffer=noise;o.loop=true}
filter.frequency.value=cut;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v*(1-.34*Math.abs(x)),at+Math.min(.04,d*.2));g.gain.exponentialRampToValueAtTime(.0001,at+d+.04)
o.connect(filter).connect(g).connect(p);o.start(at);o.stop(at+d+.06)}
voices.push(now+.55)
if(t=='bell'||t=='gong'){for(let f of [740,988,1477])note(f,t=='bell'?.85:1.1,.09);return}
if(t=='road'||t=='track'){note(0,.49,t=='road'?.054:.26,0,'sine',t=='road'?410:900);note(t=='road'?[64,83]:[106,95],.41,.032,0,'triangle');return}
if(t=='door'||t=='work'){note(0,.9,.26,0,'sine',1800);note([180,90,135],1,.1,.1,'triangle');note(74,.22,.21,.8);return}
if([2,10,12].includes(t)){let f=t==2?88:t==12?121:54;for(let a of [1,1.026,2])note([f*a,f*a*3.3,f*a*2,f*a*2.6,f*a],1.65,.13,0,'sawtooth',850);note(0,1.3,.16,0,'sine',650);return}
if(t==5){for(let j=0;j<6;j++)note(j%2?770:960,.49,.26,j*.32,'triangle');return}
if(t==4||t==3){for(let j=0;j<2;j++){note([430,680,990,940,660,430],1.46,.26,j,'triangle');if(t==4)note(1300,.6,.067,j+.35)}return}
let f=[405,521,0,0,0,0,243,376,208,166,0,129,0,115,326,388,480,167,522,334][t]
for(let j=0;j<(t>=15?1:2);j++)for(let h of [1,1.22,2.006])note([f*h*.91,f*h,f*h,f*h*.98],t>=15?2:.48,j?.103:.138,j*.24,t>=15?'sine':'sawtooth',1250)
if(t==19||t==11)note(0,1.4,.24,0,'sine',1700)}
const trains=[],smoke=[]
function train(t){
let p=group(scene),n=[4,4,8,5,4][t],color=[green,red,blue,blue,gold][t],lamp=new T.MeshBasicMaterial()
for(let j=0;j<n;j++){let x=-j*6.15,b=(c,u,y,z,...a)=>box(p,c,x+u,y,z,...a)
b(black,0,.41,0,5.86,.44,2)
if(t==4&&!j){cyl(p,black,x,1.45,0,.92,4.68).rotation.z=pi/2;cyl(p,black,x+1.62,2.59,0,.49,.92,.33);b(black,-2,1.68,0,1.66,2.54,2.3);b(red,0,.56,0,5.94,.22,2.32)
for(let k=-2;k<3;k++)cyl(p,steel,x+k,.56,0,.48,2.26).rotation.x=pi/2}
else if(t==2&&j){b(pick([0xb43156,blue,green]),0,1.57,0,5.84,2.24,2.15,.08);for(let i=-5;i<=5;i++)b(steel,i*.51,1.63,1.08,.06,2.1,.04)}
else{let nose=t==3&&!j,l=nose?4:6,u=nose?-1:0
b(t==0?0xd0d7da:t==4?0x61402e:white,u,1.62,0,l,2.38,2.29,.28)
b(color,u,1.13,0,l+.01,.26,2.31)
for(let m=0;m<(nose?4:6);m++)b(glass,-2.41+m*.94,1.95,0,.71,.71,2.32,.08)
b(glass,u+l/2,2,0,.12,.86,1.94,.07)
if(nose){b(white,1.74,1.05,0,4.65,1.25,2.24,.57);b(white,1.86,1.79,0,3.64,.56,2.13,.27).rotation.z=-.37}
else b(steel,0,2.86,0,2.4,.21,1.31,.1)}
if(!j)for(let i of sides)b(lamp,t==3?3.98:2.99,1.08,i*.68,.12,.29,.39)}
merge(p);p.visible=false;trains.push({p,lamp,n,t,fx:0})}
for(let i=0;i<5;i++)train(i)
for(let i=0;i<8;i++){let q=ball(scene,0xe1e5ef,0,0,0,.56);q.visible=false;smoke.push(q)}
let nextTrain=35+rand()*15,which=0,railcar,gate=0,warn=0,ring=0,road=0,track=0
function railway(dt){
if(time>=nextTrain&&!railcar){
let t=which==0?0:which==1?3:pick([0,1,1,2,2,3,3,0,4]);which++
railcar=trains[t];railcar.whistle=false;railcar.p.position.set(-37,t==3?3.93:.24,t==3?high:rail);closed=t!=3;warn=time;nextTrain=time+65+rand()*45}
let clear=!cars.some(a=>Math.abs(a.root.position.z-rail)<2.1+a.L/2)
gate=limit(gate+dt*(closed?(clear&&time-warn>1?.72:0):-1))
for(let {arm,i} of bars)arm.rotation.z=-i*(1-gate)*1.49
bells.forEach((m,j)=>m.color.setHex(closed&&j%2==Math.floor(time*3)%2?0xff2011:0x581119))
if(closed&&time>ring){effect('bell',.16);ring=time+.55}
if(railcar&&(gate==1||!closed)){
let {p,n,t,fx,lamp}=railcar;p.visible=true;p.position.x+=dt*[8,10,7,14,7][t];lamp.color.setHex(time<fx?gold:white)
if(t==4&&!railcar.whistle&&p.position.x>-15){effect(19,-.8);railcar.whistle=true}if(time>track){effect('track',pan(p));track=time+.19}
if(t==4)smoke.forEach((q,i)=>{let u=(time*.63+i/8)%1;q.visible=true;q.position.set(p.position.x+1.6-6*u,3.3+3*u,rail);q.scale.setScalar(.4+u)})
if(p.position.x>36+n*6.15){p.visible=false;closed=false;railcar=null;smoke.forEach(q=>q.visible=false)}}
if(!samples.idle&&time>road){let a=pick(cars.filter(a=>a.v>1&&Math.abs(pan(a.root))<.97));if(a)effect('road',pan(a.root));road=time+.23}}
const halo=part(scene,new T.RingGeometry(.93,1,32),new T.MeshBasicMaterial({color:0xffeb62,transparent:true,depthTest:false}),0,0,0);halo.renderOrder=50;halo.visible=false
let held,focus,hit=-1
function tap(e){
clearTimeout(held);held=setTimeout(()=>{menu.showModal();ac.suspend()},1550)
if(time-lastTap<.13)return
let best=Infinity,choice,point
function check(o,pos,len){let q=pos.clone().project(camera),d=Math.hypot((q.x+1)*innerWidth/2-e.clientX,(1-q.y)*innerHeight/2-e.clientY)
if(d<best&&d<Math.max(33,innerHeight*len/(camera.top*2))){best=d;choice=o;point=pos}}
for(let a of cars)for(let j of [-.32,0,.32])check(a,new V(a.L*j,1,0).applyMatrix4(a.root.matrixWorld),1.72)
if(railcar?.p.visible)for(let j=0;j<railcar.n;j++)for(let i of [-2,0,2])check(railcar,railcar.p.position.clone().add(new V(-j*6.15+i,1.55,0)),2)
if(!choice)return
hit=lastTap=time;choice.fx=time+2;halo.position.copy(point);halo.quaternion.copy(camera.quaternion)
effect(choice.p?15+choice.t:choice.t,point.project(camera).x)
if(!choice.p&&[6,9,11].includes(choice.t))choice.pending=true}
canvas.onpointerdown=tap;onpointerup=onpointercancel=()=>clearTimeout(held);oncontextmenu=e=>e.preventDefault()
title.onclick=()=>{audio();playing=true;if(dirty)resize();r.render(scene,camera);title.hidden=true;effect(0)}
$('#end').onclick=()=>{playing=false;title.hidden=false;menu.close();ac.suspend()}
menu.onclose=()=>{if(playing)ac.resume()};$('#back').onclick=()=>menu.close()
$('#full').hidden=!document.fullscreenEnabled;$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onvisibilitychange=()=>{clearTimeout(held);if(ac&&playing&&!menu.open)document.hidden?ac.suspend():ac.resume()}
let prev=0,count=0,elapsed=0
function frame(ms){
requestAnimationFrame(frame);let delta=(ms-prev)/1000;prev=ms
if(!playing||document.hidden||menu.open)return
if(delta<.25){elapsed+=delta;if(++count>=100){if(gl&&elapsed>2.8&&quality>.84){quality=Math.max(.82,quality*.8);dirty=true}elapsed=count=0}}
if(dirty)resize()
let dt=Math.min(.1,delta);time+=dt;railway(dt);traffic(dt);engines()
let u=(time-hit)*2.6;halo.visible=u<1;halo.scale.setScalar(.45+1.55*u);halo.material.opacity=1-u
r.render(scene,camera)
}
requestAnimationFrame(frame)
