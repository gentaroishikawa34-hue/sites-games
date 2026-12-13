import {heavyBrushMask} from './heavy-brush.js';
export const styles={
 豪:[1,.8,.35,.4,.42,1],優:[.45,.25,.12,.46,.16,.88],禅:[.3,.1,.16,.16,.1,.7],雅:[.2,.15,.11,.22,.08,.84],荒:[.8,.95,.85,.62,.78,.95],流:[.35,.72,.32,.34,.42,.94],古:[.65,.24,.45,.32,.15,.82],朴:[.4,.35,.3,.28,.5,.86],遊:[.55,.85,.25,.25,.9,.94],極:[1,.45,.16,.52,.25,1.12]};
export function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const cache=new Map();let cacheArea=0;
function tile(char,size,s,seed,e){
 const p=styles[s.style], weight=clamp((e.weight??s.weight)*p[0],0,1), dry=(e.dry??s.dry)*p[2], den=(e.density??s.density), bleed=s.bleed*p[3];
 const key=[char,size,s.font,s.color,weight,dry,den,bleed,s.energy,seed].join('|');if(cache.has(key))return cache.get(key);
 const c=canvas(size),g=c.getContext('2d',{willReadFrequently:true}),r=rng(seed),fs=size*.76;
 g.font=fs+'px '+s.font;const mt=g.measureText(char),sw=mt.actualBoundingBoxLeft+mt.actualBoundingBoxRight,sh=mt.actualBoundingBoxAscent+mt.actualBoundingBoxDescent;
 const fit=Math.min(1,size*.78/Math.max(1,sw,sh));g.translate(size/2,size/2);g.scale(fit,fit);
 const xx=(mt.actualBoundingBoxLeft-mt.actualBoundingBoxRight)/2,yy=(mt.actualBoundingBoxAscent-mt.actualBoundingBoxDescent)/2;
 g.lineJoin='round';g.lineWidth=fs*.018*weight;g.strokeText(char,xx,yy);g.fillText(char,xx,yy);
 const source=g.getImageData(0,0,size,size).data;
 const raw=s.font==='HeavyGyosho'?heavyBrushMask(source,size,weight,seed):source,out=g.createImageData(size,size),d=out.data,phase=r()*6.28,phase2=r()*6.28,angle=r()*.7-.35;
 const col=parseInt(s.color.slice(1),16),cr=col>>16,cg=col>>8&255,cb=col&255;
 const at=(x,y)=>raw[(clamp(y,0,size-1)*size+clamp(x,0,size-1))*4+3];
 const step=Math.max(1,Math.round(size*.008)),spread=Math.max(1,Math.round(size*.006));
 for(let y=0;y<size;y++){let v=y/size;for(let x=0;x<size;x++){
 let u=x/size,a=u*22+phase,b=v*18+phase2,wx=Math.round(x+size*.004*(.35+s.energy)*Math.sin(b+Math.sin(a*.48))),wy=Math.round(y+size*.003*Math.cos(a+b*.45));
 let core=at(wx,wy),edge=at(wx+spread,wy-spread),fiber=Math.sin((u+v*angle)*460+phase+3*Math.sin(v*9+phase2)+Math.sin(a*.7));
 let pool=(Math.sin(a*.32+b*.31)+Math.cos(b*.62-a*.15)+2)/4;
 if(pool>.49)core=Math.max(core,edge*weight*.56);let alpha=Math.max(core,edge*bleed*(.25+.7*pool));if(!alpha)continue;
 let thin=Math.min(at(wx-step,wy),at(wx+step,wy),at(wx,wy-step),at(wx,wy+step))/255;
 // Estimate the stroke tangent from two perpendicular mask gradients.
 let gx=at(wx+step,wy)-at(wx-step,wy),gy=at(wx,wy+step)-at(wx,wy-step);
 const turn=Math.abs(gx)+Math.abs(gy),across=turn?(u*gx+v*gy)/Math.hypot(gx,gy):u+v*angle;
 if(turn>32)fiber=.45*fiber+.55*Math.sin(across*460+phase+Math.sin(v*11));
 let band=Math.max(0,(fiber-.45)/.55)*(.3+.7*pool)*(.48+.52*(1-thin));
 const i=(y*size+x)*4;d[i]=cr;d[i+1]=cg;d[i+2]=cb;d[i+3]=alpha*(.28+.72*den)*(1-dry*band*1.9)*(.87+.13*pool);
 }}g.putImageData(out,0,0);
 if(size<=500){if(cacheArea+size*size>3500000){cache.clear();cacheArea=0}cache.set(key,c);cacheArea+=size*size}return c
}
export function arrange(s,W,H){
 const vertical=s.vertical,rows=s.text.replace(/\r\n?/g,'\n').split('\n'),count=Array.from(s.text.replace(/\s/g,'')).length||1,r=rng(s.seed);
 let target=s.layout==='二行構成'?2:s.layout==='三行構成'?3:s.layout==='中央配置'?1:Math.max(1,Math.round(Math.sqrt(count*(vertical?W/H:H/W)*.68)));
 let lines=[];for(const row of rows){const chars=Array.from(row);if(rows.length>1||s.manualBreaks){lines.push(chars);continue}
 let goal=Math.max(1,Math.ceil(chars.length/Math.max(1,Math.round(target*chars.length/count))));
 if(s.text==='人生に無駄なことなどない'&&rows.length===1&&s.layout==='自由縦書き'&&vertical){lines.push(Array.from('人生に'),Array.from('無駄なこと'),Array.from('などない'));continue}
 // Prefer phrase ends, particles and a kana-to-kanji transition around each break.
 if(rows.length===1&&['二行構成','三行構成'].includes(s.layout)){
  const parts=Math.min(target,chars.length);
  for(let i=0;i<parts;i++)lines.push(chars.slice(Math.round(i*chars.length/parts),Math.round((i+1)*chars.length/parts)));
  continue
 }
 let start=0;
 while(chars.length-start>goal){
  const end=start+goal,candidates=[];
  for(let cut=Math.max(start+1,end-2);cut<=Math.min(chars.length-1,end+1);cut++){
   const prev=chars[cut-1],next=chars[cut];
   if('、。！？）」』'.includes(next)||'「『（'.includes(prev))continue;
   let score=-Math.abs(cut-end)*1.4;
   if('、。！？'.includes(prev))score+=3;
   if('はがをにでとものへ'.includes(prev))score+=2;
   if(/[ぁ-ゖ]/.test(prev)&&/[一-龯]/.test(next))score+=1;
   candidates.push({cut,score})
  }
  const cut=candidates.sort((a,b)=>b.score-a.score)[0]?.cut??Math.min(chars.length,end+1);
  lines.push(chars.slice(start,cut));start=cut;
 }
 if(start<chars.length||!chars.length)lines.push(chars.slice(start));}

 const track=vertical?W:H,axis=vertical?H:W,m=.065+.24*s.margin+(s.layout==='禅語風'?.07:0),available=axis*(1-2*m),cross=track*(1-2*m);
 const ln=lines.length,max=Math.max(...lines.map(l=>l.length),1),gap=.87+.43*s.spacing,lg=1+.7*s.lineGap;
 let z=Math.min(available/(max*Math.max(.87,gap)+.24),cross/(ln*Math.max(1,lg)+.12))*Math.min(1,styles[s.style][5]);let nodes=[],idx=0;
 lines.forEach((line,k)=>{let crossPos=track/2+(k-(ln-1)/2)*z*lg*(vertical?-1:1);
 let offset=(s.layout==='自由縦書き'||s.layout==='自由構図'||s.layout==='流')?(r()-.5)*z*.52:0;
 let centerAxis=axis/2+offset;if(s.layout==='格言ポスター風')centerAxis-=z*.1;
 line.forEach((ch,j)=>{let e=s.edits[idx]||{},p=styles[s.style],ir=s.irregular*p[4],punct='。、，．'.includes(ch);
 let sz=z*(.93+r()*.08)*(1+(r()-.5)*ir*.2);if((s.emphasis&&s.emphasis.includes(ch))||(s.layout==='一文字強調'&&idx===0))sz=Math.min(z*1.09,sz*1.22);
 let along=centerAxis+(j-(line.length-1)/2)*z*gap,side=crossPos+(r()-.5)*z*ir*.22;
 if(s.layout==='自由構図')side+=Math.sin(j*.8+k)*z*.09;
 let x=vertical?side:along,y=vertical?along:side;if(punct&&vertical){x+=sz*.22;y-=sz*.22;sz*=.55}
 const rot=(r()-.5)*s.energy*p[1]*.20+(vertical&&'ー―…（）「」『』【】［］'.includes(ch)?Math.PI/2:0);
 const randSeed=(r()*4294967295)>>>0;let sx=.95+r()*.1,sy=.95+r()*.1,skew=(r()-.5)*.11*s.energy;
 // Evaluate collision fitting at the former minimum spacing, so tighter
 // settings move glyphs continuously without resizing them at the boundary.
 const extraAlong=(j-(line.length-1)/2)*z*Math.max(0,.87-gap);
 const extraCross=(k-(ln-1)/2)*z*Math.max(0,1-lg)*(vertical?-1:1);
 const fitX=clamp(x+(vertical?extraCross:extraAlong),sz*.5,W-sz*.5);
 const fitY=clamp(y+(vertical?extraAlong:extraCross),sz*.5,H-sz*.5);
 nodes.push({idx,ch,fitX,fitY,x:clamp(x,sz*.5,W-sz*.5)+(e.dx||0)*W,y:clamp(y,sz*.5,H-sz*.5)+(e.dy||0)*H,sz,rot:rot+(e.rot||0),seed:(randSeed+(e.seed||0))>>>0,sx,sy,skew,e,z:e.z||0});idx++})
 });
 // Reconcile neighboring automatic glyph envelopes before applying manual edits.
 const automatic=nodes;
 for(let i=0;i<automatic.length;i++){const n=automatic[i];
  for(let j=Math.max(0,i-2*max-2);j<i;j++){const q=automatic[j],distance=Math.max(Math.abs(n.fitX-q.fitX),Math.abs(n.fitY-q.fitY)),sum=.47*(n.sz+q.sz);
   if(distance<sum&&sum>0){const fit=Math.max(.62,distance/sum);n.sz*=fit;q.sz*=fit}
  }
 }
 const scale=Number.isFinite(s.textScale)?clamp(s.textScale,.5,1.5):1;
 for(const node of nodes) node.sz*=scale*(node.e.scale||1);
 return nodes
}
function paper(g,s,w,h){
 const colors={白:'#ffffff',生成り:'#f8f3e6',和紙:'#f8f4e9',古紙:'#d8bd90',黒:'#191b19',任意:s.bgColor};if(s.bg==='透過')return;
 g.fillStyle=colors[s.bg];g.fillRect(0,0,w,h);if(!['和紙','古紙'].includes(s.bg))return;
 const r=rng(713);g.save();g.scale(w/900,h/900);for(let i=0;i<21000;i++){let x=r()*900,y=r()*900;g.fillStyle=i%3?'rgba(105,78,46,.055)':'rgba(255,255,255,.38)';g.fillRect(x,y,.35+r()*1.6,.35+r()*.9)}g.restore()
}
function stamp(g,s,w,h){
 if(!s.stampOn||!s.stampText.trim())return;let chars=Array.from(s.stampText.trim()).slice(0,4),a=Math.min(w,h)*(.038+.11*s.stampSize),b=s.stampShape==='長方形'?a*1.45:a;
 const c=canvas(Math.max(4,Math.ceil(a)),Math.max(4,Math.ceil(b))),t=c.getContext('2d');let red='#ac422e',inv=s.stampType==='白文印';
 function path(inset){t.beginPath();if(s.stampShape==='円形')t.ellipse(a/2,b/2,(a-inset*2)/2,(b-inset*2)/2,0,0,7);else t.rect(inset,inset,a-2*inset,b-2*inset)}
 path(a*.055);t.fillStyle=t.strokeStyle=red;t.lineWidth=a*.075;if(inv)t.fill();if(s.stampFrame)t.stroke();if(inv){t.globalCompositeOperation='destination-out';if(s.stampFrame){path(a*.13);t.lineWidth=a*.025;t.stroke()}}
 let cols=chars.length>2?2:1,rows=Math.ceil(chars.length/cols);chars.forEach((ch,i)=>{let cx=cols-1-Math.floor(i/rows),cy=i%rows;t.font=Math.min(a*.80/cols,b*.78/rows)+'px '+s.font;t.textAlign='center';t.textBaseline='middle';t.fillText(ch,a*(.1+(cx+.5)*.8/cols),b*(.1+(cy+.53)*.8/rows))});
 let r=rng(s.seed+31);t.globalCompositeOperation='destination-out';for(let i=0;i<260*s.stampDry;i++){t.fillRect(r()*a,r()*b,.003*a+r()*.019*a,.008*b)}g.save();g.globalAlpha=s.stampDensity;g.drawImage(c,(w-a)*s.stampX,(h-b)*s.stampY);g.restore()
}
export async function render(c,s,{progress,asyncDraw=false}={}){
 const g=c.getContext('2d');if(!g)throw Error('Canvasの容量を超えました。画像サイズを小さくしてください。');const w=c.width,h=c.height;g.clearRect(0,0,w,h);paper(g,s,w,h);let nodes=arrange(s,w,h);
 for(const [i,n] of [...nodes].sort((a,b)=>a.z-b.z).entries()){
 if(n.ch.trim()){let ts=Math.max(20,Math.ceil(n.sz*1.2)),im=tile(n.ch,ts,s,n.seed,n.e);g.save();g.translate(n.x,n.y);g.rotate(n.rot);g.transform(n.sx,0,n.skew,n.sy,0,0);g.drawImage(im,-n.sz*.6,-n.sz*.6,n.sz*1.2,n.sz*1.2);g.restore();
 if(s.splash>0){let r=rng(n.seed+27);if(r()<s.splash*styles[s.style][1]){g.fillStyle=s.color;for(let j=0;j<5;j++){let f=r();g.beginPath();g.arc(n.x+n.sz*(.28+f*.18),n.y-n.sz*(.15+f*.24+r()*.05),n.sz*(.002+r()*.008),0,7);g.fill()}}}}
 if(asyncDraw){progress?.((i+1)/nodes.length);await new Promise(resolve=>setTimeout(resolve,0))}
 }stamp(g,s,w,h);return nodes
}
