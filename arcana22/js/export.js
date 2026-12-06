async function picture(path){const img=new Image();img.src=path;await img.decode();return img}
// Canvas text is measured in pixels so Japanese punctuation and long card names fit either aspect ratio.
function paragraph(ctx,text,x,y,w,step){let line='';for(const ch of text){if(line&&ctx.measureText(line+ch).width>w){ctx.fillText(line,x,y);y+=step;line=''}line+=ch}if(line)ctx.fillText(line,x,y);return y+step}
export async function createPNG(db,state,kind,tall){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=tall?1920:1080;
 const g=canvas.getContext('2d'),h=canvas.height, imgs=await Promise.all(state.ids.map((c,i)=>picture(state.open[i]?db.cards[c].image:'assets/back.webp')));
 const grad=g.createRadialGradient(540,h*.4,20,540,h*.4,h*.8);grad.addColorStop(0,'#254238');grad.addColorStop(1,'#10131f');g.fillStyle=grad;g.fillRect(0,0,1080,h);g.strokeStyle='#aa915d';g.strokeRect(22,22,1036,h-44);
 g.textAlign='center';g.fillStyle='#e8c98b';g.font='44px Georgia';g.fillText('ARCANA 22',540,90);g.font='26px serif';g.fillText('タロット鑑定室　・　'+new Date(state.date).toLocaleString('ja-JP',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}),540,140);
 const r=state.report;
 if(kind==='summary'&&r){g.font='42px serif';g.fillText(r.title,540,230);g.font='24px serif';g.fillText(r.themes.join('　／　'),540,290);const y=tall?490:340;r.important.forEach((p,i)=>{let x=230+310*i;g.drawImage(imgs[p],x-68,y,136,230);g.fillText(db.positions[p][0]+'・'+db.cards[state.ids[p]].name,x,y+268)});g.textAlign='left';g.fillStyle='#f4ebd8';g.font='27px serif';paragraph(g,r.summary,90,y+345,900,43)}
 else {const w=tall?136:93,hh=w*61/36;const mid=tall?900:555,dy=tall?325:198;
 const xy=[[365,mid],[365,mid],[365,mid-dy],[365,mid+dy],[130,mid],[595,mid],[864,mid+dy],[864,mid],[864,mid-dy],[864,mid-2*dy]];
 // The staff spans four rows; reserve a top margin for the title.
 xy[9][1]=tall?290:245;xy[8][1]=tall?645:455;xy[7][1]=tall?1000:665;xy[6][1]=tall?1355:875;
 for(let i=0;i<10;i++){const [x,y]=xy[i];g.save();g.translate(x,y);if(i===1)g.rotate(Math.PI/2);g.drawImage(imgs[i],-w/2,-hh/2,w,hh);g.restore()}
 g.font=(tall?'22':'19')+'px serif';xy.forEach(([x,y],i)=>{let yy=y+hh/2+24;let lx=x;if(i===0||i===1){lx=i===0?x-103:x+103;yy=y+hh/2+20}g.fillText((i+1)+' '+db.positions[i][0],lx,yy);g.fillText(state.open[i]?db.cards[state.ids[i]].name:'未公開',lx,yy+24)})}
 return await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG生成エラー')),'image/png'));
}
