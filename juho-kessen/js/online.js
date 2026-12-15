import {$,dialog} from './ui.js?v=d895a34';
import {normalize} from './hash.js?v=d895a34';
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),x=>alphabet[x%32]).join('');
export function lobby(start){
 const box=dialog('オンライン対戦');
 box.insertAdjacentHTML('beforeend','<div id="room"><p>友達と1対1で対戦します。部屋を作ったらコードを相手に伝えてください。20ターンで残りHPの割合を比べます。</p><button class="gold" id="create">部屋を作る</button><input id="code" aria-label="部屋コード" placeholder="部屋コード（10文字）" autocapitalize="characters" maxlength="14" autocomplete="off"><button id="join">参加する</button><button id="copy" hidden>コードをコピー</button><output id="notice" role="status"></output><p>PeerJSを使って端末同士を接続します。相手にIPアドレスや詠唱内容が伝わる場合があります。信頼できる相手と遊び、個人情報は入力しないでください。途中退出すると対戦は終了します。</p></div>');
 const code=$('code'),notice=$('notice'),modal=$('modal');
 let cancel=()=>{};
 modal.addEventListener('close',()=>cancel(),{once:true});
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(code.value);notice.textContent='コピーしました。相手の参加を待っています。'}catch{code.select();notice.textContent='選択したコードをコピーしてください。'}};
 $('create').onclick=()=>connect(true);
 $('join').onclick=()=>connect(false);
 function connect(host){
  const id=host?randomCode():code.value.normalize('NFKC').toUpperCase().replace(/[\s-]/g,'');
  if(id.length!==10||[...id].some(x=>!alphabet.includes(x)))return notice.textContent='コードを10文字で入力してください。';
  code.value=id;code.readOnly=true;
  $('join').disabled=$('create').disabled=true;notice.textContent='接続中…';
  let complete=false,peer,channel,playing=false,closed=false,first,waiter,heartbeat,last=Date.now();
  const inbox=[];
  let timeout=setTimeout(()=>end('接続がタイムアウトしました。'),20000);
  cancel=()=>end();
  function end(msg){
   if(closed)return;
   closed=true;clearTimeout(timeout);clearInterval(heartbeat);peer?.destroy();
   if(playing){
    if(msg){$('leave').hidden=true;const m=dialog('対戦終了');const p=document.createElement('p');p.textContent=msg;m.append(p);$('close').textContent='戻る';modal.addEventListener('close',()=>location.reload(),{once:true})}
   }else if(msg){
    code.readOnly=false;$('join').disabled=$('create').disabled=false;$('copy').hidden=true;notice.textContent=msg;
   }
  }
  const lost=()=>complete?end():end('対戦相手との接続が切れました。');
  function send(data){if(!channel?.open)return lost();channel.send(data)}
  function ready(){
   clearTimeout(timeout);playing=true;cancel=()=>{};modal.close();last=Date.now();
   heartbeat=setInterval(()=>{if(Date.now()-last>60000)lost();else send({kind:'ping'})},5000);
   start({first,send,finish:()=>{if(!closed){send({kind:'done'});clearInterval(heartbeat);setTimeout(()=>end(),5000)}},fail:lost,read:()=>new Promise(resolve=>{
    if(inbox.length)resolve(inbox.shift());else waiter=resolve;
   })});
  }
  function attach(c){
   if(closed||channel){c.on('open',()=>c.close());return}
   channel=c;
   c.on('error',lost);c.on('close',lost);
   c.on('open',()=>{
    clearTimeout(timeout);timeout=setTimeout(lost,15000);
    if(host){first=crypto.getRandomValues(new Uint8Array(1))[0]%2;send({kind:'start',first:1-first})}
   });
   c.on('data',data=>{
    if(closed)return;
    last=Date.now();
    if(!playing){
     if(!host&&data?.kind==='start'&&[0,1].includes(data.first)){first=data.first;send({kind:'ready'});ready()}
     else if(host&&data?.kind==='ready')ready();else lost();
     return;
    }
    if(data?.kind==='ping')return; if(data?.kind==='done'){complete=true;clearInterval(heartbeat);setTimeout(()=>end(),5000);return;}
    try{
     if(typeof data?.word!=='string'||data.word.length>400||normalize(data.word)!==data.word||inbox.length>=3)return lost();
     if(waiter){const f=waiter;waiter=null;f(data)}else inbox.push(data);
    }catch{lost()}
   });
  }
  try{
   const room='juho-v2-'+id;
   peer=new Peer(host?room:undefined,{secure:true});
   peer.on('error',e=>{if(!playing||!channel?.open)end(e.type==='peer-unavailable'?'部屋が見つかりません。コードをご確認ください。':'接続できません。通信環境を確認して再度お試しください。')});
   peer.on('connection',c=>{if(host)attach(c);else c.close()});
   peer.on('open',()=>{
    if(closed)return;
    if(host){clearTimeout(timeout);timeout=setTimeout(()=>end('待ち時間を過ぎました。もう一度部屋を作ってください。'),600000);
     $('copy').hidden=false;notice.textContent='相手の参加を待っています（10分間）。'}
    else attach(peer.connect(room,{reliable:true,serialization:'json'}));
   });
  }catch{end('このブラウザで接続できません。')}
 }
}
