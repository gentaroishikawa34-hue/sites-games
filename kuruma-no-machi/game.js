import {fallback} from "./software.js"
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=s=>document.querySelector(s),canvas=$('canvas'),menu=$('dialog'),title=$('main'),vol=$('input')
const scene=new T.Scene(),camera=new T.OrthographicCamera(),gl=canvas.getContext("webgl2",{antialias:true}),r=gl?new T.WebGLRenderer({canvas,context:gl}):fallback(canvas)
const pi=Math.PI,rand=Math.random,pick=a=>a[Math.floor(rand()*a.length)],limit=x=>Math.max(0,Math.min(1,x)),V=T.Vector3
scene.background=new T.Color(0xb5e4ff)
let lost=false,viewW=0,viewH=0,dirty=true,quality=Math.min(devicePixelRatio,1.65)
function resize(){
let W=canvas.clientWidth,H=canvas.clientHeight
if(W<2||H<2||lost)return false
let a=W/H,h=Math.max(23,Math.min(58,Math.max(26/a,Math.min(49,29/Math.max(.58,a))))),w=h*a,shift=limit((1.26-a)/.72)*3.78
viewW=W;viewH=H
Object.assign(camera,{left:-w/2-shift,right:w/2-shift,top:h/2,bottom:-h/2,near:.1,far:180})
camera.position.set(18,38,50);camera.lookAt(0,0,-6.15);camera.updateProjectionMatrix();camera.updateMatrixWorld()
if(gl)r.setDrawingBufferSize(W,H,Math.min(quality,Math.sqrt(3200000/(W*H))));else r.setSize(W,H,false)
camera.userData.base={w,h,shift};dirty=false;return true}
function reflow(){dirty=true;clearTimeout(held)}
addEventListener('resize',reflow);addEventListener('orientationchange',reflow)
addEventListener('pageshow',reflow);window.visualViewport?.addEventListener('resize',reflow)
if(window.ResizeObserver)new ResizeObserver(reflow).observe(canvas)
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true})
canvas.addEventListener('webglcontextrestored',()=>{lost=false;reflow()})
resize()
const ambient=new T.HemisphereLight(0xfffaff,0xd3dcff,1.72);scene.add(ambient)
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
const targets=[];const town=group(scene),B=(...a)=>box(town,...a),sides=[-1,1],lights=[],bars=[],bells=[]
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
for(let n=0;n<3;n++){let m=new T.MeshBasicMaterial();cyl(p,m,2+n*.46,3.05,4,.19,.42).rotation.x=pi/2;lights.push({m,n,axis:1-k%2});if(n===1)targets.push({kind:"light",pos:new V(2.46,3.05,4).applyAxisAngle(new V(0,1,0),p.rotation.y)})}
merge(p)}
function tree(x,z,h=1){targets.push({pos:new V(x,2.35*h,z),kind:"tree"});cyl(town,0x916134,x,1,z,.15,2);for(let j=0;j<8;j++)ball(town,[0x479928,0x73b830,0x97d937][j%3],x+Math.sin(j*4)*.52,1.94+j*.18*h,z+Math.cos(j*4)*.5,.8*h)
B(0xf1e6cf,x,.25,z,2,.42,1.6,.12);B(0x589731,x,.54,z,1.86,.26,1.46,.1);for(let j=0;j<14;j++)ball(town,pick([0xff5594,white,gold]),x+rand()*1.7-.85,.71,z+rand()*1.2-.6,.116)}
function house(x,z,c,h){targets.push({pos:new V(x,h,z),kind:"home",h});let p=group(town,x,.13,z);if(z>0)p.rotation.y=pi
let b=(...a)=>box(p,...a);b(0xffebca,0,h/2,0,6,h,5,.09);b(c,0,h,0,6.38,.32,5.35,.07)
for(let i=-2;i<=2;i++){b(glass,i,1.2,2.51,.91,2.15,.09);b(0x81bee1,i,1.75,2.57,.82,.74,.04);for(let j=0;j<3;j++)b(pick([gold,white,red,green]),i+j*.26-.26,.8,2.6,.18,.42,.09)
if(h>4)b(glass,i,4,2.51,.74,1.26,.07)}
for(let j=0;j<13;j++)b(j%2?white:c,j*.46-2.76,2.64,2.86,.46,.17,1.04).rotation.x=.27
b(white,1,h+.36,0,2,.55,1.45,.07);merge(p)}
for(let i of sides){for(let j=0;j<5;j++){house(i*(10+j*7),-8,pick([blue,red,0x169a81]),j%2?5.4:3.2);if(i==1)house(16+j*7,10,red,3.2);house(i*(7+j*6.5),-24,blue,4+rand()*6);tree(i*(6+j*6.9),-5.14)}
if(i==1){tree(-12,5)}tree(i*5.3,-16)}
// Continue the roadside planting into the portrait crop.
for(let j=0;j<5;j++){
 let z=15.8+j*4
 B(0x86c552,12,.16,z,12,.06,4)
 tree(6.8,z,.82)
 
 if(j%2===0)tree(12,z+.3,1.13)
}
for(let s of sides)for(let j=0;j<5;j++){tree(s*(6+j*3.9),-30.4,.93);tree(s*(8+j*4),-34,.95)}
for(let j=0;j<4;j++){tree(7,36+j*4,.95);tree(13,36+j*4,.9)}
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
let arm=group(town,x,1.1,z);targets.push({kind:"rail",pos:new V(x,2.8,z)});bars.push({arm,i});for(let j=0;j<14;j++)box(arm,j%2?black:gold,-i*(j+.5)*.27,0,0,.272,.12,.12);merge(arm)}
merge(town);town.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial&&!bars.some(b=>b.arm===o.parent))o.fixed=true})
const names='car kei sport police fire ambulance bus taxi truck dump mixer garbage bike trailer classic formula crane icecream offroad doubledecker minivan carrier ladder carriage tank suv coupe post tanker tow snow delivery food roller tractor'.split(' '),lengths=[3.8,3.15,4,4,4.8,4.6,5.4,3.9,4.9,4.7,5,4.8,2.36,6,3.88,4.45,4.95,4.28,4.1,5.68,4.34,6,5.4,6,5,4.36,4.02,4.6,5.2,5,5.3,4.8,4.9,4.7,4.25],pool=names.map(()=>[]),cars=[],models=globalThis.KURUMA_MODELS||{},loader=new GLTFLoader()
// Special arrivals replace normal slots. Shuffle without replacement within each class.
let ultraDue=300+rand()*180,mythDue=600+rand()*300,ultras=[],myths=[],inspection=false
function specialClock(){
 if(time>=ultraDue&&!ultras.length)ultras=rand()<.5?[21,22]:[22,21]
 if(time<mythDue)return
 if(!myths.length){
  myths=[23,24,'inspection','sail','sub']
  for(let i=4;i>0;i--){let j=Math.floor(rand()*(i+1));[myths[i],myths[j]]=[myths[j],myths[i]]}
 }
 let kind=myths.at(-1)
 if(kind==='inspection'&&!railcar){inspection=true;nextTrain=time}
 else if(!(kind==='sail'||kind==='sub')||!harbor.arrive(kind))return
 myths.pop();mythDue=time+600+rand()*300
}
function rareToy(t){
 let root=group(scene),body=group(root),tool=group(body),L=lengths[t],f=L/2,wheels=[],legs=[],parts=[]
 let lamp=new T.MeshBasicMaterial(),stop=new T.MeshBasicMaterial(),blink=sides.map(()=>new T.MeshBasicMaterial()),beacon=new T.MeshBasicMaterial()
 let b=(...a)=>box(body,...a),u=(...a)=>box(tool,...a)
 const olive=0x687745,wood=0x894023,cream=0xffe6a2
 if(t===21||t===22){
  const c=t===21?0x1757b5:red
  b(black,0,.52,0,L,.31,1.77)
  b(c,f-.76,1.4,0,1.52,1.94,1.91,.16)
  b(glass,f-.63,1.77,0,1.31,.85,1.94,.11);b(glass,f,1.77,0,.1,.78,1.68,.04)
  b(steel,f,.74,0,.1,.27,1.82);b(black,f,1,0,.11,.36,.89)
  for(let s of sides){b(lamp,f+.052,.95,s*.71,.08,.24,.35);b(stop,-f,.64,s*.72,.06,.21,.33)}
  if(t===21){
   let palette=[red,white,green,gold,0x6bc8ff,0xff799c]
   for(let deck=0;deck<2;deck++){
    let y=.79+deck*1.06
    b(steel,-.8,y,0,4.38,.13,1.92)
    for(let j=0;j<3;j++){
     let x=-2.26+j*1.45,col=palette[j+deck*3]
     b(col,x,y+.35,0,1.32,.4,.86,.09);b(glass,x-.08,y+.63,0,.82,.3,.79,.08);b(col,x-.08,y+.79,0,.75,.07,.8)
     for(let s of sides)for(let k of sides)cyl(body,black,x+k*.41,y+.21,s*.416,.15,.12).rotation.x=pi/2
     b(lamp,x+.66,y+.37,0,.035,.09,.62)
    }
   }
   for(let s of sides)for(let x of [-2.92,-.08,1.32])b(blue,x,1.38,s*.89,.1,1.25,.1)
   b(beacon,f-.7,2.43,0,.34,.18,1.18)
  }else{
   b(red,-.78,1.36,0,3.74,1.65,1.95,.09)
   for(let s of sides){for(let i=0;i<3;i++)b(steel,-2+i*1.18,1.42,s*.98,1.02,1.03,.045);b(white,-.74,.81,s*.99,3.64,.12,.05)}
   b(beacon,f-.66,2.52,0,.42,.26,1.48,.08)
   cyl(body,steel,-1.87,2.44,0,.55,.47);tool.position.set(-1.87,2.68,0)
   let ext=group(tool);parts.push(ext)
   for(let [p,w,c] of [[tool,.46,white],[ext,.29,steel]]){
    for(let s of sides)box(p,c,1.95,.05,s*w,4.25,.16,.1)
    for(let i=0;i<13;i++)box(p,c,i*.33,.05,0,.086,.092,w*2)
   }
   box(ext,red,4.16,.17,0,.48,.59,1.03);merge(ext)
  }
 }else if(t===23){
  b(0x852344,-1.52,.93,0,2.49,.52,1.57,.15);b(gold,-1.51,.76,0,2.48,.12,1.63)
  b(0x772049,-1.56,2.45,0,2.56,.32,1.84,.15);b(gold,-1.56,2.29,0,2.61,.09,1.86)
  for(let s of sides){
   for(let x of [-2.55,-.5])b(wood,x,1.73,s*.71,.1,1.2,.1)
   b(cream,-1.55,1.36,s*.71,2.05,.4,.09);b(0xb22843,-2.27,1.91,s*.71,.46,.79,.13)
   b(wood,.55,.94,s*.52,2.22,.1,.1);b(lamp,-.43,1.78,s*.77,.18,.34,.19)
  }
  b(0x472648,-1.9,1.55,0,.3,.83,1.3)
  b(wood,1.42,1.18,0,1.69,.75,.76,.32);b(black,1.55,1.19,0,.17,.79,.79)
  b(black,.55,.99,0,.23,.96,.22,.08).rotation.z=-.32
  tool.position.set(1.99,1.4,0)
  u(wood,.14,.28,0,.52,.99,.54,.18).rotation.z=-.35
  u(black,-.09,.39,0,.17,.95,.47,.06).rotation.z=-.37
  u(wood,.53,.74,0,.91,.52,.52,.16).rotation.z=-.24
  u(0x47271d,.88,.62,0,.28,.38,.5,.09)
  for(let s of sides){
   u(wood,.3,1.09,s*.18,.14,.34,.14,.05);u(black,.55,.81,s*.26,.1,.1,.06)
   for(let j of sides){let leg=group(body,1.42+j*.54,.99,s*.24);box(leg,wood,0,-.42,0,.19,.9,.18);box(leg,black,.04,-.89,0,.26,.17,.2);merge(leg);legs.push({leg,phase:s*j})}
  }
 }else{
  b(olive,-.19,1,0,4.22,.76,1.9,.21)
  for(let s of sides){
   b(black,-.22,.54,s*.81,4.03,.91,.51,.26)
   b(olive,-.19,1.03,s*.84,4.22,.17,.54)
   b(lamp,1.94,1.13,s*.65,.08,.2,.29)
   for(let j=0;j<10;j++)b(0x515947,-1.96+j*.39,.94,s*1.065,.22,.11,.045)
  }
  tool.position.set(-.46,1.44,0)
  u(0x566b3e,0,.23,0,2.03,.79,1.44,.3);cyl(tool,olive,-.27,.67,0,.43,.2)
  cyl(tool,olive,1.78,.29,0,.13,2.05).rotation.z=pi/2
  u(black,2.76,.29,0,.26,.32,.32,.04)
  u(steel,-.68,1.14,.36,.037,1.09,.037);u(0xff8536,-.96,1.53,.36,.55,.32,.044)
 }
 for(let s of sides)for(let x of t===23?[-2.27,-.65]:t===24?[-1.69,-.96,-.23,.5,1.23]:[-f+.65,-f+1.56,f-.7]){
  let rad=t===23?.59:t===24?.35:.4,steering=group(root,x,rad+(t===24?.11:0),s*(t===24?1.04:.89)),wheel=group(steering)
  if(t===23){
   part(wheel,new T.TorusGeometry(.54,.058,6,20),wood,0,0,0)
   for(let j=0;j<5;j++)box(wheel,gold,0,0,0,1.04,.044,.06).rotation.z=j*pi/5
  }else cyl(wheel,t===24?olive:black,0,0,0,rad,t===24?.075:.22).rotation.x=pi/2
  cyl(wheel,t===23?wood:steel,0,0,s*.08,.16,.12).rotation.x=pi/2
  box(wheel,black,0,0,s*.15,.21,.058,.04)
  merge(wheel);wheels.push({wheel,steering,front:false})
 }
 merge(tool);merge(body)
 return {root,body,tool,wheels,lamp,stop,blink,beacon,L,t,legs,parts}
}
function make(t){
if(t>=21&&t<=24){let a=rareToy(t);attachModel(a);return a}
let root=group(scene),body=group(root),L=lengths[t],f=L/2,w=t==12?.65:L>4.5?1.98:1.76,c=[pick([blue,red,white,0x31baab]),pick([gold,0xff7277,0x61ceef]),0xff4624,white,red,white,white,gold,blue,gold,gold,0x41b788,red,0x2356ba,0x854141,pick([red,blue,0x08b79e]),gold,0xff86ac,0x689437,0xd71934,pick([0x6142ad,0x31aeb0,0x86b9eb]),blue,red,white,green,pick([0x32867c,0xff9322,white,blue]),pick([0xb51232,0x55bdeb,gold,white]),red,blue,gold,0xff8319,0x1a967f,0xffa048,gold,green][t],b=(...a)=>box(body,...a),wheels=[],lamp=new T.MeshBasicMaterial(),stop=new T.MeshBasicMaterial(),blink=sides.map(()=>new T.MeshBasicMaterial()),beacon=new T.MeshBasicMaterial(),tool=group(body),large=t>=27||[4,8,9,10,11,13,16].includes(t),van=t==5||t==6||t==17||t==19||t==20
if(!gl)box(root,0x394154,.14,.045,-.1,L+.14,.02,w+.28);let base=t==26?.73:t==12?.42:t==2?.64:.84,roof=t==25?1.95:t==26?1.44:t==2?1.2:t==20?1.97:van?2.48:large?2.34:t==1?1.88:1.62
if(t==15){
 b(black,0,.31,0,L-.45,.13,1.43,.04)
 b(c,-.48,.6,0,2.47,.67,1.42,.21)
 b(c,1.08,.58,0,2.2,.39,.54,.13).rotation.z=-.136
 b(white,1.11,.79,0,1.77,.04,.16).rotation.z=-.136
 b(black,-.17,.93,0,.95,.17,.8,.07)
 ball(body,gold,-.16,1.13,0,.32);b(glass,.075,1.15,0,.19,.17,.56,.07)
 b(c,-1.11,1.06,0,.69,.56,.49,.13)
 b(white,-1.94,1.09,0,.5,.14,1.93)
 b(black,1.95,.29,0,.53,.13,1.96)
 for(let i of sides){b(c,-1.93,.88,i*.84,.42,.69,.12);b(c,1.95,.41,i*.93,.5,.35,.09);b(white,-.32,.74,i*.707,.86,.15,.044)}
}else{
b(t==3?black:c,0,base/2+.36,0,L,base,w,.16);b(black,0,.39,0,L-.15,.16,w*.9,.05)
if(t==12){b(black,-.33,1,0,1,.24,.56,.12);b(steel,.7,1.27,0,.13,.18,1);ball(body,blue,0,1.42,0,.47);ball(body,white,.17,2,0,.39);b(glass,.46,2,0,.22,.26,.55,.08)}
else{
let x=t==25?-.38:t==26?-.29:large?f-.83:t==20?-.27:van?-.08:t==14?-.52:-.13,l=t==25?3.25:t==26?2.12:large?1.6:t==20?L-.67:van?L-.21:t==1?2.73:t==14?1.87:2.51
b(glass,x,(roof+base+.24)/2,0,l,roof-base-.23,w-.11,.23)
b(t===25?black:c,x,roof,0,t===26?1.57:l-.24,.16,w-.12,.08)
if(t===25){
 for(let i of sides){
  b(steel,x,2.09,i*.62,2.45,.09,.09,.04)
  b(black,0,.53,i*.88,3.93,.23,.11,.04)
  for(let j of sides)b(black,j*1.46,.83,i*.884,.99,.15,.07,.05)
 }
 b(steel,f,.55,0,.12,.19,1.41)
 b(black,-1.28,1.56,0,.14,.74,1.68)
}
if(t===26){
 b(glass,-1.4,1.22,0,1.05,.115,1.51,.04).rotation.z=.4
 b(glass,.74,1.23,0,.89,.11,1.5,.04).rotation.z=-.52
 b(c,-1.82,1.16,0,.28,.1,1.72,.04)
 b(black,1.56,1.091,0,.54,.04,.8,.02)
}
for(let i of sides){
b(c,x,base+.22,i*(w/2-.025),l,.29,.1,.04)
for(let j=0;j<=(t==20?3:van?5:2);j++)b(c,x+(l-.3)*(j/(t==20?3:van?5:2)-.5),(roof+base+.29)/2,i*(w/2-.062),.095,roof-base-.29,.055)
b(black,x+l*.39,base+.5,i*w*.54,.22,.15,.17,.04)
b(steel,x-.36,base+.18,i*w*.5,.26,.055,.044)
if(van)b(t==5?red:t==19?gold:t==20?steel:green,0,.94,i*w*.5,L-.15,.2,.04)
}
b(black,f,.74,0,.056,.34,w*.45);b(white,f+.04,.56,0,.04,.16,.36);b(steel,f,.84,0,.08,.05,w*.46)
if(t==14)for(let i of sides)b(black,0,.64,i*.83,L-.22,.35,.36,.16)
if([3,4,5,7].includes(t)){b(beacon,x,roof+.21,0,.43,.26,t==7?.7:1.34,.11);b(white,x,roof+.08,0,.5,.08,1.35)}
if(t==19){
 b(c,0,2.85,0,L-.08,1.34,w,.19)
 b(white,0,3.54,0,L-.28,.14,w-.12,.07)
 b(black,f-.04,2.98,0,.09,.74,w-.23,.04)
 b(black,f-.04,2.24,0,.1,.34,1.36)
 for(let i of sides){
  for(let j=-3;j<=3;j++)b(glass,j*.75,2.97,i*w*.5,.61,.72,.074,.035)
  b(gold,0,2.32,i*w*.5,L-.23,.085,.05)
 }
}
if(t==20){b(black,-1,2.04,0,1.53,.13,1.1,.06);b(steel,f,.69,0,.09,.11,1.46)}
if(t==6||t==19||t==20){if(t==6)b(steel,-.7,roof+.13,0,2,.21,1.2,.1);tool.position.set(t==20?-.19:1.34,t==20?1.1:1.4,t==20?-.9:-1);if(t==20)tool.scale.set(1.34,.78,1);box(tool,glass,0,0,0,.9,1.83,.09);box(tool,white,0,-.49,-.06,.84,.64,.08)}
if(large){let d=L-1.77,q=-.85
if(t>=27){if(t===28){
 cyl(body,steel,q,1.91,0,.97,d).rotation.z=pi/2
 for(let i of sides)cyl(body,blue,q+i*1.19,1.91,0,.99,.17).rotation.z=pi/2
 b(steel,q,2.89,0,.72,.1,.52)
}else if(t===29){
 b(black,-.68,1,0,3,.23,1.95);tool.position.set(.4,1.16,0)
 box(tool,gold,-1.25,.12,0,2.8,.37,.46);box(tool,black,-2.59,-.18,0,.1,.58,.1);box(tool,red,-2.58,-.5,0,.33,.14,.22)
}else if(t===30||t===34||t===33){
 b(c,-.8,1.33,0,2.5,.83,1.65,.12);b(black,-.48,2,0,.16,1.3,.15)
 if(t===30){tool.position.set(f,.44,0);box(tool,gold,0,0,0,.23,.82,2.57);for(let j=-2;j<=2;j++)box(tool,black,.13,0,j*.49,.04,.79,.18).rotation.x=.35}
 if(t===33){tool.position.set(-1.6,.65,0);cyl(tool,steel,0,0,0,.62,2.18).rotation.x=pi/2;box(tool,black,0,.62,0,.09,.04,2.1)}
 if(t===34)for(let i of sides){cyl(body,black,-1,.78,i,.78,.55).rotation.x=pi/2;cyl(body,gold,-1,.78,i*1.3,.41,.07).rotation.x=pi/2}
}else{
 b(c,q,1.8,0,d,1.98,w,.1)
 for(let i of sides){
 b(white,q,1.6,i, d,.22,.06)
 if(t===27){b(white,q,2.37,i,.94,.12,.05);b(white,q,2.11,i,.94,.12,.05);b(white,q,1.96,i,.13,.38,.05)}
 if(t===32)b(glass,q,2,i,2.45,1.12,.09)
 }
 if(t===32){tool.position.set(q,2.6,1.06);for(let j=-3;j<=3;j++)box(tool,j%2?red:white,j*.36,-.61,0,.36,1.26,.09)}
}
}else if(t==16){
 tool.position.set(-1.53,1.53,0);b(black,-1.14,1.24,0,1.84,.38,1.46)
 box(tool,gold,1.65,0,0,3.88,.48,.46,.09)
 for(let i=0;i<5;i++)box(tool,black,i*.65,0,0,.13,.49,.47)
 box(tool,steel,3.64,0,0,.34,.34,.35);box(tool,black,3.68,-.39,0,.055,.87,.06);box(tool,red,3.68,-.83,0,.26,.2,.2)
}else if(t==10){tool.position.set(q,1.84,0);for(let i of sides){cyl(tool,white,i*.62,0,0,i==1?.65:.49,1.22,1).rotation.z=-i*pi/2}box(tool,blue,0,.85,0,.49,.33,.32);tool.rotation.z=.19}
else if(t==9){tool.position.set(-f,1,0);box(tool,gold,d/2,.53,0,d,1.13,w,.07);box(tool,black,d/2,1.1,0,d-.19,.06,w-.18);for(let i of sides)for(let j=0;j<5;j++)box(tool,0xf29400,.25+j*.56,.5,i,.1,.96,.09)}
else{b(t==4||t==11?c:0xe8ecf0,q,1.76,0,d,1.94,w,.13)
for(let i of sides){for(let j=0;j<8;j++)b(steel,-f+.25+j*d/8,1.83,i*.99,.058,1.22,.044)
if(t==4){b(steel,q,2.89,i*.42,d+.5,.12,.1);b(gold,q,1.14,i,d,.11,.06)}}
if(t==4){tool.position.set(-2.22,3,0);for(let j=0;j<10;j++)box(tool,white,j*.32,0,0,.07,.09,.87)
for(let i of sides)box(tool,white,1.52,0,i*.43,3.24,.11,.11);box(tool,red,3.1,.14,0,.6,.23,.26)}
if(t==11){tool.position.set(-f,2.6,0);box(tool,0x1c786b,0,-.76,0,.26,1.53,w-.16,.09)}}}}
if(t==17){
 for(let i of sides)for(let j=0;j<7;j++)b(j%2?white:0xf34277,j*.4-1.61,2.16,i*.94,.41,.27,.29,.035)
 tool.position.set(-.5,2.49,0);cyl(tool,0xf89b45,0,.41,0,.43,.86,.14);ball(tool,white,0,.99,0,.51);ball(tool,0xff659f,0,1.4,0,.34)
}
if(t==18){b(black,-.2,1.79,0,2.2,.16,1.47);for(let j=0;j<4;j++)b(gold,.76,1.95,j*.36-.54,.21,.2,.24);cyl(body,black,-1.94,1.16,0,.56,.36).rotation.z=pi/2;for(let i of sides)b(black,0,.49,i*.88,3.55,.22,.18)}
}
for(let i of sides){b(lamp,f,t==15?.42:.93,i*w*.34,.09,.21,w*.21,.04);b(stop,-f,t==15?.62:.88,i*w*.32,.06,.21,w*.24);b(blink[(i+1)/2],f-.13,t==15?.4:.9,i*w*.49,.19,.14,.07)}
for(let i of (t==12?[0]:sides))for(let j of (L>=4.7?[-1,-.48,1]:sides)){
let steering=group(root,j*(f-.72)*(t==12?1.65:1),.39,i*w*.46),wheel=group(steering)
cyl(wheel,black,0,0,0,.39,.28).rotation.x=pi/2
for(let a of i?[i]:sides){cyl(wheel,steel,0,0,a*.15,.244,.034).rotation.x=pi/2;box(wheel,black,0,0,a*.176,.28,.079,.04)}
merge(wheel);wheels.push({steering,wheel,front:j>0})}
merge(tool);merge(body)
let a={root,body,tool,wheels,lamp,stop,blink,beacon,L,t}
attachModel(a);return a}
function attachModel({root,body,wheels,t}){
if(models[names[t]])loader.load(models[names[t]],g=>{body.visible=false;wheels.forEach(a=>a.steering.visible=false);root.add(g.scene);root.userData.glb=g.scene})
}
let time=0,playing=false,closed=false,next=[1,5,9,13],convoy=-1
// distance s measured from start of arc. heading angles clockwise in XZ.
function spawn(k,t,s,turn=pick([-1,0,0,0,1])){
let a=pool[t].pop()||make(t);a.root.visible=true
if((t>=21&&t<=24)||t==15)turn=0;if(t==13)turn=1;if((t==6||t==19)&&k==2)turn=0
let radius=4+turn*1.77
Object.assign(a,{s,k,turn,radius,len:turn?radius*pi/2:8,out:(k+turn+4)%4,v:0,gait:0,clop:0,speed:(t==23?2.48:t==24?2.8:t==15?5.42:t==12||t==2?4.8:a.L>4.5?3.16:3.88)+rand()*.54,fx:0,work:0,waiting:0,checked:false,called:false,pending:false,pass:false,priority:[3,4,5].includes(t)&&rand()<.34,bus:t==6||t==19,flash:0})
cars.push(a);pose(a)}
function pose(a){
let {k,s,turn,len,radius}=a,h=k*pi/2,u=Math.max(0,Math.min(len,s)),d=turn*u/radius
let x=-4+Math.min(s,0)+(turn?radius*Math.sin(u/radius):u)+Math.max(0,s-len)*Math.cos(d),z=-1.77+turn*radius*(1-Math.cos(d))+Math.max(0,s-len)*Math.sin(d)
a.root.position.set(x*Math.cos(h)-z*Math.sin(h),0,z*Math.cos(h)+x*Math.sin(h));a.root.rotation.y=-h-d}
spawn(0,4,3,0);cars[0].pass=true;spawn(0,6,-5,0);spawn(1,5,-4.05,0);spawn(2,7,-4,0);spawn(3,3,-3.64,0);
function signal(k){if(crossing)return 2;let t=(time+signalOffset+9*(k%2))%18;return t<6.5?0:t<7.6?1:2}
let rareAt=15+rand()*12,rareBag=[15,19,20]
function traffic(dt){
specialClock()
for(let l of lights)l.m.color.setHex(l.n==signal(l.axis)?[0x00ff96,0xffce01,0xff2412][l.n]:0x39434a)
for(let k=0;k<4;k++)if(time>next[k]&&cars.filter(a=>a.k===k&&a.s<0).length<3&&!cars.some(a=>a.k==k&&a.s< -25)){
let t=convoy==k?4:pick([0,0,0,25,26,27,28,29,31,32,33,34,1,1,2,3,4,5,6,7,8,9,10,11,12,13,rand()<.2?14:0])
if(convoy!=k&&k%2===0&&time>=mythDue&&typeof myths.at(-1)==="number"){t=myths.pop();mythDue=time+600+rand()*300}
else if(convoy!=k&&k%2===0&&time>=ultraDue&&ultras.length){t=ultras.pop();ultraDue=time+300+rand()*180}
else if(time>=rareAt&&convoy!=k){
 if(!rareBag.length)rareBag=[15,16,17,18,19,20]
 t=rareBag.splice(Math.floor(rand()*rareBag.length),1)[0];rareAt=time+28+rand()*25
}
if(weather===2&&k===0&&convoy!==k&&t<15)t=30;convoy=convoy==k?-1:t==4&&rand()<.34?k:convoy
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
a.pending=false;a.work=time+(t===22?4.4:1.9);effect([6,19,20].includes(t)?'door':'work',pan(a.root))}
let target=a.work>time?0:Math.min(a.speed*(a.fx>time&&[2,3,4,5,15,26].includes(t)?1.38:1),Math.sqrt(8*Math.max(0,gap)),turn&&s>-2&&e<0?2.55:10)
let brake=target<a.v-.02
a.v+=Math.max(-6*dt,Math.min(3*dt,target-a.v));a.s+=Math.max(0,Math.min(gap,a.v*dt));pose(a)
if(e>36){a.root.visible=false;pool[t].push(a);cars.splice(cars.indexOf(a),1);continue}
let on=a.fx>time,run=on||(t===22&&a.work>time)||(a.priority&&s>-10&&e<6),work=Math.sin(pi*limit((a.work-time)/1.9))
a.lamp.color.setHex(on?0xffff68:0xfff6df);a.stop.color.setHex(brake||a.v<.2?0xff1709:0x9d1718)
a.beacon.color.setHex(t===21?(on&&Math.sin(time*12)>0?0xfffa82:0xe98c13):t==7?on?gold:white:run&&Math.sin(time*14)>0?0xffd2bf:0xef0013)
a.blink.forEach((m,i)=>m.color.setHex(turn==2*i-1&&s>-11&&e<0&&time%1<.5?gold:0xa55018))
a.body.position.y=on&&[2,12,15,18,26].includes(t)?.048*Math.sin(time*59):0
a.body.rotation.x+=((s>0&&e<0?turn*.068:0)-a.body.rotation.x)*.14;a.body.rotation.z+=((brake?-.055:target>a.v+.3?.033:0)-a.body.rotation.z)*.16
a.wheels.forEach(o=>{o.wheel.rotation.z-=dt*a.v/.39;o.steering.rotation.y=o.front&&s>0&&e<0?-.39*turn:0})
if(t===22){
 let lift=Math.sin(pi*limit((a.work-time)/3.7))**2
 a.tool.rotation.z=.85*lift;a.parts[0].position.x=2.65*lift
}
if(t===23){
 a.gait+=dt*a.v*3.8
 for(let {leg,phase} of a.legs)leg.rotation.z=phase*.48*Math.sin(a.gait)
 a.tool.rotation.z=.08*Math.sin(a.gait)+(on?.16*Math.sin(time*7):0)
 if(a.v>.5&&a.gait>=a.clop&&Math.abs(a.root.position.x)<12){effect('hoof',pan(a.root));a.clop=a.gait+2*pi}
}
if(t===24)a.tool.rotation.y=on?.7*Math.sin(pi*(a.fx-time)):0
if(t==16)a.tool.rotation.z=.48+.63*Math.sin(pi*limit((a.fx-time)/2))
if(t==17)a.tool.rotation.z=on?.32*Math.sin(time*10):0
if(t==6||t==19||t==20)a.tool.position.x=(t==20?-.19:1.34)-work*(t==20?1.12:.86)
if(t==9||t==11)a.tool.rotation.z=work*(t==9?.64:-1.2)
if(t===4)a.tool.rotation.z=.65*Math.sin(pi*limit((a.fx-time)/3.4))
if(t===29)a.tool.rotation.z=-.56*Math.sin(pi*limit((a.fx-time)/2))
if(t===30)a.tool.rotation.y=.5*Math.sin(pi*limit((a.fx-time)))
if(t===32)a.tool.rotation.z=-1.1*Math.sin(pi*limit((a.fx-time)/2))
if(t===33)a.tool.rotation.z-=dt*a.v/.61
if(t==10)a.tool.rotation.x+=dt*(on?9:1)
if(a.priority&&s>-9&&!a.called){effect(t,pan(a.root));a.called=true}
}}
let ac,master,noise,voices=[],lastTap=-1
const samples={},running=new Map()
let lastMix=-1
async function loadClip(name){
 try{
  const res=await fetch(window.clips?.[name]||'audio/'+name+'.mp3')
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
  if(a.t===23)continue
  let q=a.root.position.clone();q.y=1;q.project(camera)
  let strength=limit((1.2-Math.max(Math.abs(q.x),Math.abs(q.y)))*3)
  if(strength>0)near.push({a,strength,x:q.x,score:strength*(.45+a.v/4)/(1+q.lengthSq())})
 }
 near.sort((a,b)=>b.score-a.score);near.length=Math.min(near.length,4)
 for(let [a,v] of running)if(!near.some(n=>n.a===a)){
  v.gain.gain.setTargetAtTime(0,now,.065);v.src.stop(now+.32);running.delete(a)
 }
 for(let {a,strength,x} of near){
  let heavy=a.t>=27||[4,6,8,9,10,11,13,19,21,22,24].includes(a.t),name=heavy?'diesel':'idle'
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
 const name=t===31?'ferry':t===21?'dig':t==='door'?'doors':t===2?'rev':[10,12].includes(t)?'motor':[0,1,6,7,8,9,13,14].includes(t)?'horn':null
 if(!name||!samples[name])return false
 const rate=[1,1.21,1,1,1,1,.72,1.07,.65,.59,.69,1,1.3,.52,.88][t]??1
 const duration=samples[name].duration/rate
 if(voices.filter(end=>end>now).length>=5)return true
 let v=voice(name)
 v.pos.pan.value=x;v.src.playbackRate.value=rate
 v.gain.gain.value=(name==='ferry'?.46:name==='horn'?.64:.51)*(1-.25*Math.abs(x))
 v.src.start(now);voices.push(now+duration)
 return true
}

function audio(){
if(!ac){ac=new AudioContext();for(let name of ["idle","diesel","rev","motor","horn","doors","dig","jet","heli","ferry"])loadClip(name);master=ac.createGain();let comp=ac.createDynamicsCompressor();master.connect(comp).connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rand()*2-1}
master.gain.value=+vol.value;ac.resume()}
vol.oninput=()=>master.gain.setTargetAtTime(+vol.value,ac.currentTime,.04)
function pan(o){return Math.max(-1,Math.min(1,o.position.clone().project(camera).x))}
function effect(t,x=0){
if(t===32)t=8
if(t===33)t=4
if(t===29)t=6
if(t===30)t=7
if(t===25)t=2
if(t===26)t='work'
if(t===28)t=10
if(!ac||ac.state!='running')return
let now=ac.currentTime;voices=voices.filter(v=>v>now);if(voices.length>8||playClip(t,x,now))return
let p=ac.createStereoPanner();p.pan.value=x;p.connect(master)
function note(freq,d,v=.14,start=0,type='sine',cut=1400){
let o=freq?ac.createOscillator():ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter(),at=start+now
if(freq){o.type=type;let list=[freq].flat();list.forEach((f,i)=>o.frequency.linearRampToValueAtTime(f,at+i*d/Math.max(1,list.length-1)))}else{o.buffer=noise;o.loop=true}
filter.frequency.value=cut;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v*(1-.34*Math.abs(x)),at+Math.min(.04,d*.2));g.gain.exponentialRampToValueAtTime(.0001,at+d+.04)
o.connect(filter).connect(g).connect(p);o.start(at);o.stop(at+d+.06)}
voices.push(now+.55)
if(t==="bark"){for(let i=0;i<2;i++)note([260,530,190],.17,.12,i*.24,"sawtooth",920);return}if(t==="bird"||t==="duck"){for(let i=0;i<3;i++)note(t==="bird"?[1280,2070,1620]:[710,420,345],.14,.09,i*.19,"triangle",2500);return}
if(t==="chime"){[523,659,784].forEach((f,i)=>note(f,.46,.115,.095*i));return}
if(t==="water"){note(0,1.8,.19,0,"sine",3500);return}
if(t==='hoof'||t===34){
 for(let i=0;i<2;i++){note([238-i*34,80],.085,.106,i*.132,'triangle');note(0,.055,.075,i*.132,'sine',880)}
 if(t===34)for(let i=0;i<3;i++){note(830,.48,.09,i*.24);note(1244,.32,.044,i*.24)}
 return
}
if(t===35){note([55,86,59],1.6,.14,0,'sawtooth',310);for(let i=0;i<10;i++){note(0,.09,.14,i*.118,'sine',820);note(130+i%2*43,.08,.067,i*.118)}return}
if(t===36){for(let f of [392,494])note([f*.97,f,f],1.35,.095,0,'triangle');return}
if(t===37){for(let i=0;i<2;i++)for(let f of [523,780,1060])note(f,1,.064,i*.41);note(0,1,.115,0,'sine',590);return}
if(t===38){for(let i of [0,.61]){note([760,752],.76,.12,i);note(378,.66,.055,i+.06)}return}
if(t==31){note(126,2,.14,0,"triangle");note(168,2,.13);return}
if(t==27){[659,784,988,784].forEach((f,i)=>note(f,.38,.115,i*.15));return}
if(t==21||t==22){note([77,142,106,70],1.7,.13,0,'sawtooth',440);note(0,1.3,.24,.3,'sine',1250);note(85,.25,.18,1.35);return}
if(t==23||t==24){note(t==23?[104,161,98]:[320,655,302],1.1,.092,0,'triangle');note(0,.92,.21,0,'sine',1200);return}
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
let p=group(scene),n=[4,4,8,5,4,5][t],color=[green,red,blue,blue,gold,blue][t],lamp=new T.MeshBasicMaterial()
for(let j=0;j<n;j++){let x=-j*6.15,b=(c,u,y,z,...a)=>box(p,c,x+u,y,z,...a)
b(black,0,.41,0,5.86,.44,2)
if(t==4&&!j){cyl(p,black,x,1.45,0,.92,4.68).rotation.z=pi/2;cyl(p,black,x+1.62,2.59,0,.49,.92,.33);b(black,-2,1.68,0,1.66,2.54,2.3);b(red,0,.56,0,5.94,.22,2.32)
for(let k=-2;k<3;k++)cyl(p,steel,x+k,.56,0,.48,2.26).rotation.x=pi/2}
else if(t==2&&j){b(pick([0xb43156,blue,green]),0,1.57,0,5.84,2.24,2.15,.08);for(let i=-5;i<=5;i++)b(steel,i*.51,1.63,1.08,.06,2.1,.04)}
else{let nose=(t==3||t==5)&&!j,l=nose?4:6,u=nose?-1:0
b(t==0?0xd0d7da:t==4?0x61402e:t==5?0xffdc10:white,u,1.62,0,l,2.38,2.29,.28)
b(color,u,1.13,0,l+.01,.26,2.31)
for(let m=0;m<(nose?4:6);m++)b(glass,-2.41+m*.94,1.95,0,.71,.71,2.32,.08)
b(glass,u+l/2,2,0,.12,.86,1.94,.07)
if(nose){b(t==5?0xffdc10:white,1.74,1.05,0,4.65,1.25,2.24,.57);b(t==5?0xffdc10:white,1.86,1.79,0,3.64,.56,2.13,.27).rotation.z=-.37}
else b(steel,0,2.86,0,2.4,.21,1.31,.1)}
if(t==5&&j)for(let i of sides)b(lamp,i*.84,3.04,0,.58,.21,1.21,.08)
if(!j)for(let i of sides)b(lamp,t==3||t==5?3.98:2.99,1.08,i*.68,.12,.29,.39)}
merge(p);p.visible=false;trains.push({p,lamp,n,t,fx:0})}
for(let i=0;i<6;i++)train(i)
for(let i=0;i<8;i++){let q=ball(scene,0xe1e5ef,0,0,0,.56);q.visible=false;smoke.push(q)}
let nextTrain=35+rand()*15,which=0,railcar,gate=0,warn=0,ring=0,road=0,track=0
function railway(dt){
if(time>=nextTrain&&!railcar){
let t=inspection?5:which==0?0:which==1?3:pick([0,1,1,2,2,3,3,0,4]);which++;inspection=false;let elevated=t===3||t===5
railcar=trains[t];railcar.whistle=false;railcar.p.position.set(-37,elevated?3.93:.24,elevated?high:rail);closed=!elevated;warn=time;nextTrain=time+65+rand()*45}
let clear=!cars.some(a=>Math.abs(a.root.position.z-rail)<2.1+a.L/2)
gate=limit(gate+dt*(closed?(clear&&time-warn>1?.72:0):-1))
for(let {arm,i} of bars)arm.rotation.z=-i*(1-gate)*1.49
bells.forEach((m,j)=>m.color.setHex(closed&&j%2==Math.floor(time*3)%2?0xff2011:0x581119))
if(closed&&time>ring){effect('bell',.16);ring=time+.55}
if(railcar&&(gate==1||!closed)){
let {p,n,t,fx,lamp}=railcar;p.visible=true;p.position.x+=dt*[8,10,7,14,7,9.5][t];lamp.color.setHex(t===5?(time<fx?(Math.sin(time*12)>0?0x72ffff:0xffffff):0x54678a):time<fx?gold:white)
if(t==4&&!railcar.whistle&&p.position.x>-15){effect(19,-.8);railcar.whistle=true}if(time>track){effect('track',pan(p));track=time+.19}
if(t==4)smoke.forEach((q,i)=>{let u=(time*.63+i/8)%1;q.visible=true;q.position.set(p.position.x+1.6-6*u,3.3+3*u,rail);q.scale.setScalar(.4+u)})
if(p.position.x>36+n*6.15){p.visible=false;closed=false;railcar=null;smoke.forEach(q=>q.visible=false)}}
if(!samples.idle&&time>road){let a=pick(cars.filter(a=>a.t!==23&&a.v>1&&Math.abs(pan(a.root))<.97));if(a)effect('road',pan(a.root));road=time+.23}}
// Off-road toys occupy the near right block, outside all traffic paths.
function construction(){
 let lot=group(scene,8.05,.18,8.7)
 box(lot,0xd6ac73,0,0,0,6.2,.13,6.6,.06)
 for(let i=0;i<5;i++){
  let x=-2.6+i*1.29
  cyl(lot,0xff641a,x,.39,-3,.055,.64,.23);cyl(lot,white,x,.42,-3,.119,.12,.15)
  box(lot,black,x,.12,-3,.5,.075,.5)
 }
 for(let i=0;i<14;i++)ball(lot,i%2?0xaf7345:0xc58d52,-1.55+rand()*1.7,.12,1.13+rand(),.3+rand()*.38)
 for(let j=0;j<6;j++)box(lot,j%2?black:gold,2.93,.39,j-2.5,.15,.66,.94)
 merge(lot)
 let dig=group(lot,-1.14,.13,-1.26),upper=group(dig,0,.57,0)
 for(let s of sides){
  box(dig,black,s*.72,.29,0,.51,.58,2.48,.18)
  for(let i=-1;i<=1;i++)cyl(dig,steel,s*.96,.29,i*.76,.2,.08).rotation.z=pi/2
 }
 box(upper,gold,0,.32,-.19,1.92,.7,1.91,.19)
 box(upper,glass,.44,1.12,-.13,.9,1.13,1.36,.13)
 box(upper,gold,.44,1.74,-.13,1,.18,1.49,.07)
 for(let s of sides)box(upper,gold,.88,1.1,s*.56-.13,.1,1.18,.1)
 let boom=group(upper,-.46,.64,.37),stick=group(boom,0,0,1.81),bucket=group(stick,0,0,1.46)
 for(let [joint,L] of [[boom,1.81],[stick,1.46]]){
  box(joint,gold,0,0,L/2,.37,.38,L+.14,.08)
  cyl(joint,black,0,0,0,.21,.48).rotation.z=pi/2
  box(joint,steel,0,.24,L/2,.12,.12,L*.82)
 }
 box(bucket,black,0,-.12,.22,.92,.55,.65,.1)
 for(let i=-1;i<=1;i++)box(bucket,steel,.31*i,-.32,.62,.14,.13,.33)
 let soil=ball(bucket,0xb47940,0,.08,.36,.38)
 let truck=group(lot,1.48,.12,.8),bed=group(truck,0,.82,-1.86)
 box(truck,black,0,.53,0,1.64,.34,4)
 box(truck,0xff6416,0,1.23,1.3,1.84,1.58,1.46,.14)
 box(truck,glass,0,1.54,1.39,1.87,.62,1.36,.09)
 box(truck,black,0,1,2.05,.91,.33,.05)
 for(let s of sides){
  box(truck,white,s*.66,1,2.05,.38,.24,.06)
  for(let i of [-1.4,-.53,1.35]){
   cyl(truck,black,s*.8,.43,i,.42,.32).rotation.z=pi/2
   cyl(truck,steel,s*.97,.43,i,.22,.05).rotation.z=pi/2
  }
  box(bed,gold,s*.87,.56,1.18,.17,1.1,2.44)
 }
 box(bed,gold,0,.11,1.18,1.8,.19,2.45)
 box(bed,gold,0,.57,2.36,1.88,1.04,.12)
 for(let i=0;i<12;i++)ball(bed,0x97613c,rand()*1.14-.57,.62,.34+rand()*1.7,.46)
 for(let p of [dig,upper,boom,stick,bucket,truck,bed])merge(p)
 const toys=[{obj:dig,fx:0,sound:21},{obj:truck,fx:0,sound:22}]
 function update(){
 let u=limit(1-(toys[0].fx-time)/3.6),scoop=Math.sin(pi*limit(u*2)),swing=Math.sin(pi*limit((u-.39)/.61))
 upper.rotation.y=.22+swing*1.13
 boom.rotation.x=-1.04+scoop*.63-swing*.13
 stick.rotation.x=1.93-.18*scoop
 bucket.rotation.x=-.48-.92*Math.sin(u*pi)
 soil.visible=u>.27&&u<.71
 bed.rotation.x=-.88*Math.sin(pi*limit((toys[1].fx-time)/2.8))
 }
 update();return {toys,update}
}
const works=construction()
function flying(jet){
 let obj=group(scene),rotor=group(obj,0,1.18,0),tail=group(obj,-3.04,.56,.12),lamp=new T.MeshBasicMaterial({color:red})
 let b=(...a)=>box(obj,...a)
 if(jet){
  b(white,-.06,0,0,7.15,1.33,1.47,.62)
  for(let s of sides)part(obj,new T.SphereGeometry(1,18,12),white,3.47*s,0,0).scale.set(s>0?1.2:1.01,.661,.733)
  b(glass,4,.21,0,.38,.29,1.12,.13)
  b(blue,-.1,-.32,0,6.94,.21,1.49,.07)
  b(glass,3.54,.22,0,.54,.42,1.43,.17)
  b(blue,-3.59,.89,0,.89,1.93,.22,.09).rotation.z=.38
  for(let s of sides){
   b(white,-.24,.02,2.34*s,1.54,.21,4.7,.1).rotation.y=-s*.34
   b(blue,-3.3,.23,s*1.2,.88,.16,2.14,.06).rotation.y=-s*.3
   cyl(obj,blue,.52,-.33,s*2.33,.45,1.65).rotation.z=pi/2
   cyl(obj,black,1.36,-.33,s*2.33,.32,.05).rotation.z=pi/2
   for(let i=-5;i<=5;i++)b(glass,i*.48,.15,s*.73,.23,.24,.06,.026)
   b(lamp,-1,.06,s*4.53,.36,.18,.21)
  }
 }else{
  b(0xff5a18,.34,0,0,3.42,1.69,1.69,.68)
  b(glass,1.11,.19,0,1.99,1.1,1.7,.51)
  b(white,.1,.2,0,.16,1.16,1.72)
  b(0xff5a18,-2.05,.31,0,2.66,.42,.43,.12).rotation.z=-.13
  b(white,-3,.54,0,.5,1.36,.18,.08)
  b(lamp,-3,1.25,0,.24,.19,.24)
  for(let s of sides){
   b(black,.21,-1.04,s*.77,3.12,.11,.14)
   for(let x of [-.61,1.09])b(steel,x,-.81,s*.69,.11,.57,.12)
  }
  cyl(obj,black,0,.95,0,.11,.57)
  for(let i=0;i<2;i++){box(rotor,black,0,0,0,6.38,.058,.17).rotation.y=i*pi/2;box(tail,black,0,0,0,1.51,.098,.063).rotation.z=i*pi/2}
 }
 for(let p of [obj,rotor,tail])merge(p)
 if(jet)obj.scale.setScalar(1.34)
 obj.visible=false
 return {jet,obj,rotor,tail,lamp,sound:jet?24:23,fx:0}
}
const aircraft=[flying(false),flying(true)]
let heliAt=55+rand()*40,planeAt=160+rand()*100,flight
function airAudio(a){
 if(!ac)return
 let key=a.jet?'jet':'heli'
 if(samples[key]){let v=voice(key);v.src.start();a.voice=v;return}
 let src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain(),pos=ac.createStereoPanner(),tone=ac.createOscillator(),hum=ac.createGain()
 src.buffer=noise;src.loop=true;filter.frequency.value=a.jet?1700:355;gain.gain.value=0
 src.connect(filter).connect(gain);tone.type='triangle';tone.frequency.value=a.jet?430:83;hum.gain.value=a.jet?.061:.14;tone.connect(hum).connect(gain)
 gain.connect(pos).connect(master);src.start();tone.start()
 if(!a.jet){let beat=ac.createOscillator(),mod=ac.createGain();beat.frequency.value=13;mod.gain.value=240;beat.connect(mod).connect(filter.frequency);beat.start();a.beat=beat}
 a.voice={gain,pos,tone,src}
}
function sky(dt){
 if(!flight&&time>=Math.min(heliAt,planeAt)){
  let jet=planeAt<=heliAt
  flight=aircraft[+jet]
  Object.assign(flight,{start:time,dir:rand()<.5?-1:1,dur:jet?9:12})
  flight.obj.visible=true;airAudio(flight)
  if(jet)planeAt=time+240+rand()*180;else heliAt=time+95+rand()*65
 }
 if(!flight)return
 let {obj,rotor,tail,lamp,jet,fx,dir,start,dur,voice,beat}=flight,u=limit((time-start)/dur),x=(u*2-1)*(camera.userData.base.w/2+10)*dir,hit=Math.sin(pi*limit((fx-time)/2))
 obj.position.set(x*.95-1, (jet?11.55:6.55)+Math.sin(u*10)*.33+hit*.66,1-x*.31+(jet?-1:1)*Math.sin(u*pi)*2)
 obj.rotation.set((jet?.09:.07)+hit*.43,dir==1?.31:pi+.31,jet?.015:-.064,'YXZ')
 rotor.rotation.y+=dt*(16+hit*9);tail.rotation.z+=dt*24;lamp.color.setHex(time%1<.5?0xff2222:0xfff5ab)
 if(voice){let now=ac.currentTime
 voice.pos.pan.setTargetAtTime(pan(obj),now,.06)
 voice.gain.gain.setTargetAtTime(Math.sin(pi*u)**2*(jet?.61:.53)*(1+hit*.35),now,.07)
 voice.tone?.frequency.setTargetAtTime((jet?458:92)*(1.12-u*.23+hit*.35),now,.06)}
 if(u>=1){obj.visible=false;if(voice){voice.src.stop();voice.tone?.stop();beat?.stop();voice.pos.disconnect()}flight=null;heliAt=Math.max(heliAt,time+28);planeAt=Math.max(planeAt,time+28)}
}

