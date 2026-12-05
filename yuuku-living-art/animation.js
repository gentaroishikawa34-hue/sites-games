const TAU=Math.PI*2;
async function loadImage(url){const img=new Image();img.src=url;await img.decode();return img}
function softPatch(image,x,y,rx,ry){
  const c=document.createElement('canvas');c.width=rx*2;c.height=ry*2;
  const g=c.getContext('2d');g.drawImage(image,rx-x,ry-y);
  g.globalCompositeOperation='destination-in';g.scale(rx,ry);
  const fade=g.createRadialGradient(1,1,.56,1,1,1);fade.addColorStop(0,'white');fade.addColorStop(1,'transparent');
  g.fillStyle=fade;g.fillRect(0,0,2,2);return c;
}
export async function makePainting(work,scale=.85){
  const response=await fetch(work.layout);if(!response.ok)throw Error('作品の配置データを読み込めません。');
  const layout=await response.json(), images={};
  await Promise.all(['base','inside','upper','lower','drop','fairy','wingLeft','wingRight'].map(async k=>{
    images[k]=await loadImage(work.layers+k+(k==='base'?'.webp':'.png'));
  }));
  const base=images.base,w=base.width,h=base.height;
  const canvas=document.createElement('canvas');canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  const g=canvas.getContext('2d',{alpha:false});g.scale(canvas.width/w,canvas.height/h);
  const regions={crown:[335,275],chest:[163,152],cape:[68,120],eye:[22,18],letters:[95,46]};
  const patches={};for(const [k,[rx,ry]] of Object.entries(regions)) patches[k]=softPatch(base,...layout[k],rx,ry);
  function patch(k,dx,dy,sx=1,sy=1,alpha=1){
    const [x,y]=layout[k],[rx,ry]=regions[k];g.globalAlpha=alpha;g.drawImage(patches[k],x-rx*sx+dx,y-ry*sy+dy,2*rx*sx,2*ry*sy);g.globalAlpha=1;
  }
  function sprite(k,dx=0,dy=0){g.drawImage(images[k],layout[k][0]+dx,layout[k][1]+dy)}
  let time=0,nextDrop=0,nextWord=0,wordStart=0,duration=.38,amplitude=0,cycle=24;
  const drops=[];
  function spawn(){
    if(drops.length>=30)return;
    const [x,y]=layout.sources[Math.floor(Math.random()*layout.sources.length)];
    drops.push({x,y,t:0,ground:947+Math.random()*50,size:.32+Math.random()*.52,drift:(Math.random()-.5)*29,velocity:70+Math.random()*65,long:Math.random()<.29});
  }
  function render(dt,splash){
    time+=dt;const t=time;cycle-=dt;if(cycle<=0){cycle=22+Math.random()*6;for(let i=0;i<8;i++)spawn()}
    const tension=Math.max(0,1-Math.abs(cycle-2)/2),shake=Math.sin(32*t)*(.45+tension*.9);
    if(t>=nextWord){wordStart=t;duration=.24+Math.random()*.42;amplitude=.45+Math.random()*.55;nextWord=t+duration+(Math.random()<.27?.6+Math.random()*1.4:.05)}
    const open=amplitude*Math.sin(Math.PI*Math.min(1,(t-wordStart)/duration))**1.4;
    g.drawImage(base,0,0);patch('crown',shake,.55*Math.sin(7*t));patch('chest',shake*.5,0,1+.006*Math.sin(2*t),1+.008*Math.cos(2*t));patch('cape',Math.sin(2*t)*1.5,0);
    const blink=Math.max(0,Math.cos(t*.68)-.98)*50;patch('eye',0,0,1,1+blink*.17);
    const visit=Math.sin(t/24*Math.PI)**8,glow=visit*(.75+.25*Math.sin(t*4));
    patch('letters',glow*1.4,0,1,1,.8);
    // Compress the graphite between the lips along their slanted hinge line.
    const upperShift=3-open*5, lowerShift=-19+open*25;
    const [mx,my]=layout.mouth,stretch=1+(lowerShift-upperShift)/32;
    g.save();g.translate(mx,my-12+upperShift);g.transform(1,(stretch-1)*.49,0,stretch,0,0);
    g.translate(-mx,12-my);sprite('inside');g.restore();
    sprite('upper',0,upperShift);sprite('lower',0,lowerShift);
    g.save();g.translate(-8*visit+Math.sin(t*1.4),Math.sin(t*2)*2.5+5*visit);
    const [fx,fy]=layout.wingBase;g.translate(fx,fy);g.rotate(.017*Math.sin(t*2.1));g.translate(-fx,-fy);
    for(const [key,sign] of [['wingLeft',-1],['wingRight',1]]){
      g.save();g.translate(fx,fy);g.rotate(sign*.042*Math.sin(t*22));g.translate(-fx,-fy);sprite(key);g.restore();
    }
    sprite('fairy');
    const [wx,wy]=layout.wand;g.fillStyle='rgba(246,209,91,'+(glow*.7)+')';
    for(let i=0;i<3;i++){g.beginPath();g.arc(wx-4-i*4,wy+Math.sin(t*3+i)*4,1.5+i*.35,0,TAU);g.fill()}g.restore();
    if(t>=nextDrop){spawn();nextDrop=t+.18+Math.random()*.37}
    for(let i=drops.length-1;i>=0;i--){
      const d=drops[i];d.t+=dt;const fall=Math.max(0,d.t-.36),distance=d.velocity*fall+38*fall*fall;
      const x=d.x+Math.sin(Math.min(2.6,fall*1.4))*d.drift,y=d.y+distance;
      if(d.long&&y>=d.ground){
        if(d.hit===undefined){d.hit=t;splash?.()}const age=t-d.hit;
        if(age>.24){drops.splice(i,1);continue}
        g.globalAlpha=1-age/.24;
        for(const side of [-1,1])g.drawImage(images.drop,x+side*age*50,d.ground-Math.sin(age/.24*Math.PI)*5,4,5);
      }else{
        const opacity=d.long?1:Math.min(1,(1.25-fall)*3);
        if(opacity<=0){drops.splice(i,1);continue}
        g.globalAlpha=opacity*.85;const s=d.size*Math.min(1,.16+d.t*2.4);g.drawImage(images.drop,x-8*s,y-10*s,16*s,21*s);
      }g.globalAlpha=1;
    }
  }
  render(0);return {canvas,render};
}
