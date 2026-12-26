'use strict';
(() => {
const G=globalThis.Game,news=globalThis.NEWS,app=document.querySelector('#app'),dialog=document.querySelector('#dialog'),KEY='momikeshi-producer-v1',M=G.MEMBERS;
let state=null,saved=null,sound=false,toastTimer,viewTitle=true;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt=t=>esc(String(t||'').replaceAll('{unit}',state?.name||'Starlume'));
const date=t=>`${Math.floor(t/12)+1}年目 ${((t+3)%12)+1}月`;
const portrait=(i,row=0,extra='')=>`<div class="portrait ${extra}" style="--i:${i};--row:${row}" role="img" aria-label="${M[i].name}"></div>`;
function read(){try{const raw=localStorage.getItem(KEY);if(raw){const s=JSON.parse(raw);if(G.valid(s))saved=s;else toast('保存データを読み込めませんでした。新しく始められます。');}}catch(e){toast('保存データを読み込めませんでした。');}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));saved=JSON.parse(JSON.stringify(state));document.querySelector('#saveStatus').textContent='✓ 自動保存済み';document.querySelector('#saveStatus').className='';}catch(e){document.querySelector('#saveStatus').textContent='保存できません。この画面を閉じずにお楽しみください';document.querySelector('#saveStatus').className='save-error';}}
function toast(message){const t=document.querySelector('#toast');t.textContent=message;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),3500);}
function tone(type){if(sound)window.GameMusic.cue(type);}
function particles(hearts=false){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const host=document.querySelector('#effects');host.innerHTML=Array.from({length:hearts?18:34},(_,i)=>`<i class="particle ${hearts?'heart':''}" style="--x:${Math.random()*100}%;--delay:${Math.random()*.7}s;--color:${['#ff5aa7','#c69aff','#7ee6ff','#ffd49f'][i%4]}">${hearts?'♥':''}</i>`).join('');setTimeout(()=>host.replaceChildren(),3800);}
function openDialog(html){document.querySelector('#dialogContent').innerHTML=html;if(!dialog.open)dialog.showModal();}
document.querySelector('#closeDialog').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
document.querySelector('#sound').onclick=()=>{sound=window.GameMusic.enable(!sound);document.querySelector('#sound').textContent=sound?'♪ ON':'♪ OFF';document.querySelector('#sound').setAttribute('aria-label',sound?'BGMと効果音を切る':'BGMと効果音を鳴らす');if(sound)tone('news');};
document.querySelector('.brand').onclick=e=>{e.preventDefault();viewTitle=true;renderTitle();};
document.querySelector('#menu').onclick=()=>openDialog(`<h2>プロデューサーメニュー</h2><div class="menu-items"><button data-menu="help">遊び方・対応の結果</button>${state?'<button data-menu="history">今プレイのニュース履歴</button><button data-menu="title">タイトルへ戻る</button>':''}<button data-menu="reset">保存データを初期化</button></div><p class="muted" style="margin:18px 0 0">保存はこのブラウザ・端末内のみです。</p>`);
dialog.addEventListener('click',e=>{const b=e.target.closest('[data-menu]');if(!b)return;switch(b.dataset.menu){case 'help':help();break;case 'history':history();break;case 'title':dialog.close();viewTitle=true;renderTitle();break;case 'reset':openDialog('<h2>保存データを初期化しますか？</h2><p>このゲームの進行状況を削除します。取り消せません。</p><button class="primary full" data-menu="confirmReset">初期化してタイトルへ</button>');break;case 'confirmReset':try{localStorage.removeItem(KEY);}catch(e){}saved=null;state=null;viewTitle=true;dialog.close();renderTitle();toast('初期化しました');break;case 'new':dialog.close();start(document.querySelector('#unitName')?.value||'Starlume');break;}});
function help(){openDialog(`<h2>遊び方</h2><p>あなたは5人のプロデューサー。4月から3年間、毎月「誰と話す？」で在籍メンバーを選び、その人が登場するニュースに対応します。選ぶだけでは好意度は上がりません。共演時は2人が対象です。大炎上は別枠で発生します。人気が0でもゲームは続きます。</p><p>各ニュース専用の3つの対応から選びます。<b>成功・普通・失敗が必ず1つずつ</b>あり、対応と結果の組み合わせは再プレイでも同じです。どの結果になるかは選択後に分かります。</p><table><thead><tr><th>人気変動</th><th>成功</th><th>普通</th><th>失敗</th></tr></thead><tbody><tr><td>通常</td><td>+5</td><td>+2</td><td>0</td></tr><tr><td>深刻／大炎上</td><td>0</td><td>−10</td><td>−25</td></tr></tbody></table><p>深刻な事件も、最初はバカニュース。真相が分かるのは対応を決めた後です。通常の重大スキャンダルで失敗すると、対象メンバーは30%の確率で永久離脱します。成功・普通では離脱しません。</p><p><b>裏工作：</b>人気±0／疑惑+10／対象者の好意+15。真相は分かりません。<b>疑惑が人気を超えると大炎上！</b>重大スキャンダルで人気が下がった場合も発生します。</p><p>大炎上は1プレイ1回、追加ターンなし。失敗すると対象メンバーが100%永久離脱。以降は裏工作が封印されます。</p><p>成功で対象メンバーの好意+10。好意は下がらず、80で一度だけ告白イベント。未成年のリンとルゥの気持ちは、憧れとして温かく受け止めます。</p><p>205件のニュースは同一プレイ中に重複しません。大炎上は未使用の深刻な事件を優先し、該当事件をすべて使用済みの場合のみ再燃します。離脱メンバーが含まれるニュースは登場しません。</p><p class="muted">称号の優先順：孤独 → 伝説 → 愛され → スキャンダル王 → 普通。外部通信なしでプレイ可能。セーブはこの端末のブラウザに自動保存されます。</p>`);}
function history(){openDialog(`<h2>ニュース履歴 <small>${state.history.length}件</small></h2>${state.history.length?state.history.slice().reverse().map(h=>`<div class="history-item"><small>${date(h.turn)}${Number.isInteger(h.focus)?' ・ '+M[h.focus].name+'と会話':''} ${h.fire?'・大炎上':''} ／ ${({win:'成功',draw:'普通',lose:'失敗',covered:'消去済み'})[h.outcome]} ／ 人気 ${h.change>=0?'+':''}${h.change}</small><strong>${txt(h.title)}</strong>${h.truth?`<p>${txt(h.truth)}</p>`:''}</div>`).join(''):'<p>まだニュースはありません。</p>'}`);}
function renderTitle(){window.GameMusic.setScene('title');document.body.dataset.musicScene='title';app.innerHTML=`<section class="title-layout"><div class="poster"><div class="poster-cast">${M.map((m,i)=>portrait(i)).join('')}</div><div class="poster-copy"><p>守るのは、彼女たちの夢と<br>ちょっと危ない秘密。</p><small>FIVE IDOLS. ONE PRODUCER. COUNTLESS SECRETS.</small></div></div><div class="title-copy"><div class="eyebrow">IDOL SCANDAL SIMULATION</div><h1><em>もみけして！</em><br>プロデューサー</h1><p class="lead">今日も推しが、世間をざわつかせる。<br>バカニュースを乗り越えて、世界いち危なっかしい<br>アイドルを育てよう。</p><div class="chips"><span>全${news.length}ニュース</span><span>5人のアイドル</span><span>3年間・36か月</span></div><button class="primary full" id="begin">世界を獲れ！ プロローグへ →</button>${saved?`<button class="resume" id="resume">続きから：${esc(saved.name)} ／ ${saved.phase==='ending'?'最終評価':date(saved.turn)}</button>`:''}<button class="how" id="help">遊び方を読む ↗</button></div></section>`;
document.querySelector('#begin').onclick=()=>prologue(0);
document.querySelector('#help').onclick=help;
document.querySelector('#resume')?.addEventListener('click',()=>{state=JSON.parse(JSON.stringify(saved));viewTitle=false;render();});}
function prologue(page){window.GameMusic.setScene('title');document.body.dataset.musicScene='title';
 const quotes=['私、絶対に世界一のアイドルになります！ プロデューサー、よろしくお願いします！','世界一って、世界で一番おいしいもの食べられるってこと!?','リン、それは違うよ。世界一って、宇宙で二番目ってことだよ','私は、いつか世界中の映画祭で喝采を浴びる女優になります','世界中の男の子を夢中にさせちゃう。もちろん、女の子もね♡'];
 const bios=['抜群のルックスと歌唱力を誇る、グループの絶対的センター。努力家で責任感が強く、誰よりもアイドルという仕事に誇りを持っている。ちょっと天然なところが玉にきず。','天真爛漫、自由奔放。歌もダンスもそっちのけで、いつも何か面白いことを探している未成年アイドル。ルゥとは名コンビ。二人がそろえば、楽屋はたちまち大騒ぎ。','リンの相棒にして、グループ随一の不思議ちゃん。本人はいたって真面目なのだが、発言のほとんどが意味不明。その予測不能な言動が、ファンの心をつかんでいる。','冷静沈着、知的でクール。アイドル活動の先に、世界的な女優になるという夢を見据えている。何事にも真剣に取り組むが、たまに芝居と現実の区別がつかなくなる。','大胆不敵で、自信に満ちたグループのお姉さん。華やかなルックスと圧倒的な存在感で、ステージを支配する。自由すぎる私生活が、少々心配ではある。'];
 let body='';
 if(page===0)body='<h1>世界を獲れ！</h1><p>芸能界。</p><p>それは、才能と努力、夢と欲望、そして無数のネットニュースが渦巻く世界。</p><p>あなたは、新たに結成された5人組ガールズグループのプロデューサーに任命された。</p><p>事務所があなたに託した使命は、ただひとつ。</p><blockquote>「この5人を、世界的なトップアイドルに育て上げろ！」</blockquote><p>契約期間は、3年間。</p><p>世界を熱狂させるスターを生み出せるか。<br>それとも、芸能界の荒波に飲み込まれてしまうのか。</p><p>すべては、あなたの手腕にかかっている。</p><button class="primary full" id="storyNext">5人のアイドルたちに会う →</button>';
 if(page===1)body=`<h1>個性豊かな<br>5人のアイドルたち</h1><div class="story-members">${M.map((m,i)=>`<article>${portrait(i,1)}<div><h2>${m.name} <small>${i===4?'セクシー担当':m.role}</small></h2><blockquote>「${quotes[i]}」</blockquote><p>${bios[i]}</p></div></article>`).join('')}</div><button class="primary full" id="storyNext">3年間の挑戦へ →</button>`;
 if(page===2)body='<h1>3年間の挑戦</h1><p>こうして、5人の少女たちと、あなたの挑戦が始まる。</p><p>目指すは、世界的トップアイドル。<br>しかし、芸能界は甘くない。</p><p>人気が出れば出るほど、世間の注目も集まる。<br>些細な発言、何気ない行動、どうでもいい噂。<br>そんなニュースが、毎月のようにあなたのもとへ舞い込んでくる。</p><p>あなたの仕事は、彼女たちを守り、人気を高め、夢へと導くこと。</p><p>取材の経緯を確かめたり、笑える動画に変えたり、必要な手当てをしたり。ニュースごとに、あなたらしい対応を選ぼう。</p><p>そして、どうしても困ったときには……。<br>まあ、芸能界には芸能界のやり方というものがある。</p><p>契約期間は3年。全36か月。</p><p>さあ、まずはあなたのアイドルグループに名前をつけよう。</p><blockquote>世界を熱狂させる伝説は、ここから始まる！</blockquote><form class="nameform" id="newGame"><label for="unitName">ユニット名を入力</label><div class="inputrow"><input id="unitName" maxlength="30" value="Starlume" placeholder="ユニット名を入力" autocomplete="off" required><button type="button" id="randomName" aria-label="ユニット名をランダムに選ぶ">↻</button></div><button class="primary" type="submit">プロデュース開始！ →</button></form>';
 app.innerHTML=`<section class="story"><div class="eyebrow">PROLOGUE / ${page+1} OF 3</div>${body}<div class="story-nav"><button id="storyBack">← ${page?'前へ':'タイトルへ'}</button>${page<2?'<button id="storySkip">ユニット名入力へ →</button>':''}</div></section>`;
 document.querySelector('#storyNext')?.addEventListener('click',()=>prologue(page+1));document.querySelector('#storyBack').onclick=()=>page?prologue(page-1):renderTitle();document.querySelector('#storySkip')?.addEventListener('click',()=>prologue(2));
 if(page===2){document.querySelector('#randomName').onclick=()=>document.querySelector('#unitName').value=['Starlume','NEON FIVE','月虹','PINK PANIC','MIRAGE','Sugar Riot'][Math.floor(Math.random()*6)];document.querySelector('#newGame').onsubmit=e=>{e.preventDefault();if(saved&&saved.phase!=='ending')openDialog('<h2>新しく始めますか？</h2><p>現在の保存データを上書きします。</p><button class="primary full" data-menu="new">新しく始める</button>');else start(document.querySelector('#unitName').value);};}
 window.scrollTo({top:0,behavior:'instant'});
}
function start(name){state=G.create(name);G.advance(state,news);viewTitle=false;persist();render();tone('news');}
function roster(row=0){const ids=state.current?.members||[];return `<div class="roster-panel"><div class="roster-heading">YOUR ARTISTS <b>${state.active.filter(Boolean).length} MEMBERS</b></div><div class="live-cast">${M.map((m,i)=>portrait(i,ids.includes(i)?row:0,`${state.active[i]?'':'departed'} ${ids.includes(i)?'selected':''}`)).join('')}</div><div class="member-strip">${M.map((m,i)=>`<div class="member ${state.active[i]?'':'left'}"><b>${m.name}</b><span class="heart">♥ ${state.affection[i]}</span><div class="bar"><i style="--value:${state.affection[i]}%"></i></div><small>${!state.active[i]?'離脱':state.accepted[i]?'告白済み':'在籍'}</small></div>`).join('')}</div><div class="stage-caption">どんなスキャンダルも、私たちは止まらない。</div></div><p class="tip">好意度は成功で +10、裏工作で +15。<br>80になると、彼女から特別な言葉が届きます。</p>`;}
const venues=[
 [0,'地下アイドル','ライブハウス','路地裏のアンコール','#a997ff'],
 [30,'新人アイドル','地方イベント','始発で会いに行く','#59e8dd'],
 [50,'人気アイドル','テレビ・CM出演','カメラ目線の恋','#ff8aca'],
 [70,'国民的アイドル','ドーム公演','光の海で待ってる','#ffc661'],
 [90,'世界的アイドル','ワールドツアー','Beyond the Sky','#91daff']
];
const level=v=>venues.filter(x=>v>=x[0]).length-1;
function marquee(){
 const i=level(state.popularity),[,rank,place,song,col]=venues[i];
 return `<div class="venue" style="--t:${col}"><div><b>${rank}</b>　${place}<small>♪ ${song}</small></div><div class="steps" aria-label="ステージ ${i+1} / 5">${venues.map((v,j)=>`<i style="height:${5+j*3}px;opacity:${j<=i?1:.2}"></i>`).join('')}<small>${i===4?'最高ランク':'次は人気 '+venues[i+1][0]}</small></div></div>`;
}
function voices(){
 const n=state.current,r=state.result,who=n.members.map(i=>M[i].name).join('と')||'運営',i=level(state.popularity),prev=level(r.before);
 const pool={
 win:n.serious?['ちゃんと話してくれて安心した','次の行動まで見届けたい','逃げずに対応したのは評価する','今日の説明なら納得できる']:['この対応、推せる。','プロデューサー、わかってる！','友達に動画送っちゃった','次の現場、絶対行く','これで気になって曲まで聴いてきた'],
 draw:['みんなはどう思った？','まだちょっと引っかかる','まぁ、そう来るよね','続報待ちかな','とりあえず様子見'],
 lose:n.serious?['信じてた分、きつい','その説明で終わり？','応援してる人の気持ちも考えてよ','しばらく距離を置くよ']:['そこじゃないでしょ…','運営、落ち着こう？','別の言い方あったよね','今のはちょっと空回りかも'],
 covered:['さっきの記事、消えた？','リンク開けないの私だけ？','スクショ残ってるよ','また検索から消えてる','何か隠してない？']
 }[r.outcome];
 const first=r.departures?.length?r.departures.map(j=>M[j].name).join('と')+'がいないステージ、まだ想像できない':r.outcome==='covered'?who+'の名前で検索しても出てこない…':r.outcome==='win'?who+'、これからも応援するよ':who+'の件、タイムラインがざわついてる';
 return `${prev!==i?`<div class="rise" style="--t:${venues[i][4]}">${i>prev?'STAGE UP ↑':'STAGE DOWN ↓'}　${venues[i][1]}<br>${venues[i][2]}　♪ ${venues[i][3]}</div>`:''}<section class="buzz"><b>世間の声　 /　SNS</b>${[first,pool[state.turn%pool.length],pool[(state.turn+2)%pool.length]].map((line,j)=>`<div style="--d:${j*.26}s;--t:${M[(state.turn+j)%5].color}"><small>@${['mio','live_88','oto','neon','kuma','sora','popday'][(state.turn+j*2)%7]}</small>${line}</div>`).join('')}</section>`;
}
function cutaway(cover){
 const d=document.createElement('dialog'),s=state.suspicion,n=state.current;
 d.className='cut '+(cover?'ink':'bye');
 d.innerHTML=cover?`<article><b>芸能速報　 /　WEB版</b><h2>${txt(n.title)}</h2><p>${txt(n.body)}</p><strong>掲載取り下げ</strong></article><div class="trace">疑惑　${s-10} → ${s}<div><i style="--old:${Math.min(s-10,100)}%;--new:${Math.min(s,100)}%"></i></div></div>`:`<b>OFFICIAL STATEMENT</b><div class="lost">${state.result.departures.map(i=>portrait(i,2)).join('')}</div><h2>${state.result.departures.map(i=>M[i].name).join('・')}</h2><p>${txt(n.exit||'契約解除')}　／　永久離脱</p>`;
 d.innerHTML+='<button>タップで進む ›</button>';document.body.append(d);d.showModal();
 let timer;
 function done(){clearTimeout(timer);d.remove();if(cover)interlude(n.members);}
 d.onclick=done;d.oncancel=e=>{e.preventDefault();done()};timer=setTimeout(done,cover?2450:3000);
}
function press(){
 return `<div class="press"><b>● LIVE　謝罪会見</b><div>${state.current.members.map(i=>portrait(i,2)).join('')}</div><strong>${esc(state.name)}　運営事務所</strong></div>`;
}

