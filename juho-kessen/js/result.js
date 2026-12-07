import {$} from './ui.js';
import {types} from './spell.js';
const outcomes=['勝利','敗北','引き分け'];
export function result(g){
 const p=g.sides[0],s=p.stats;$('outcome').textContent=outcomes[g.winner];$('metrics').replaceChildren();
 for(const [title,value] of [['対戦ターン',g.round],['召喚呪文',p.word],['召喚獣',types[p.type]],['最大ダメージ',s.max],['総ダメージ',s.total],['総回復量',s.heal],['詠唱回数（召喚含む）',s.count],['最大ダメージの呪文',s.best||'―']]){
  const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=title;b.textContent=value;$('metrics').append(a,b)
 }$('include').checked=false;$('shared').textContent='';
}
export async function share(g){
 const c=g.sides[0],s=c.stats;
 let text='【呪法決戦】'+types[c.type]+'で'+outcomes[g.winner]+'！ '+g.round+'ターン／最大ダメージ '+s.max+' #呪法決戦';
 if($('include').checked)text+='　召喚「'+c.word+'」'+(s.best?'　最大打「'+s.best+'」':'');
 try{if(navigator.share){await navigator.share({text});return}
 await navigator.clipboard.writeText(text);$('shared').textContent='戦績をコピーしました。'}catch(e){if(e.name!=='AbortError'){const field=document.createElement('textarea');field.value=text;$('shared').replaceChildren(field);field.select();try{document.execCommand('copy')}catch{}}}
}
