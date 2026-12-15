import {$,parties} from './ui.js?v=d895a34';
import {types} from './spell.js';
const outcomes=['勝利','敗北','引き分け'];
let cards=[],generation=0;
function honor(g){
 const c=g.sides[0],s=c.stats;
 if(g.winner===2)return '均衡の守り手';
 if(g.winner===0&&c.hp/c.max<.16)return '薄明の逆転者';
 if(s.heal>=c.max*.36)return '命脈の織り手';
 if(s.max>=1000)return '天を裂く詠唱者';
 if(g.round>=20)return '不屈の結界師';
 return g.winner===0?'月冠の契約者':'再起の詠唱者';
}
function rows(g,personal){
 const p=g.sides[0],s=p.stats;
 return [['称号',honor(g)],['召喚獣',types[p.type]],['対戦ターン',g.round],['残存HP',p.hp+' / '+p.max],
 ['総ダメージ',s.total],['総回復量',s.heal],['最大ダメージ',s.max],['詠唱回数',s.count],
 ...(personal?[['召喚呪文',p.word],['今回の最強呪文',s.best||'該当なし']]:[])];
}
function card(g,personal){
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=760;
 const c=canvas.getContext('2d'),bg=c.createLinearGradient(0,0,1000,760);
 bg.addColorStop(0,'#332238');bg.addColorStop(.6,'#17121e');bg.addColorStop(1,'#0c1018');c.fillStyle=bg;c.fillRect(0,0,1000,760);
 c.strokeStyle='#b3996a';c.lineWidth=2;c.strokeRect(18,18,964,724);c.strokeRect(26,26,948,708);
 const img=parties[0].querySelector('.beast img');if(img.complete&&img.naturalWidth){c.globalAlpha=.85;c.drawImage(img,490,40,460,460);c.globalAlpha=1}
 c.fillStyle='#e9c68a';c.font='22px Georgia,serif';c.fillText('呪法決戦   /   JUHO KESSEN',62,85);
 c.font='bold 89px serif';c.fillStyle='#fff1d6';c.fillText(outcomes[g.winner],56,211);
 c.font='31px serif';c.fillStyle='#dfc597';c.fillText(honor(g),63,268);
 c.fillStyle='#1a1522ee';c.fillRect(45,317,910,393);
 const entries=rows(g,personal).slice(1);
 entries.forEach(([k,v],i)=>{
  const x=65+(i%2)*448,y=361+Math.floor(i/2)*73;
  c.font='19px sans-serif';c.fillStyle='#c9ae88';c.fillText(k,x,y);
  c.font='bold 27px serif';c.fillStyle='#f6ead5';
  const chars=[...String(v)];while(chars.length&&c.measureText(chars.join('')+'…').width>400)chars.pop();
  c.fillText(chars.join('')+(chars.length<[...String(v)].length?'…':''),x,y+32);
 });
 return new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
}
export function result(g){
 const version=++generation;cards=[];$('outcome').textContent=outcomes[g.winner];$('metrics').replaceChildren();
 for(const [title,value] of rows(g,true)){
  const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=title;b.textContent=value;$('metrics').append(a,b)
 }
 $('include').checked=false;$('shared').textContent='';$('share').disabled=$('saveCard').disabled=true;
 Promise.all([card(g,false),card(g,true)]).then(blobs=>{
  if(version!==generation)return;
  cards=blobs;$('saveCard').disabled=!blobs.every(Boolean);$('share').disabled=false;
 }).catch(()=>{if(version===generation)$('share').disabled=false});
}
function save(blob){
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='juho-kessen-result.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export async function share(g,download=false){
 const personal=$('include').checked,blob=cards[Number(personal)],p=g.sides[0];
 const text='【呪法決戦】'+outcomes[g.winner]+' ／ '+honor(g)+' ／ '+g.round+'ターン ／ 最大 '+p.stats.max+' ダメージ'+(personal?' ／ 召喚「'+p.word+'」'+(p.stats.best?' ／ 最強「'+p.stats.best+'」':''):'');
 try{
  if(download&&blob){save(blob);$('shared').textContent='戦績画像を保存しました。';return}
  if(blob&&typeof File!=='undefined'){
   const file=new File([blob],'juho-kessen-result.png',{type:'image/png'});
   if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],text});return}
   save(blob);$('shared').textContent='共有用のPNG画像を保存しました。';return
  }
  if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);$('shared').textContent='戦績をコピーしました。'}
 }catch(e){if(e.name!=='AbortError')$('shared').textContent='共有を開けませんでした。「画像を保存」をお試しください。'}
}
