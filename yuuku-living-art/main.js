import {makePainting} from './animation.js';
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const ar=params.get('mode')==='ar',lifetime=new AbortController();
let audio,paused=false,frame=0,seconds=0,lastNote=-2;
$('mode').textContent=ar?'作品AR':'プレビュー';
function silence(){if(audio){audio.close().catch(()=>{});audio=null}$('sound').textContent='音声 OFF';$('sound').setAttribute('aria-pressed','false')}
function stop(){lifetime.abort();cancelAnimationFrame(frame);silence()}
function error(message){
  stop();$('loading').hidden=true;$('guide').hidden=true;$('error').hidden=false;
  document.querySelector('.controls').hidden=true;
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  $('message').textContent=message+(ar?(ios?' Safariで開き直してください。':/Android/.test(navigator.userAgent)?' Chromeで開き直してください。':''):'');
}
window.addEventListener('pagehide',stop);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!lifetime.signal.aborted)error('鑑賞を中断しました。再開するには「もう一度試す」を押してください。')});
$('sound').onclick=async()=>{
  if(audio){silence();return}
  try{audio=new (window.AudioContext||window.webkitAudioContext)();await audio.resume();if(!audio)return;
    $('sound').textContent='音声 ON';$('sound').setAttribute('aria-pressed','true')}
  catch{silence();$('sound').textContent='音声を利用できません'}
};
function splash(){
  if(!audio||seconds-lastNote<.35)return;lastNote=seconds;
  const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';
  osc.frequency.setValueAtTime(780,t);osc.frequency.exponentialRampToValueAtTime(390,t+.08);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.036,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+.12);
  osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+.13);osc.onended=()=>{osc.disconnect();gain.disconnect()};
}
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'再生':'一時停止';$('pause').setAttribute('aria-pressed',String(paused))};
async function start(){
  const data=await fetch('./artworks.json').then(r=>r.json()),work=data.works.find(w=>w.id===(params.get('work')||'001'));
  if(!work)throw Error('この作品は登録されていません。');
  const scale=navigator.hardwareConcurrency<=4?.64:.9;
  const painting=await makePainting(work,scale);if(lifetime.signal.aborted)return;
  function draw(dt){seconds+=dt;painting.render(dt,splash)}
  if(ar){
    $('loading').textContent='カメラの使用を許可してください';
    let module;try{module=await import('./ar.js')}catch{throw Error('ARライブラリを読み込めません。ページを読み込み直してください。')}
    await module.startAR($('stage'),work,data.targets,painting,lifetime.signal,visible=>{$('guide').hidden=visible},draw);
    $('guide').hidden=false;
  }else{
    $('stage').className='preview';$('stage').append(painting.canvas);$('pause').hidden=false;
    let prev=0;function tick(now){if(now-prev>=30){if(!paused)draw(Math.min(.08,(now-prev)/1000));prev=now}frame=requestAnimationFrame(tick)}frame=requestAnimationFrame(tick);
  }
  $('loading').hidden=true;
}
const errors={NotAllowedError:'カメラの使用が許可されていません。サイトのカメラ設定を許可にしてください。',NotFoundError:'利用できるカメラが見つかりません。',NotReadableError:'カメラを使用中のアプリを閉じてください。',SecurityError:'ブラウザのカメラ利用設定を確認してください。'};
start().catch(e=>{if(!lifetime.signal.aborted)error(errors[e.name]||e.message||'鑑賞を開始できませんでした。')});
