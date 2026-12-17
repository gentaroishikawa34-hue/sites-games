const assert=require('node:assert/strict'),E=require('./engine.js'),vm=require('node:vm'),fs=require('node:fs');const r=E.role;let count={};for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)for(let c=1;c<=6;c++){const p=r([a,b,c]);count[p.rank]=(count[p.rank]||0)+1}assert.equal(count[10],1);assert.equal(count[9],5);assert.equal(count[8],6);assert.equal(count[-1],6);assert.equal(count[0],108);for(let i=1;i<=6;i++)assert.equal(count[i],15);
assert.equal(E.settle(r([1,1,1]),r([1,2,3]),1000n,10000n).delta,10000n);assert.equal(E.settle(r([2,2,6]),r([1,2,3]),1000n,10000n).delta,2000n);assert.equal(E.settle(r([2,2,2]),r([6,6,6]),1000n,10000n).delta,0n);assert.equal(E.settle(r([1,2,4]),r([1,2,5]),1000n,10000n).delta,0n);assert.equal(E.settle(r([1,2,3]),r([1,1,1]),10000n,10000n).money,0n);assert.equal(E.settle(r([1,1,1]),r([2,2,4]),10n**100n,10n**100n).money,6n*10n**100n);assert.equal(E.rate(20),20);assert.equal(E.rate(0),5);assert.equal(E.rate(100),80);assert.equal(E.cheat(20,()=>.199).caught,true);assert.equal(E.cheat(20,()=>.2).caught,false);assert.equal(E.cheat(90,()=>.99).suspicion,100);assert.equal(E.cool(0),0);assert.equal(E.cool(20),15);assert.equal(E.canLeave(()=>.4999),true);assert.equal(E.canLeave(()=>.5),false);console.log('PASS 216 outcomes, payouts, ties, bankruptcy, unlimited balance, probability boundaries');
function harness(sequence){const nodes={};const element=id=>nodes[id]??={hidden:false,disabled:false,value:id==='bet'?'1000':'',style:{},classList:{add(){},remove(){}},setAttribute(){},focus(){},select(){},showModal(){},close(){}};const engine={...E,spills:()=>false,dice:()=>E.dice(()=>sequence.shift()??.99),cheat:s=>E.cheat(s,()=>sequence.shift()??.99),canLeave:()=>E.canLeave(()=>sequence.shift()??.99)};const sandbox={Engine:engine,document:{getElementById:element,querySelector:()=>element('meter')},localStorage:{getItem:()=>null,setItem(){}},window:{},setTimeout:fn=>{fn();return 1},setInterval:()=>1,clearInterval(){},clearTimeout(){},navigator:{},location:{href:'https://example.test'},console};vm.createContext(sandbox);vm.runInContext(fs.readFileSync('./app.js','utf8'),sandbox);return {run:s=>vm.runInContext(s,sandbox),el:element}}
(async()=>{let h=harness([0,0,0,.2,.2,.4]);h.run('start()');await Promise.all([h.run('playerRoll(false)'),h.run('playerRoll(false)')]);assert.equal(h.run('state.rounds'),1);assert.equal(h.run('state.money'),15000n);assert.equal(h.run('state.suspicion'),15);h.run('state.money=1000n;nextRound()');h.el('bet').value='1001';await h.run('playerRoll(false)');assert.equal(h.run('state.rounds'),1);
h=harness([.99,.2,.2,.4]);h.run('start()');let a=h.run('playerRoll(true)');for(let i=0;i<20&&!h.run('cutResolve');i++)await Promise.resolve();h.el('cutContinue').onclick();await a;assert.equal(h.run('state.suspicion'),50);assert.equal(h.run('state.successes'),1);assert.equal(h.run('state.player.name'),'シゴロ');
h=harness([0]);h.run('start()');a=h.run('playerRoll(true)');for(let i=0;i<20&&!h.run('cutResolve');i++)await Promise.resolve();h.el('cutContinue').onclick();await a;assert.equal(h.run('phase'),'caught');assert.equal(h.run('state.money'),0n);assert.equal(h.run('state.cpu'),null);
h=harness([.1,.3,.6,.1,.3,.6,.1,.3,.6,0,0,0]);h.run('start()');h.el('bet').value='10000';await h.run('playerRoll(false)');await h.run('playerRoll(false)');await h.run('playerRoll(false)');assert.equal(h.run('phase'),'result');assert.equal(h.run('state.pendingEnd'),'bankrupt');assert.equal(h.el('settlement').hidden,false);h.el('next').onclick();assert.equal(h.run('phase'),'bankrupt');assert.equal(h.run('state.money'),0n);
h=harness([.7]);h.run('start();phase="result";state.rounds=1');a=h.el('leave').onclick();assert.match(h.el('cutTag').textContent,/帰宅/);assert.equal(h.el('cutContinue').hidden,true);await h.el('leave').onclick();for(let i=0;i<20&&!h.run('cutResolve');i++)await Promise.resolve();assert.equal(h.el('cutTag').textContent,'帰宅拒否');h.el('cutContinue').onclick();await a;assert.equal(h.run('phase'),'roll');assert.equal(h.run('state.suspicion'),20);assert.equal(h.el('resultButtons').hidden,true);await h.el('leave').onclick();assert.equal(h.run('phase'),'roll');h=harness([.1]);h.run('start();phase="result"');await h.el('leave').onclick();assert.equal(h.run('phase'),'clear');console.log('PASS app normal play, double tap, bet validation, cheat success/caught, 3 rolls, bankruptcy, refused/successful departure')})().catch(e=>{console.error(e);process.exit(1)});

