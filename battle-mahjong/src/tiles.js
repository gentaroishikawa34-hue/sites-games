exports.types = Array.from({ length: 34 }, (_, i) => i);
const type = (exports.type = (id) => Math.floor(id / 4));
const norm = (exports.norm = (t) => "mpsz"[Math.floor(t / 9)] + ((t % 9) + 1));
exports.code = (id) => {
  const c = norm(type(id));
  return id % 4 === 0 && c[1] === "5" && c[0] !== "z" ? c[0] + "0" : c;
};
exports.name = (t) =>
  t < 27 ? (t % 9) + 1 + "萬筒索"[Math.floor(t / 9)] : "東南西北白發中"[t - 27];
exports.deck = () => {
  const a = Array.from({ length: 136 }, (_, i) => i);
  for (let i = 135; i; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
exports.dir = (src, seat) => ["", "+", "=", "-"][(src - seat + 4) % 4];
exports.groupCode = (g) => {
  let ids = g.ids.slice().sort((a, b) => a - b);
  if (g.open && g.kind !== "seq")
    ids = [...ids.filter((i) => i !== g.called), g.called];
  return (
    norm(type(ids[0]))[0] +
    ids
      .map(
        (id) => exports.code(id)[1] + (g.open && id === g.called ? g.dir : ""),
      )
      .join("")
  );
};
exports.free = (p) =>
  p.hand.filter((id) => !p.locks.some((g) => g.ids.includes(id)));
exports.blank = () => ({
  hand: [],
  locks: [],
  melds: [],
  river: [],
  used: [],
  riichi: 0,
  ippatsu: false,
  furiten: false,
  draw: null,
  ban: [],
});