function header(){return marquee()+`<div class="game-head"><div><div class="eyebrow" style="margin-bottom:5px;font-size:8px">PRODUCER'S ROOM</div><h1 class="unit">${esc(state.name)}</h1></div><div class="date"><b>${date(state.turn)}</b>${state.turn+1} / 36 MONTHS</div></div><div class="dashboard"><div class="stat"><div class="stat-top"><label>POPULARITY / 人気</label><strong>${state.popularity}<small> / 100</small></strong></div><div class="bar"><i style="--value:${state.popularity}%"></i></div><div class="stat-note">ステージは人気30・50・70・90で昇格</div></div><div class="stat sus"><div class="stat-top"><label>SUSPICION / 疑惑</label><strong>${state.suspicion}</strong></div><div class="bar"><i style="--value:${Math.min(state.suspicion,100)}%"></i></div><div class="stat-note">${state.flare?'裏工作は永久封印されています':'疑惑 ＞ 人気 で大炎上。'}</div></div></div>`;}
function talkView(){
 const lines=['本番前に、少しだけいいですか？','ねえねえ、聞いて聞いて！','あのね、すごい発見をしました。','ちょっと相談に乗ってくれる？','今日は私の番かしら？'];
 return header()+`<section class="talk"><div class="eyebrow">BACKSTAGE</div>
 <h1>誰と話す？</h1><p>選んだメンバーが今月のニュースに登場します。</p>
 <div class="talk-list">${M.map((m,i)=>{
 const active=state.active[i],a=state.affection[i];
 return `<button type="button" data-talk="${i}" style="--accent:${m.color}" ${active?'':'disabled'}>
 ${portrait(i,state.accepted[i]?1:0)}
 <span class="talk-info"><strong>${m.name}</strong>
 <small>${!active?'グループを離れました':lines[i]}</small>
 <span class="talk-meter"><i style="width:${Math.min(100,a/80*100)}%"></i></span></span>
 <span class="talk-score">${active?'♥ '+a:'離脱'}<small>${active?(state.accepted[i]?'告白済み':'話す ›'):''}</small></span></button>`;
 }).join('')}</div><p>好意度は対応成功で＋10、裏工作で＋15。<br>80に達すると特別なメッセージが届きます。</p></section>`;
}
function newsView(){const n=state.current;return `<section class="${n.fire?'danger':''}">${n.fire?press():""}<article class="news-card"><div class="news-top"><span class="breaking">${n.fire?'大炎上・対応必須':'BREAKING NEWS'}</span><span>芸能ニュース ｜ MONTH ${String(state.turn+1).padStart(2,'0')}</span></div><div class="news-content"><div class="target">${n.members.map(i=>`<span>${M[i].name}${!n.fire&&state.focus===i?'と会話中':''}</span>`).join('')||'<span>事務所</span>'}</div><h2>${txt(n.title)}</h2><p>${txt(n.body)}</p></div></article><div class="command-label"><span>${n.fire?"記者団にどう答えますか？":"プロデューサー、どう対応しますか？"}</span><span>${n.fire?'裏工作不可':'選択すると確定'}</span></div><div class="commands">${G.choicesFor(n).map((c,i)=>`<button data-action="${i}"><span class="choice-number">${i+1}</span><span>${txt(c.text)}</span></button>`).join('')}</div><button class="cover" data-action="3" ${state.flare?'disabled':''}><span>${state.flare?'🔒 裏工作は永久封印':'✦ 裏工作する'}</span><small>${state.flare?'このプレイでは使用できません':'人気 ±0 ／ 疑惑 +10 ／ 好意 +15'}</small></button><p class="rules-inline">ニュースに合う対応を選ぼう。結果は選択後に判明します。</p></section>`;}
function resultView(){const n=state.current,r=state.result,o=r.outcome,covered=o==='covered',departures=r.departures??(n.fire&&o==='lose'?n.members.filter(i=>!state.active[i]):[]),names=departures.map(i=>M[i].name).join('・');return `<section class="result-panel"><div class="result-banner ${o==='lose'?'loss':o==='draw'?'draw':''}"><div class="eyebrow" style="margin-bottom:7px">${covered?'NEWS ERASED':n.fire?'CRISIS RESPONSE':'RESPONSE RESULT'}</div><h2>${({win:n.serious?'成功！ 人気への被害を食い止めた。':'成功！ その対応、大成功。',draw:'普通。世間の反応は…',lose:'失敗… 対応が裏目に。',covered:'もみけし、完了。'})[o]}</h2><div class="delta"><small>人気</small>${r.actual>=0?'+':''}${r.actual}<small style="margin-left:12px">${r.before} → ${state.popularity}</small></div>${r.actual!==r.delta?`<p>基本変動 ${r.delta>0?'+':''}${r.delta} ／ 人気の上下限を適用</p>`:''}${covered?'<p>疑惑 +10 ／ 誰にも、何もなかったことに。</p>':''}</div>${!covered&&n.serious?`<div class="truth"><h3>衝撃の真相</h3><p>${txt(n.truth)}</p></div>`:''}${voices()}<div class="result-copy">${covered?'ニュースはネットの表舞台から姿を消した。真相は伏せられたまま、関係者の間に小さな疑惑だけが残る。':txt(n[o])}</div>${!covered?`<p class="muted" style="font-size:10px">あなた：${esc(r.choiceText||('旧方式：'+['認める','否定する','スルーする'][r.action]))}</p>`:''}${n.members.some(i=>state.affection[i]>r.affBefore[i])?`<div class="aff-change">${n.members.filter(i=>state.affection[i]>r.affBefore[i]).map(i=>`${M[i].name} ♥ ${r.affBefore[i]} → ${state.affection[i]}`).join('　')}</div>`:''}${departures.length?`<div class="leave"><b>${esc(names||'グループ')}：${txt(n.exit||'契約解除')}</b><br>対象メンバーは永久離脱しました。プロデュースは残りの期間も続きます。</div>`:''}<button class="primary" data-next>${state.confessions.length?'彼女から、伝えたいことがある…':!state.flare&&state.suspicion>state.popularity?'異変が起きている…':state.turn===35?'3年間の最終評価へ':'続きを見る →'}</button></section>`;}
function render(){viewTitle=false;const p=state.phase;const mood=p==='confession'?'confession':p==='fireNotice'||p==='fireNews'||(p==='result'&&state.current?.serious)?'fire':p==='ending'?(state.popularity>=40?'ending':'quiet'):'news';window.GameMusic.setScene(mood==='news'?'pop'+level(state.popularity):p==='fireNotice'?'alarm':mood);document.body.dataset.musicScene=mood;document.body.classList.remove('shake','flash');if(p==='talk'){
 app.innerHTML=talkView();
 app.querySelectorAll('[data-talk]').forEach(b=>b.onclick=()=>{
  if(!G.talk(state,Number(b.dataset.talk),news))return;
  persist();render();tone('news');
 });
}else if(p==='intro'){app.innerHTML=`<section class="intro"><div class="eyebrow">MEET YOUR ARTISTS</div><h1>${esc(state.name)}、始動。</h1><p class="muted">この5人と、波乱の3年間を。<br>あなたのひと言が、彼女たちの未来を変える。</p><div class="intro-cast">${M.map((m,i)=>`<article class="intro-card" style="--member:${m.color}">${portrait(i)}<div class="bio"><h3>${m.name}</h3><small>${m.role}</small><p>${m.bio}</p></div></article>`).join('')}</div><button class="primary" data-next>1年目4月、プロデュース開始 →</button></section>`;}
else if(p==='confession'){interlude([state.confessions[0]],true);return;}
else if(p==='fireNotice'){app.innerHTML=`<section class="fire-screen"><div class="eyebrow">EMERGENCY / NETWORK OVERLOAD</div><div class="warning">緊急速報　／　芸能ニュース</div><h1>大 炎 上</h1><p>隠してきた疑惑が、人気を超えてしまった。<br>${esc(state.name)}に、かつてない注目が集まっている。</p><div class="fire-comments"><span>あの記事、なぜ消えた？</span><span>説明してほしい</span><span>これ偶然じゃないよね</span><span>何を隠しているの？</span><span>#運営は説明を</span><span>信じてたのに…</span><span>会見まだ？</span><span>記事の復元を！</span><span>疑惑 ${state.suspicion} ＞ 人気 ${state.popularity}</span></div><p><b>裏工作は、この先ずっと使えません。</b><br>会見で追加報道への対応を決めてください。<br>失敗すると対象メンバーが永久離脱します。</p><button class="primary" data-next>謝罪会見へ →</button></section>`;}
else if(p==='ending'){ending();}
else{const row=p==='result'?(state.result.outcome==='win'?1:state.result.outcome==='lose'?2:0):0;app.innerHTML=header()+`<div class="play-layout"><aside>${roster(row)}</aside><div>${p==='result'?resultView():newsView()}</div></div>`;}
app.querySelectorAll('.fire-comments span').forEach((el,i)=>el.style.animationDelay=i*.14+'s');app.querySelectorAll('[data-next]').forEach(b=>b.onclick=next);app.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>choose(Number(b.dataset.action)));window.scrollTo({top:0,behavior:'instant'});}
// Full-screen interludes sit above the current scene, keeping its controls inert.
const gratitude=[
 ['プロデューサーさん、守ってくれてありがとう。','次のステージ、いちばんいい歌を届けます。'],
 ['あーっ、やっと息できた！','ありがと、プロデューサーさん。今度は私が笑わせる番ね！'],
 ['さっきまで、心臓が運動会してた。','守ってくれてありがとう。やっと、閉会式です。'],
 ['平気な顔、上手だったでしょ？','……本当は、怖かった。かばってくれて、ありがとう。'],
 ['私ひとりで大丈夫って言うつもりだったの。','でも……あなたがいてくれて、よかった。']
];
function interlude(ids,confession=false){
 if(!ids.length)return;
 const modal=document.createElement('dialog');
 modal.className='interlude '+(confession?'promise':'rescue');
 document.body.append(modal);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let timer,index=0,complete=false;
 function show(){
  const i=ids[index],m=M[i],mentor=i===1||i===2;
  const lines=confession?m.confess.match(/[^。！？]+[。！？]?/gu):gratitude[i];
  const copy=lines.join('');
  const finalLabel=confession?(mentor?'想いを受け止める':'受け入れる ♥'):(index+1<ids.length?'次のメンバーへ ›':'結果を見る ›');
  complete=false;
  modal.style.setProperty('--glow',m.color);
  modal.setAttribute('aria-label',m.name+(confession?'からの告白':'からのお礼'));
  modal.innerHTML=`<div class="moment">
   <div class="halo"></div>
   <div class="moment-art">${portrait(i,confession?3:1)}<div class="glints" aria-hidden="true">${Array.from({length:14},(_,k)=>`<i style="left:${(k*37+3)%99}%;top:${(k*29+9)%93}%;animation-delay:-${k*.41}s"></i>`).join('')}</div></div>
   <div class="speech">
    <div class="speaker"><strong>${m.name}</strong><span>${confession?'♥ '+state.affection[i]:'THANK YOU'+(ids.length>1?'　'+(index+1)+' / '+ids.length:'')}</span></div>
    <div class="words" aria-label="${esc(copy)}">${lines.map(l=>`<span aria-hidden="true">${Array.from(l,ch=>`<b>${esc(ch)}</b>`).join('')}</span>`).join('')}</div>
    <button type="button" class="moment-action" ${confession?'id="accept"':''}>全文を表示</button>
   </div></div>`;
  const letters=[...modal.querySelectorAll('.words b')],button=modal.querySelector('button');
  const finish=()=>{
   clearTimeout(timer);complete=true;
   modal.classList.add('revealed');
   button.textContent=finalLabel;
   if(confession)tone('heart');
   else if(!reduced)timer=setTimeout(()=>{if(!document.hidden)proceed()},Math.max(2100,copy.length*60));
  };
  function proceed(){
   clearTimeout(timer);
   if(++index<ids.length){modal.classList.remove('revealed');show();return;}
   modal.close();modal.remove();
   if(confession){next();toast(m.reply);}
  }
  modal.onclick=e=>{
   if(!complete){finish();return;}
   if(button.contains(e.target)||!confession)proceed();
  };
  modal.oncancel=e=>{e.preventDefault();if(!complete)finish();else if(!confession)proceed();};
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  button.focus({preventScroll:true});
  if(reduced){finish();return;}
  let pos=0;
  function type(){
   if(pos===letters.length){finish();return;}
   const letter=letters[pos++];
   letter.classList.add('said');
   const pause=/[。！？]/.test(letter.textContent)?530:/[、…]/.test(letter.textContent)?220:0;
   timer=setTimeout(type,confession?82+pause:30+pause*.32);
  }
  timer=setTimeout(type,confession?1950:340);
 }
 show();
}

