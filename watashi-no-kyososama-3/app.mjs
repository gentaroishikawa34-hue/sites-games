import {types,restoreTypes,judge} from './types.mjs';
import * as G from './engine.mjs';
import {visual} from './visual-state.mjs';
import {appearanceScene,visualInfo,appearanceChanges} from './visuals.mjs?v=20260929';
import {installImageRecovery} from './image-recovery.mjs';
installImageRecovery(document);
let pendingReveal=null,transformationTimer=null;
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const OLD='kyososama-2-v1', KEY='kyososama-3-v1';let state=null,phase='start',choices=[],queue=[],oldTitle='',oldStage=0,savedNotice=false,sound=false,audio=null,bgm=null,noteIndex=0;
try{const raw=localStorage.getItem(KEY)??localStorage.getItem(OLD);if(raw){const v=G.deserialize(raw);if(v.state&&typeof v.state.f==='bigint'){({state,phase,choices,queue,oldTitle,oldStage}=v);restoreTypes(G.upgrade(state));if(state.ended){phase=phase==='declaration'?'declaration':'ending';queue=[];choices=[];}else if(phase==='declaration'||phase==='ending'){phase='idle';queue=[];choices=[];}}}sound=(localStorage.getItem(KEY+'-sound')??localStorage.getItem(OLD+'-sound'))==='true';}catch{savedNotice=true;}
function save(){try{localStorage.setItem(KEY,G.serialize({state,phase,choices,queue,oldTitle,oldStage}));}catch{savedNotice=true;}$('#storage-warning').textContent=savedNotice?'このブラウザでは記録を保存できません。ページを閉じると今回の記録が消える場合があります。':'';}
function tone(freq,time=.1,delay=0,volume=.025,type='square'){if(!sound||!audio||document.hidden)return;const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;o.connect(g);g.connect(audio.destination);const t=audio.currentTime+delay;g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+time);o.start(t);o.stop(t+time+.02);}
function play(kind){if(!sound)return;const seq={tap:[660],up:[392,523,659],down:[330,262,196],evolve:[523,659,784,1047],rare:[523,784,659,1047,1319,1568],crash:[165,147,165,110],bell:[110]}[kind]||[440];seq.forEach((n,i)=>tone(n,kind==='bell'?1.8:.15,i*.105,kind==='bell'?.07:.035,kind==='bell'?'sine':'square'));}
function stopBgm(){if(bgm)clearInterval(bgm);bgm=null;}
function startBgm(){if(!sound||bgm||document.hidden||phase==='declaration'||phase==='ending')return;const notes=[196,0,294,0,247,0,220,0,165,0,247,0,220,0,196,0];bgm=setInterval(()=>{const n=notes[noteIndex++%notes.length];if(n)tone(n,.23,0,.008,'triangle');},450);}
function unlock(){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});startBgm();}catch{sound=false;updateSound();}}
function updateSound(){$('#sound').textContent=sound?'♪ ON':'♪ OFF';$('#sound').setAttribute('aria-pressed',String(sound));$('#sound').setAttribute('aria-label',sound?'音をオフにする':'音をオンにする');}
$('#sound').onclick=()=>{sound=!sound;if(sound){unlock();play('tap');}else{stopBgm();audio?.suspend();}try{localStorage.setItem(KEY+'-sound',String(sound));}catch{}updateSound();};
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopBgm();audio?.suspend();}else if(sound&&audio){audio.resume().then(startBgm).catch(()=>{});}});document.addEventListener('pointerdown',unlock,{passive:true});
function scene(s,cls=''){return appearanceScene(s,cls,s.visualShown||visual(s));}
function stats(s){return `<div class="stats"><div class="main-stats"><div><span class="stat-label">信者</span><div class="stat-number" title="${s.f.toLocaleString()}人">${G.format(s.f)}<small>人</small></div></div><div><span class="stat-label">資金</span><div class="stat-number" title="${s.m.toLocaleString()}円">${G.format(s.m)}<small>円</small></div></div></div><div class="meters">${[['c','カリスマ'],['y','神秘性'],['s','疑惑']].map(([k,name])=>`<div><div class="meter-top"><span>${name}</span><b>${G.format(s[k])}</b></div><div class="meter ${k==='s'?'suspicious':''}" aria-hidden="true"><i style="width:${milestonePercent(s[k])}%"></i></div></div>`).join('')}</div></div>`;}
function milestonePercent(n){const target=10n**BigInt(n.toString().length);return Number(n*100n/target);}
function teaching(s){return `<div class="teaching"><span class="lv">教え<br>LV.${s.level+1}</span><p>「${esc(G.doctrine(s))}」</p></div>`;}
function mainScreen(){return `<section class="lcd" aria-label="教祖さまのようす"><div class="guru-head"><div class="head-meta"><span>教祖歴 ${G.age(state)}</span><span>${String(state.month+1).padStart(2,'0')}か月目</span></div><h1>${esc(G.fullName(state))}</h1><div class="rank">現在の称号 · ${esc(G.title(state))}</div></div>${scene(state)}${visualInfo(state,state.visualShown||visual(state))}${teaching(state)}${state.f===1n?'<p class="speech">「私は信じています。」</p>':''}${stats(state)}</section>${projectSummary()}`;}
function render(){clearTimeout(transformationTimer);transformationTimer=null;const app=$('#app');$('#col-count').textContent=state?Object.keys(state.achievements||{}).length+'個':'0個';if(phase==='start'){const s=G.fresh('田中',()=>0);app.innerHTML=`<section class="lcd"><div class="intro-head"><p class="eyebrow">教祖の人生を見届ける育成ゲーム</p><h1><span>わたしの</span>教祖様３</h1><p>この人を、教祖にしてください。</p></div>${scene(s)}<p class="intro-copy">あなたの教祖さまには、すでに<strong>10人</strong>の信者がいます。<br>なぜ信じているのかは、誰も知りません。</p></section><form class="start-form" id="name-form"><label for="name">教祖候補の名前を入力してください</label><input id="name" name="name" maxlength="16" placeholder="例：田中" autocomplete="off" required><button class="primary" type="submit">この人を育てる <span>→</span></button><p class="hint">信じるかどうかは、あなた次第。</p></form>`;$('#name-form').onsubmit=e=>{e.preventDefault();start($('#name').value);};return;}
if(phase==='declaration'||phase==='ending'){renderEnding(app);return;}
app.innerHTML=mainScreen()+`<section id="control-panel" class="controls" aria-live="polite"></section>`;const panel=$('#control-panel');
if(phase==='idle'){panel.innerHTML=`<button class="primary" id="activity">活動する <span>→</span></button><p class="hint">ひとつの活動で、1か月が進みます。</p>`;$('#activity').onclick=openChoices;}
else if(phase==='choose'){panel.innerHTML=`<div class="panel-head"><h2>今月は、何をする？</h2><span>CHOOSE ONE</span></div>${choices.map((id,i)=>{let a=G.ACTIONS[id];return `<button class="choice" data-action="${id}"><span class="choice-index">${i+1}</span><span><strong>${a.name}</strong><small>${a.hint}</small></span></button>`;}).join('')}`;panel.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>selectAction(Number(b.dataset.action)));}
else if(phase==='result'){const c=queue[0];panel.innerHTML=`<div class="result-box ${esc(c.kind||'')}"><p class="eyebrow">${esc(c.label||'今月の活動')}</p><h2>${esc(c.kind==='appearance'&&!c.revealed?'教祖さまに変化が……！':c.name)}</h2><p>${esc(c.kind==='appearance'&&!c.revealed?'いつもの姿が、変わり始める。':c.text)}</p>${c.from&&(c.kind!=='appearance'||c.revealed)?`<div class="rank-change">${esc(c.from)}<br>↓<br>${esc(c.to)}</div>`:''}</div><button id="next" class="primary result-cta">${queue.length>1?'つづきを見る':state.specialPending?'説明する':'翌月へ'} <span>→</span></button>`;$('#next').onclick=next;}
else if(phase==='special'){panel.innerHTML=`<div class="result-box crash"><p class="eyebrow">SPECIAL EVENT</p><h2>説明してください教祖さま</h2><p>集まったマイク。押し寄せる質問。<br>どう答えますか？</p></div>${['記者会見する','山にこもる','これは試練です'].map((t,i)=>`<button class="choice" data-special="${i}"><span class="choice-index">${'ABC'[i]}</span><strong>${t}</strong></button>`).join('')}`;panel.querySelectorAll('[data-special]').forEach(b=>b.onclick=()=>resolveSpecial(Number(b.dataset.special)));}
panel.insertAdjacentHTML('beforeend',`<div class="extra-controls"><button type="button" id="projects" class="secondary">大型プロジェクト</button><button type="button" id="human" class="human" ${phase!=='idle'?'disabled':''}>人間宣言</button></div>`);$('#human').onclick=confirmHuman;$('#projects').onclick=showProjects;
armTransformation();showReveal();}
function start(name){if(!name.trim())return;state=restoreTypes(G.upgrade(G.fresh(name)));phase='idle';choices=[];queue=[];oldTitle='';oldStage=0;play('up');save();render();}
function openChoices(){if(phase!=='idle')return;choices=G.candidates(Math.random,state).map(x=>x.id);phase='choose';play('tap');save();render();focusPanel();}
function selectAction(id){if(phase!=='choose'||!choices.includes(id))throw Error('表示中の活動から選んでください');oldTitle=G.title(state);oldStage=G.stage(state);const a=G.act(state,id);queue=[{name:a.name,text:a.text,effect:a,label:G.age(state)+' · 活動の結果',sound:a.f>=1?'up':'down'}];state.log.unshift({month:state.month,name:a.name,text:a.text});const e=G.drawEvent(state);if(e){const result=G.event(state,e);state.log.unshift({month:state.month,name:e.name,text:result.text});if(e.special)state.specialPending=true;else queue.push({name:result.name,text:result.text,effect:result,kind:result.kind,label:{normal:'ふしぎな出来事',rare:'RARE EVENT',crash:'大事故発生'}[result.kind],sound:result.kind==='normal'?(result.f>=1?'up':'down'):result.kind});}monthlyExtras();if(!state.specialPending){finishEvolution();finishType();}state.log=state.log.slice(0,150);phase='result';choices=[];play(queue[0].sound);save();render();focusPanel();}
function finishEvolution(){
 const earned=G.awards(state);if(earned.length)queue.push({name:'新しい称号を獲得',text:earned.join('\n'),kind:'evolution',label:'称号コレクション',sound:'evolve'});
 const nt=G.title(state),before=state.visualShown||visual(state),after=visual(state);
 const appearances=appearanceChanges(before,after);queue.push(...appearances);if(!appearances.length)state.visualShown=after;
 if(nt!==oldTitle)queue.push({name:'称号進化！',from:oldTitle,to:nt,text:`信者たちはいつの間にか、${state.name}を「${nt}」と呼び始めた。\n教祖「誰が決めたの？」`,kind:'evolution',label:'TITLE EVOLUTION',sound:'evolve'});
 if(G.evolve(state))queue.push({name:'教えが進化した。',text:`「${G.doctrine(state)}」\n教祖「そんなこと言ったかな……」`,kind:'evolution',label:'DOCTRINE LV.'+(state.level+1),sound:'evolve'});
}
function finishType(){
 const change=judge(state);if(!change)return;
 const t=types[change.id];
 state.log.unshift({month:state.month,name:t.name,text:t.description});
 pendingReveal=change;
}
function showReveal(){
 if(!pendingReveal)return;
 const {id,first}=pendingReveal;pendingReveal=null;
 const t=types[id],notice=document.createElement('button');
 notice.className='recognition'+(first?' first':' repeat');
 notice.innerHTML=`<span>${first?'人物図鑑に初登録':'信者の呼び名が変わりました'}</span><div class="miniature">${scene(state)}</div><strong>${t.name}</strong><small>${t.description}</small>`;
 notice.setAttribute('aria-label',t.name+'。タップで演出を閉じる');document.body.append(notice);
 const close=()=>notice.remove();notice.onclick=close;setTimeout(close,first?2800:1450);
}
function armTransformation(){
 const c=queue[0];if(phase!=='result'||c?.kind!=='appearance'||c.revealed)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.querySelector('.evo-scene')?.classList.add('transforming');
 $('#next').disabled=true;$('#human').disabled=true;$('#next').textContent='変化を見守る…';
 transformationTimer=setTimeout(()=>{
  if(phase!=='result'||queue[0]!==c)return;
  state.visualShown=c.visualAfter;c.revealed=true;play('evolve');save();render();focusPanel();
 },reduce?200:1800);
}
function next(){if(phase!=='result'||(queue[0]?.kind==='appearance'&&!queue[0].revealed))return;queue.shift();if(!queue.length)phase=state.specialPending?'special':'idle';else play(queue[0].sound||'tap');save();render();focusPanel();}
function resolveSpecial(id){if(phase!=='special')throw Error('現在は説明を求められていません');const e=G.explain(state,id);state.specialPending=false;queue=[{name:['記者会見する','山にこもる','これは試練です'][id],text:e.text,effect:e,label:'説明の結果',sound:e.f>=1?'up':'down'}];state.log.unshift({month:state.month,name:queue[0].name,text:e.text});finishEvolution();finishType();phase='result';play(queue[0].sound);save();render();focusPanel();}
function focusPanel(){if(phase==='result'&&queue[0]?.kind==='appearance'&&!queue[0].revealed){$('.evo-scene')?.scrollIntoView({behavior:'smooth',block:'center'});return;}const p=$('#control-panel');if(p&&p.getBoundingClientRect().bottom>innerHeight)p.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'end'});}
const dialog=$('#dialog');function modal(html){$('#dialog-content').innerHTML=html;if(!dialog.open)dialog.showModal();$('#close-dialog')?.addEventListener('click',()=>dialog.close());}
function monthlyExtras(){
 const e=G.income(state);queue.push({name:e.name,text:e.text,kind:'income',label:'今月の収益',sound:'up'});state.log.unshift({month:state.month,name:e.name,text:e.text});
 const p=G.progressProject(state);if(p){queue.push(p);state.log.unshift({month:state.month,name:p.name,text:p.text});}
}
function projectSummary(){
 const a=state.activeProject,p=a?G.PROJECTS.find(p=>p.id===a.id):null;
 const goal=G.nextMilestones(state)[0];
 return `<div class="growth-strip"><span>次の信者目標 <b>${G.format(goal.target)}人</b></span><span>${p?`${esc(p.name)} 第${a.edition}期 · ${a.progress}/${p.turns}か月`:'新たな計画を、大型プロジェクトから。'}</span>${p?`<progress value="${a.progress}" max="${p.turns}" aria-label="計画の進行"></progress>`:''}</div>`;
}
function showProjects(){
 if(!state)return;modal(`<p class="eyebrow">教団の次の一歩</p><h2 id="dialog-title">大型プロジェクト</h2><p>開始時に資金の一部を充当します。通常の活動を続けると計画が進み、完成すると次の規模に挑戦できます。</p>${state.activeProject?'<p class="project-note">計画が進行中です。完成まで通常の活動を続けましょう。</p>':''}<div class="project-list">${G.PROJECTS.map(p=>{const o=G.projectOffer(state,p),a=state.activeProject?.id===p.id;return `<article class="project-card"><h3>${esc(p.name)} <small>第${o.edition}期</small></h3><p>${esc(p.text)}</p><p class="requirements">開始条件：信者 ${G.format(o.need.f)}人／資金 ${G.format(o.need.m)}円${o.need.c?'／カリスマ '+G.format(o.need.c):''}${o.need.y?'／神秘性 '+G.format(o.need.y):''}<br>工期：${p.turns}か月</p><button class="secondary" data-project="${p.id}" ${!o.available||state.activeProject||phase!=='idle'?'disabled':''}>${a?'進行中':!o.available?'条件達成で解禁':phase!=='idle'?'今月の結果を確認してください':state.activeProject?'ほかの計画が進行中':'この計画を始める'}</button></article>`;}).join('')}</div><button id="close-dialog" class="secondary">とじる</button>`);
 dialog.querySelectorAll('[data-project]').forEach(b=>b.onclick=()=>{if(phase!=='idle')return;const p=G.PROJECTS.find(p=>p.id===b.dataset.project);modal(`<h2 id="dialog-title">${esc(p.name)}を始めますか？</h2><p>現在の資金の一部を充当し、${p.turns}か月かけて進めます。完成するまで別の計画は開始できません。</p><button id="close-dialog" class="secondary">戻る</button><button id="confirm-project" class="primary">計画を始める</button>`);$('#confirm-project').onclick=()=>{G.beginProject(state,p.id);dialog.close();oldTitle=G.title(state);queue=[{name:p.name+' 始動',text:'信者たちは張り切っている。\n教祖「まず、予定表ください」',kind:'project',label:'新しい計画',sound:'up'}];finishEvolution();phase='result';play('up');save();render();focusPanel();};});
}
function confirmHuman(){
 if(!state||phase!=='idle')return;modal(`<p class="eyebrow">教祖として、最後のひとこと。</p><h2 id="dialog-title">人間宣言しますか？</h2><p>「私は、ただの人間です」と伝え、ゲームを終了してエンディングへ進みます。</p><p>この教祖さまの育成には戻れません。進行中の計画もここで終了します。最後の成績と育成の記録は、新しく始めるまで残ります。</p><button class="secondary" id="close-dialog" autofocus>今はやめておく</button><button class="primary" id="declare">宣言してエンディングへ</button>`);
 $('#declare').onclick=()=>{if(phase!=='idle'||state.ended)return;dialog.close();G.declareHuman(state);choices=[];queue=[];phase='declaration';stopBgm();play('bell');save();render();};
}
function renderEnding(app){
 if(phase==='declaration'){
  app.innerHTML=`<section class="human-declaration"><p class="eyebrow">人 間 宣 言</p>${scene(state)}<h1 tabindex="-1">私は、<br>ただの人間です。</h1><p>はじめて、自分の言葉で。<br>教祖さまは、静かに頭を下げた。</p><button id="see-ending" class="primary">エンディングを見る</button></section>`;
  $('#see-ending').onclick=()=>{phase='ending';save();render();};
 }else{
  app.innerHTML=`<section class="ending-card human-ending"><div class="ending-top"><p class="eyebrow">ENDING · 人間宣言</p><h1 tabindex="-1">おかえり、<br>ただの${esc(state.name)}さん。</h1><p>集会場が、静かになった。<br>誰かが小さく「おつかれさま」と言った。</p><p>「奇跡は、起こせません。<br>明日のことも、わかりません。<br>でも、皆さんに会えてよかったです」</p><p>帰り道、教祖だった人は餃子を買った。<br>明日は、ただの人として目を覚ます。</p></div>${scene(state)}<div class="final-name"><p class="eyebrow">あなたと歩んだ記録</p><h2>${esc(G.fullName(state))}</h2><p>教祖歴 ${G.age(state)} · 獲得称号 ${Object.keys(state.achievements||{}).length}個</p></div>${stats(state)}<div class="ending-foot">わたしの教祖様３ ― 完 ―</div></section><div class="controls"><button id="restart" class="primary">新しい教祖さまを育てる</button><p class="hint">称号と育成の記録は、下のボタンから振り返れます。</p></div>`;
  $('#restart').onclick=()=>modal(`<h2 id="dialog-title">新しい物語を始めますか？</h2><p>今回の成績と育成の記録はリセットされます。</p><button id="close-dialog" class="secondary" autofocus>エンディングに戻る</button><button id="restart-confirm" class="primary">新しく始める</button>`);
  $('#restart').addEventListener('click',()=>{$('#restart-confirm').onclick=()=>{dialog.close();state=null;phase='start';choices=[];queue=[];save();render();startBgm();};});
 }
 app.querySelector('h1')?.focus({preventScroll:true});
}
$('#collection').onclick=()=>modal(`<p class="eyebrow">教祖さまの歩み</p><h2 id="dialog-title">教祖コレクション</h2><div class="album">${types.map(t=>{
 const when=state?.discovered?.[t.id];
 if(when===undefined)return '<article class="undiscovered"><div class="silhouette"></div><b>？？？</b><small>未発見</small></article>';
 return `<article><div class="miniature">${scene({...G.fresh('肖像',()=>0),guruType:t.id,f:50n})}</div><b>${t.name}</b><small>${t.outfit} · ${when===0?'育成開始時':when+'か月経過時'}</small><p>${t.description}</p></article>`;
 }).join('')}</div><h3>獲得した称号</h3><p>達成した称号は、数値が下がっても記録に残ります。</p><div class="collection-list">${Object.values(state?.achievements||{}).reverse().map(a=>`<div class="ending-row"><span>${esc(a.name)}<small> · ${a.month}か月目</small></span></div>`).join('')||'<p>活動を続けて、最初の称号を手に入れましょう。</p>'}</div>${state&&!state.ended?`<h3>次の目標</h3>${G.nextMilestones(state).map(g=>`<p>${g.label} ${G.format(g.target)}${g.key==='f'?'人':g.key==='m'?'円':''}<br><b>${esc(g.name)}</b></p>`).join('')}`:''}<button id="close-dialog" class="secondary">とじる</button>`);
