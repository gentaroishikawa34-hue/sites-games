import {bonusNames} from './bonus.js';
import {effective,labels} from './creature.js';
import {types,sprites} from './spell.js';
export const $=id=>document.getElementById(id),parties=[...document.querySelectorAll('.party')];
const panels=[...document.querySelectorAll('#hud article')];
export const settings={music:35,effects:55,fast:false,noShake:false,skip:false,high:false,auto:true,simple:false,reduce:matchMedia('(prefers-reduced-motion:reduce)').matches};
try{const saved=JSON.parse(localStorage.getItem('juho.options.v1')||'{}');for(const k of Object.keys(settings))if(typeof saved[k]===typeof settings[k])settings[k]=typeof settings[k]==='number'?Math.max(0,Math.min(100,saved[k])):saved[k]}catch{}
export function phase(name){
 document.body.dataset.phase=name;
 $('title').hidden=$('motto').hidden=name!=='title';
 $('console').hidden=!['summon','battle'].includes(name);
 $('difficult').hidden=name!=='summon';$('used').hidden=$('history').hidden=name!=='battle';
 $('hud').hidden=name!=='battle';$('result').hidden=name!=='result';$('skip').hidden=!['summon','battle'].includes(name);
 $('stage').textContent=name==='summon'?'召喚呪文':'指示呪文';
}
export function render(g){
 g.sides.forEach((c,i)=>{
  const f=effective(c),panel=panels[i];
  if(!panel.firstChild)panel.innerHTML='<div class="hphead"><small></small><b></b></div><div class="bar"><em></em><i></i></div><div class="statline"><span></span><span class="status"></span></div>';
  panel.querySelector('small').textContent=(i?'敵':'あなた')+'・状態 ›';
  const hp=document.createElement('span');hp.textContent=c.hp+' / '+c.max;
  panel.querySelector('b').replaceChildren(types[c.type]+' ',hp);
  panel.querySelector('.bar em').style.width=100*c.hp/c.max+'%';
  panel.querySelector('i').style.width=100*c.hp/c.max+'%';
  panel.querySelector('.statline span').textContent='AT '+f.at+'　 DF '+f.df;
  panel.querySelector('.status').textContent=Object.entries(c.status).map(([k,v])=>labels[k]+v.time).join(' ');
  const descriptions={attack:'攻撃力上昇',guard:'防御力上昇',frail:'攻撃力低下',exposed:'防御力低下',mirror:'次の被弾を一部反射',stun:'次の手番は行動不能',opening:'先攻の初撃を半減'};
  panel.tabIndex=0;panel.setAttribute('role','button');panel.setAttribute('aria-label',(i?'敵':'あなた')+'の状態を確認');
  panel.onclick=()=>{const box=dialog(types[c.type]+'の状態');const p=document.createElement('p');
   p.textContent=bonusNames[c.type]+'。'+(Object.entries(c.status).map(([k,v])=>descriptions[k]+'（残り'+v.time+'手）').join(' ／ ')||'現在の状態変化はありません。');box.append(p)};
  panel.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();panel.click()}};
  parties[i].dataset.type=c.type;parties[i].classList.toggle('critical',c.hp>0&&c.hp<=c.max*.22);
  const img=parties[i].querySelector('.beast img');img.src='assets/'+sprites[c.type]+'.webp';img.alt=types[c.type];
  parties[i].querySelector('.word').textContent=c.word;
 });$('turn').innerHTML='TURN / 20<b>'+String(g.round).padStart(2,'0')+'</b><small>'+(g.actor?'敵の手番':'あなたの手番')+'</small>';
}
export function ritual(title,sub=''){
 $('ritual').replaceChildren(document.createTextNode(title));if(sub){const code=document.createElement('code');code.textContent=sub;$('ritual').append(code)}
}
export function dialog(title){$('content').replaceChildren();const h=document.createElement('h2');h.textContent=title;$('content').append(h);$('modal').showModal();return $('content')}
export function options(changed){const box=dialog('設定');
 for(const [k,label] of Object.entries({music:'BGM音量',effects:'効果音量',simple:'軽量画質（高画質より優先）',high:'高画質（オフで標準）',auto:'処理が重い時に負荷を軽減',fast:'演出速度を2倍にする',noShake:'画面振動をオフ',reduce:'光と画面振動を軽減',skip:'常に演出をスキップ'})){
  const row=document.createElement('label'),input=document.createElement('input');row.className='option';row.textContent=label;
  if(typeof settings[k]==='boolean'){input.type='checkbox';input.checked=settings[k]}else{input.type='range';input.min=0;input.max=100;input.value=settings[k]}
  input.oninput=()=>{settings[k]=input.type==='checkbox'?input.checked:Number(input.value);try{localStorage.setItem('juho.options.v1',JSON.stringify(settings))}catch{}changed()};
  row.append(input);box.append(row);
 }}
export function history(lines){const box=dialog('戦闘ログ'),ol=document.createElement('ol');ol.className='log';for(const line of lines){const li=document.createElement('li');li.textContent=line;ol.append(li)}box.append(ol)}
export function lock(on){$('cast').disabled=on;$('word').disabled=on;$('level').disabled=on}