// The port sits outside the road network. Its quay runs along the bus stop.
function port(){
 const sea=group(scene),boat=group(scene),waves=[],foam=[]
 let b=(...args)=>box(sea,...args)
 b(0x1aaeca,-27,.17,21.1,43,.08,28)
 b(0x158bb7,-29,.22,24.6,42,.04,24)
 b(0xd9d6c6,-5.49,.26,21.1,.37,.38,28)
 b(0xe8dfbf,-27,.26,7.18,43,.39,.36)
 for(let j=0;j<21;j++)b(j%2?0xd59457:0xe3a769,-6.45,.48,7.38+j*.28,1.82,.21,.264)
 for(let j=0;j<4;j++){
  let z=7.65+j*1.7
  cyl(sea,black,-7.17,.59,z,.135,.81);cyl(sea,white,-7.17,.99,z,.15,.12)
  cyl(sea,black,-7.42,.48,z,.32,.16).rotation.z=pi/2
 }
 for(let j=0;j<3;j++)b(0xa4602f,-5.97,.68+j*.33,8.04,.63,.32,.6,.04)
 for(let j=0;j<22;j++){
  let x=-9-rand()*19,z=7.9+rand()*11
  b(0x70deec,x,.257,z,.65+rand(),.017,.06)
 }
 for(let j=0;j<12;j++)waves.push(box(scene,0xb1eef4,-8-rand()*17,.27,8+rand()*10,.7,.015,.087))
 for(let j of [-17,-23]){
  cyl(sea,red,j,.63,10,.18,.77,.36);cyl(sea,white,j,.73,10,.245,.14);ball(sea,gold,j,1.13,10,.14)
 }
 const ferry=group(boat),sail=group(boat),sub=group(boat),rig=group(sail),scope=group(sub)
 let hull=(...args)=>box(ferry,...args)
 hull(0x173862,0,.43,0,5.67,.88,2.27,.41)
 hull(red,0,.25,0,5.53,.39,2.21,.18)
 hull(white,0,.91,0,5.84,.39,2.37,.18)
 hull(white,.02,1.47,0,4.61,1.04,1.94,.16)
 hull(blue,.02,1.19,0,4.6,.13,1.97)
 hull(white,.07,2,0,4.96,.17,2.17,.08)
 hull(white,1.01,2.38,0,1.83,.73,1.62,.14)
 hull(glass,1.89,2.46,0,.14,.39,1.43,.05)
 hull(blue,1.02,2.82,0,2.1,.16,1.81,.07)
 cyl(ferry,steel,.9,3.25,0,.044,.92);hull(red,.58,3.53,0,.63,.32,.057)
 for(let s of sides){
  for(let j=-3;j<=3;j++)hull(glass,j*.57,1.63,s*.974,.43,.46,.056,.026)
  for(let j=0;j<3;j++)hull(glass,.47+j*.52,2.46,s*.805,.39,.39,.055)
  cyl(ferry,red,-1.21,2.43,s*.45,.32,.85);cyl(ferry,black,-1.21,2.88,s*.45,.34,.18)
  hull(white,-1.21,2.52,s*.45,.63,.13,.61)
  for(let j of [-1.72,1.72]){
   cyl(ferry,0xff6618,j,1.28,s*1.08,.29,.13).rotation.x=pi/2
   cyl(ferry,white,j,1.28,s*1.16,.14,.04).rotation.x=pi/2
  }
  for(let j=0;j<7;j++)foam.push(box(boat,0xe4ffff,-2.32-j*.54,.08,s*(.82+j*.14),.43,.055,.16))
 }
 foam.forEach(o=>o.keep=true);merge(sea);merge(ferry)
 // Two curved sails built from tapered horizontal strips.
 box(sail,0x74351f,0,.44,0,5.6,.95,2.04,.42)
 box(sail,white,0,.77,0,5.76,.18,2.09,.08)
 box(sail,0xd88d45,0,.95,0,5.43,.21,1.9,.09)
 cyl(sail,0x753e21,-.3,3.04,0,.078,4.36)
 box(sail,red,-.73,5.02,0,.86,.39,.064)
 for(let i of sides){
  for(let j=-2;j<=2;j++)cyl(sail,gold,j*.88,.53,i*1.01,.14,.06).rotation.x=pi/2
  for(let j=0;j<18;j++){
   let u=j/18,w=(1-u)*(i<0?2.12:2.96)
   box(rig,j===2||j===3?(i<0?red:blue):0xfff5db,-.3+i*(w/2+.07),1.32+j*.19,.42*Math.sin(pi*u),w,.21,.119)
  }
 }
 merge(sail);merge(rig)
 let capsule=part(sub,new T.SphereGeometry(1,24,14),0xffb611,0,.43,0);capsule.scale.set(2.8,1,1.09)
 box(sub,0x183e62,-.22,1.45,0,1.48,1,1.15,.29)
 box(sub,gold,-.22,1.94,0,1.28,.14,1.07,.06)
 cyl(scope,steel,0,2.18,0,.105,.69);box(scope,red,.18,2.54,0,.56,.23,.23,.09)
 box(sub,blue,-2.26,.67,0,.55,1.48,.15,.06)
 box(sub,blue,-2.22,.56,0,.68,.12,2.54,.04)
 for(let i of sides)for(let j=-1;j<=1;j++){
  cyl(sub,white,j*.91,.72,i*.98,.288,.14).rotation.x=pi/2
  cyl(sub,0x17547e,j*.91,.72,i*1.06,.218,.09).rotation.x=pi/2
 }
 merge(sub);merge(scope)
 let bubbles=Array.from({length:9},()=>ball(boat,0xc4fafa,0,0,0,.11))
 sea.traverse(o=>{if(o.isMesh)o.fixed=true})
 boat.visible=false
 const ship={obj:boat,sound:31,fx:0}
 let arrival=310+rand()*125,start=-1,signal=0
 function arrive(kind){
  if(boat.visible)return false
  start=time;boat.visible=true;signal=0;ship.fx=0
  ship.sound=kind==='sail'?37:kind==='sub'?38:31
  ferry.visible=kind==='ferry';sail.visible=kind==='sail';sub.visible=kind==='sub'
  return true
 }
 function step(){
  waves.forEach((o,j)=>{o.scale.x=.88+.52*Math.sin(time*1.7+j);o.position.y=.24+.035*Math.cos(time*2+j)})
  if(!boat.visible&&time>=arrival)arrive('ferry')
  if(!boat.visible)return
  let t=time-start,u=limit(t/13),v=limit((t-30)/14)
  if(t>=44){boat.visible=false;if(ferry.visible)arrival=time+510+rand()*270;return}
  // Approach bow first, then back away and turn to depart.
  let turn=limit((t-32)/7),a=pi*turn
  let dock=ferry.visible?pi*.5:.32,angle=dock*limit((u-.21)/.53)+a*(1-dock/pi)
  let x=(ferry.visible?-8.84:-10.64)-33*(1-u)**2-33*v*v,z=10.65+Math.min(4.7,14*(1-u)**2)+Math.min(5.9,23*v*v)
  boat.position.set(x,.24+.041*Math.sin(time*2.35),z)
  boat.rotation.set(.026*Math.sin(time*2)+.093*Math.sin(pi*limit((ship.fx-time)/2)),angle,.013*Math.cos(time*2),'YXZ')
  let pulse=Math.sin(pi*limit((ship.fx-time)/2))
  rig.rotation.y=.13*Math.sin(time*2)+pulse*.66
  sub.position.y=-2.86*(1-limit((t-7)/4)+limit((t-31)/4))
  scope.position.y=.92*pulse;scope.rotation.y=pi*pulse
  bubbles.forEach((o,j)=>{
   o.visible=sub.visible&&(pulse>0||t<11||t>31)
   let u=(j*.23+time*.86)%1
   o.position.set(Math.sin(j*13)*1.85,u*1.85,1.25+.25*Math.sin(j));o.scale.setScalar(1.28-u)
  })
  foam.forEach((o,j)=>{o.visible=t<11||t>37;o.scale.x=.7+.55*Math.sin(time*5+j)})
  if((signal===0&&t>=8)||(signal===1&&t>=29)){effect(ship.sound,pan(boat));signal++}
 }
 return {ship,step,arrive}
}
const harbor=port()