$('#help').onclick=()=>{modal(`<h2 id="dialog-title">遊び方</h2><p>「活動する」から毎月3つの候補のうち1つを選びます。活動、出来事、収益の結果を順に確認すると、次の月へ進めます。</p><p>5つのパラメータはすべて、上限なく成長します。高収益の仕事ほど疑惑を呼ぶことがあります。相談や掃除で落ち着きを取り戻すこともできます。</p><p>大型プロジェクトは通常の活動と並行して進みます。完成後は、より大きな規模の同じ計画に何度でも挑戦できます。</p><p>信者10億人から称号の先頭に「超」が付き、桁が増えるたびに1つ増えます。「人間宣言」をすると育成を終了し、エンディングへ進みます。宣言するまでは何年でも育成できます。記録はこのブラウザに自動保存されます。</p><h3>セーブの移動</h3><p>同じサイトの2の記録は初回に自動で引き継ぎます。別の端末では保存したJSONを読み込めます。</p><button class="secondary" id="export-save" ${state?'':'disabled'}>記録を書き出す</button><label class="secondary">記録を読み込む<input type="file" id="import-save" accept=".json,application/json"></label><p id="import-status" role="status"></p><button id="close-dialog" class="secondary">とじる</button>`);
$('#export-save').onclick=()=>{
 const url=URL.createObjectURL(new Blob([G.serialize({state,phase,queue,choices,oldTitle,oldStage})],{type:'application/json'}));
 const link=document.createElement('a');link.href=url;link.download='kyososama-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('#import-save').onchange=async e=>{
 try{
 const data=G.deserialize(await e.target.files[0].text()),s=data.state;
 if(!s||typeof s.name!=='string'||!Number.isSafeInteger(s.month)||s.month<0||!['f','m'].every(k=>typeof s[k]==='bigint')||!Array.isArray(s.log)||!s.history||!s.actions||!s.last||!Number.isInteger(s.doctrine)||!G.DOCTRINES[s.doctrine]||!['idle','choose','result','special','ending','declaration'].includes(data.phase)||!Array.isArray(data.queue)||!Array.isArray(data.choices))throw Error();
 restoreTypes(G.upgrade(s));if(!Number.isInteger(s.guruType)||!types[s.guruType]||Object.entries(s.discovered).some(([id,m])=>!types[id]||!Number.isSafeInteger(m)||m<0)||!data.choices.every(id=>Number.isInteger(id)&&G.ACTIONS[id])||(data.phase==='result'&&!data.queue[0]))throw Error();
 if(state&&!window.confirm('現在の記録を、選んだファイルの記録に置き換えますか？'))return;
 ({state,phase,queue,choices,oldTitle,oldStage}=data);dialog.close();save();render();
 }catch{$('#import-status').textContent='この記録を読み込めませんでした。';}
};
};
$('#history').onclick=()=>modal(`<p class="eyebrow">CHRONICLE</p><h2 id="dialog-title">育成の記録</h2>${state?`<p>予言的中 ${state.success}回 · 予言失敗 ${state.failure}回<br>海外での出来事 ${state.overseas}回</p>`:''}${state?.log.length?state.log.map(l=>`<div class="history-row"><small>${Math.floor(l.month/12)}年${l.month%12}か月</small><strong>${esc(l.name)}</strong><br>${esc(l.text)}</div>`).join(''):'<p>まだ、何も起きていません。<br>それでも10人は信じています。</p>'}<button id="close-dialog" class="secondary">とじる</button>`);
function snapshot(){return state?{name:state.name,title:G.title(state),month:state.month,followers:state.f.toString(),funds:state.m.toString(),charisma:state.c.toString(),mystery:state.y.toString(),suspicion:state.s.toString(),phase,choices:choices.map(i=>({id:i,name:G.ACTIONS[i].name})),ending:state.ended}: {phase:'start'};}
if(document.modelContext?.registerTool){const controller=new AbortController();const defs=[{name:'read_guru_state',description:'Read the current guru and current choices.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true},execute:()=>snapshot()},{name:'open_monthly_activities',description:'Display three monthly activities. Does not advance time.',inputSchema:{type:'object',properties:{},additionalProperties:false},execute:()=>{if(phase!=='idle')throw Error('現在は活動を開けません');openChoices();return snapshot();}},{name:'choose_monthly_activity',description:'Choose one visible activity, advance one month, and display its results.',inputSchema:{type:'object',properties:{activityId:{type:'integer',minimum:0,maximum:39}},required:['activityId'],additionalProperties:false},execute:input=>{if(!input||!Number.isInteger(input.activityId))throw Error('activityId must be an integer');selectAction(input.activityId);return snapshot();}}];for(const d of defs){try{Promise.resolve(document.modelContext.registerTool({...d,annotations:{readOnlyHint:false,untrustedContentHint:false,...d.annotations}},{signal:controller.signal})).catch(()=>{});}catch{}}window.addEventListener('pagehide',()=>controller.abort(),{once:true});}
updateSound();render();if(savedNotice)save();
