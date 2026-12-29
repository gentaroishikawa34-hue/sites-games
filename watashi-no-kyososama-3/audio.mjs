// The score is decoded once and looped by the audio clock. Suspending the context
// keeps the playhead while the game is muted, backgrounded, or in a quiet ending.
const scoreUrl = 'media/meeting-room.mp3';
const accents = {
  tap:    {notes:[523], beat:.035, length:.085, volume:.06},
  up:     {notes:[440,554], beat:.09, length:.24, volume:.09},
  down:   {notes:[330,277], beat:.10, length:.25, volume:.08},
  rare:   {notes:[440,659,740,880], beat:.115, length:.36, volume:.10},
  evolve: {notes:[392,494,659,784], beat:.12, length:.38, volume:.10},
  gift:   {notes:[587,740,880,1175], beat:.14, length:.48, volume:.10},
  crash:  {notes:[185,156,131], beat:.13, length:.37, volume:.09},
  bell:   {notes:[147], beat:0, length:2.4, volume:.18}
};

export function makeAudio({enabled, volume, onError}) {
  let ctx, music, chime, buffer, loading, player, blocked=false;
  let inView=!document.hidden, active=false, scoreAllowed=true, baseVolume=volume;
  const voices=new Set();
  const audible=()=>enabled && inView && active;
  const musicLevel=()=>Math.pow(baseVolume,1.5)*.9;

  function ease(node,value,seconds=.045) {
    const now=ctx.currentTime;
    node.gain.cancelScheduledValues(now);
    node.gain.setTargetAtTime(value,now,seconds);
  }
  function attach() {
    if (ctx) return;
    const Audio=window.AudioContext || window.webkitAudioContext;
    ctx=new Audio();
    music=ctx.createGain(); chime=ctx.createGain();
    music.gain.value=0; chime.gain.value=1;
    music.connect(ctx.destination); chime.connect(ctx.destination);
  }
  function syncScore() {
    if (!ctx) return;
    if (!audible() || !scoreAllowed) { ease(music,0); return; }
    if (!buffer) {
      if (!loading && !blocked) loading=(async()=>{
        try {
          const response=await fetch(scoreUrl);
          if (!response.ok) throw Error('score');
          buffer=await ctx.decodeAudioData(await response.arrayBuffer());
          syncScore();
        } catch { blocked=true; onError('BGMを読み込めませんでした。音を入れ直すと再試行します。'); }
        finally { loading=null; }
      })();
      return;
    }
    if (!player) {
      player=ctx.createBufferSource(); player.buffer=buffer; player.loop=true;
      player.connect(music); player.start();
    }
    ease(music,musicLevel(),.14);
  }
  function wake() {
    if (!audible()) return;
    try {
      attach();
      if (ctx.state!=='running') ctx.resume().then(()=>{if (!audible()) ctx.suspend().catch(()=>{});}).catch(()=>{});
      syncScore();
    } catch { onError('このブラウザでは音を再生できません。'); }
  }
  function rest() {
    if (!ctx) return;
    for (const osc of voices) { try { osc.stop(); } catch {} }
    voices.clear(); ease(music,0); ctx.suspend().catch(()=>{});
  }
  return {
    gesture() { if (!active || (enabled && ctx?.state!=='running')) { active=true; wake(); } },
    setView(visible) { inView=visible; if (visible) wake(); else rest(); },
    setScore(allowed) { if (scoreAllowed!==allowed) { scoreAllowed=allowed; syncScore(); } },
    setEnabled(value) { enabled=value; if (value) { blocked=false; active=true; wake(); } else rest(); },
    setVolume(value) { baseVolume=value; if (ctx) syncScore(); },
    play(kind) {
      if (!audible() || !ctx) return;
      const cue=accents[kind]||accents.tap, now=ctx.currentTime;
      if (['gift','rare','evolve','bell'].includes(kind) && scoreAllowed && player) {
        ease(music,musicLevel()*.32,.045);
        music.gain.setTargetAtTime(musicLevel(),now+.68,.27);
      }
      cue.notes.forEach((frequency,i)=>{
        const t=now+i*cue.beat, osc=ctx.createOscillator(), env=ctx.createGain();
        osc.type=kind==='bell'||kind==='gift'?'sine':'triangle'; osc.frequency.value=frequency;
        env.gain.setValueAtTime(.0001,t); env.gain.exponentialRampToValueAtTime(cue.volume,t+.014);
        env.gain.exponentialRampToValueAtTime(.0001,t+cue.length);
        osc.connect(env); env.connect(chime); osc.start(t); osc.stop(t+cue.length+.015);
        voices.add(osc); osc.onended=()=>{voices.delete(osc);osc.disconnect();env.disconnect();};
      });
    }
  };
}
