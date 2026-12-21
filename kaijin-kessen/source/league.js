import {catalog,part,limit,level,gear,SLOTS,rareParts} from './parts.js'
export const grades=['C','B','A','S','SS','SSS'],targets=[5,10,15,20,50],rates=grades.map(()=>5)
export const heroTrial=g=>g.level===g.rank&&((g.rank===4&&g.points>=targets[4])||(g.rank===5&&!g.heroDefeated))
export const trial=g=>heroTrial(g)||g.level===g.rank&&g.points===targets[g.rank]-1
const teams=[0,2,5,6,7]
const techniques=['断海大切断','真空斬首鎌','魔糸地獄','雷鳴毒針突き','鋼鉄粉砕拳']
export function bossFor(g){
 const hero=heroTrial(g),i=teams[g.rank]
 const f=hero?Object.fromEntries(rareParts.filter(p=>p.hero).map(p=>[p.slot,p.id])):build(String(i).repeat(5)+'0')
 const [hp,attack,def,footwork]=ranks[g.rank]
 return {...f,hero,boss:true,name:hero?'バッタ男':['朱殻ガニ','斬鉄カマキリ','蜘蛛男','蜂怪人','機械人間'][g.rank],
  technique:hero?'ジャスティスキック':techniques[g.rank],preferred:best(f),
  base:{hp:hero?59:hp+9,attack:hero?9:attack+1,def:hero?5:def,approach:footwork,escape:footwork}}
}
const build=code=>({...Object.fromEntries(SLOTS.map((s,i)=>[s,s+code[i]])),preferred:+code[5]})
function best(f){
 const hits=[0,1,2].map(d=>[gear(f,f.left),gear(f,f.right)].reduce((n,p)=>n+(p.range.includes(d)?p.atk:0),0))
 return hits.indexOf(Math.max(...hits))
}
// All ranks share the same equipment roll. Only the underlying stats vary.
const ranks=[[-9,-2,0,-1],[5,1,1,0],[24,5,3,1],[48,10,5,2],[72,14,7,3],[100,20,10,4]]
export function rival(g,random=Math.random){
 if(trial(g))return bossFor(g)
 const pick=a=>a[Math.floor(random()*a.length)]
 const f={},suit=random()<.30?pick(catalog.head).index:null
 for(const slot of SLOTS){
  const rare=rareParts.filter(p=>!p.hero&&p.slot===slot)
  f[slot]=(random()*100<rates[g.level]?pick(rare):suit===null?pick(catalog[slot]):catalog[slot][suit]).id
 }
 f.preferred=best(f)
 const [hp,attack,def,footwork]=ranks[g.level],boss=trial(g)
 f.base={hp:hp+(g.level===4?Math.floor(g.points*.62):0),attack:attack+(g.level===4?Math.floor(g.points/12):0),def,approach:footwork,escape:footwork}
 return f
}
export function incident(g,promoted,random=Math.random){
 const battles=g.wins+g.defeats+g.draws
 const rescue=g.level===g.rank&&g.losses>0&&g.losses%3===0
 if(!promoted&&!rescue&&(!battles||battles%15))return
 const f=g.player,base=f.base??={},pick=a=>a[Math.floor(random()*a.length)]
 const possible=SLOTS.map(s=>f[s]).filter(id=>level(f,id)<limit(id))
 const choice=pick(['謎の科学者登場','魔改造の夜','鋼鉄の心臓','地下訓練場'])
 const reward={title:choice,battles,reason:promoted?'昇格記念':battles+'戦突破'}
 if(choice==='謎の科学者登場'){
  const id=pick(possible),n=level(f,id)
  f.levels[id]=n+1
  reward.story='「こいつの本当の力を見せてやろう」白衣の男が装備に手を加えた。'
  reward.gain=part(id).name+'　Lv.'+n+' → Lv.'+(n+1)
 }else{
  const [story,delta,description]={
   '魔改造の夜':['雷鳴が響く深夜、眠っていた筋繊維が覚醒した。',{attack:1,def:1},'基礎攻撃 ＋1　基礎防御 ＋1'],
   '鋼鉄の心臓':['地下格納庫で発見した予備動力炉を胸に埋め込んだ。',{hp:8},'基礎HP ＋8'],
   '地下訓練場':['降り注ぐ鉄球をかわし、重い扉を打ち破った。',{approach:1,escape:1,attack:1},'接近・離脱 各＋1　基礎攻撃 ＋1']
  }[choice]
  for(const [k,v] of Object.entries(delta))base[k]=(base[k]||0)+v
  reward.story=story;reward.gain=description
 }
 if(promoted||rescue){
  base.hp=(base.hp||0)+4
  base.attack=(base.attack||0)+1
  reward.gain+=' ／ HP ＋4・攻撃 ＋1'
  if(rescue&&!promoted)reward.reason='再起動手術'
 }
 if(promoted||random()<.30){
  const options=rareParts.filter(p=>(!p.hero||g.heroDefeated&&!g.ending)&&canTake(g,p.id))
  const item=pick(options.filter(p=>!owned(g,p.id)))||pick(options)
  if(owned(g,item.id))f.levels[item.id]=level(f,item.id)+1
  else{g.stock[item.id]=1;f.levels[item.id]=1}
  reward.gain+=' ／ '+item.name+' Lv.'+level(f,item.id)
 }
 g.incident=reward
}
export const fresh=()=>({player:{...build('033040'),levels:{}},rank:0,level:0,points:0,heroDefeated:false,losses:0,stock:{},wins:0,defeats:0,draws:0,pending:null,enemy:{}})
export function opponent(g){
 const old=g.enemy[g.level]
 if(trial(g)&&(!old?.boss||old.hero!==heroTrial(g)))return g.enemy[g.level]=bossFor(g)
 return g.enemy[g.level]??=rival(g)
}
export function settle(g,winner){
 if(g.pending)return
 const won=winner===0,hero=heroTrial(g),cleared=won&&trial(g)&&g.rank===4&&!hero,promoted=won&&trial(g)&&!cleared
 const enemy=opponent(g)
 delete g.enemy[g.level]
 g[won?'wins':winner===1?'defeats':'draws']++
 if(g.level===g.rank){
  g.losses=winner===1?g.losses+1:0
  if(won)g.points++
  if(promoted&&g.rank<5){g.level=++g.rank;g.points=0}
 }
 if(hero&&won){g.heroDefeated=true;g.ending=true}
 incident(g,promoted||cleared)
 if(cleared)g.incident.reason='SS級制覇'
 if(won)g.pending={enemy,promoted,cleared}
}
export function owned(g,id){
 return g.player[part(id).slot]===id||g.stock[id]>0
}
export function canTake(g,id){
 return !owned(g,id)||level(g.player,id)<limit(id)
}
export function collect(g,id){
 if(!g.pending)return false
 if(id){
  if(!SLOTS.some(s=>g.pending.enemy[s]===id)||!canTake(g,id))return false
  if(owned(g,id))g.player.levels[id]=level(g.player,id)+1
  else{g.stock[id]=1;g.player.levels[id]=1}
 }
 g.pending=null
 return true
}
export function equip(g,id){
 const p=part(id)
 if(!p||!g.stock[id]||g.pending)return false
 const old=g.player[p.slot]
 if(id===old)return false
 g.stock[id]--
 g.stock[old]=1
 g.player[p.slot]=id
 g.player.preferred=best(g.player)
 return true
}
const valid=f=>f&&SLOTS.every(s=>part(f[s])?.slot===s)&&[0,1,2].includes(f.preferred)
export function restore(g){
 if(!valid(g?.player)||!Number.isInteger(g.rank)||!grades[g.rank]||!grades[g.level]||g.level>g.rank||
 !g.stock||!g.enemy||!Object.values(g.enemy).every(valid)||g.pending&&!valid(g.pending.enemy))return fresh()
 for(const [r,enemy] of Object.entries(g.enemy))if(!enemy.base)delete g.enemy[r]
 for(const f of [g.player,...Object.values(g.enemy),g.pending?.enemy]){
  const b=f?.base
  if(!Number.isFinite(b?.move))continue
  b.approach=(b.approach||0)+b.move
  b.escape=(b.escape||0)+b.move
  delete b.move
 }
 if(g.incident?.title==='地下訓練場'&&g.incident.gain?.includes('移動'))g.incident.gain='接近・離脱 各＋1　基礎攻撃 ＋1'
 // Convert old spare counts only once, including the equipped copy.
 if(!g.player.levels){
  g.player.levels={}
  for(const [id,n] of Object.entries(g.stock)){
   if(!part(id)||!Number.isInteger(n)||n<=0)continue
   const wearing=g.player[part(id).slot]===id
   g.player.levels[id]=Math.min(limit(id),n+Number(wearing))
   g.stock[id]=wearing?0:1
  }
 }
 return g
}
