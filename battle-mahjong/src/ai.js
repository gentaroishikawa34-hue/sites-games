const T = require("./tiles"),
  H = require("./hand"),
  E = require("./engine"),
  A = require("./attack");
const styles = ["バランス型", "速攻型", "高打点型", "連携型", "防御型"];
function view(s, i) {
  const team = i % 2;
  return {
    round: s.round,
    turn: s.turn,
    hp: s.hp.slice(),
    remaining: s.wall.length,
    dora: H.indicators(s),
    ps: s.ps.map((p, j) => {
      const pub = {
        locks: p.locks,
        melds: p.melds,
        river: p.river,
        riichi: p.riichi,
      };
      return j % 2 === team ? { ...p } : pub;
    }),
  };
}
function rank(v, i, level = 1, style = styles[0], detail = false) {
  const p = v.ps[i],
    mate = v.ps[(i + 2) % 4],
    known = new Set(v.dora);
  for (const q of v.ps) {
    for (const id of [
      ...(q.hand || []),
      ...q.locks.flatMap((g) => g.ids),
      ...q.melds.flatMap((g) => g.ids),
      ...q.river.map((r) => r.id),
    ])
      known.add(id);
  }
  const seen = Array(34).fill(0);
  for (let id of known) seen[T.type(id)]++;
  const enemy = v.ps.filter((_, j) => j % 2 !== i % 2),
    memo = new Map(),
    suits = [0, 1, 2].map(
      (k) => p.hand.filter((id) => Math.floor(T.type(id) / 9) === k).length,
    ),
    dominant = suits.indexOf(Math.max(...suits));
  const rows = E.discards(p).map((id) => {
    let t = T.type(id);
    if (!memo.has(t)) {
      const rest = { ...p, hand: p.hand.filter((x) => x !== id) },
        d = H.distance(rest);
      memo.set(t, { d, rest });
    }
    return { id, t, ...memo.get(t) };
  });
  const min = Math.min(...rows.map((r) => r.d));
  for (const r of rows) {
    const { id, t, d, rest } = r,
      valuable =
        t >= 31 ||
        t === 27 + ((i - (v.round % 4) + 4) % 4) ||
        t === 27 + (Math.floor(v.round / 4) % 4);
    if ((level > 0 || detail) && d === min && !("effective" in memo.get(t)))
      memo.get(t).effective = H.effective(rest);
    r.effective = memo.get(t).effective || [];
    r.outs = r.effective.reduce((a, t) => a + 4 - seen[t], 0);
    let count = mate.hand.filter((id) => T.type(id) === t).length;
    r.support = count >= 2 && !mate.riichi && (valuable || style === "連携型");
    const safe = enemy.reduce(
      (a, q) =>
        a + (q.riichi && !q.river.some((r) => T.type(r.id) === t) ? 1 : 0),
      0,
    );
    const revealedRisk = enemy.reduce((sum, q) => {
      if (q.river.some((r) => T.type(r.id) === t)) return sum;
      const groups = [...q.locks, ...q.melds];
      const dragonSets = groups.filter(
        (g) => g.kind !== "pair" && T.type(g.ids[0]) >= 31,
      );
      return (
        sum +
        (t >= 31 && dragonSets.length >= 2 ? 80 : groups.length >= 2 ? 8 : 0)
      );
    }, 0);
    const tripletGoal =
      t < 27 &&
      [0, 9, 18].filter(
        (base) =>
          p.hand.filter((x) => T.type(x) === base + (t % 9)).length >= 2,
      ).length >= 2;
    r.value =
      -d * 100 -
      (level > 0 ? revealedRisk : 0) -
      (style === "高打点型" && tripletGoal ? 10 : 0) +
      r.outs * (level === 2 ? 1 : 0.6) +
      (r.support ? (style === "連携型" ? 20 : 5) : 0) -
      safe *
        (level === 2
          ? style === "防御型" || v.hp[i % 2] < 8000
            ? 120
            : 38
          : 10) -
      +(T.code(id)[1] === "0") * 9 -
      +(style === "高打点型" && Math.floor(t / 9) === dominant) * 12 -
      +(valuable && p.hand.filter((x) => T.type(x) === t).length >= 2) * 12 +
      (t >= 27 ? 3 : Math.abs((t % 9) - 4) * 0.6);
  }
  return rows.sort((a, b) => b.value - a.value || a.id - b.id);
}
function chooseCall(v, i, choices, style) {
  let ron = choices.findIndex((c) => c.kind === "ron");
  if (ron >= 0) {
    if (
      v.turn % 2 !== i % 2 ||
      style === "防御型" ||
      v.ps.some((q, j) => j % 2 !== i % 2 && (q.riichi || q.locks.length)) ||
      v.hp[i % 2] <= v.hp[1 - (i % 2)]
    )
      return ron;
  }
  const p = v.ps[i],
    d = H.distance(p);
  let best = -1,
    high = -Infinity;
  choices.forEach((c, k) => {
    if (!c.ids) return;
    const t = T.type(c.ids[0]),
      value =
        t >= 31 ||
        t === 27 + ((i - (v.round % 4) + 4) % 4) ||
        t === 27 + (Math.floor(v.round / 4) % 4);
    const rest = {
      ...p,
      hand: p.hand.filter((x) => !c.ids.includes(x)),
      melds: [
        ...p.melds,
        {
          kind: c.kind,
          ids: [...c.ids, v.ps[v.turn].river.at(-1).id],
          open: true,
        },
      ],
    };
    let after = H.distance(rest);
    let score =
      (d - after) * 10 +
      (value ? 12 : 0) +
      (style === "速攻型" ? 4 : 0) +
      (p.melds.length ? 2 : 0);
    if (score > high && score >= 9) {
      best = k;
      high = score;
    }
  });
  return best;
}
module.exports = { view, rank, chooseCall, styles };
