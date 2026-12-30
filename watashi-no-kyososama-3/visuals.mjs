import {wardrobe} from './wardrobe.mjs?v=3.2';
import {types} from './types.mjs';
import {visual,HAIR_NAMES,CLOTHES_NAMES,FACILITY_NAMES} from './visual-state.mjs';
import L from './asset-layout.mjs';
const path=(kind,id)=>`assets/evolution/${kind}-${id}.png`;
const assetUrl=src=>`${src}?v=20260929`;
const image=(src,cls,style='')=>`<img src="${assetUrl(src)}" class="${cls}" style="${style}" alt="" draggable="false" decoding="sync" loading="eager" data-scene-image>`;
const actor=(id,cls,style='')=>image(path('actors',id),cls,style);
// Cuffs and hem measured on the body artwork. Its own alpha supplies the outer silhouette.
const bodyAsset=path('bodies',0), bodyLayout=L.bodies[0];
const shirtEdge=[[52,13],[80,0],[150,0],[178,12],[219,71],[215,77],
 [207,81],[194,88],[181,94],[175,95],[178,111],[182,131],[177,135],
 [163,138],[143,141],[92,141],[70,138],[55,135],[51,132],[55,111],
 [58,94],[51,94],[39,89],[27,83],[17,77],[15,70]];
