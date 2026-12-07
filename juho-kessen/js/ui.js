import {bonusNames} from './bonus.js';
import {effective,labels} from './creature.js';
import {types,sprites} from './spell.js';
export const $=id=>document.getElementById(id),parties=[...document.querySelectorAll('.party')];
const panels=[...document.querySelectorAll('#hud article')];
export const settings={music:35,effects:55,skip:false,simple:false,reduce:matchMedia('(prefers-reduced-motion:reduce)').matches};
try{const saved=JSON.parse(localStorage.getItem('juho.options.v1')||'{}');for(const k of Object.keys(settings))if(typeof saved[k]===typeof settings[k])settings[k]=typeof settings[k]==='number'?Math.max(0,Math.min(100,saved[k])):saved[k]}catch{}
export function phase(name){
 document.body.dataset.phase=name;
 $('title').hidden=$('motto').hidden=name!=='title';
 $('console').hidden=!['summon','battle'].includes(name);
 $('difficult').hidden=name!=='summon';$('history').hidden=name!=='battle';
 $('hud').hidden=name!=='battle';$('result').hidden=name!=='result';$('skip').hidden=!['summon','battle'].includes(name);
 $('stage').textContent=name==='summon'?'召喚呪文':'指示呪文';
}
export function render(g){
 g.sides.forEach((c,i)=>{
  const f=effective(c),panel=panels[i];
  panel.innerHTML='<div class="hphead"><small></small><b></b></div><div class="bar"><i></i></div><div class="statline"><span></span><span class="status"></span></div>';
  panel.querySelector('small').textContent=(i?'敵':'あなた')+' ｜ '+bonusNames[c.type];
  panel.querySelector('b').textContent=types[c.type]+'　'+c.hp+' / '+c.max;
  panel.querySelector('i').style.width=100*c.hp/c.max+'%';
  panel.querySelector('.statline span').textContent='AT '+f.at+'　 DF '+f.df;
  panel.querySelector('.status').textContent=Object.entries(c.status).map(([k,v])=>labels[k]+v.time).join(' ');
  const img=parties[i].querySelector('.beast img');img.src='assets/'+sprites[c.type]+'.webp';img.alt=types[c.type];
  parties[i].querySelector('.word').textContent=c.word;
 });$('turn').innerHTML='TURN<b>'+String(g.round).padStart(2,'0')+'</b><small>'+(g.actor?'敵の手番':'あなたの手番')+'</small>';
}
export function ritual(title,sub=''){
 $('ritual').replaceChildren(document.createTextNode(title));if(sub){const code=document.createElement('code');code.textContent=sub;$('ritual').append(code)}
}
export function dialog(title){$('content').replaceChildren();const h=document.createElement('h2');h.textContent=title;$('content').append(h);$('modal').showModal();return $('content')}
export function options(changed){const box=dialog('設定');
 for(const [k,label] of Object.entries({music:'BGM音量',effects:'効果音量',simple:'簡易演出・低画質',reduce:'光と画面振動を軽減',skip:'常に演出をスキップ'})){
  const row=document.createElement('label'),input=document.createElement('input');row.className='option';row.textContent=label;
  if(typeof settings[k]==='boolean'){input.type='checkbox';input.checked=settings[k]}else{input.type='range';input.min=0;input.max=100;input.value=settings[k]}
  input.oninput=()=>{settings[k]=input.type==='checkbox'?input.checked:Number(input.value);try{localStorage.setItem('juho.options.v1',JSON.stringify(settings))}catch{}changed()};
  row.append(input);box.append(row);
 }}
export function history(lines){const box=dialog('戦闘ログ'),ol=document.createElement('ol');ol.className='log';for(const line of lines){const li=document.createElement('li');li.textContent=line;ol.append(li)}box.append(ol)}
export function lock(on){$('cast').disabled=on;$('word').disabled=on;$('level').disabled=on}
