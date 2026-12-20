import * as T from 'three'
export function fallback(canvas){
const ctx=canvas.getContext('2d'),m=new T.Matrix4(),view=new T.Matrix4(),v=new T.Vector3(),light=new T.Vector3(-.47,.8,.36)
let W,H,base,depth,pixels,Z,img,sky
function draw(o){
if(!o.isMesh)return
let g=o.geometry.attributes,P=g.position,N=g.normal,C=g.color,I=o.geometry.index,M=o.material
m.multiplyMatrices(view,o.matrixWorld)
let xyz=new Float32Array(P.count*3)
for(let i=0;i<P.count;i++){
v.fromBufferAttribute(P,i).applyMatrix4(m)
xyz[i*3]=(1+v.x)*W/2;xyz[i*3+1]=(1-v.y)*H/2;xyz[i*3+2]=v.z}
for(let j=0;j<(I?I.count:P.count);j+=3){
let a=3*(I?I.array[j]:j),b=3*(I?I.array[j+1]:j+1),c=3*(I?I.array[j+2]:j+2)
let x=xyz[a],y=xyz[a+1],X=xyz[b],Y=xyz[b+1],U=xyz[c],V=xyz[c+1]
let A=(X-x)*(V-y)-(Y-y)*(U-x)
if(A>=-.001)continue
let l=Math.max(0,Math.ceil(Math.min(x,X,U))),r=Math.min(W-1,Math.floor(Math.max(x,X,U))),t=Math.max(0,Math.ceil(Math.min(y,Y,V))),d=Math.min(H-1,Math.floor(Math.max(y,Y,V)))
if(l>r||t>d)continue
let shading=M.isMeshBasicMaterial?1:.56+.61*Math.max(0,v.fromBufferAttribute(N,a/3).transformDirection(o.matrixWorld).dot(light))
let R=C?C.array[a]:M.color.r,G=C?C.array[a+1]:M.color.g,B=C?C.array[a+2]:M.color.b
let color=0xff000000|Math.min(255,255*Math.pow(R*shading,.45))|Math.min(255,255*Math.pow(G*shading,.45))<<8|Math.min(255,255*Math.pow(B*shading,.45))<<16
for(let h=t;h<=d;h++)for(let i=l;i<=r;i++){
let p=((i-x)*(V-y)-(h-y)*(U-x))/A,q=((h-y)*(X-x)-(i-x)*(Y-y))/A
if(p<-.00001||q<-.00001||p+q>1.00001)continue
let idx=h*W+i,z=xyz[a+2]+p*(xyz[b+2]-xyz[a+2])+q*(xyz[c+2]-xyz[a+2])
if(z<Z[idx]||!M.depthTest){Z[idx]=z;pixels[idx]=color}
}
}}
return {shadowMap:{},setPixelRatio(){},setSize(w,h){W=canvas.width=Math.min(w,1240);H=canvas.height=Math.round(h*W/w);img=ctx.createImageData(W,H);pixels=new Uint32Array(img.data.buffer);Z=new Float32Array(W*H);base=null},
render(scene,cam){
scene.updateMatrixWorld();view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
if(!base){pixels.fill(0xffffe8c1);Z.fill(9);scene.traverseVisible(o=>{if(o.fixed)draw(o)});base=pixels.slice();depth=Z.slice()}
pixels.set(base);Z.set(depth)
scene.traverseVisible(o=>{if(!o.fixed)draw(o)})
ctx.putImageData(img,0,0)}}
}
