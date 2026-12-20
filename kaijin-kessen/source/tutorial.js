import {fresh} from './league.js'
import {SLOTS,labels,names,part,DIST} from './parts.js'
import {thumb,draw} from './stage.js'
const $=id=>document.getElementById(id)
const titles=['怪人に名前をつけよう','５つの部位を調べよう','得意距離を決めよう','必殺技に名前をつけよう','初戦の準備完了']
const roles=['仮面で防御や命中率などの特殊能力が変わる。','鎧は体力と防御を左右する。維持費が高いと、行動のたびに多くのHPを使う。','右手の武器。射程に入ると自動で攻撃する。','左手の武器。右手とは別に装備できる。','靴で相手への近づきやすさや、離れやすさが変わる。']
export function tutorial(existing,commit){
 const draft=fresh(),f=draft.player,dialog=$('training'),alias=$('newAlias'),special=$('newSpecial')
 let step=0
 alias.value=special.value=''
 const name=()=>alias.value.trim()||names[part(f.head).index]
 draw($('specimen'),[f,f],null,0,performance.now(),1,-1,null,0,true)
 function select(i){
  const p=part(f[SLOTS[i]])
  Array.from($('study').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  $('partSpec').textContent=p.name+'　'+p.note+'　維持 '+p.cost
  $('partRole').textContent=roles[i]
 }
 $('study').replaceChildren(...SLOTS.map((s,i)=>{
  const b=document.createElement('button'),c=document.createElement('canvas')
  c.width=152;c.height=112;thumb(c,part(f[s]));b.append(c,labels[i]);b.onclick=()=>select(i);return b
 }))
 select(2)
 function range(i){
  f.preferred=i
  Array.from($('aim').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  const weapons=[part(f.right),part(f.left)].filter(p=>p.range.includes(i))
  $('coverage').textContent=weapons.length?weapons.map(p=>p.name).join('・')+'が届きます。':'この距離では両手とも届きません。近距離か中距離がおすすめです。'
 }
 Array.from($('aim').children).forEach((b,i)=>b.onclick=()=>range(i))
 range(f.preferred)
 function page(i){
  step=i
  $('stepNo').textContent='改造指令　0'+(i+1)+' / 05'
  $('stepTitle').textContent=titles[i]
  Array.from($('lessons').children).forEach((el,j)=>el.hidden=i!==j)
  $('specimen').hidden=i===1
  $('skipGuide').hidden=i===4
  $('backGuide').disabled=i===0
  $('nextGuide').textContent=i<4?'次へ ▶':existing?'上書きして始める':'改造画面へ ▶'
  $('resetWarn').hidden=!existing
  $('summaryName').textContent=name()
  $('summaryMove').textContent=special.value.trim()||'武器名を使用'
  $('summaryRange').textContent=DIST[f.preferred]
  dialog.scrollTop=0
  $('stepTitle').focus({preventScroll:true})
 }
 $('cancelGuide').onclick=()=>dialog.close()
 $('skipGuide').onclick=()=>page(4)
 $('backGuide').onclick=()=>page(step-1)
 $('nextGuide').onclick=()=>{
  if(step<4)return page(step+1)
  f.name=alias.value.trim()
  dialog.close()
  commit(draft,special.value.trim())
 }
 for(const el of [alias,special])el.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();el.blur()}}
 dialog.showModal()
 page(0)
}