const halo=part(scene,new T.RingGeometry(.93,1,32),new T.MeshBasicMaterial({color:0xffeb62,transparent:true,depthTest:false}),0,0,0);halo.renderOrder=50;halo.visible=false
let held,focus,hit=-1
function findTap(e){
let best=Infinity,choice,point
function check(o,pos,len){let q=pos.clone().project(camera),d=Math.hypot((q.x+1)*viewW/2-e.clientX,(1-q.y)*viewH/2-e.clientY)
if(d<best&&d<Math.max(33,viewH*len/(camera.top-camera.bottom))){best=d;choice=o;point=pos}}
for(let a of cars)for(let j of [-.32,0,.32])check(a,new V(a.L*j,1,0).applyMatrix4(a.root.matrixWorld),1.72)
if(railcar?.p.visible)for(let j=0;j<railcar.n;j++)for(let i of [-2,0,2])check(railcar,railcar.p.position.clone().add(new V(-j*6.15+i,1.55,0)),2)
for(let toy of works.toys)for(let p of [[0,1.3,-.78],[0,1.3,.7],[-.25,2.3,.5],[0,1,1.6]])check(toy,new V(...p).applyMatrix4(toy.obj.matrixWorld),1.85)
if(harbor.ship.obj.visible)for(let j of [-2,0,2])for(let y of (harbor.ship.sound===37?[1,2.6,4]:[1.2]))check(harbor.ship,new V(j,y,0).applyMatrix4(harbor.ship.obj.matrixWorld),2.06)
for(let o of targets)check(o,o.pos,o.kind==="home"?2.65:1.15);if(flight){for(let j of [-1,0,1])check(flight,new V(j*(flight.jet?3.74:1.3),0,0).applyMatrix4(flight.obj.matrixWorld),flight.jet?2.58:2.1);if(flight.jet)for(let i of sides)check(flight,new V(-.44,0,2.72*i).applyMatrix4(flight.obj.matrixWorld),2.09);}
return {choice,point}}
function tap({choice,point}){
if(!choice||time-lastTap<.12)return
hit=lastTap=time;choice.fx=time+(choice.t===4&&!choice.p?3.4:choice.sound==21?3.6:choice.sound==22?2.8:2);halo.position.copy(point);halo.quaternion.copy(camera.quaternion)
if(choice.kind){activate(choice);return}
if(choice.t===4&&!choice.p)effect("water")
effect(choice.t>=27?([7,8,8,9,8,27,10,8][choice.t-27]):choice.sound??(choice.p?(choice.t===5?36:15+choice.t):choice.t===25?6:choice.t===26?2:choice.t>=21?choice.t+11:choice.t>=15?choice.t+10:choice.t),point.clone().project(camera).x)
if(!choice.p&&[6,9,11,19,20,22].includes(choice.t)&&!(choice.t===22&&choice.work>time))choice.pending=true}
const overlay=document.createElement('canvas'),ctx=overlay.getContext('2d')
canvas.after(overlay);overlay.style.pointerEvents='none'
let zoom=1,cx=0,cy=0,follow=null,press=null,lastUp=null,signalOffset=0,crossing=false,duckAt=17,walk=0,weather=0,day=0,phase=0,nextWeather=55,night=0,twilight=0
const fingers=new Map()
function reset(){zoom=1;cx=cy=0;follow=null}
function view(){
 const {w,h,shift}=camera.userData.base
 if(follow){
 let obj=follow.root||follow.obj||follow.p
 if(!obj?.visible||follow.jet!=null&&follow!==flight||follow.root&&!cars.includes(follow))reset()
 else{let q=obj.getWorldPosition(new V()).project(camera);if(Math.abs(q.x)>1.35||Math.abs(q.y)>1.35){reset();return view()}cx+=q.x*w/zoom*.1;cy+=q.y*h/zoom*.1}
 }
 const clamp=(x,s)=>Math.max(-s,Math.min(s,x))
 cx=clamp(cx,w*(1-1/zoom)/2);cy=clamp(cy,h*(1-1/zoom)/2)
 Object.assign(camera,{left:cx-shift-w/2/zoom,right:cx-shift+w/2/zoom,bottom:cy-h/2/zoom,top:cy+h/2/zoom})
 camera.updateProjectionMatrix()
}
function pinch(){
 let [a,b]=fingers.values()
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(5,Math.hypot(a.x-b.x,a.y-b.y))}
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);clearTimeout(held)
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(fingers.size>=2){press=null;follow=null;return}
 press={x:e.clientX,y:e.clientY,...findTap(e)}
 held=setTimeout(()=>{
 if(!press||press.moved)return
 let a=press.choice;press=null
 if(a&&!a.kind&&(a.root||a.p||a.obj)){follow=a
 let {w,h}=camera.userData.base,q=(a.root||a.p||a.obj).getWorldPosition(new V()).project(camera)
 cx+=q.x*w/zoom/2;cy+=q.y*h/zoom/2;zoom=Math.max(zoom,1.85);view();effect('chime')}
 else{menu.showModal();ac.suspend()}
 },press.choice&&!press.choice.kind?570:1150)
}
canvas.onpointermove=e=>{
 let f=fingers.get(e.pointerId);if(!f)return
 let {w,h}=camera.userData.base,x=e.clientX,y=e.clientY,dx=x-f.x,dy=y-f.y
 let p=fingers.size>1?pinch():null
 f.x=x;f.y=y
 if(p){
 let q=pinch(),old=zoom;zoom=Math.max(1,Math.min(3.6,zoom*q.d/p.d))
 cx+=w*((p.x/viewW-.5)/old-(q.x/viewW-.5)/zoom)
 cy-=h*((p.y/viewH-.5)/old-(q.y/viewH-.5)/zoom)
 }else if(press&&(press.moved||Math.hypot(x-press.x,y-press.y)>11)){
 clearTimeout(held);press.moved=true;follow=null;cx-=dx*w/viewW/zoom;cy+=dy*h/viewH/zoom
 }
}
canvas.onpointerup=e=>{
 clearTimeout(held);fingers.delete(e.pointerId)
 if(press&&!press.moved){
 if(lastUp&&e.timeStamp-lastUp.t<310&&Math.hypot(e.clientX-lastUp.x,e.clientY-lastUp.y)<35&&zoom>1){reset();lastUp=null}
 else{tap(press);lastUp={t:e.timeStamp,x:e.clientX,y:e.clientY}}
 }press=null
}
function cancel(){clearTimeout(held);press=null;fingers.clear()}
canvas.onpointercancel=cancel;window.addEventListener('resize',cancel);window.addEventListener('blur',cancel)
$('#reset').onclick=()=>{reset();menu.close()}
$('#day').onclick=()=>{phase=([62,105,164,0][day]-time%180+180)%180;menu.close()}
$('#sky').onclick=()=>{setWeather((weather+1)%3,true);menu.close()}
$('#end').addEventListener('click',()=>{reset();ctx.clearRect(0,0,viewW,viewH)})
let flock=[],lanterns=[],morning=-1
for(let a of targets)if(a.kind==='home'&&a.pos.z<0&&Math.abs(a.pos.x)<21){
 let mat=new T.MeshBasicMaterial({color:0xffdd76}),p=group(scene,a.pos.x,0,a.pos.z+2.61)
 for(let j=-2;j<=2;j+=2)box(p,mat,j,1.88,0,.78,.69,.04)
 a.windows=p;lanterns.push(a)
}
const machine=group(scene,-5.12,.15,6.05)
box(machine,red,0,1,0,1.28,2,.74,.09);box(machine,white,0,1.38,.38,1.12,.91,.04)
for(let i=0;i<4;i++)for(let j=0;j<2;j++)cyl(machine,[blue,red,gold,green][i],i*.25-.38,1.21+j*.37,.45,.086,.26)
box(machine,black,0,.41,.38,.8,.27,.075);merge(machine)
targets.push({kind:'soda',pos:new V(-5.12,1.4,6.05)})
const family=[]
for(let i=0;i<5;i++){
 let p=group(scene),c=i?gold:0xfff6d9;p.scale.setScalar(i?.68:1)
 ball(p,c,0,.35,0,.44).scale.set(1.4,.88,.96);ball(p,i?gold:green,.38,.78,0,.32)
 box(p,0xff740e,.69,.73,0,.31,.11,.26);for(let j of sides)ball(p,black,.5,.88,j*.25,.059)
 merge(p);family.push(p);p.visible=false
}
const balloon=group(scene)
ball(balloon,0xff5b39,0,0,0,1.3).scale.set(2.3,1,1)
ball(balloon,white,0,0,0,1.33).scale.set(1.45,1,1)
box(balloon,blue,0,-1.36,0,1.64,.55,.73,.16)
for(let i of sides)box(balloon,gold,-2.23,i*.72,0,1.07,.95,.18,.08).rotation.z=i*.5
merge(balloon);let airTarget={kind:'air',pos:balloon.position};targets.push(airTarget)
function activate(o){
 if(o.kind==='light'&&!crossing){let t=(time+signalOffset)%9;if(t<6.5)signalOffset+=6.5-t}
 if(o.kind==='rail'&&!railcar){nextTrain=time;if(which===1)which=0}
 if(o.kind==='tree'||o.kind==='soda')flock.push({kind:o.kind,pos:o.pos.clone(),start:time})
 effect(o.kind==='dog'?'bark':o.kind==='tree'?'bird':o.kind==='rail'?'bell':'chime')
}
const posts=[]
for(let x of [-16,-8,8,16]){
 let s=group(scene,x,.14,-3.96)
 cyl(s,0x364661,0,1.65,0,.065,3.3)
 cyl(s,0x364661,0,3.57,0,.34,.22,.12)
 cyl(s,0x364661,0,.25,0,.14,.5)
 merge(s)
 let m=new T.MeshBasicMaterial({color:0xffedb5})
 cyl(s,m,0,3.29,0,.24,.39,.16)
 let item={pos:new V(x,3.43,-3.96),kind:'post',m}
 posts.push(item);targets.push(item)
}
let rainGain
function ambience(){
 if(!ac)return
 if(!rainGain){let src=ac.createBufferSource(),filter=ac.createBiquadFilter()
 src.buffer=noise;src.loop=true;filter.frequency.value=4300;rainGain=ac.createGain();rainGain.gain.value=0
 src.connect(filter).connect(rainGain).connect(master);src.start()}
 let value=.052*easeWeather(rain)
 if(value!==rainGain.target){rainGain.target=value;rainGain.gain.setTargetAtTime(value,ac.currentTime,.4)}
}
const pet=group(scene),tailPet=group(pet,-.43,.51,0)
box(pet,0xb76226,0,.43,0,.93,.44,.48,.12);box(pet,0xcd8032,.39,.76,0,.53,.54,.57,.11)
box(pet,white,.66,.68,0,.34,.25,.4,.08);ball(pet,black,.85,.76,0,.078)
for(let i of sides){ball(pet,black,.6,.86,.21*i,.057);box(pet,0x653911,.29,.78,.3*i,.24,.43,.13,.07)}
box(tailPet,white,-.15,.12,0,.44,.11,.11).rotation.z=-.7;merge(pet)
let paws=[]
for(let i of sides)for(let j of sides)paws.push(box(pet,white,.3*i,.21,.15*j,.14,.28,.14))
let pup={kind:'dog',pos:new V()};targets.push(pup)
function stroll(){
 let t=time*.6,excited=pup.fx>time
 pet.position.set(11.4+3.63*Math.sin(t),.15+(excited?.46*Math.abs(Math.sin(time*9)):0),-4.41)
 pet.rotation.y=Math.cos(t)>0?0:pi
 paws.forEach((paw,i)=>paw.rotation.z=Math.sin(time*15)*.64*(i===0||i===3?1:-1))
 tailPet.rotation.y=Math.sin(time*(excited?25:10))*.86
 pup.pos.copy(pet.position);pup.pos.y+=.56
}

