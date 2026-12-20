// Assemble a title card from the same two monster suits used in battle.
export function poster(canvas,sprite){
 const c=canvas.getContext('2d')
 c.save()
 c.scale(1.5,1.5)
 const sun=c.createRadialGradient(600,360,18,600,360,690)
 for(const [at,color] of [[0,'#fff8ac'],[.21,'#ffae38'],[.55,'#dc3618'],[1,'#280f13']])sun.addColorStop(at,color)
 c.fillStyle=sun;c.fillRect(0,0,1200,850)
 c.save();c.translate(600,360)
 for(let i=0;i<40;i++){
  c.rotate(Math.PI/20)
  c.fillStyle=i%2?'#51060955':'#7a080742'
  c.beginPath();c.moveTo(0,0);c.lineTo(940,-33);c.lineTo(940,32);c.fill()
 }
 c.restore()
 function actor(i,x,y,w,h,angle,mirror){
  c.save();c.translate(x,y);c.scale(mirror?-1:1,1);c.rotate(angle)
  c.shadowColor='#260e0ae6';c.shadowBlur=22;c.shadowOffsetY=10
  c.drawImage(sprite('base',3),-90,h*.31,200,240)
  c.drawImage(sprite('body',i),-355,h*.37,620,540)
  c.drawImage(sprite('head',i),-w/2,-h/2,w,h)
  c.restore()
 }
 actor(0,193,326,652,474,-.055,false)
 actor(1,1017,320,511,577,.045,true)
 const shade=c.createLinearGradient(0,0,0,850)
 for(const [at,color] of [[0,'#190d0bd9'],[.18,'#18080000'],[.49,'#18080000'],[.75,'#110c0ceb'],[.965,'#100d0c']])shade.addColorStop(at,color)
 c.fillStyle=shade;c.fillRect(0,0,1200,850)
 c.restore()
}
