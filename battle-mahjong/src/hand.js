const T = require("./tiles"),
  Hand = require("./vendor/shoupai"),
  X = require("./vendor/xiangting"),
  H = require("./vendor/hule"),
  rules = require("./vendor/rule");
const rule = rules({ ダブル役満あり: false, 役満パオあり: false });
function shape(p, ids) {
  let h = new Hand(ids.map(T.code));
  h._fulou = p.melds.map(T.groupCode);
  return h;
}
function countShape(p) {
  const h = shape(p, T.free(p));
  h._fulou.push(...p.locks.filter((g) => g.kind !== "pair").map(T.groupCode));
  return h;
}
function distance(p) {
  const h = countShape(p);
  return p.locks.some((g) => g.kind === "pair")
    ? X.mianzi_all(h, true)
    : X.xiangting(h);
}
function effective(p) {
  const h = countShape(p),
    pair = p.locks.some((g) => g.kind === "pair"),
    f = pair ? (h) => X.mianzi_all(h, true) : X.xiangting;
  return X.tingpai(h, f)
    .map((c) => "mpsz".indexOf(c[0]) * 9 + Number(c[1]) - 1)
    .filter(
      (t) =>
        [...p.hand, ...p.melds.flatMap((g) => g.ids)].filter(
          (i) => T.type(i) === t,
        ).length < 4,
    );
}
function accepts(p, ms) {
  const pool = ms.slice();
  for (const g of p.locks) {
    const code = T.groupCode(g).replace(/0/g, "5");
    const i = pool.indexOf(code);
    if (i < 0) return false;
    pool.splice(i, 1);
  }
  return true;
}
function score(s, seat, id, src = null) {
  const p = s.ps[seat],
    ron = src !== null;
  if (!ron && p.draw === null) return null;
  if (
    ron &&
    (p.furiten ||
      p.river.some((r) => effectiveCached(p).includes(T.type(r.id))))
  )
    return null;
  const h = shape(p, p.hand);
  if (!ron) h._zimo = T.code(id);
  const args = H.hule_param({
    rule,
    zhuangfeng: Math.floor(s.round / 4) % 4,
    menfeng: (seat - (s.round % 4) + 4) % 4,
    lizhi: p.riichi,
    yifa: p.ippatsu,
    lingshang: !ron && s.rinshan,
    qianggang: ron && s.rob?.kind === "add",
    haidi: !s.wall.length && !s.rinshan ? (ron ? 2 : 1) : 0,
    tianhu:
      !ron && !s.called && !p.river.length ? (seat === s.round % 4 ? 1 : 2) : 0,
    baopai: indicators(s).map(T.code),
    fubaopai: p.riichi ? indicators(s, 1).map(T.code) : null,
  });
  const lockedDraw = !ron && p.locks.find((g) => g.ids.includes(id));
  const valid = (ms) => {
    if (!lockedDraw) return accepts(p, ms);
    const marked = ms.find((m) => m.includes("!"));
    if (
      !marked ||
      marked.replace(/_!/, "") !== T.groupCode(lockedDraw).replace(/0/g, "5")
    )
      return false;
    return accepts(
      { ...p, locks: p.locks.filter((g) => g !== lockedDraw) },
      ms.filter((m) => m !== marked),
    );
  };
  args.accept = (ms) =>
    ms.length === 1 && p.locks.length
      ? H.hule_mianzi(h, ron ? T.code(id) + T.dir(src, seat) : null).some(
          (m) => m.length === 5 && valid(m),
        )
      : valid(ms);
  const result = H.hule(h, ron ? T.code(id) + T.dir(src, seat) : null, args);
  if (
    s.rob?.kind === "closed" &&
    !result?.hupai?.some((h) => h.name.includes("国士"))
  )
    return null;
  return result?.defen ? result : null;
}
function indicators(s, offset = 0) {
  return Array.from(
    { length: 1 + s.kans },
    (_, i) => s.dead[4 + 2 * i + offset],
  );
}
const cache = new WeakMap();
function effectiveCached(p) {
  let key =
    p.hand.join() + ":" + JSON.stringify(p.locks) + ":" + p.melds.length;
  let c = cache.get(p);
  if (c?.key === key) return c.v;
  let v = distance(p) === 0 ? effective(p) : [];
  cache.set(p, { key, v });
  return v;
}
exports.distance = distance;
exports.effective = effective;
exports.waits = effectiveCached;
exports.score = score;
exports.indicators = indicators;
exports.accepts = accepts;