function events(dt){
 weatherTick(dt);ambience();stroll()
 let t=(time+phase)%180
 day=t<48?0:t<87?1:t<147?2:3
 night=limit(Math.min((t-64)/24,(162-t)/19));twilight=Math.max(0,1-Math.abs(t-66)/23,1-Math.abs(t-156)/18)

 ambient.intensity=1.72-.97*night
 sun.intensity=(2.12-1.78*night)*(1-.42*easeWeather(cloud))
 sun.color.setRGB(1-.46*night,.86-.39*twilight-.23*night,.73-.46*twilight+.27*night)
 ambient.color.setRGB(1-.58*night,.95-.4*night,1)
 for(let a of lanterns)a.windows.visible=night>.28||a.fx>time
 if(day!==morning){morning=day;if(day===3)effect('bird')}
 if(!crossing&&time>duckAt){crossing=true;walk=0}
 if(crossing){
 if(!walk&&!cars.some(a=>a.pass&&a.s<a.len+a.L/2+1.5)){walk=time;effect('duck')}
 if(walk&&time-walk>6.2){crossing=false;duckAt=time+80;signalOffset=-time}
 }
 family.forEach((p,j)=>{let x=(time-walk)*2.22-5-j*.98;p.visible=!!(crossing&&walk&&Math.abs(x)<5.25);if(p.visible){p.position.set(x,.09+.08*Math.abs(Math.sin(time*13+j)),4.33+.13*Math.sin(j*3+time*3));p.rotation.x=.15*Math.sin(time*10+j)}})
 let pass=(time+77)%115
 balloon.visible=pass<22;balloon.position.set(pass*2.24-25,balloon.visible?8+.55*Math.sin(time*2):120,-9)
 balloon.rotation.z=airTarget.fx>time?.2*Math.sin(time*6):.03*Math.sin(time)
}
// Normalized coordinates survive rotation. Each particle has an independent
// depth, speed, phase and visibility threshold. Re-seed on exit only.
let rain=0,snow=0,cloud=0,wet=0,nextKind=1,changeAt=0
const easeWeather=x=>{let u=limit(x);return u*u*(3-2*u)}
const drops=[],flakes=[]
function setWeather(kind,manual=false){
 weather=kind
 changeAt=time
 if(kind)nextKind=kind===1?2:1
 nextWeather=time+(manual?36:kind?34+rand()*12:48+rand()*24)
}
function weatherTick(dt){
 if(time>=nextWeather)setWeather(weather?0:nextKind)
 // Let the previous shower die down before changing precipitation type.
 const approach=(v,target,rise,fall)=>v<target?Math.min(target,v+dt/rise):Math.max(target,v-dt/fall)
 cloud=approach(cloud,weather?1:0,6,11)
 rain=approach(rain,weather===1&&snow<.09&&time-changeAt>.5?1:0,5.5,5)
 snow=approach(snow,weather===2&&rain<.09&&time-changeAt>.5?1:0,7,6)
 wet=approach(wet,easeWeather(rain),5,9)
}
function seedParticle(p,initial){
 p.x=rand();p.y=initial?rand()*1.08-.04:-.04
 p.depth=rand();p.speed=.84+rand()*.32;p.phase=rand()*pi*2
 p.wave=.65+rand()*1.33;p.threshold=.82*rand()
 return p
}
function precipitation(pool,isSnow,amount,dt,w,h){
 if(amount<=0)return
 const scale=Math.max(.8,Math.min(1.65,Math.min(w,h)/390))
 const count=Math.min(430,Math.round((isSnow?158:184)*w*h/(330000*scale*scale)))
 while(pool.length<count)pool.push(seedParticle({},true))
 const wind=-.125+.056*Math.sin(time*.52)+.029*Math.sin(time*1.37)
 const strength=easeWeather(amount)*(.95+.035*Math.sin(time*1.21)+.015*Math.cos(time*2.32))
 ctx.save();ctx.lineCap='round';ctx.strokeStyle='#c3e4fa';ctx.fillStyle='#f6fbff'
 for(let j=0;j<count;j++){
  let p=pool[j],z=p.depth
  let speed=(isSnow?26+58*z:320+380*z)*scale*p.speed
  let vx=isSnow?scale*(wind*92+(10+17*z)*Math.sin(time*p.wave+p.phase)+5*Math.cos(time*2.4+p.phase)):speed*(wind+.024*Math.cos(p.phase))
  p.x+=vx*dt/w;p.y+=speed*dt/h
  if(p.y>1.04){seedParticle(p,false);continue}
  if(p.x<-.01)p.x+=1.02
  if(p.x>1.01)p.x-=1.02
  const fade=easeWeather((strength-p.threshold)/.15)
  if(fade<=0)continue
  let x=p.x*w,y=p.y*h
  ctx.beginPath()
  if(isSnow){
   ctx.globalAlpha=fade*(.38+.52*z)*(.92+.08*Math.cos(p.phase+time*2))
   ctx.arc(x,y,scale*(.64+1.62*z*z),0,2*pi);ctx.fill()
  }else{
   ctx.globalAlpha=fade*(.23+.38*z)
   ctx.lineWidth=(.68+.67*z)*scale
   ctx.moveTo(x-vx*.017,y-speed*.017);ctx.lineTo(x,y);ctx.stroke()
  }
 }
 ctx.restore()
}

