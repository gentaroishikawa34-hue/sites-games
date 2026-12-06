const T = require("./tiles");
const points = (h, dealer) =>
  h >= 13
    ? dealer
      ? 48000
      : 32000
    : Math.ceil((Math.min(2000, 30 * 2 ** (h + 2)) * (dealer ? 6 : 4)) / 100) *
      100;
function options(s, seat) {
  const p = s.ps[seat],
    closed = !p.melds.some((g) => g.open),
    free = T.free(p),
    existing = [...p.locks, ...p.melds],
    result = [],
    seen = new Set(),
    wind = 27 + ((seat - (s.round % 4) + 4) % 4),
    field = 27 + (Math.floor(s.round / 4) % 4);
  function add(name, han, req) {
    if (p.used.includes(name)) return;
    function build(n, groups, available) {
      if (n === req.length) {
        let fresh = groups.filter((g) => !existing.includes(g));
        if (
          fresh.filter((g) => g.kind === "pair").length +
            existing.filter((g) => g.kind === "pair").length >
            1 ||
          fresh.filter((g) => g.kind !== "pair").length +
            existing.filter((g) => g.kind !== "pair").length >
            4
        )
          return;
        if (
          !available.some(
            (id) => !p.ban.includes(T.type(id)) && (!p.riichi || id === p.draw),
          )
        )
          return;
        let k =
          name +
          groups
            .map((g) => g.ids.join("."))
            .sort()
            .join("/");
        if (!seen.has(k)) {
          result.push({
            name,
            han,
            damage: points(han, seat === s.round % 4),
            groups,
          });
          seen.add(k);
        }
        return;
      }
      let [kind, t] = req[n];
      for (const g of existing) {
        if (groups.includes(g) || T.type(Math.min(...g.ids)) !== t) continue;
        if (
          (kind === "set" && ["trip", "kan"].includes(g.kind)) ||
          (kind === "dark" && !g.open && ["trip", "kan"].includes(g.kind)) ||
          kind === g.kind
        )
          build(n + 1, [...groups, g], available);
      }
      if (kind === "kan") return;
      const need =
        kind === "seq"
          ? [t, t + 1, t + 2]
          : Array(kind === "pair" ? 2 : 3).fill(t);
      // Equivalent physical copies share the same choice unless a red five is involved.
      function take(j, ids, rest) {
        if (j === need.length) {
          build(
            n + 1,
            [
              ...groups,
              {
                kind: ["set", "dark"].includes(kind) ? "trip" : kind,
                ids,
                open: false,
              },
            ],
            rest,
          );
          return;
        }
        const choices = rest
          .filter(
            (i) =>
              T.type(i) === need[j] &&
              (!(j && need[j] === need[j - 1]) || i > ids.at(-1)),
          )
          .sort((a, b) => a - b);
        for (const id of choices.filter(
          (id, k) => !k || T.code(id) !== T.code(choices[k - 1]),
        )) {
          take(
            j + 1,
            [...ids, id],
            rest.filter((i) => i !== id),
          );
        }
      }
      take(0, [], available);
    }
    build(0, [], free);
  }
  for (let t = 27; t < 34; t++) {
    let h = +(t >= 31) + +(t === wind) + +(t === field);
    if (h) add("役牌・" + T.name(t), h, [["set", t]]);
  }
  for (let n = 0; n < 7; n++) {
    add(
      "三色同順",
      closed ? 2 : 1,
      [0, 9, 18].map((i) => ["seq", i + n]),
    );
    if (closed)
      for (let i of [0, 9, 18])
        add("一盃口", 1, [
          ["seq", n + i],
          ["seq", n + i],
        ]);
  }
  for (let i of [0, 9, 18])
    add(
      "一気通貫",
      closed ? 2 : 1,
      [0, 3, 6].map((n) => ["seq", i + n]),
    );
  for (let n = 0; n < 9; n++)
    add(
      "三色同刻",
      2,
      [0, 9, 18].map((i) => ["set", i + n]),
    );
  for (let [kind, name] of [
    ["dark", "三暗刻"],
    ["kan", "三槓子"],
  ]) {
    const ts = T.types.filter(
      (t) =>
        existing.some(
          (g) =>
            T.type(g.ids[0]) === t &&
            (kind === "kan"
              ? g.kind === "kan"
              : !g.open && ["trip", "kan"].includes(g.kind)),
        ) ||
        (kind === "dark" && free.filter((i) => T.type(i) === t).length >= 3),
    );
    for (let a of ts)
      for (let b of ts.filter((t) => t > a))
        for (let c of ts.filter((t) => t > b))
          add(
            name,
            2,
            [a, b, c].map((t) => [kind, t]),
          );
  }
  for (let [ts, small, big] of [
    [[31, 32, 33], "小三元", "大三元"],
    [[27, 28, 29, 30], "小四喜", "大四喜"],
  ]) {
    add(
      big,
      13,
      ts.map((t) => ["set", t]),
    );
    for (let pair of ts)
      add(
        small,
        small === "小三元" ? 4 : 13,
        ts.map((t) => [t === pair ? "pair" : "set", t]),
      );
  }
  return result.sort((a, b) => b.damage - a.damage);
}
module.exports = { options, points };
