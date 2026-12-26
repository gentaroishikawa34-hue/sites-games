sed '/^const \$=/,/^const pi=/{ /^const pi=/!d; }; /^scene.background/,/^const ambient=/d; /^let sun=/d; /^const white=/i const crossing=false,signalOffset=0,weather=0;const scene=new T.Scene(),gl=true,camera=new T.OrthographicCamera()
/^vol.oninput/d; /^const halo=/,$d' game.js > sim.mjs
cat >>sim.mjs <<'JS'
camera.userData.base={w:50};let seen=new Set(),active=new Set(),bad=0,peak=0,tr=0,stuck=0
for(let j=0;j<96000;j++){
time+=.05;railway(.05);traffic(.05);works.update();sky(.05);harbor.step()
if(harbor.ship.obj.visible&&harbor.ship.sound>31){seen.add(harbor.ship.sound);harbor.ship.fx=time+1;active.add(harbor.ship.sound)}
if(railcar?.t===5){if(closed||railcar.p.position.z!==high)throw Error("inspection");seen.add(36);railcar.fx=time+1;active.add(36)}
for(let a of cars)if(a.t>=21&&a.t<=26){
 if(a.s< -15)a.tested=false
 if(a.s>=-9&&!a.tested){a.tested=true;seen.add(a.t);a.fx=time+2;if(a.t===22)a.pending=true}
 if(((a.t===25||a.t===26)&&a.fx>time)||(a.t===21&&a.lamp.color.getHex()===0xffff68)||(a.t===22&&a.parts[0].position.x>2.5&&a.v===0)||(a.t===23&&a.fx>time&&Math.abs(a.legs[0].leg.rotation.z)>.3)||(a.t===24&&a.tool.rotation.y>.5))active.add(a.t)
}
if(j%50==0&&cars.length)pick(cars).pending=true
peak=Math.max(peak,cars.length);if(railcar?.p.visible&&gate<1&&![3,5].includes(railcar.t))tr++
for(let a of cars){
if(a.v<.01)a.wait=(a.wait||0)+.05;else a.wait=0
stuck=Math.max(stuck,a.wait)
for(let b of cars)if(a!=b&&a.root.position.distanceTo(b.root.position)<(a.L+b.L)/2+1){
let d=a.root.position.clone().sub(b.root.position),over=true
for(let x of [a,b])for(let m of [0,1]){let u=new V(1,0,0).applyAxisAngle(new V(0,1,0),x.root.rotation.y+m*Math.PI/2),span=o=>{let ang=o.root.rotation.y-x.root.rotation.y-m*Math.PI/2;return Math.abs(Math.cos(ang))*o.L/2+Math.abs(Math.sin(ang))*(o.t==12?.33:o.L>=4.5?.99:.88)}
if(Math.abs(d.dot(u))>=span(a)+span(b)-.02)over=false}
if(over&&bad++<2)console.log(time,[a,b].map(o=>[o.k,o.turn,o.s,o.pass,o.t]))}}
}
console.log({bad,peak,tr,stuck,which,seen,active})
if(bad||tr||active.size!==9||seen.size!==9)process.exitCode=1
JS
trap "rm -f sim.mjs" EXIT; node sim.mjs