const shirtClip=shirtEdge.map(([x,y])=>`${(100*x/bodyLayout.w).toFixed(3)}% ${(100*y/bodyLayout.h).toFixed(3)}%`).join(',');
function dressedBody(style,dye){
 const base=image(bodyAsset,'garment');
 const cloth=dye?`<span class="shirt-dye" style="--fabric:${dye};--body-art:url('${assetUrl(bodyAsset)}');clip-path:polygon(${shirtClip})"></span>`:'';
 return `<div class="body-sprite" style="${style};aspect-ratio:${bodyLayout.w}/${bodyLayout.h}">${base}${cloth}</div>`;
}
export function appearanceScene(s,cls='',override=null){
 const v=override||visual(s), head=L.heads[0],body=L.bodies[0];
 const headScale=50/head.faceWidth, bodyScale=90/(body.h-body.y);
 const cx=160,faceY=153,neckY=172;
 const hstyle=`width:${head.w*headScale}px;left:${cx-head.x*headScale}px;top:${faceY-head.y*headScale}px`;
 const bstyle=`width:${body.w*bodyScale}px;left:${cx-body.x*bodyScale}px;top:${neckY-body.y*bodyScale}px`;
 const counts=[1,3,5,24,60,104,264],count=counts[v.crowd];
 const front=Array.from({length:count},(_,i)=>{
  let w,x,y;
  if(v.crowd<3){w=24;x=8+i*(77/Math.max(1,count-1));y=4+(i%2)*3;}
  else {const cols=v.crowd===6?44:16;w=v.crowd===6?5:v.crowd===5?14:17;x=1+(i%cols)*98/(cols-1);y=Math.floor(i/cols)*(v.crowd===6?6:13)-3;}
  return actor(1,'follower',`width:${w}px;left:${x}%;bottom:${y}px;z-index:${Math.floor(i/16)};`);
 }).join('');
 const backgroundCrowd=v.crowd>=4?Array.from({length:36},(_,i)=>actor(1,'follower rear-follower',`width:8px;left:${4+(i%18)*5.3}%;bottom:${88+Math.floor(i/18)*13}px`)).join(''):'';
 const shineCount=v.mystery===1?3:v.mystery>=5?18:v.mystery>=4?8:0;
 const glints=Array.from({length:shineCount},(_,i)=>image('assets/evolution/sparkle.png','glint',`left:${7+(i*31)%86}%;top:${10+(i*23)%64}%;width:${v.mystery>=5?12:9}px;--delay:${i*.31}s`)).join('');
 const reporters=v.suspicion>=2?Array.from({length:v.suspicion>=3?4:1},(_,i)=>actor(4,'reporter',`width:${i<2?41:29}px;${i%2?'left':'right'}:${4+Math.floor(i/2)*12}%;bottom:${22+Math.floor(i/2)*30}px;`)).join(''):'';
 const microphones=v.suspicion>=4?actor(5,'microphones left-mics')+actor(5,'microphones right-mics'):'';
 const badges=[v.poor?'清貧の救世主':v.rich?'黄金の先生':'',v.awe?'神秘 第'+v.awe+'領域':v.floating?'天井照明':'',v.scandal?'渦中の救世主':'',v.social?'百万再生':'',v.attention?'報道 第'+v.attention+'段階':'',v.charismaTier?'カリスマ 第'+v.charismaTier+'領域':''].filter(Boolean);
 const id=s.guruType||0, rank=v.hair, layers=wardrobe(id,rank);
 const desc=types[id].name+'、'+types[id].outfit+'、'+FACILITY_NAMES[rank];
 return `<div class="evo-scene ${rank===0?'first-venue':''} ${cls} ${v.suspicion===5?'warning':''} ${v.mystery>=4?'wind':''}" style="--aura-hue:${((v.awe||0)*29)%360}deg;--aura-size:${Math.min(20,3+(v.awe||0)*2)}px" role="img" aria-label="${desc}">
 ${image(path('facility',rank),'facility-art')}
 <div class="rear-crowd">${backgroundCrowd}</div>
 <div class="hero-space"><div class="guru-actor">${layers.back}
 ${dressedBody(bstyle,layers.dye)}
 ${image(path('heads',0),'integrated-head',hstyle)}${layers.front}
 </div></div>
 ${glints}${v.social?actor(8,'social-phone'):''}
 ${v.suspicion===1?actor(3,'shadow-visitor'):''}${reporters}
 <div class="front-crowd">${front}</div>${microphones}
 ${v.suspicion===5?'<span class="press-bubble">説明してください！</span>':''}
 <div class="scene-badges">${badges.map(t=>`<span>${t}</span>`).join('')}</div>
 <div class="scene-shade"></div><p class="transformation-caption">教祖さまに変化が……！</p>
 </div>`;
}
export function visualInfo(s,v=visual(s)){
 const t=types[s.guruType||0], rank=v.hair;
 return `<div class="appearance-info"><span>信者の呼び名<b>${t.name}</b></span><span>教団規模 ${rank+1}/10<b>${FACILITY_NAMES[rank]}</b></span><span>人物図鑑<b>${Object.keys(s.discovered||{0:0}).length} / 20</b></span></div><p class="guru-quote">${t.description}</p>`;

}
export function appearanceChanges(before,after){
 let current={...before};const cards=[];
 for(const [key,label] of [['awe','神秘'],['attention','疑惑'],['charismaTier','カリスマ']])if((before[key]||0)!==(after[key]||0)){current[key]=after[key];cards.push({name:label+'が新たな領域へ',text:'教祖「まだ先があるの？」',from:'第'+(before[key]||0)+'領域',to:'第'+(after[key]||0)+'領域',kind:'appearance',label:'新たな境地',visualBefore:{...before},visualAfter:{...current},revealed:false,sound:'evolve'});}
 const defs=[['hair','教団規模',FACILITY_NAMES,'教祖「引っ越しの段ボール、あります？」'],['mystery','周囲の光',['いつもの日常','小さなキラキラ','小さな後光','後光と光線','浮遊する光と風','星降るきらめき','天井の照明'],'教祖「何か光ってない？」'],['suspicion','周囲の気配',['平和な日常','端にいる人影','カメラを持った記者','集まり始めた記者','押し寄せるマイク','説明してください！'],'教祖「皆さん、どちらさま？」']];
 for(const [key,label,names,quote] of defs)if(before[key]!==after[key]){
  const previous={...current};current={...current,[key]:after[key]};
  if(key==='hair')current.movingHair=after.movingHair;
  if(key==='clothes')current.poor=after.poor;
  if(key==='facility'){current.rich=after.rich;current.poor=after.poor;}
  if(key==='mystery'){current.floating=after.floating;current.movingHair=after.movingHair;}
  if(key==='suspicion')current.scandal=after.scandal;
  cards.push({name:`${label}が${after[key]>before[key]?'進化':'変化'}しました！`,text:quote,from:names[before[key]],to:names[after[key]],kind:'appearance',label:'教祖さまに変化が……！',visualBefore:previous,visualAfter:{...current},revealed:false,sound:'evolve'});
 }
 const newSpecial=['poor','rich','floating','scandal','social'].filter(k=>before[k]!==after[k]);
 if(newSpecial.length){cards.push({name:'周囲だけが、盛り上がる。',text:after.social?'信者「百万再生です！」\n教祖「僕の動画なの？」':'教祖「状況が、よく分からない。」',kind:'appearance',label:'新しい教祖さまのすがた',visualBefore:{...current},visualAfter:{...after},revealed:false,sound:'evolve'});}
 if(cards.length)cards[cards.length-1].visualAfter={...after};
 return cards;
}
