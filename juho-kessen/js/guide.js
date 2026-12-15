import {dialog,$} from './ui.js?v=d895a34';
import {bonusNames} from './bonus.js';
import {types} from './spell.js';
export function guide(begin){
 const box=dialog('遊び方');
 const sections=[
 ['勝利条件','相手の召喚獣のHPを0にすれば勝ち。上の数字とゲージが、双方の残りHPです。'],
 ['① 最初の言葉で召喚','「CPU決戦」で相手の難易度を選び、好きな言葉を入力して「詠唱」を押します。最初の一言で、この試合を戦う1体とHP・攻撃力（AT）・防御力（DF）が決まります。'],
 ['② 次の言葉で行動','あなたの手番に新しい言葉を入力し、「詠唱」を押します。言葉の並びによって攻撃・防御・回復、ときには暴走が発動します。「回復」と書いても何が起こるかは唱えてのお楽しみです。'],
 ['③ 敵の行動を見る','敵は自動で詠唱します。双方が1回ずつ行動すると1ターン終了。直前の効果は入力欄の上、詳しい経過は「戦闘ログ」で確認できます。'],
 ['覚えた呪文を次の試合へ','同じ言葉・同じ用途なら基本効果は毎回同じ。召喚に使った言葉も含め、同じ試合では敵味方を通じて一度しか使えません。'],
 ['召喚獣の得意技',types.map((v,i)=>v+'：'+bonusNames[i]).join(' ／ ')],
 ['決着と状態','先攻は抽選です。後攻は開幕結界で初手の攻撃を半減します。状態表示の数字は残りの本人の手番数。20ターンで決着しない場合は残りHPの割合を比べ、同率なら引き分けです。']
 ];
 const play=document.createElement('button');play.textContent='1ターン練習を始める';play.className='gold';play.onclick=()=>{$('modal').close();begin()};box.append(play);
 for(const [title,text] of sections){const h=document.createElement('h3'),p=document.createElement('p');h.textContent=title;p.textContent=text;box.append(h,p)}
}
