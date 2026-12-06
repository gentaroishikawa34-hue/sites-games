let ctx,
  loop,
  index = 0;
function tone(hz, duration, volume) {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
    let osc = ctx.createOscillator(),
      g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = hz;
    g.gain.setValueAtTime(volume, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {}
}
exports.hit = (big) => {
  tone(big ? 95 : 260, 0.2, 0.09);
  setTimeout(() => tone(big ? 190 : 440, 0.15, 0.05), 55);
};
exports.music = (on) => {
  clearInterval(loop);
  if (on) {
    const play = () =>
      tone([196, 294, 330, 392, 294, 247, 220, 294][index++ % 8], 0.7, 0.026);
    play();
    loop = setInterval(play, 700);
  }
};