function screen(v){let q=v.clone().project(camera);return [(q.x+1)*viewW/2,(1-q.y)*viewH/2]}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.fill()}
function glow(x,y,r,c){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
function drawFX(dt=0){
 let w=viewW,h=viewH,k=h*zoom/camera.userData.base.h
 if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h}
 ctx.clearRect(0,0,w,h)
 if(cloud){ctx.fillStyle='rgba(54,78,101,'+easeWeather(cloud)*(gl?.065:.18)+')';ctx.fillRect(0,0,w,h)}
 if(twilight){ctx.fillStyle='rgba(255,116,31,'+twilight*.15+')';ctx.fillRect(0,0,w,h)}
 if(night){ctx.fillStyle='rgba(13,28,94,'+night*(gl?.14:.54)+')';ctx.fillRect(0,0,w,h)}
 for(let post of posts)if(night>.12||post.fx>time){
 let [x,y]=screen(post.pos);glow(x,y,k*1.54,'#ffce68b5');dot(x,y,k*.19,'#fffcc7')
 glow(...screen(new V(post.pos.x,.1,-3.12)),k*1.95,'#ffe68c58')
 }
 for(let a of cars){
 if(wet>.02&&a.v>1){ctx.globalAlpha=wet*limit((a.v-1)/3);for(let i=0;i<4;i++){
 let u=(time*3.2+i*.29)%1;dot(...screen(new V(-a.L*.36-u*.68,.18+u*(1-u)*1.33,(i%2?1:-1)*(.92+.55*u)).applyMatrix4(a.root.matrixWorld)),k*.074,'#bceaffae')
 }ctx.globalAlpha=1}
 let on=a.fx>time
 // Headlights are depth-tested meshes. Only emergency and water effects use the overlay.
 if(on){
 let [x,y]=screen(new V(a.L/2,1,0).applyMatrix4(a.root.matrixWorld))
 if(x< -90||x>w+90||y< -90||y>h+90)continue
 if(on&&[3,4,5,22].includes(a.t))glow(...screen(new V(.5,a.t===3?2:2.94,0).applyMatrix4(a.root.matrixWorld)),k*(1.44+.32*Math.sin(time*12)),'#ff3229dd')
 if(on&&(a.t===4||a.t===22)){
 let start=new V(a.t===4?3.27:5.2,.14,0).applyMatrix4(a.tool.matrixWorld)
 let dir=new V(1,0,0).applyQuaternion(a.root.quaternion)
 for(let j=0;j<44;j++){let u=(time*1.72+j/44)%1,v=start.clone().addScaledVector(dir,4.4*u);v.y+=3*u-(3+start.y)*u*u;v.z+=.27*u*Math.sin(j*9)
 dot(...screen(v),k*.092,j%2?'#acffff':'#52c7ff')}
 }
 }
 }
 flock=flock.filter(a=>time-a.start<2.4)
 for(let a of flock){
 let u=time-a.start
 if(a.kind==='tree')for(let i=0;i<4;i++){
 let [x,y]=screen(a.pos.clone().add(new V((i-1.5)*u*2,u*3+i*.32,-u)))
 ctx.strokeStyle='#25344e';ctx.lineWidth=2;ctx.beginPath();let dy=Math.sin(time*16+i)*k*.29;ctx.moveTo(x-k*.43,y-dy);ctx.lineTo(x,y);ctx.lineTo(x+k*.43,y-dy);ctx.stroke()
 }else{let [x,y]=screen(new V(-5.12,.46,6.6+Math.min(1,u)));ctx.fillStyle='#33baff';ctx.fillRect(x-k*.18,y-k*.62,k*.36,k*.62);ctx.fillStyle='white';ctx.fillRect(x-k*.18,y-k*.45,k*.36,k*.17)}
 }
 precipitation(drops,false,rain,dt,w,h)
 precipitation(flakes,true,snow,dt,w,h)
}

