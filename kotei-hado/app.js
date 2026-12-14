'use strict';
const app=document.getElementById('app'),modal=document.getElementById('modal');let game=null,view='title',report=null,sound=false,audioCtx=null,pending=[],modalLocked=false,recorded=false,newRecord=false,lastFocus=null;let best={prestige:0,completed:0,title:'未だ歴史なし',titles:[]};try{const stored=JSON.parse(localStorage.getItem('kotei-hado-best')||'null');if(stored&&typeof stored.prestige==='number')best={...best,...stored,titles:Array.isArray(stored.titles)?stored.titles:[]}}catch{}const PROJECT_ICONS=['🏯','⚱️','🧱','⛵','📜','🏘️','🛤️','🗿','🗼','🍶','🔥','⚖️','🗡️','🦌','🧪'];const nf=n=>Math.round(n).toLocaleString('ja-JP');const kanji=n=>n===1?'元':n<10?'一二三四五六七八九'[n-1]:n===10?'十':n<20?'十'+'一二三四五六七八九'[n-11]:'二十';const period=()=>`治世${kanji(Math.ceil(game.turn/2))}年・${game.turn%2?'上半期':'下半期'}`;const count=()=>game.progress.filter(x=>x===100).length;const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
try { sound=localStorage.getItem('kotei-sound')!=='off' } catch { sound=true }
let theme, loading, track, offset=0, since=0;
function syncTheme(){
  if (!sound || view==='title' || document.hidden) {
    if(track){
      offset=(offset+audioCtx.currentTime-since)%96;
      track.stop();track.disconnect();track=null;
    }
    if(view==='title') offset=0;
    return;
  }
  if(!audioCtx)return;
  if(audioCtx.state!=='running')audioCtx.resume().catch(()=>{});
  if(track || loading)return;
  if(!theme){
    loading=true;
    (async()=>{
      for(const ext of ['ogg','mp3']){
        try{
          const res=await fetch('theme.'+ext);
          if(!res.ok)continue;
          theme=await audioCtx.decodeAudioData(await res.arrayBuffer());
          break;
        }catch{}
      }
      loading=false;
      if(theme)syncTheme();
      else if(sound)toast('音楽を読み込めませんでした。音を入れ直すと再試行します。');
    })();
    return;
  }
  track=audioCtx.createBufferSource();
  track.buffer=theme;track.loop=true;track.loopEnd=Math.min(96,theme.duration);
  const level=audioCtx.createGain();
  bgLevel=level;level.gain.value=.21;
  track.connect(level).connect(audioCtx.destination);
  since=audioCtx.currentTime;
  track.start(0,offset);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFlourish();syncTheme()});