(async()=>{
const h=harness([]),tracks=[];
const actor=()=>({animate(frames,options){tracks.push({frames,options});return {finished:Promise.resolve(),cancel(){}}}});
const seats=Array.from({length:3},()=>({...actor(),querySelector:()=>actor()}));
h.el('dice').querySelectorAll=()=>seats;
for(const faces of [[1,2,3],[4,5,6]]){
tracks.length=0;await h.run('roll('+JSON.stringify(faces)+')');
assert.equal(tracks.length,9);
faces.forEach((n,i)=>{assert.equal(tracks[i*3+1].frames.at(-1).transform,h.run('diePose('+n+','+i+')'));assert.equal(tracks[i*3].frames.at(-1).transform,'translate3d(0,0,0)')});
assert.equal((h.el('dice').innerHTML.match(/class="die-face /g)||[]).length,18);
}
console.log('PASS six-face cube markup, all landing orientations, 3D animation completion');
})().catch(e=>{console.error(e);process.exitCode=1});
// Every possible player/CPU combination: only Hifumi against triple ones wipes out 10,000 on a 1,000 bet.
{
 const roles=[];for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)for(let c=1;c<=6;c++)roles.push(E.role([a,b,c]));
 for(const p of roles)for(const c of roles){
   const x=E.settle(p,c,1000n,10000n);
   const high=Math.max(p.rank,c.rank), low=Math.min(p.rank,c.rank);
   const expected=high===low?0:low===-1?({10:10,9:6,8:4}[high]||2):({10:5,9:3,8:2}[high]||1);
   assert.equal(x.mult,expected);
   assert.equal(x.delta,BigInt(Math.sign(p.rank-c.rank)*expected)*1000n);
   assert.equal(x.money,10000n+x.delta);
   assert.equal(x.money===0n,p.rank===-1&&c.rank===10);
 }
 console.log('PASS 46,656 exact payouts, including Hifumi in both directions');
}
(async()=>{
 const h=harness([0]);h.run('start()');const pending=h.run('playerRoll(true)');
 assert.equal(h.run('state.money'),10000n);
 for(let i=0;i<20&&!h.run('cutResolve');i++)await Promise.resolve();
 assert.equal(h.run('state.money'),10000n); // No confiscation before the reason is displayed.
 h.el('cutContinue').onclick();await pending;
 assert.equal(h.run('state.money'),0n);assert.match(h.run('state.accounting'),/全額没収/);
 const b=harness([.1,.3,.6,.1,.3,.6,.1,.3,.6,0,0,0]);b.run('start()');b.el('bet').value='10000';
 for(let i=0;i<3;i++)await b.run('playerRoll(false)');
 assert.match(b.el('settlementReason').textContent,/50,000/);assert.match(b.el('settlementMath').textContent,/10,000 両 − 10,000 両 ＝ 0 両/);
 await b.el('leave').onclick();assert.equal(b.run('phase'),'result');assert.equal(b.run('state.rounds'),1);
 console.log('PASS confiscation timing, bankruptcy explanation, bankruptcy departure guard');
})().catch(e=>{console.error(e);process.exitCode=1});
// The highest committed stake survives rounds, while unplayed edits stay reversible.
{
 const h=harness([]);h.run('start()');h.el('bet').value='2000';h.el('bet').onchange();h.el('bet').value='500';assert.equal(h.run('readBet()'),true);assert.equal(h.run('state.minBet'),500n);
 h.run('nextRound()');h.el('bet').value='2000';assert.equal(h.run('readBet()'),true);h.run('nextRound()');h.el('bet').value='1000';h.el('bet').onchange();assert.equal(h.el('bet').value,'2000');assert.equal(h.el('quote').textContent,'そんな張りじゃあ、ヒリつかなえなあ');assert.equal(h.run('state.bet'),null);
 h.run('state.money=3000n');h.el('half').onclick();assert.equal(h.el('bet').value,'2000');h.el('bet').value='1999';assert.equal(h.run('readBet()'),false);assert.equal(h.run('state.minBet'),2000n);
 h.run('state.money=1500n;nextRound()');assert.equal(h.run('phase'),'insufficient');assert.equal(h.run('state.money'),1500n);h.run('start()');assert.equal(h.run('state.minBet'),1n);
 console.log('PASS stake floor: commitment, manual/half refusal, roll guard, insufficient funds, restart');
}
{
 const game=harness([]);game.run('start()');game.el('bet').value='２０００';
 assert.equal(game.run('readBet()'),true);
 assert.match(game.el('exposure').textContent,/最低掛け金 2,000 両/);
 console.log('PASS normalized stake and committed minimum');
}
(async()=>{
 assert(E.spills(()=>.00999));assert(!E.spills(()=>.01));
 for(const player of [true,false]){
  const h=harness([0,0,0,0,0,0]);h.run('start();let checks='+JSON.stringify(player?[true]:[false,true])+';Engine.spills=()=>checks.shift()');
  await Promise.all([h.el('bowl').onclick(),h.el('bowl').onclick()]);
  assert.equal(h.run('state.money'),player?9000n:11000n);
  assert.equal(h.run('state.rounds'),1);
  assert.equal(h.run(player?'state.player.spill':'state.cpu.spill'),true);
 }
 const g=harness([]);g.run('start()');g.el('loaded').onclick();assert(g.run('armed'));assert.equal(g.run('state.bet'),null);g.el('loaded').onclick();assert(!g.run('armed'));
 console.log('PASS 1% spill threshold, both sides, single payout, toggle and double tap');
})().catch(e=>{console.error(e);process.exitCode=1});

(async()=>{
 for(const [dice,m] of [[[4,5,6],4],[[2,2,2],6],[[1,1,1],10]]){
   for(const reverse of [false,true]){
    const h=harness((reverse?[1,2,3,...dice]:[...dice,1,2,3]).map(n=>(n-.5)/6));
    h.run('start()');assert.match(h.el('exposure').textContent,/10,000 両（10倍）/);
    await h.run('playerRoll(false)');
    assert(h.el('settlementReason').textContent.includes('ヒフミ 2倍 ＝ '+m+'倍'));
    assert.equal(h.run('state.money'),BigInt(10000+(reverse?-1:1)*1000*m));
   }
 }
 assert.equal(r([1,2,3]).rank,-1);
 assert.equal(E.settle(r([1,2,3]),r([4,5,6]),5000n,9000n).delta,-9000n);
 console.log('PASS 4x/6x/10x receipts, exposure, capped payout');
})().catch(e=>{console.error(e);process.exitCode=1});
