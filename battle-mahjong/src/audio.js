// Original score and cues, synthesized locally. Unlock from a real user gesture.
let ctx, musicBus, effectBus, noise, timer;
let beat = 0;
let effectsOn = true;
function unlock() {
  try {
    if (!ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      ctx = new Context();
      musicBus = ctx.createGain();
      effectBus = ctx.createGain();
      musicBus.connect(ctx.destination);
      effectBus.connect(ctx.destination);
      effectBus.gain.value = effectsOn ? 1 : 0;
      noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .032), ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch { /* Games can still run on devices without audio output. */ }
}
function note(bus, hz, delay, length, level, type = 'sine', endHz = hz) {
  if (!ctx || ctx.state !== 'running' || document.hidden) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(hz, start);
  osc.frequency.exponentialRampToValueAtTime(endHz, start + length);
  env.gain.setValueAtTime(.0001, start);
  env.gain.exponentialRampToValueAtTime(level, start + .003);
  env.gain.exponentialRampToValueAtTime(.0001, start + length);
  osc.connect(env).connect(bus);
  osc.onended = () => { osc.disconnect(); env.disconnect(); };
  osc.start(start);
  osc.stop(start + length);
}
exports.unlock = unlock;
exports.effects = on => {
  effectsOn = on;
  if (effectBus) effectBus.gain.value = on ? 1 : 0;
};
exports.discard = () => {
  if (!ctx || ctx.state !== 'running' || document.hidden || !effectsOn) return;
  const tap = ctx.createBufferSource(), env = ctx.createGain(), filter = ctx.createBiquadFilter();
  tap.buffer = noise;
  filter.type = 'bandpass';
  filter.frequency.value = 2500;
  filter.Q.value = .8;
  env.gain.setValueAtTime(.32, ctx.currentTime);
  env.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .031);
  tap.connect(filter).connect(env).connect(effectBus);
  tap.onended = () => { tap.disconnect(); filter.disconnect(); env.disconnect(); };
  tap.start();
  note(effectBus, 1120, 0, .034, .17, 'triangle', 650);
  note(effectBus, 440, .012, .054, .09, 'sine', 190);
};
exports.ready = () => {
  note(effectBus, 784, 0, .14, .09);
  note(effectBus, 1175, .07, .22, .07);
};
exports.event = e => {
  if (e.kind === 'win') {
    const phrase = !e.value ? [587, 784, 880] : e.name === 'ツモ' ? [392, 523, 659, 784, 1047] : [440, 587, 698, 880];
    phrase.forEach((hz,i) => note(effectBus, hz, i*.085, i === phrase.length-1 ? .65 : .24, .12, 'triangle'));
    note(effectBus, phrase[0]/2, 0, .6, .11);
  } else {
    note(effectBus, 155, 0, .22, .2, 'sine', 58);
    const phrase = e.value >= 7700 ? [523, 784, 1047, 1568] : [587, 880];
    phrase.forEach((hz,i) => note(effectBus, hz, .025+i*.065, .26, .1, 'triangle'));
  }
};
// Eight bars of pentatonic plucked melody, bass and soft drum, in half-beat steps.
const melody = [
  62,0,69,0,67,0,65,0, 62,0,0,65,67,0,69,0,
  72,0,69,0,67,65,0,0, 60,0,65,0,62,0,0,0,
  65,0,67,69,0,0,72,0, 74,0,72,0,69,0,67,0,
  65,0,62,0,60,0,65,0, 67,69,0,65,62,0,0,0,
];
const bass = [38,41,43,36,41,43,36,38];
const hz = key => 440 * 2 ** ((key-69)/12);
exports.music = on => {
  if (!on) {
    clearInterval(timer); timer = null;
    if (musicBus) musicBus.gain.value = 0;
    return;
  }
  if (timer || !ctx) return;
  musicBus.gain.value = 1;
  function tick() {
    if (ctx.state !== 'running' || document.hidden) return;
    const key = melody[beat], root = bass[Math.floor(beat/8)];
    if (key) {
      note(musicBus, hz(key), 0, .36, .043, 'triangle');
      note(musicBus, hz(key)*2, 0, .12, .014);
    }
    if (beat%4 === 0) note(musicBus, hz(root), 0, .54, .049);
    if (beat%4 === 2) note(musicBus, 115, 0, .12, .042, 'sine', 51);
    beat = (beat+1)%melody.length;
  }
  tick(); timer = setInterval(tick, 305);
};