document.addEventListener('pointerdown',()=>{
  if(sound && audioCtx && audioCtx.state!=='running')audioCtx.resume().catch(()=>{});
});
function effectHTML(e){return `<span class="effects">${Object.entries(e).filter(([,v])=>v!==0).map(([k,v])=>`<span class="${v>0?'pos':'neg'}">${LABELS[k]} ${v>0?'+':''}${v}</span>`).join('')}</span>`}
function toast(t){const el=document.getElementById('toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2400)}
function play(type='tap'){if(!sound)return;try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();audioCtx.resume();const notes=type==='complete'?[196,294,392,587,784]:type==='revolt'?[90,65,50]:[220];notes.forEach((freq,i)=>{let osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),time=audioCtx.currentTime+i*.11;osc.type=type==='revolt'?'triangle':'sine';osc.frequency.setValueAtTime(freq,time);osc.frequency.exponentialRampToValueAtTime(freq*.65,time+.45);gain.gain.setValueAtTime(.0001,time);gain.gain.exponentialRampToValueAtTime(.16,time+.012);gain.gain.exponentialRampToValueAtTime(.0001,time+.65);osc.connect(gain).connect(audioCtx.destination);osc.start(time);osc.stop(time+.7)})}catch{}}
function particles(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const box=document.getElementById('particles');for(let i=0;i<36;i++){let p=document.createElement('i');p.className='spark';p.style.left=20+Math.random()*60+'%';p.style.setProperty('--dx',(Math.random()-.5)*400+'px');p.style.animationDelay=Math.random()*.4+'s';box.append(p);setTimeout(()=>p.remove(),2200)}}
function log(title,delta={}){game.log.unshift({period:period(),title,delta});if(delta.money>0||delta.prestige>0)particles()}
function openModal(title,body,locked=false){lastFocus=document.activeElement;modalLocked=locked;modal.innerHTML=locked?body:`<div class="modal-head"><h2 id="modal-title">${title}</h2><button data-action="close" aria-label="閉じる">閉じる</button></div><div class="modal-body">${body}</div>`;if(!modal.open)modal.showModal();modal.scrollTop=0}
function closeModal(){modal.close();modalLocked=false;if(lastFocus?.isConnected)lastFocus.focus()}
modal.addEventListener('cancel',e=>{if(modalLocked)e.preventDefault()});
const slotKey='kotei-hado-reign-v1';
function readReign(){
  try{
    const raw=localStorage.getItem(slotKey);
    if(!raw)return null;
    const slot=JSON.parse(raw,(_,v)=>typeof v==='string'?v.replaceAll('<','&lt;'):v);
    const g=slot.game;
    if(!Number.isInteger(g.turn)||g.turn<1||g.turn>40||
       !['policy','invest','choice','random','rebellion','end','result'].includes(g.phase)||
       ![g.money,g.prestige,g.army,g.people,g.court].every(Number.isFinite)||
       ![g.progress,g.deck,g.log,g.invested,g.seen,slot.pending].every(Array.isArray)||
       g.progress.length!==PROJECTS.length||g.deck.length!==RANDOM_EVENTS.length||
       (g.ended&&!slot.pending.length))return null;
    return slot;
  }catch{return null}
}
function saveReign(){
  try{
    if(view==='result')localStorage.removeItem(slotKey);
    else if(view==='game')localStorage.setItem(slotKey,JSON.stringify({game,report,pending}));
    return true;
  }catch{toast('途中保存できません。ブラウザの保存設定や空き容量をご確認ください。');return false}
}
function resumeReign(){
  const slot=readReign();
  if(!slot){renderTitle();toast('途中記録を読み込めませんでした');return}
  game=slot.game;report=slot.report;pending=slot.pending;
  recorded=false;newRecord=false;view='game';
  render();play();syncTheme();
  if(pending.length)showPending();
}
function saveMenu(){
  if(saveReign())openModal('治世を保存しました',`
    <p>${period()}　威信 ${nf(game.prestige)}</p>
    <p>操作のたびに自動保存します。同じブラウザのタイトル画面で「続きから」を選べます。</p>
    <div class="save-buttons"><button class="gold" data-action="close">統治を続ける</button>
    <button class="ghost" data-action="suspend">保存してタイトルへ</button></div>`);
}
function checkMilestone(){
  if(game.dead||game.thousand||game.prestige<1000)return;
  game.thousand=true;
  pending.push({kind:'thousand'});
  if(pending.length===1)showPending();
}
function start(){stopFlourish();closeModal();game=makeGame();income(game);recorded=false;newRecord=false;view='game';report=null;pending=[];render();play();syncTheme()}
function render(){if(view==='title')return renderTitle();if(game.ended&&game.phase==='result'&&!pending.length)return renderResult();renderGame()}
function renderTitle(){const slot=readReign();app.innerHTML=`<section class="title-screen"><header class="title-top"><span class="seal">受命<br>於天</span><span>古代中国皇帝シミュレーション</span></header><div class="title-content"><p class="catch">天下は朕のもの。</p><h1>皇帝覇道</h1><p class="sub">財を集めよ。民を使え。覇業を為せ。</p>${slot?`<button class="gold start resume" data-action="resume">続きから<small>治世${kanji(Math.ceil(slot.game.turn/2))}年・${slot.game.turn%2?'上半期':'下半期'}　威信 ${nf(slot.game.prestige)}</small></button><button class="ghost restart" data-action="start">新しく始める</button>`:'<button class="gold start" data-action="start">覇道を始める</button>'}<div class="title-tools"><button class="ghost" data-action="help">遊び方</button><button class="ghost" data-action="collection">獲得称号</button><button class="ghost" data-action="sound">音 ${sound?'入':'切'}</button></div><div class="best-strip"><div><span class="small">最高威信</span><strong>${nf(best.prestige)}</strong></div><div><span class="small">最高覇業</span><strong>${best.completed} <small class="small">/ 15</small></strong></div></div></div><footer class="title-foot"><span>二十年の治世。十五の覇業。天命は、誰に微笑む。</span><span>架空の帝国を舞台にしたブラックコメディ</span></footer></section>`}
function riskHTML(){return FACTIONS.map(f=>{let total=FACTIONS.filter(x=>x!==f).reduce((a,k)=>a+game[k],0);return `<span class="risk-chip ${total<100?'risky':''}">${LABELS[f]}反乱時 ${total} ${total<100?'危険':'鎮圧可'}</span>`}).join('')}
function renderGame(){app.innerHTML=`<section class="game"><header class="topbar"><span class="brand">皇帝覇道</span><div class="top-buttons"><button data-action="save">保存</button><button data-action="sound" class="${sound?'sound-on':''}">音 ${sound?'入':'切'}</button><button data-action="help">遊び方</button></div></header><div class="period"><h2>${period()}</h2><span class="turns">${game.turn} / 40 期</span></div><div class="timeline"><i style="width:${game.turn/40*100}%"></i></div><div class="stats"><div class="stat"><small>威信</small><strong>${nf(game.prestige)}</strong></div><div class="stat"><small>財</small><strong>${nf(game.money)}</strong><span class="income">今期収入 +${game.income}</span></div><div class="factions">${FACTIONS.map(f=>`<div class="faction ${game[f]<40?'danger':''}"><div class="f-value"><span>${LABELS[f]}</span><b>${game[f]}</b></div><div class="meter" role="progressbar" aria-label="${LABELS[f]}支持率" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${game[f]}"><i style="width:${game[f]}%"></i></div><small>反乱 ${(chance(game[f])*100).toFixed(1)}% / 期</small></div>`).join('')}</div></div><div class="game-main"><aside class="court-scene"><span class="stamp">天下布令</span><blockquote>「${game.phase==='policy'?'善政は国を守る。覇道は朕を偉大にする。':game.phase==='invest'?'あと一つ。あと一つだけ、歴史に刻め。':'天命など、朕が決める。'}」</blockquote><span class="small">完成した覇業 ${count()} / 15</span></aside><div class="workarea">${workHTML()}</div></div><div class="risk-row">${riskHTML()}</div><footer class="bottom"><button data-action="projects">大事業 <span class="small">${count()}/15</span></button><button data-action="history">治世録</button><span class="footer-hint">反乱勢力以外の合計100で鎮圧</span><button class="gold next" data-action="advance" ${game.phase==='policy'||game.phase==='choice'?'disabled':''}>${nextLabel()}</button></footer></section>`}
function nextLabel(){return game.phase==='choice'?'御前会議で決断する':game.phase==='invest'?'投資を終える':game.phase==='random'?'天下の報せ':game.phase==='rebellion'?'反乱判定':game.phase==='end'?(game.turn===40?'皇帝評価へ':'次の半期へ'):'まず政務を選ぶ'}
function workHTML(){if(game.phase==='policy')return `<div class="work-head"><h2>今期の政務</h2><span class="step">一つ、勅命を下せ</span></div><div class="policy-grid">${POLICIES.map(p=>`<button class="policy ${p.tone}" data-action="policy" data-id="${p.id}" ${!canPay(game,p.effect)?'disabled':''}><b>${p.name}</b><span class="line">${p.line}</span>${effectHTML(p.effect)}</button>`).join('')}</div>`;
if(game.phase==='choice'){const e=councilEvent(game);return `<div class="work-head"><h2>御前会議</h2><span class="step">決断 ${game.choiceCount+1} / 20</span></div><article class="report event-enter"><span class="eyebrow">奏 上</span><h3>${e.title}</h3><p>${e.text}</p><div class="choices">${e.options.map((o,i)=>`<button data-action="choice" data-id="${i}" ${!canPay(game,o.effect)?'disabled':''}>${o.label}${!canPay(game,o.effect)?'（財不足）':''}</button>`).join('')}</div></article>`}
if(game.phase==='invest')return `<div class="work-head"><h2>覇業の時</h2><span class="step">今期の投資 ${game.invested.length} / 2</span></div><article class="report"><span class="eyebrow">勅 命 執 行</span><h3>${report?.title||'大事業に着手せよ'}</h3>${report?effectHTML(report.delta):''}<p style="margin-top:15px">財と支持を使い、歴史に残る事業を。今期は異なる事業に2回まで投資できます。</p><div class="project-mini">${PROJECTS.filter(p=>game.progress[p.id]>0&&game.progress[p.id]<100).slice(0,3).map(p=>`<div class="mini-row"><span>${p.name}</span><b>${game.progress[p.id]}%</b></div>`).join('')}</div><button class="red" data-action="projects">大事業を選ぶ</button></article>`;
return `<div class="work-head"><h2>${game.phase==='random'?'御前会議の結末':game.phase==='rebellion'?'天下の報せ':'今期の記録'}</h2><span class="step">${game.phase==='end'?'半期終了':'天命を待つ'}</span></div><article class="report event-enter"><span class="eyebrow">${report?.category||'史 官 記 録'}</span><h3>${report?.title||'今期の投資を終えた'}</h3><p>${report?.text||'帝国の各地から、報せが集まってくる。'}</p>${effectHTML(report?.delta||{})}${game.phase==='end'?'<p class="small" style="margin-top:20px;color:#716042">今期の政務はすべて終了しました。</p>':''}</article>`}
function showProjects(){openModal('十五の大事業',`<p class="readonly-note">財 ${nf(game.money)} ／ 今期の投資 ${game.invested.length}/2。各事業は1期に1回。${game.phase!=='invest'?'投資は政務を選んだ後に行えます。':'完成の瞬間に威信を獲得。'}</p><div class="project-grid">${PROJECTS.map(p=>{let done=game.progress[p.id]===100;let opts=p.id>=12?['special']:['normal','forced','grand'];return `<article class="project-card ${done?'done':''}"><div class="project-heading"><span class="glyph" aria-hidden="true">${PROJECT_ICONS[p.id]}</span><div><h3>${p.name}</h3><span class="small">威信 +${p.prestige} ・ ${p.title}</span></div></div><p>${p.description}</p><div class="progress-label"><span>${done?'✓ 覇業成就':game.progress[p.id]?'進行中':'未着手'}</span><b>${game.progress[p.id]}%</b></div><div class="meter"><i style="width:${game.progress[p.id]}%"></i></div>${done?'':`<div class="investment-options">${opts.map(mode=>{const o=offer(game,p.id,mode);let disabled=game.phase!=='invest'||game.invested.length>=2||game.invested.includes(p.id)||!canPay(game,o.effect);return `<button data-action="invest" data-id="${p.id}" data-mode="${mode}" ${disabled?'disabled':''}><span>${o.label} <b>+${Math.round(o.progress)}%</b></span>${effectHTML(o.effect)}</button>`}).join('')}</div>`}${p.id===3?'<div class="project-note">完成後、定期収入 +5 / 期</div>':p.id===6?'<div class="project-note">完成後、定期収入 +3 / 期</div>':''}${game.invested.includes(p.id)?'<div class="project-note">今期の投資済み</div>':''}</article>`}).join('')}</div>`)}
function doInvestment(id,mode){if(id===13){openModal('指鹿為馬',`<div class="cutin"><span class="eyebrow">真実を決めるのは誰か</span><div class="deer" role="img" aria-label="鹿">🦌</div><h3>「これは馬である。」</h3><p>臣下は、鹿と玉座を交互に見た。</p>${effectHTML(offer(game,id,mode).effect)}<button class="gold" data-action="deer-confirm">「……馬にございます」</button><button class="ghost" data-action="projects">今回は引き下がる</button></div>`);return}commitInvestment(id,mode)}
function commitInvestment(id,mode){const r=invest(game,id,mode);report={title:PROJECTS[id].name+'に勅命',delta:r.delta};log(report.title,r.delta);renderGame();if(r.complete){closeModal();pending.push({kind:'complete',project:r.project});showPending()}else{play();showProjects();toast(`進捗 ${game.progress[id]}%`);if(id===12)toast(['','最初の諫臣が宮廷を去った','二度目の粛清。朝議は静かになった'][game.invested.includes(id)?Math.round(game.progress[id]/33.33):0]||'粛清を執行した')}}
let bgLevel=null, flourish=null;
function stopFlourish(){
  fanfareId++;
  if(flourish){flourish.stop();flourish.disconnect();flourish=null}
  if(bgLevel){
    const now=audioCtx.currentTime;
    bgLevel.gain.cancelScheduledValues(now);
    bgLevel.gain.setTargetAtTime(.21,now,.15);
  }
}
function celebrate(item){
  const p=item.project;
  particles();
  openModal('',`<div class="triumph">
    <div class="vista"><img src="glory/${p.id}.webp" alt="${p.name}の情景"></div>
    <div class="decree">
      <div class="honor">覇業成就</div>
      <h2 id="modal-title">${p.name}</h2>
      <div class="merit">威信 <strong>+${p.prestige}</strong></div>
      <div class="epithet">称号「${p.title}」獲得</div>
      <button class="gold" data-action="pending-next">天下に轟かせよ</button>
    </div></div>`,true);
  fanfare(p.id,item);
}
let fanfareId=0;
function fanfare(id,item){
  if(!sound||!audioCtx)return;
  const token=++fanfareId;
  const current=()=>token===fanfareId&&sound&&!document.hidden&&(item?pending[0]===item:view==='result'&&!game.dead);
  audioCtx.resume().catch(()=>{});
  fetch('glory/'+id+'.mp3').then(r=>r.arrayBuffer()).then(b=>audioCtx.decodeAudioData(b)).then(buffer=>{
    if(!current())return;
    stopFlourish();
    const now=audioCtx.currentTime;
    const src=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    src.buffer=buffer;gain.gain.value=.31;
    src.connect(gain).connect(audioCtx.destination);
    flourish=src;src.start();
    if(bgLevel){
      bgLevel.gain.setTargetAtTime(.07,now,.055);
      bgLevel.gain.setTargetAtTime(.21,now+2.65,.32);
    }
  }).catch(()=>{if(current())play('complete')});
}
function showPending(){const item=pending[0];if(!item){closeModal();render();return}if(item.kind==='complete'){celebrate(item)}else if(item.kind==='thousand'){fanfare(4,item);particles();openModal('',`<div class="cutin"><h2 id="modal-title">天下震撼！</h2><h3>威信、一千に達す。</h3><p>朕の名は、時代の外まで響き渡る。</p><button class="gold" data-action="pending-next">まだ足りぬ</button></div>`,true)}else{play('revolt');openModal('',`<div class="cutin revolt shake"><span class="eyebrow">${period()}</span><h2 id="modal-title">反乱勃発！</h2><h3>「${LABELS[item.faction]}、反す！」</h3><p>反乱していない二勢力で鎮圧</p><div class="formula">${LABELS[item.others[0]]} ${item.values[0]} ＋ ${LABELS[item.others[1]]} ${item.values[1]}<br>＝ ${item.total}</div><h3 style="color:${item.success?'#edd095':'#ff7860'}">${item.success?'鎮圧成功！':'易姓革命！'}</h3><p>${item.success?'皇帝の座は、まだ朕のもの。':'天命、ついに皇帝を去る。'}</p>${item.success?effectHTML(item.delta):''}<button class="${item.success?'gold':'red'}" data-action="pending-next">${item.success?'統治を続ける':'帝国の最期を見る'}</button></div>`,true)}}
function advance(){if(game.phase==='invest'){finishInvestment(game);report={title:'今期の投資、終了',text:'民も軍も臣も、まだ朕を見ている。次なる報せを待て。',delta:{}}}else if(game.phase==='random'){const r=drawEvent(game);report={...r.event,delta:r.delta};log(report.title,r.delta)}else if(game.phase==='rebellion'){let rs=checkRebellions(game);rs.forEach(r=>{log(`${LABELS[r.faction]}の反乱：${r.success?'鎮圧':'易姓革命'}`,r.delta);pending.push({kind:'revolt',...r})});if(rs.length){renderGame();showPending();return}report={title:'天下、いまだ静かなり',text:'今期、反乱は起こらなかった。安堵せよ。次の半期まで。',delta:{}}}else if(game.phase==='end'){nextTurn(game);report=null}render();if(!game.ended)play()}
function saveBest(){if(recorded)return;recorded=true;newRecord=game.prestige>best.prestige;let title=imperialTitle(game.prestige,count());if(newRecord){best.prestige=game.prestige;best.title=title}best.completed=Math.max(best.completed,count());best.titles=[...new Set([...best.titles,...PROJECTS.filter(p=>game.progress[p.id]===100).map(p=>p.title)])];try{localStorage.setItem('kotei-hado-best',JSON.stringify(best))}catch{toast('この端末では記録を保存できません')}}
function shareText(){const title=imperialTitle(game.prestige,count());return game.dead?`「皇帝覇道」\n治世${Math.ceil(game.turn/2)}年。\n威信${nf(game.prestige)}まで積み上げたところで、\n易姓革命！\n覇業：${count()}/15\n称号：${title}\n天命は朕を見放した。\n#皇帝覇道\n${location.origin+location.pathname}`:`「皇帝覇道」で20年間の治世を終えた。\n\n威信：${nf(game.prestige)}\n覇業：${count()}/15\n称号：${title}\n\n天下よ、朕の偉業を見よ。${newRecord?'\n🏆 NEW RECORD':''}\n#皇帝覇道\n${location.origin+location.pathname}`}
function renderResult(){const first=view!=='result';view='result';if(first&&!game.dead&&game.turn===40)fanfare(0,null);saveBest();const title=imperialTitle(game.prestige,count());app.innerHTML=`<section class="result"><div class="result-card"><span class="eyebrow">${game.dead?'天 命 尽 く':'二 十 年 の 史 書'}</span><h1>皇帝覇道</h1><p class="reign">治世${kanji(Math.ceil(game.turn/2))}年${game.dead?'・'+(game.turn%2?'上半期':'下半期'):''}</p>${game.dead?'<div class="revolution-text">易姓革命！</div><p class="small">天命、ついに皇帝を去る。</p>':''}<span class="small">最終威信</span><div class="score">${nf(game.prestige)}</div><div class="achievements">覇業 ${count()} / 15</div><h2>${title}</h2><div class="title-tags">${PROJECTS.filter(p=>game.progress[p.id]===100).slice(0,5).map(p=>`<span>${p.title}</span>`).join('')}</div>${newRecord?'<p class="new-record">🏆 威信最高記録更新！</p>':''}</div><div class="result-stats">${[['財',game.money],['民支持',game.people],['軍支持',game.army],['臣支持',game.court],['反乱発生',game.rebellions],['反乱鎮圧',game.suppressed]].map(([k,v])=>`<div>${k}<strong>${v}</strong></div>`).join('')}</div><p class="small" style="text-align:center">財は評価に加算されません。威信こそ、朕の歴史。</p><button class="gold share" data-action="share">朕の威信を天下に知らしめる</button><div class="share-links"><button data-action="copy">共有文コピー</button><a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText())}" target="_blank" rel="noopener noreferrer">X</a><a href="https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(location.origin+location.pathname)}&text=${encodeURIComponent(shareText())}" target="_blank" rel="noopener noreferrer">LINE</a></div><div class="result-actions"><button data-action="earned">獲得称号一覧</button><button class="red" data-action="start">再び、覇道を歩む</button></div><button class="ghost" style="width:100%;margin-top:10px" data-action="title">タイトルへ戻る</button></section>`}
async function copyShare(){try{await navigator.clipboard.writeText(shareText());toast('共有文をコピーしました')}catch{openModal('共有文をコピー',`<p>文章を選択してコピーしてください。</p><textarea class="manual-copy" readonly>${escapeHTML(shareText())}</textarea>`);modal.querySelector('textarea').select()}}
async function share(){if(navigator.share){try{await navigator.share({title:'皇帝覇道',text:shareText()});return}catch(e){if(e.name==='AbortError')return}}await copyShare()}
function help(){openModal('覇道の心得',`<p>あなたは架空の古代中国の皇帝。<b>20年・40ターン</b>で大事業を成し遂げ、威信を積み上げます。</p><h3>一、財を集めよ</h3><p>各期の初めに財 +18。政務を1つ選び、その後に異なる大事業へ最大2回投資できます。投資をしないで進むこともできます。</p><h3>二、犠牲を選べ</h3><p>通常投資は進捗25%、強制労役は35%、大号令は50%。少ない財で急ぐほど支持が削られます。進捗100%で威信を獲得。事業ごとの費用と影響は一覧に表示されます。</p><h3>三、裏切る者を見極めよ</h3><p>民・軍・臣には個別の反乱確率があります。支持100でも0.2%。支持が下がるほど高まります。<b>反乱していない2勢力の合計100以上なら鎮圧、99以下なら即「易姓革命」</b>です。</p><p>各勢力を順に判定するため、同じ期に複数の反乱も起こり得ます。鎮圧後は反乱勢力の支持+8、残る2勢力はそれぞれ-3、威信+3。</p><h3>四、国庫よりも史書</h3><p>選択事件は下半期に1回、計20件。ランダム事件は100種から毎期1件、重複なし。財の残高は最終評価に加算されません。</p><h3>特殊な覇業</h3><p>諫臣粛清は3期にわたる粛清、指鹿為馬は専用の会議、不老不死計画は4段階の研究で完成します。天下大運河・千里直道は完成後に定期収入も増えます。</p><h3>皇帝評価</h3><p>威信100：凡庸なる皇帝<br>300：覇道を歩みし帝<br>600：天下の暴君<br>900：万世の悪帝<br>1200：千古の暴君<br>全15事業完成：千古一悪帝</p><p class="small">記録はこのブラウザに保存されます。治世は操作ごとに自動保存されます。同じブラウザで「続きから」を選ぶと再開できます。途中記録は1件で、最終評価後に消去されます。「音」でBGM「天命の山河」と効果音を切り替えられます。</p>`)}
function collection(current=false){const titles=current?PROJECTS.filter(p=>game.progress[p.id]===100).map(p=>p.title):best.titles;openModal(current?'今生の獲得称号':'歴代皇帝の称号',`<p class="small">${current?'今回の治世で完成した大事業':'この端末で獲得した称号'}：${titles.length} / 15</p>${!current?`<p>最高称号：${escapeHTML(best.title)}</p>`:''}<div class="collection">${PROJECTS.map(p=>`<div class="${titles.includes(p.title)?'unlocked':''}">${titles.includes(p.title)?'◆':'◇'} ${p.title}<br><span class="small">${p.name}</span></div>`).join('')}</div>`)}
function handle(action,id,mode){try{switch(action){case 'start':
  if(view==='title'&&readReign()){
    openModal('新しく始めますか？','<p>現在の途中記録は上書きされます。最高記録と称号は残ります。</p><div class="save-buttons"><button data-action="close">戻る</button><button class="red" data-action="new-reign">上書きして始める</button></div>');
    return;
  }
  start();break;
case 'new-reign':start();break;
case 'resume':resumeReign();break;
case 'save':saveMenu();break;
case 'suspend':if(!saveReign())return;closeModal();
case 'title':stopFlourish();view='title';syncTheme();render();break;case 'help':help();break;case 'close':closeModal();break;case 'sound':sound=!sound;if(!sound)stopFlourish();try{localStorage.setItem('kotei-sound',sound?'on':'off')}catch{}play('complete');syncTheme();render();break;case 'collection':collection();break;case 'earned':collection(true);break;case 'projects':showProjects();break;case 'history':openModal('治世録',game.log.length?game.log.map(e=>`<div class="history-entry"><span class="small">${e.period}</span><p>${e.title}</p>${effectHTML(e.delta)}</div>`).join(''):'<p>朕の歴史は、ここから始まる。</p>');break;case 'policy':{const delta=policy(game,id);report={title:POLICIES.find(p=>p.id===id).name,delta};log(report.title,delta);render();play();break}case 'choice':{const e=councilEvent(game);const delta=chooseEvent(game,Number(id));report={title:e.title,text:`「${e.options[Number(id)].label}」——勅命は下された。`,delta};log(report.title,delta);render();play();break}case 'invest':doInvestment(Number(id),mode);break;case 'deer-confirm':commitInvestment(13,'special');break;case 'advance':advance();break;case 'pending-next':stopFlourish();pending.shift();showPending();break;case 'share':share();break;case 'copy':copyShare();break}
if(['start','new-reign','advance','invest','deer-confirm','policy','choice','pending-next'].includes(action)){
  if(view==='game')checkMilestone();
  saveReign();
}
}catch(e){toast(e.message)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b||b.disabled)return;handle(b.dataset.action,b.dataset.id,b.dataset.mode)});
if(document.modelContext?.registerTool){try{Promise.resolve(document.modelContext.registerTool({name:'read_emperor_state',description:'現在の皇帝覇道の進行、支持率、威信と大事業進捗を読む。',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true},execute:()=>game?{turn:game.turn,phase:game.phase,prestige:game.prestige,money:game.money,support:{people:game.people,army:game.army,court:game.court},projects:PROJECTS.map(p=>({name:p.name,progress:game.progress[p.id]}))}:{phase:'title'}})).catch(()=>{})}catch{}}
render();
