import {types,restoreTypes,judge} from './types.mjs';
import * as G from './engine.mjs?v=3.3';
import {visual,FACILITY_NAMES} from './visual-state.mjs';
import {appearanceScene,appearanceChanges} from './visuals.mjs?v=3.2';
import {installImageRecovery} from './image-recovery.mjs?v=3.2';
import {gifts,collectGifts,restoreGifts} from './keepsakes.mjs';
import {makeAudio} from './audio.mjs';
installImageRecovery(document);
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const OLD='kyososama-2-v1', KEY='kyososama-3-v1';
let state=null,phase='start',choices=[],queue=[],oldTitle='',oldStage=0,savedNotice=false;
let sound=true, volume=.68, transformationTimer=null, notesOpen=false;
try {
  const pref=localStorage.getItem(KEY+'-sound')??localStorage.getItem(OLD+'-sound');
  if (pref!==null) sound=pref==='true';
  const level=localStorage.getItem(KEY+'-volume');
  if (level!==null && Number.isFinite(+level)) volume=Math.min(1,Math.max(0,Number(level)));
  const raw=localStorage.getItem(KEY)??localStorage.getItem(OLD);
  if (raw) {
    const v=G.deserialize(raw);
    if (v.state && typeof v.state.f==='bigint') {
      ({state,phase,choices,queue,oldTitle,oldStage}=v);
      restoreGifts(restoreTypes(G.upgrade(state)));
      if(state.ended){phase=phase==='declaration'?'declaration':'ending';queue=[];choices=[];}
      else if(phase==='declaration'||phase==='ending'){phase='idle';queue=[];choices=[];}
    }
  }
} catch { savedNotice=true; }
function save(){try{localStorage.setItem(KEY,G.serialize({state,phase,choices,queue,oldTitle,oldStage}));}catch{savedNotice=true;}$('#storage-warning').textContent=savedNotice?'このブラウザでは記録を保存できません。遊び方・設定から記録を書き出せます。':'';}
const audio=makeAudio({enabled:sound,volume,onError:message=>{$('#audio-warning').textContent=message;}});
const play=kind=>audio.play(kind);
function updateSound(){
  const b=$('#sound'); b.innerHTML=`<span class="sound-bars" aria-hidden="true"><i></i><i></i><i></i></span>${sound?'音あり':'消音'}`;
  b.setAttribute('aria-pressed',String(sound)); b.setAttribute('aria-label',sound?'音をオフにする':'音をオンにする');
}
$('#sound').onclick=()=>{sound=!sound;$('#audio-warning').textContent='';audio.setEnabled(sound);try{localStorage.setItem(KEY+'-sound',String(sound));}catch{}updateSound();};
function onGesture(e){if(e.target.closest?.('#sound'))return;if(phase!=='start' || e.target.closest?.('#name-form button')) audio.gesture();}
document.addEventListener('pointerdown',onGesture,{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')onGesture(e);});
document.addEventListener('visibilitychange',()=>audio.setView(!document.hidden));
window.addEventListener('pagehide',()=>audio.setView(false));
window.addEventListener('pageshow',()=>audio.setView(!document.hidden));
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function scene(s,cls=''){return appearanceScene(s,cls,s.visualShown||visual(s));}
function stats(s){return `<div class="main-stats">${[['f','信者','人'],['m','資金','円']].map(([key,label,unit])=>`<div><span class="stat-label">${label}</span><div class="stat-number" title="${s[key].toLocaleString('ja-JP')}${unit}">${G.format(s[key])}<small>${unit}</small></div></div>`).join('')}</div>`;}
function meters(s){return `<div class="meters">${[['c','カリスマ'],['y','神秘性'],['s','疑惑']].map(([k,name])=>`<div><div class="meter-top"><span>${name}</span><b>${G.format(s[k])}</b></div><div class="meter ${k}" aria-hidden="true"><i style="width:${Number(s[k]*100n/(10n**BigInt(s[k].toString().length)))}%"></i></div></div>`).join('')}</div>`;}
function teaching(s){return `<div class="teaching"><span class="kicker">今月の教え <b>Lv.${s.level+1}</b></span><p>「${esc(G.doctrine(s))}」</p></div>`;}
function photo(s,cover=false){
  const v=s.visualShown||visual(s), t=types[s.guruType||0];
  return `<figure class="field-photo ${cover?'cover-photo':''}"><div class="print">${scene(s)}</div><figcaption><span>${esc(FACILITY_NAMES[v.hair])}</span><span>${cover?'最初の集会場':`教団規模 ${v.hair+1} / 10`}</span></figcaption>${cover?'':`<p class="portrait-note">${esc(t.description)}</p>`}</figure>`;
}
const draftKey=KEY+'-opening';
let draft={doctrine:null,name:''};
if(!state){try{const d=JSON.parse(localStorage.getItem(draftKey));if(d&&Number.isInteger(d.doctrine)&&G.DOCTRINES[d.doctrine])draft={doctrine:d.doctrine,name:String(d.name||'').slice(0,16)};}catch{}}
function saveDraft(){try{if(draft.doctrine===null)localStorage.removeItem(draftKey);else localStorage.setItem(draftKey,JSON.stringify(draft));}catch{}}
function openingForm(){
  if(draft.doctrine===null)return `<section id="opening-form" class="entry"><p class="kicker">最初の教え · Lv.1</p><h2 id="creed-heading" tabindex="-1"><span>はじめに、</span><span>持論を語ってください。</span></h2><div class="creed-options">${G.DOCTRINES.map(([line],i)=>`<button type="button" data-creed="${i}" class="creed-choice"><span aria-hidden="true" class="creed-dot"></span>${esc(line)}</button>`).join('')}</div></section>`;
  return `<section id="opening-form" class="entry"><p class="kicker">最初の教え · Lv.1</p><div class="chosen-line"><h2>「${esc(G.DOCTRINES[draft.doctrine][0])}」</h2><button type="button" id="back-creed" class="text-button">選び直す</button></div><form id="name-form" class="start-form"><label for="name">教祖候補の名前</label><div class="entry-fields"><input id="name" name="name" maxlength="16" placeholder="例：田中" value="${esc(draft.name)}" autocomplete="off" required><button class="primary" type="submit">この人を育てる</button></div></form></section>`;
}
function bindOpening(){
  function replaceForm(){ $('#opening-form').outerHTML=openingForm();bindOpening(); }
  document.querySelectorAll('[data-creed]').forEach(button=>button.onclick=()=>{
    draft.doctrine=Number(button.dataset.creed);saveDraft();audio.gesture();play('tap');replaceForm();$('#name').focus({preventScroll:true});$('#opening-form').scrollIntoView({block:'nearest'});
  });
  if(!$('#name-form'))return;
  $('#back-creed').onclick=()=>{const old=draft.doctrine;draft.doctrine=null;saveDraft();replaceForm();$(`[data-creed="${old}"]`).focus({preventScroll:true});};
  $('#name').oninput=e=>{e.target.setCustomValidity('');draft.name=e.target.value;saveDraft();};
  $('#name-form').onsubmit=e=>{e.preventDefault();const field=$('#name');if(!field.value.trim()){field.setCustomValidity('教祖候補の名前を入力してください。');field.reportValidity();return;}audio.gesture();start(field.value,draft.doctrine);};
}
function cover(app){
  const s=G.fresh('田中',()=>0);
  app.innerHTML=`<section class="cover"><div class="cover-heading"><p class="issue-line"><span>教団育成ゲーム</span><span class="issue-mark">創刊号</span></p><h1 class="cover-title"><span>わたしの</span><strong>教祖様<em>３</em></strong></h1><p class="cover-lead">この人を、教祖にしてください。</p><p class="intro-copy">信者は、すでに<strong>10人</strong>。<br>なぜ信じているのかは、誰も知りません。</p></div>${photo(s,true)}${openingForm()}</section>`;
  bindOpening();
}
function mainScreen(){
  const s=state, issue=s.month+(phase==='idle'||phase==='choose'?1:0), t=types[s.guruType||0];
  return `<section class="play"><div class="play-heading"><div><p class="issue-line"><span>教団月報</span><span>第 ${Math.max(1,issue)} 号</span></p><h1 tabindex="-1">${esc(G.fullName(s))}</h1></div><span class="byline">教祖歴 ${G.age(s)}</span></div><div class="play-grid">${photo(s)}<div class="turn-column">${stats(s)}<section id="control-panel" class="controls" aria-label="今月の活動"></section></div><div class="field-notes">${teaching(s)}${s.f===1n?'<p class="speech">「私は信じています。」</p>':''}<details id="detail-notes" ${notesOpen?'open':''}><summary>教団のようす <span>${esc(t.name)}</span></summary>${meters(s)}${projectSummary()}</details></div></div></section>`;
}
function deltaLine(delta){
  if(!delta)return '';
  const values=[['f','信者','人'],['m','資金','円']].filter(([k])=>typeof delta[k]==='bigint'&&delta[k]!==0n);
  return values.length?`<div class="deltas">${values.map(([k,label,unit])=>{const n=delta[k];return `<span class="${n>0n?'gain':'loss'}">${label} <b>${n>0n?'＋':'−'}${G.format(n<0n?-n:n)}</b>${unit}</span>`;}).join('')}</div>`:'';
}
function giftArt(id){return `<span class="gift-art gift-${id}" aria-hidden="true"></span>`;}
function giftNote(g){return g.id==='bulletin'?'「'+G.DOCTRINES[state.doctrine][0]+'」'+g.note:g.note;}
function giftSlip(ids){
  if(!ids?.length)return '';
  return `<section class="mail-slip"><p class="mail-heading">信者からの贈り物</p>${ids.map(id=>{const g=gifts.find(item=>item.id===id);return g?`<div class="gift-arrival">${giftArt(g.id)}<div><small>${g.sender}</small><h3>${g.name}</h3><p>${esc(giftNote(g))}</p></div></div>`:'';}).join('')}<span class="stamp">拝受</span></section>`;
}
function printedProjects(s){
  return G.PROJECTS.filter(p=>Number.isSafeInteger(s?.projectCounts?.[p.id])&&s.projectCounts[p.id]>0);
}
function issuePage(p,edition,heading){
  return `<div class="issue-paper"><header class="issue-mast"><span>教団月報</span><b>号外</b></header>
    <p class="issue-dateline">${esc(p.name)} · 第${esc(edition)}期完成</p>
    <${heading} class="issue-headline">${esc(p.press.headline)}</${heading}><p class="issue-story">${esc(p.done)}</p>
    <blockquote class="issue-witness">「${esc(p.press.quote)}」<cite>${esc(p.press.speaker)}</cite></blockquote></div>`;
}
function resultCard(c){
  const hidden=c.kind==='appearance'&&!c.revealed;
  const discovery=c.kind==='recognition'&&types[c.typeId];
  const art=discovery?`<div class="recognition-picture">${scene({...state,guruType:c.typeId})}</div>`:'';
  const badge=c.kind==='rare'?'号外':discovery&&c.first?'初掲載':'';
  // A completion queued in the previous version carries the original title and no project ID.
  const issue=c.kind==='project'&&c.sound==='rare'&&G.PROJECTS.find(p=>p.id===c.projectId||c.name===p.name+'・第'+state.projectCounts[p.id]+'期 完成！');
  const story=issue?issuePage(issue,c.edition??state.projectCounts[issue.id],'h2')+'<p class="issue-saved">収集帳の「号外」に収録しました。次の規模に挑戦できます。</p>'
    :`<p class="kicker">${esc(c.label||'今月の活動')}</p>${badge?`<span class="ink-badge">${badge}</span>`:''}<h2>${esc(hidden?'教祖さまに変化が……！':c.name)}</h2>${art}<p class="result-text">${esc(hidden?'いつもの姿が、変わり始める。':c.text)}</p>${!hidden&&c.from?`<p class="rank-change"><span>${esc(c.from)}</span><span aria-hidden="true"> › </span><strong>${esc(c.to)}</strong></p>`:''}`;
  return `<article class="result-box ${esc(c.kind||'monthly')}" aria-live="polite">${story}${deltaLine(c.delta)}</article>${giftSlip(c.gifts)}<button id="next" class="primary">${hidden?'変化を見る':queue.length>1?'つづきを見る':state.specialPending?'説明する':'翌月へ'}</button>`;
}
function render(){
  clearTimeout(transformationTimer);transformationTimer=null;
  audio.setScore(phase!=='ending'&&phase!=='declaration');
  const app=$('#app');
  if(phase==='start'){cover(app);return;}
  if(phase==='declaration'||phase==='ending'){renderEnding(app);return;}
  app.innerHTML=mainScreen();const panel=$('#control-panel');
  $('#detail-notes').ontoggle=e=>{if(e.target.isConnected)notesOpen=e.target.open;};
  if(phase==='idle'){
    panel.innerHTML=`<p class="turn-label">今月の活動</p><button class="primary" id="activity">活動する</button><p class="hint">ひとつの活動で、1か月が進みます。</p>`;$('#activity').onclick=openChoices;
  } else if(phase==='choose'){
    panel.innerHTML=`<h2 class="section-title">今月は、何をする？</h2><div class="choice-list">${choices.map(id=>{const a=G.ACTIONS[id];return `<button class="choice" data-action="${id}"><span><strong>${a.name}</strong><small>${a.hint}</small></span><i aria-hidden="true"></i></button>`;}).join('')}</div>`;
    panel.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>selectAction(Number(b.dataset.action)));
  } else if(phase==='result'){
    panel.innerHTML=resultCard(queue[0]);$('#next').onclick=next;
  } else if(phase==='special'){
    panel.innerHTML=`<div class="result-box crash"><p class="kicker">緊急記者会見</p><h2>説明してください教祖さま</h2><p>集まったマイク。押し寄せる質問。どう答えますか？</p></div><div class="choice-list">${['記者会見する','山にこもる','これは試練です'].map((t,i)=>`<button class="choice" data-special="${i}"><strong>${t}</strong><i aria-hidden="true"></i></button>`).join('')}</div>`;
    panel.querySelectorAll('[data-special]').forEach(b=>b.onclick=()=>resolveSpecial(Number(b.dataset.special)));
  }
  panel.insertAdjacentHTML('beforeend',`<div class="extra-controls">
    <button type="button" id="projects" class="action-row" aria-haspopup="dialog"><i class="action-icon project-icon" aria-hidden="true"></i><span><strong>大型プロジェクト</strong><small>${projectHeadline()}</small></span><i class="action-arrow" aria-hidden="true"></i></button>
    <button type="button" id="human" class="action-row" aria-haspopup="dialog"><i class="action-icon ending-icon" aria-hidden="true"></i><span><strong>人間宣言</strong><small>この教祖の育成を終え、エンディングへ</small></span><i class="action-arrow" aria-hidden="true"></i></button>
  </div>`);
  $('#human').onclick=confirmHuman;$('#projects').onclick=showProjects;armTransformation();
}
function start(name,doctrine){if(!Number.isInteger(doctrine)||!G.DOCTRINES[doctrine])return;state=restoreTypes(G.upgrade(G.fresh(name,Math.random,doctrine)));state.gifts={};draft={doctrine:null,name:''};saveDraft();phase='idle';choices=[];queue=[];oldTitle='';oldStage=0;notesOpen=false;play('up');save();render();$('.play-heading h1')?.focus({preventScroll:true});window.scrollTo(0,0);}
function openChoices(){if(phase!=='idle')return;choices=G.candidates(Math.random,state).map(x=>x.id);phase='choose';play('tap');save();render();focusPanel();}
function balances(){return {f:state.f,m:state.m};}
function difference(before){return {f:state.f-before.f,m:state.m-before.m};}
function attachGifts(card){
  const ids=collectGifts(state);if(!ids.length)return;
  card.gifts=[...(card.gifts||[]),...ids];
  for(const id of ids){const g=gifts.find(item=>item.id===id);state.log.unshift({month:state.month,name:'贈り物 · '+g.name,text:giftNote(g)});}
}
function soundFor(c){play(c.gifts?.length?'gift':c.sound||'tap');}
function selectAction(id){
  if(phase!=='choose'||!choices.includes(id))throw Error('表示中の活動から選んでください');
  oldTitle=G.title(state);oldStage=G.stage(state);
  const before=balances(),a=G.act(state,id);
  const report={name:a.name,text:a.text,effect:a,label:'活動の結果',sound:state.f>=before.f?'up':'down',delta:difference(before)};
  queue=[report];state.log.unshift({month:state.month,name:a.name,text:a.text});attachGifts(report);
  const e=G.drawEvent(state);
  if(e){
    const previous=balances(),result=G.event(state,e);state.log.unshift({month:state.month,name:e.name,text:result.text});
    if(e.special)state.specialPending=true;
    else{const card={name:result.name,text:result.text,effect:result,kind:result.kind,label:{normal:'ふしぎな出来事',rare:'特別な出来事',crash:'大事故発生'}[result.kind],sound:result.kind==='normal'?(state.f>=previous.f?'up':'down'):result.kind,delta:difference(previous)};queue.push(card);attachGifts(card);}
  }
  monthlyExtras();if(!state.specialPending){finishEvolution();finishType();}state.log=state.log.slice(0,150);
  phase='result';choices=[];soundFor(queue[0]);save();render();focusPanel();
}
function finishEvolution(){
 const earned=G.awards(state);if(earned.length)queue.push({name:'新しい称号を獲得',text:earned.join('\n'),kind:'evolution',label:'称号コレクション',sound:'evolve'});
 const nt=G.title(state),before=state.visualShown||visual(state),after=visual(state);
 const appearances=appearanceChanges(before,after);queue.push(...appearances);if(!appearances.length)state.visualShown=after;
 if(nt!==oldTitle)queue.push({name:'称号進化！',from:oldTitle,to:nt,text:`信者たちはいつの間にか、${state.name}を「${nt}」と呼び始めた。\n教祖「誰が決めたの？」`,kind:'evolution',label:'称号の変化',sound:'evolve'});
 if(G.evolve(state))queue.push({name:'教えが進化した。',text:`「${G.doctrine(state)}」\n教祖「そんなこと言ったかな……」`,kind:'evolution',label:'教えの進化 · Lv.'+(state.level+1),sound:'evolve'});
}
function finishType(){
  const change=judge(state);if(!change)return;
  const t=types[change.id];state.log.unshift({month:state.month,name:t.name,text:t.description});
  queue.push({name:t.name,text:t.description,typeId:t.id,first:change.first,kind:'recognition',label:change.first?'人物図鑑に初登録':'信者の呼び名が変わりました',sound:change.first?'rare':'up'});
}
function revealAppearance(card){
  if(phase!=='result'||queue[0]!==card||card.revealed)return;
  state.visualShown=card.visualAfter;card.revealed=true;play('evolve');save();render();focusPanel();
}
function armTransformation(){
  const c=queue[0];if(phase!=='result'||c?.kind!=='appearance'||c.revealed)return;
  $('.field-photo .evo-scene')?.classList.add('transforming');
  transformationTimer=setTimeout(()=>revealAppearance(c),reduceMotion()?0:1150);
}
function next(){
  if(phase!=='result')return;
  if(queue[0]?.kind==='appearance'&&!queue[0].revealed){revealAppearance(queue[0]);return;}
  queue.shift();if(!queue.length)phase=state.specialPending?'special':'idle';else soundFor(queue[0]);
  save();render();focusPanel();
}
function resolveSpecial(id){
  if(phase!=='special')throw Error('現在は説明を求められていません');
  const before=balances(),e=G.explain(state,id);state.specialPending=false;
  const card={name:['記者会見する','山にこもる','これは試練です'][id],text:e.text,effect:e,label:'説明の結果',sound:state.f>=before.f?'up':'down',delta:difference(before)};
  queue=[card];state.log.unshift({month:state.month,name:card.name,text:e.text});attachGifts(card);finishEvolution();finishType();phase='result';soundFor(card);save();render();focusPanel();
}
function focusPanel(){
  const panel=$('#control-panel');if(!panel||dialog.open)return;
  const target=panel.querySelector('h2,.turn-label')||panel;
  target.tabIndex=-1;target.focus({preventScroll:true});
  const r=panel.getBoundingClientRect();if(r.top<12||r.top>innerHeight*.65||(r.bottom>innerHeight&&r.top>innerHeight*.34))panel.scrollIntoView({behavior:reduceMotion()?'instant':'smooth',block:'start'});
}
const dialog=$('#dialog');$('#dialog-x').onclick=()=>dialog.close();
function modal(html){$('#dialog-content').innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('#close-dialog')?.addEventListener('click',()=>dialog.close());}
function monthlyExtras(){
  let before=balances();const e=G.income(state);
  const card={name:e.name,text:e.text,kind:'income',label:'今月の収益',sound:'up',delta:difference(before)};queue.push(card);state.log.unshift({month:state.month,name:e.name,text:e.text});attachGifts(card);
  before=balances();const p=G.progressProject(state);if(p){p.delta=difference(before);queue.push(p);state.log.unshift({month:state.month,name:p.name,text:p.text});attachGifts(p);}
}
function projectSummary(){
  const next=G.nextMilestones(state)[0];let target=next.target;
  for(const [id,n] of [['chair',20n],['cup',100n],['cushion',1000n]])if(!(id in state.gifts)&&state.f<n&&n<target)target=n;
  return `<div class="growth-strip"><span>次の信者目標 <b>${G.format(target)}人</b></span></div>`;
}
const projectMetrics=[['f','信者','人'],['m','資金','円'],['c','カリスマ',''],['y','神秘性','']];
const exactYen=n=>n.toLocaleString('ja-JP')+'円';
const percentSpent=p=>Math.round((1-p.cost)*100);
function activePlan(){return state.activeProject&&G.PROJECTS.find(p=>p.id===state.activeProject.id);}
function projectOffers(){
 return G.PROJECTS.map(p=>G.projectOffer(state,p)).sort((a,b)=>Number(b.available)-Number(a.available)||(a.need.f<b.need.f?-1:a.need.f>b.need.f?1:0));
}
function projectHeadline(){
 const active=activePlan();
 if(active)return `${esc(active.name)} 進行中 · 完成まであと${active.turns-state.activeProject.progress}か月`;
 const offers=projectOffers(),count=offers.filter(o=>o.available).length;
 if(count)return `${phase==='idle'?'今すぐ始められる計画':'開始条件を満たした計画'}が${count}件`;
 const next=offers[0],requirements=projectMetrics.filter(([key])=>next.need[key]>0n)
   .map(([key,label,unit])=>label+G.format(next.need[key])+unit);
 return `${esc(next.name)}は${requirements.join('・')}から`;
}
function monthlyStep(){
 if(phase==='choose')return '今月の活動を選び、結果を最後まで読むと';
 if(phase==='special')return '記者会見に答え、結果を最後まで読むと';
 return '今月の結果を最後まで読むと';
}
function conditionList(offer){
 return `<ul class="project-conditions" aria-label="開始条件">${projectMetrics.filter(([key])=>offer.need[key]>0n).map(([key,label,unit])=>{
   const need=offer.need[key],enough=state[key]>=need;
   return `<li><span>${label} ${G.format(need)}${unit}</span><small class="${enough?'condition-met':'condition-short'}">${enough?'達成':'あと'+G.format(need-state[key])+unit}</small></li>`;
 }).join('')}</ul>`;
}
function projectCard(o){
 const canStart=o.available&&!state.activeProject&&phase==='idle';
 return `<article class="project-card"><span class="project-status ${o.available?'ready':''}">${o.available?'条件達成':'開始条件'}</span>
 <h3>${esc(o.name)} <small>第${o.edition}期</small></h3><p>${esc(o.text)}</p>
 ${conditionList(o)}<p class="project-facts">期間 ${o.turns}か月 · 開始費用は手持ち資金の${percentSpent(o)}%</p>
 ${canStart?`<button class="secondary" data-project="${o.id}">費用を確認して始める</button>`:''}</article>`;
}
function showProjects(){
 if(!state||state.ended)return;
 const active=activePlan(),a=state.activeProject;
 const current=active?`<section class="project-current"><span class="kicker">進行中 · 第${a.edition}期</span><h3>${esc(active.name)}</h3>
   <p><strong>完成まであと${active.turns-a.progress}か月</strong> <small>（${a.progress} / ${active.turns}か月）</small></p>
   <progress value="${a.progress}" max="${active.turns}" aria-label="計画の進行"></progress><p class="project-facts">完成すると、次の計画を始められます。</p></section>`:'';
 const offers=projectOffers().filter(o=>o.id!==active?.id);
 modal(`<h2 id="dialog-title" tabindex="-1">大型プロジェクト</h2><p>活動するたびに、計画も1か月進みます。完成すると信者や資金が増えます。</p>
   ${current}${phase!=='idle'&&!active?`<p class="phase-note">${monthlyStep()}、計画を始められます。</p>`:''}
   <div class="project-list">${offers.map(projectCard).join('')}</div><button id="close-dialog" class="secondary">活動に戻る</button>`);
 $('#dialog-title').focus({preventScroll:true});
 dialog.querySelectorAll('[data-project]').forEach(b=>b.onclick=()=>confirmProject(offers.find(o=>o.id===b.dataset.project)));
}
function confirmProject(o){
 if(!o||!o.available||state.activeProject||phase!=='idle')return;
 modal(`<p class="kicker">大型プロジェクト · 第${o.edition}期</p><h2 id="dialog-title" tabindex="-1">${esc(o.name)}を始めますか？</h2>
   <dl class="project-budget"><div><dt>開始時に支払う額（${percentSpent(o)}%）</dt><dd>${exactYen(o.fee)}</dd></div><div><dt>支払後の資金</dt><dd>${exactYen(state.m-o.fee)}</dd></div></dl>
   <p>${o.turns}か月の活動で完成します。進められる計画は一度にひとつです。</p>
   <button id="confirm-project" class="primary">支払って計画を始める</button><button id="back-projects" class="secondary">計画の一覧に戻る</button>`);
 $('#dialog-title').focus({preventScroll:true});
 $('#back-projects').onclick=()=>{showProjects();dialog.querySelector(`[data-project="${o.id}"]`)?.focus();};
 $('#confirm-project').onclick=()=>{
   if(phase!=='idle'||state.activeProject)return;
   G.beginProject(state,o.id);dialog.close();oldTitle=G.title(state);
   queue=[{name:o.name+' 始動',text:'信者たちは張り切っている。\n教祖「まず、予定表ください」',kind:'project',label:'新しい計画',sound:'up'}];
   finishEvolution();phase='result';play('up');save();render();focusPanel();
 };
}
function confirmHuman(){
 if(!state||state.ended)return;
 const ready=phase==='idle',active=activePlan();
 modal(`<p class="kicker">人間宣言</p><h2 id="dialog-title">${ready?'この教祖の育成を終えますか？':'育成を終えるときに'}</h2>
   <p>「私は、ただの人間です」と信者に伝え、エンディングを迎えます。宣言すると、この教祖での活動は終了します。</p>
   ${active?`<p class="phase-note">進行中の「${esc(active.name)}」も、完成まであと${active.turns-state.activeProject.progress}か月のところで終了します。</p>`:''}
   <p>最後の成績と育成の記録は、新しい教祖を育て始めるまで読み返せます。</p>
   ${ready?'':`<p class="phase-note">${monthlyStep()}、宣言できます。</p>`}
   <button class="secondary" id="close-dialog">育成を続ける</button><button class="primary" id="declare" ${ready?'':'disabled'}>人間宣言してエンディングへ</button>`);
 $('#close-dialog').focus({preventScroll:true});
 $('#declare').onclick=()=>{if(phase!=='idle'||state.ended)return;dialog.close();G.declareHuman(state);choices=[];queue=[];phase='declaration';audio.setScore(false);play('bell');save();render();};
}
function endingWords(s){
 const first=G.DOCTRINES[s.doctrine][0],last=G.doctrine(s);
 return `<section class="ending-words" aria-label="教えの歩み"><p class="kicker">はじめに語った持論</p><blockquote>「${esc(first)}」</blockquote>
   ${first!==last?`<p class="kicker">信者に伝わった最後の教え · Lv.${s.level+1}</p><blockquote>「${esc(last)}」</blockquote>`:''}</section>`;
}
function renderEnding(app){
 if(phase==='declaration'){
  app.innerHTML=`<section class="human-declaration"><p class="eyebrow">人 間 宣 言</p>${scene(state)}<h1 tabindex="-1">私は、<br>ただの人間です。</h1><p>はじめて、自分の言葉で。<br>教祖さまは、静かに頭を下げた。</p><button id="see-ending" class="primary">エンディングを見る</button></section>`;
  $('#see-ending').onclick=()=>{phase='ending';save();render();};
 }else{
  const published=printedProjects(state);
  app.innerHTML=`<section class="ending-card human-ending"><div class="ending-top"><p class="eyebrow">終刊号 · 人間宣言</p><h1 tabindex="-1">おかえり、<br>ただの${esc(state.name)}さん。</h1><p>集会場が、静かになった。<br>誰かが小さく「おつかれさま」と言った。</p><p>「奇跡は、起こせません。<br>明日のことも、わかりません。<br>でも、皆さんに会えてよかったです」</p><p>帰り道、教祖だった人は餃子を買った。<br>明日は、ただの人として目を覚ます。</p></div>${scene(state)}${endingWords(state)}<div class="final-name"><p class="eyebrow">あなたと歩んだ記録</p><h2>${esc(G.fullName(state))}</h2><p>教祖歴 ${G.age(state)} · 獲得称号 ${Object.keys(state.achievements||{}).length}個</p></div>${stats(state)}${published.length?`<button type="button" id="read-issues" class="text-button" aria-haspopup="dialog">集めた号外を読む（${published.length}種）</button>`:''}<div class="ending-foot">わたしの教祖様３ ― 完 ―</div></section><div class="controls"><button id="restart" class="primary">新しい教祖さまを育てる</button><p class="hint">贈り物と称号は収集帳から振り返れます。</p></div>`;
  if(published.length)$('#read-issues').onclick=()=>collection('issues');
  $('#restart').onclick=()=>modal(`<h2 id="dialog-title">新しい物語を始めますか？</h2><p>今回の成績と育成の記録はリセットされます。</p><button id="close-dialog" class="secondary" autofocus>エンディングに戻る</button><button id="restart-confirm" class="primary">新しく始める</button>`);
  $('#restart').addEventListener('click',()=>{$('#restart-confirm').onclick=()=>{dialog.close();state=null;phase='start';choices=[];queue=[];draft={doctrine:null,name:''};saveDraft();notesOpen=false;save();render();window.scrollTo(0,0);};});
 }
 app.querySelector('h1')?.focus({preventScroll:true});
}
function collection(tab='gifts'){
  const owned=state?.gifts||{}, discovered=state?.discovered||{}, achievements=Object.values(state?.achievements||{}).reverse();
  const published=printedProjects(state);
  const tabs=[['gifts','贈り物',Object.keys(owned).length+' / '+gifts.length],['issues','号外',published.length+' / '+G.PROJECTS.length],['people','人物図鑑',Object.keys(discovered).length+' / '+types.length],['titles','称号',achievements.length+'個']];
  let content='';
  if(tab==='gifts')content=`<div class="gift-shelf">${gifts.map(g=>{
    if(!(g.id in owned))return `<article class="locked-gift"><span class="sealed-letter" aria-hidden="true"></span><div><h3>まだ届いていません</h3><small>${g.hint}</small></div></article>`;
    const when=owned[g.id];return `<article class="owned-gift">${giftArt(g.id)}<div><small>${when===null?'以前の育成記録より':`${when}か月目に受領`} · ${g.sender}</small><h3>${g.name}</h3><p>${esc(giftNote(g))}</p></div></article>`;
  }).join('')}</div>`;
  if(tab==='issues')content=published.length?`<p class="issue-archive-note">完成した計画ごとに、最新の一枚を収めています。</p><div class="issue-archive">${published.map(p=>issuePage(p,state.projectCounts[p.id],'h3')).join('')}</div>`:'<p>大型プロジェクトが完成すると、その日の出来事が号外になります。「全国ツアー」なら、開始から3か月の活動で発行されます。</p>';
  if(tab==='people')content=`<div class="album">${types.map(t=>{
    const when=discovered[t.id];if(when===undefined)return '<article class="undiscovered"><div class="silhouette" aria-hidden="true">?</div><small>未発見</small></article>';
    return `<article><div class="miniature">${scene({...G.fresh('肖像',()=>0),guruType:t.id,f:50n})}</div><b>${t.name}</b><small>${t.outfit} · ${when===0?'育成開始時':when+'か月経過時'}</small><p>${t.description}</p></article>`;
  }).join('')}</div>`;
  if(tab==='titles')content=`<div class="collection-list">${achievements.map(a=>`<div class="ending-row"><strong>${esc(a.name)}</strong><small>${a.month}か月目</small></div>`).join('')||'<p>活動を続けて、最初の称号を手に入れましょう。</p>'}</div>${state&&!state.ended?`<h3>次の目標</h3>${G.nextMilestones(state).map(g=>`<div class="ending-row"><span>${g.label} ${G.format(g.target)}${g.key==='f'?'人':g.key==='m'?'円':''}</span><b>${esc(g.name)}</b></div>`).join('')}`:''}`;
  const switching=dialog.open&&Boolean(dialog.querySelector('.album-tabs'));
  modal(`<h2 id="dialog-title">教団の収集帳</h2><div class="album-tabs" role="group" aria-label="収集帳の項目">${tabs.map(([id,label,count])=>`<button class="tab" data-tab="${id}" aria-pressed="${tab===id}">${label}<small>${count}</small></button>`).join('')}</div>${content}<button id="close-dialog" class="secondary">とじる</button>`);
  dialog.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>collection(b.dataset.tab));
  if(switching)dialog.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
}
$('#collection').onclick=()=>collection();
$('#help').onclick=()=>{modal(`<h2 id="dialog-title">遊び方・設定</h2><p>「活動する」から毎月3つの候補のうち1つを選びます。活動、出来事、収益の結果を順に確認すると、次の月へ進めます。教団の節目には信者から贈り物が届きます。収集帳でいつでも読み返せます。</p><p>5つのパラメータはすべて、上限なく成長します。高収益の仕事ほど疑惑を呼ぶことがあります。相談や掃除で落ち着きを取り戻すこともできます。</p><p>大型プロジェクトは通常の活動と並行して進みます。完成後は、より大きな規模の同じ計画に何度でも挑戦できます。</p><p>信者10億人から称号の先頭に「超」が付き、桁が増えるたびに1つ増えます。「人間宣言」をすると育成を終了し、エンディングへ進みます。宣言するまでは何年でも育成できます。記録はこのブラウザに自動保存されます。</p><h3>音の設定</h3><label class="volume-label" for="bgm-volume">BGMの音量 <output id="volume-readout">${Math.round(volume*100)}%</output></label><input id="bgm-volume" type="range" min="0" max="100" value="${Math.round(volume*100)}"><h3>セーブの移動</h3><p>同じサイトの旧版の記録は自動で引き継ぎます。端末や公開先をまたぐときは、以前の版から書き出したJSONを読み込んでください。</p><button class="secondary" id="export-save" ${state?'':'disabled'}>記録を書き出す</button><label class="secondary">記録を読み込む<input type="file" id="import-save" accept=".json,application/json"></label><p id="import-status" role="status"></p><button id="close-dialog" class="secondary">とじる</button>`);
$('#bgm-volume').oninput=e=>{volume=Number(e.target.value)/100;audio.setVolume(volume);$('#volume-readout').textContent=e.target.value+'%';try{localStorage.setItem(KEY+'-volume',String(volume));}catch{}};
$('#export-save').onclick=()=>{
 const url=URL.createObjectURL(new Blob([G.serialize({state,phase,queue,choices,oldTitle,oldStage})],{type:'application/json'}));
 const link=document.createElement('a');link.href=url;link.download='kyososama-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('#import-save').onchange=async e=>{
 try{
 const data=G.deserialize(await e.target.files[0].text()),s=data.state;
 if(!s||typeof s.name!=='string'||!Number.isSafeInteger(s.month)||s.month<0||!['f','m'].every(k=>typeof s[k]==='bigint')||!Array.isArray(s.log)||!s.history||!s.actions||!s.last||!Number.isInteger(s.doctrine)||!G.DOCTRINES[s.doctrine]||!['idle','choose','result','special','ending','declaration'].includes(data.phase)||!Array.isArray(data.queue)||!Array.isArray(data.choices))throw Error();
 restoreGifts(restoreTypes(G.upgrade(s)));if(!Number.isInteger(s.guruType)||!types[s.guruType]||Object.entries(s.discovered).some(([id,m])=>!types[id]||!Number.isSafeInteger(m)||m<0)||!data.choices.every(id=>Number.isInteger(id)&&G.ACTIONS[id])||(data.phase==='result'&&!data.queue[0]))throw Error();
 if(state&&!window.confirm('現在の記録を、選んだファイルの記録に置き換えますか？'))return;
 ({state,phase,queue,choices,oldTitle,oldStage}=data);draft={doctrine:null,name:''};saveDraft();notesOpen=false;dialog.close();save();render();window.scrollTo(0,0);
 }catch{$('#import-status').textContent='この記録を読み込めませんでした。';}
};
};
$('#history').onclick=()=>modal(`<h2 id="dialog-title">育成の記録</h2>${state?`<div class="origin-quote"><small>最初の持論 · Lv.1</small><p>「${esc(G.DOCTRINES[state.doctrine][0])}」</p></div>`:''}${state?`<p>予言的中 ${state.success}回 · 予言失敗 ${state.failure}回<br>海外での出来事 ${state.overseas}回</p>`:''}${state?.log.length?state.log.map(l=>`<div class="history-row"><small>${Math.floor(l.month/12)}年${l.month%12}か月</small><strong>${esc(l.name)}</strong><br>${esc(l.text)}</div>`).join(''):'<p>まだ、何も起きていません。<br>それでも10人は信じています。</p>'}<button id="close-dialog" class="secondary">とじる</button>`);
function snapshot(){return state?{name:state.name,title:G.title(state),month:state.month,followers:state.f.toString(),funds:state.m.toString(),charisma:state.c.toString(),mystery:state.y.toString(),suspicion:state.s.toString(),phase,choices:choices.map(i=>({id:i,name:G.ACTIONS[i].name})),ending:state.ended}: {phase:'start'};}
if(document.modelContext?.registerTool){const controller=new AbortController();const defs=[{name:'read_guru_state',description:'Read the current guru and current choices.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true},execute:()=>snapshot()},{name:'open_monthly_activities',description:'Display three monthly activities. Does not advance time.',inputSchema:{type:'object',properties:{},additionalProperties:false},execute:()=>{if(phase!=='idle')throw Error('現在は活動を開けません');openChoices();return snapshot();}},{name:'choose_monthly_activity',description:'Choose one visible activity, advance one month, and display its results.',inputSchema:{type:'object',properties:{activityId:{type:'integer',minimum:0,maximum:39}},required:['activityId'],additionalProperties:false},execute:input=>{if(!input||!Number.isInteger(input.activityId))throw Error('activityId must be an integer');selectAction(input.activityId);return snapshot();}}];for(const d of defs){try{Promise.resolve(document.modelContext.registerTool({...d,annotations:{readOnlyHint:false,untrustedContentHint:false,...d.annotations}},{signal:controller.signal})).catch(()=>{});}catch{}}window.addEventListener('pagehide',()=>controller.abort(),{once:true});}
updateSound();render();if(savedNotice)save();