oncontextmenu=e=>e.preventDefault()
title.onclick=()=>{audio();playing=true;if(dirty)resize();r.render(scene,camera);title.hidden=true;effect(0)}
$('#end').onclick=()=>{playing=false;title.hidden=false;menu.close();ac.suspend()}
menu.onclose=()=>{if(playing)ac.resume()};$('#back').onclick=()=>menu.close()
$('#full').hidden=!document.fullscreenEnabled;$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onvisibilitychange=()=>{dirty=true;clearTimeout(held);if(ac&&playing&&!menu.open)document.hidden?ac.suspend():ac.resume()}
let prev=0,count=0,elapsed=0
function frame(ms){
requestAnimationFrame(frame);let delta=(ms-prev)/1000;prev=ms
if(!playing||document.hidden||lost)return
if(viewW!==canvas.clientWidth||viewH!==canvas.clientHeight)dirty=true
if(menu.open&&!dirty)return
if(delta<.25){elapsed+=delta;if(++count>=100){if(gl&&elapsed>2.8&&quality>.84){quality=Math.max(.82,quality*.8);dirty=true}elapsed=count=0}}
if(dirty&&!resize())return
if(menu.open){view();r.render(scene,camera);drawFX();return}
let dt=Math.min(.1,delta);time+=dt;events(dt);railway(dt);traffic(dt);engines();works.update();sky(dt);harbor.step();view();
let u=(time-hit)*2.6;halo.visible=u<1;halo.scale.setScalar(.45+1.55*u);halo.material.opacity=1-u
r.render(scene,camera);drawFX(dt)
}
requestAnimationFrame(frame)