function choose(action){if(!G.resolve(state,action))return;persist();render();const o=state.result.outcome;tone(state.result.departures.length?'leave':level(state.popularity)>level(state.result.before)?'up':o);if(o==='covered'||state.result.departures.length)cutaway(o==='covered');if(o==='win')particles();if(o==='lose')document.body.classList.add('shake');if(state.current.serious&&action!==3)app.classList.add('flash');setTimeout(()=>app.classList.remove('flash'),650);}
function next(){G.advance(state,news);persist();render();if(state.phase==='fireNotice')tone('alert');else if(['news','fireNews'].includes(state.phase))tone('news');}
function ending(){Ending.mount(state,{app,esc,portrait,persist,share,history,replay:()=>prologue(2)});}
async function share(){const s=state,url=location.protocol==='file:'?'':location.href.split(/[?#]/)[0],text=`『もみけして！プロデューサー』\n${s.name}の3年間を完走！\n評価：${Ending.evaluate(s).name}\n称号：${G.title(s)}\n人気${s.popularity}／疑惑${s.suspicion}／在籍${s.active.filter(Boolean).length}人\n告白${s.accepted.filter(Boolean).length}人・裏工作${s.coverups}回・対応成功${s.wins}回\n大炎上：${s.flare?'あり':'なし'}\n#もみけしてプロデューサー`;if(navigator.share){try{await navigator.share({title:'もみけして！プロデューサー',text,...(url?{url}:{})});return;}catch(e){if(e.name==='AbortError')return;}}const copy=text+(url?'\n'+url:'');try{await navigator.clipboard.writeText(copy);toast('共有用テキストをコピーしました');}catch(e){openDialog('<h2>共有用テキスト</h2><p>下のテキストを選択してコピーしてください。</p><textarea id="shareText" style="width:100%;height:230px;font:inherit;font-size:13px"></textarea>');const el=document.querySelector('#shareText');el.value=copy;el.select();}}
if(!Array.isArray(news)||news.length!==205){app.innerHTML='<h1>ゲームデータを読み込めませんでした</h1><p>ページを再読み込みしてください。ダウンロード版はフォルダ一式を展開して開いてください。</p>';return;}
read();renderTitle();
})();


