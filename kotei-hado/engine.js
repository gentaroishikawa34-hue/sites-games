'use strict';
const FACTIONS=['people','army','court'];
const LABELS={people:'民',army:'軍',court:'臣',money:'財',prestige:'威信'};
function chance(support){return .002+.22*Math.pow(1-support/100,3)}
function imperialTitle(prestige,count){if(count===15)return '千古一悪帝';return prestige>=1200?'千古の暴君':prestige>=900?'万世の悪帝':prestige>=600?'天下の暴君':prestige>=300?'覇道を歩みし帝':prestige>=100?'凡庸なる皇帝':'何もしなかった帝'}
function makeGame(rng=Math.random){const deck=RANDOM_EVENTS.map((_,i)=>i);for(let i=deck.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}return {turn:1,money:100,prestige:0,people:70,army:70,court:70,progress:Array(15).fill(0),phase:'policy',invested:[],income:0,deck,seen:[],choiceCount:0,rebellions:0,suppressed:0,log:[],dead:false,ended:false,thousand:false}}
function applyEffect(s,e){const change={};for(const [k,v]of Object.entries(e)){if(!(k in LABELS))continue;let before=s[k];s[k]=FACTIONS.includes(k)?Math.max(0,Math.min(100,before+v)):Math.max(0,before+v);change[k]=s[k]-before}return change}
function canPay(s,e){return s.money+(e.money||0)>=0}
function income(s){s.income=18+(s.progress[3]===100?5:0)+(s.progress[6]===100?3:0);return applyEffect(s,{money:s.income})}
function policy(s,id){if(s.phase!=='policy'||s.ended)throw Error('今は政務を選べません');const p=POLICIES.find(p=>p.id===id);if(!p||!canPay(s,p.effect))throw Error('財が不足しています');const result=applyEffect(s,p.effect);s.phase='invest';return result}
function offer(s,id,mode){const p=PROJECTS[id];if(!p)throw Error('事業がありません');if(id===12)return {label:['一度目の粛清','二度目の粛清','最後の諫臣を排す'][Math.min(2,Math.round(s.progress[id]/(100/3)))],progress:100/3,effect:{money:-20,court:-13,people:-2}};if(id===13)return {label:'鹿を馬と認めさせる',progress:100,effect:{money:-50,court:-25,people:-5}};if(id===14)return {label:['方士を招聘する','秘境を探索する','霊薬を調合する','永遠を宣言する'][Math.min(3,s.progress[id]/25)],progress:25,effect:{money:-35,court:-4,people:-2}};if(!['normal','forced','grand'].includes(mode))throw Error('投資方法が不正です');const e={money:-Math.round(p.cost*(mode==='normal'?1:mode==='forced'?.6:1.6))};e[p.target]=mode==='normal'?-3:mode==='forced'?-11:-9;if(id===2)e.people=mode==='normal'?-2:-5;if(id===10)e.court-=5;return {label:mode==='normal'?'財を投じる':mode==='forced'?'強制労役':'大号令',progress:mode==='normal'?25:mode==='forced'?35:50,effect:e}}
function invest(s,id,mode){if(s.phase!=='invest'||s.ended||s.invested.length>=2||s.invested.includes(id)||s.progress[id]>=100)throw Error('今期は投資できません');const o=offer(s,id,mode);if(!canPay(s,o.effect))throw Error('財が不足しています');const delta=applyEffect(s,o.effect);s.invested.push(id);s.progress[id]=Math.min(100,Math.round((s.progress[id]+o.progress)*100)/100);if(s.progress[id]>99.9)s.progress[id]=100;const complete=s.progress[id]===100;if(complete){s.prestige+=PROJECTS[id].prestige;delta.prestige=PROJECTS[id].prestige}return {delta,complete,project:PROJECTS[id]}}
function finishInvestment(s){if(s.phase!=='invest')throw Error('投資の段階ではありません');s.phase=s.turn%2===0?'choice':'random'}
// Match the displayed options, the decision log and the applied cost.
function councilEvent(s){
  const event=CHOICES[Math.floor(s.turn/2)-1];
  if(event.options.some(o=>canPay(s,o.effect)))return event;
  const options=event.options.slice();
  options[1]={label:event.title==='全国皇帝像計画'?'像は要らぬ。朕が立つ（財不要）':'今は見送る（財不要）',effect:{money:0}};
  return {...event,options};
}
function chooseEvent(s,index){if(s.phase!=='choice')throw Error('選択事件ではありません');const event=councilEvent(s),option=event.options[index];if(!option||!canPay(s,option.effect))throw Error('財が不足しています');s.choiceCount++;s.phase='random';return applyEffect(s,option.effect)}
function drawEvent(s){if(s.phase!=='random')throw Error('事件の段階ではありません');const i=s.deck[s.turn-1];s.seen.push(i);const event=RANDOM_EVENTS[i],delta=applyEffect(s,event.effect);s.phase='rebellion';return {event,delta}}
function revolt(s,faction){const others=FACTIONS.filter(x=>x!==faction),values=others.map(x=>s[x]),total=values[0]+values[1];s.rebellions++;const success=total>=100;let delta={};if(success){s.suppressed++;delta=applyEffect(s,{[faction]:8,[others[0]]:-3,[others[1]]:-3,prestige:3})}else{s.dead=true;s.ended=true;s.phase='result'}return {faction,others,values,total,success,delta}}
function checkRebellions(s,rng=Math.random){if(s.phase!=='rebellion')throw Error('反乱判定の段階ではありません');const results=[];for(const f of FACTIONS){if(rng()<chance(s[f])){results.push(revolt(s,f));if(s.dead)break}}if(!s.dead)s.phase='end';return results}
function nextTurn(s){if(s.phase!=='end')throw Error('今期の処理が残っています');if(s.turn===40){s.ended=true;s.phase='result';return} s.turn++;s.phase='policy';s.invested=[];income(s)}
