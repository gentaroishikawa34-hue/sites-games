sed '/^const \$=/,/^const pi=/{ /^const pi=/!d; }; /^scene.background/,/^scene.add/d; /^let sun=/d; /^const white=/i const scene=new T.Scene(),gl=true,camera=new T.OrthographicCamera()
/^vol.oninput/d; /^const halo=/,$d' game.js > sim.mjs
cat >>sim.mjs <<'JS'
let bad=0,peak=0,tr=0,stuck=0
for(let j=0;j<18000;j++){
time+=.05;railway(.05);traffic(.05);works.update();sky(.05);harbor.step()
if(j%50==0&&cars.length)pick(cars).pending=true
peak=Math.max(peak,cars.length);if(railcar?.p.visible&&gate<1&&railcar.t!=3)tr++
for(let a of cars){
if(a.v<.01)a.wait=(a.wait||0)+.05;else a.wait=0
stuck=Math.max(stuck,a.wait)
for(let b of cars)if(a!=b&&a.root.position.distanceTo(b.root.position)<(a.L+b.L)/2+1){
let d=a.root.position.clone().sub(b.root.position),over=true
for(let x of [a,b])for(let m of [0,1]){let u=new V(1,0,0).applyAxisAngle(new V(0,1,0),x.root.rotation.y+m*Math.PI/2),span=o=>{let ang=o.root.rotation.y-x.root.rotation.y-m*Math.PI/2;return Math.abs(Math.cos(ang))*o.L/2+Math.abs(Math.sin(ang))*(o.t==12?.33:o.L>=4.5?.99:.88)}
if(Math.abs(d.dot(u))>=span(a)+span(b)-.02)over=false}
if(over&&bad++<2)console.log(time,[a,b].map(o=>[o.k,o.turn,o.s,o.pass,o.t]))}}
}
console.log({bad,peak,tr,stuck,which})
JS
node sim.mjs; rm sim.mjs
