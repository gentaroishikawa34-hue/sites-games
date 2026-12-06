const T = require("./tiles"),
  H = require("./hand"),
  A = require("./attack");
const names = ["味方A", "敵A", "味方B", "敵B"];
const stat = () => ({
  damage: 0,
  partial: 0,
  winDamage: 0,
  max: 0,
  attacks: 0,
  wins: 0,
  reach: 0,
  guards: 0,
  yaku: {},
});
function start() {
  return deal({
    version: 1,
    round: 0,
    hp: [50000, 50000],
    stats: names.map(stat),
  });
}
function deal(s) {
  let d = T.deck();
  Object.assign(s, {
    ps: names.map(T.blank),
    wall: d,
    dead: d.splice(-14),
    turn: s.round % 4,
    kans: 0,
    called: false,
    log: [],
    rob: null,
    pending: false,
    rinshan: false,
    reason: "",
    event: null,
    answers: {},
  });
  for (let i = 0; i < 13; i++) for (let p of s.ps) p.hand.push(d.pop());
  draw(s, s.turn);
  return s;
}
function end(s, msg) {
  s.phase = s.hp.includes(0) ? "result" : "end";
  s.reason = msg;
}
function draw(s, i, kan = false) {
  if (!s.wall.length) {
    end(s, "流局・荒牌平局");
    return;
  }
  const p = s.ps[i];
  s.turn = i;
  s.phase = "turn";
  s.rinshan = kan;
  p.ban = [];
  if (!p.riichi) p.furiten = false;
  if (kan) {
    p.draw = s.dead[s.kans - 1];
    s.dead[s.kans - 1] = s.wall.shift();
  } else p.draw = s.wall.pop();
  p.hand.push(p.draw);
}
function damage(s, i, value, name, kind, ids = []) {
  let st = s.stats[i];
  st.damage += value;
  st.max = Math.max(st.max, value);
  st.attacks += +(value > 0);
  st[kind === "win" ? "winDamage" : "partial"] += value;
  st.yaku[name] = (st.yaku[name] || 0) + 1;
  s.hp[1 - (i % 2)] = Math.max(0, s.hp[1 - (i % 2)] - value);
  let event = { i, name, value, ids, kind, serial: (s.serial || 0) + 1 };
  s.serial = event.serial;
  s.event = event;
  s.log.unshift(event);
}
function attack(s, n) {
  if (s.phase !== "turn") return false;
  let i = s.turn,
    p = s.ps[i],
    a = A.options(s, i)[n];
  if (!a) return false;
  for (let g of a.groups)
    if (!p.locks.includes(g) && !p.melds.includes(g)) p.locks.push(g);
  p.used.push(a.name);
  damage(
    s,
    i,
    a.damage,
    a.name,
    "partial",
    a.groups.flatMap((g) => g.ids),
  );
  if (s.hp.includes(0)) end(s, a.name);
  return true;
}
function discards(p) {
  return T.free(p).filter(
    (id) => (!p.riichi || id === p.draw) && !p.ban.includes(T.type(id)),
  );
}
function riichis(s) {
  const p = s.ps[s.turn];
  if (
    p.riichi ||
    p.melds.some((g) => g.open) ||
    s.wall.length < 4 ||
    p.draw === null
  )
    return [];
  const memo = new Map();
  return discards(p).filter((id) => {
    let t = T.type(id);
    if (!memo.has(t)) {
      let rest = { ...p, hand: p.hand.filter((x) => x !== id) };
      memo.set(t, H.distance(rest) === 0 && H.waits(rest).length > 0);
    }
    return memo.get(t);
  });
}
function discard(s, id, reach = false) {
  if (s.phase !== "turn") return false;
  let p = s.ps[s.turn];
  if (!discards(p).includes(id) || (reach && !riichis(s).includes(id)))
    return false;
  p.hand = p.hand.filter((x) => x !== id);
  p.draw = null;
  p.ban = [];
  p.ippatsu = false;
  p.river.push({ id, reach, called: false });
  s.pending = reach;
  s.last = id;
  s.phase = "claim";
  s.answers = {};
  return true;
}
function koptions(s) {
  let p = s.ps[s.turn];
  if (!s.wall.length || s.kans >= 4 || p.draw === null) return [];
  let out = [];
  for (let t of T.types) {
    const free = T.free(p).filter((i) => T.type(i) === t),
      lock = p.locks.find((g) => g.kind === "trip" && T.type(g.ids[0]) === t);
    const ids = [...(lock?.ids || []), ...free];
    if (ids.length === 4) {
      if (p.riichi) {
        if (!ids.includes(p.draw)) continue;
        const before = { ...p, hand: p.hand.filter((i) => i !== p.draw) },
          after = {
            ...p,
            hand: p.hand.filter((i) => !ids.includes(i)),
            locks: p.locks.filter((g) => g !== lock),
            melds: [...p.melds, { kind: "kan", ids, open: false }],
          };
        if (H.waits(before).join() !== H.waits(after).join()) continue;
      }
      out.push({ kind: "closed", ids });
    }
    if (
      !p.riichi &&
      free.length &&
      p.melds.some((g) => g.kind === "trip" && T.type(g.ids[0]) === t)
    )
      out.push({ kind: "add", ids: [free[0]] });
  }
  return out;
}
function declareKan(s, n) {
  if (s.phase !== "turn") return;
  let k = koptions(s)[n];
  if (!k) return;
  s.rob = k;
  s.last = k.ids.includes(s.ps[s.turn].draw) ? s.ps[s.turn].draw : k.ids.at(-1);
  s.answers = {};
  s.phase = "claim";
}
function cancelFirst(s) {
  s.called = true;
  for (let p of s.ps) p.ippatsu = false;
}
function finishKan(s) {
  let i = s.turn,
    p = s.ps[i],
    k = s.rob;
  s.rob = null;
  cancelFirst(s);
  p.hand = p.hand.filter((x) => !k.ids.includes(x));
  if (k.kind === "closed") {
    p.locks = p.locks.filter((g) => !g.ids.some((x) => k.ids.includes(x)));
    p.melds.push({ kind: "kan", open: false, ids: k.ids });
  } else {
    let g = p.melds.find(
      (g) => g.kind === "trip" && T.type(g.ids[0]) === T.type(k.ids[0]),
    );
    g.kind = "kan";
    g.ids.push(...k.ids);
  }
  s.kans++;
  draw(s, i, true);
}
function calls(s, i) {
  if (s.phase !== "claim" || i === s.turn) return [];
  let p = s.ps[i],
    id = s.last,
    t = T.type(id),
    out = [];
  if (H.waits(p).includes(t)) {
    const score = H.score(s, i, id, s.turn);
    if (score) out.push({ kind: "ron", score });
  }
  if (s.rob || p.riichi || !s.wall.length || fourKans(s)) return out;
  const free = T.free(p),
    same = free.filter((x) => T.type(x) === t);
  function meld(kind, ids) {
    const ban = [t];
    if (kind === "seq") {
      let ts = ids.map(T.type);
      if (ts.every((n) => n > t) && t % 9 <= 5) ban.push(t + 3);
      if (ts.every((n) => n < t) && t % 9 >= 3) ban.push(t - 3);
    }
    if (
      kind !== "kan" &&
      !free.some((id) => !ids.includes(id) && !ban.includes(T.type(id)))
    )
      return;
    out.push({ kind, ids, ban });
  }
  if (same.length >= 2) {
    for (let a = 0; a < same.length; a++)
      for (let b = a + 1; b < same.length; b++) {
        let ids = [same[a], same[b]];
        if (
          !out.some(
            (v) =>
              v.kind === "trip" &&
              v.ids.map(T.code).sort().join() === ids.map(T.code).sort().join(),
          )
        )
          meld("trip", ids);
      }
  }
  if (same.length === 3 && s.kans < 4) meld("kan", same);
  if (i === (s.turn + 1) % 4 && t < 27) {
    for (let start = t - 2; start <= t; start++) {
      if (
        start < 0 ||
        Math.floor(start / 9) !== Math.floor(t / 9) ||
        start % 9 > 6
      )
        continue;
      const need = [start, start + 1, start + 2].filter((x) => x !== t);
      const variants = (n) =>
        free
          .filter((x) => T.type(x) === n)
          .filter(
            (x, j, a) => a.findIndex((y) => T.code(y) === T.code(x)) === j,
          );
      for (let a of variants(need[0]))
        for (let b of variants(need[1])) meld("seq", [a, b]);
    }
  }
  return out;
}
function fourKans(s) {
  return (
    s.kans === 4 &&
    s.ps.filter((p) => p.melds.some((g) => g.kind === "kan")).length > 1
  );
}
function win(s, ws, src) {
  for (let [i, r] of ws) {
    let st = s.stats[i],
      guard = src !== null && src % 2 === i % 2;
    st.wins++;
    if (guard) st.guards++;
    for (let h of r.hupai) st.yaku[h.name] = (st.yaku[h.name] || 0) + 1;
    damage(
      s,
      i,
      guard ? 0 : r.defen,
      guard ? "味方ロン" : src === null ? "ツモ" : "ロン",
      "win",
    );
    s.event.score = r;
  }
  end(
    s,
    ws
      .map(
        ([i]) =>
          names[i] +
          " " +
          (src === null ? "ツモ" : src % 2 === i % 2 ? "味方ロン" : "ロン"),
      )
      .join(" ／ "),
  );
}
function tsumo(s) {
  if (s.phase !== "turn") return;
  let r = H.score(s, s.turn, s.ps[s.turn].draw);
  if (r) win(s, [[s.turn, r]], null);
}
function resolve(s) {
  if (s.phase !== "claim") return;
  let src = s.turn,
    ordered = [1, 2, 3].map((d) => (src + d) % 4);
  if (ordered.some((i) => !(i in s.answers))) return;
  const choices = ordered.map((i) => [i, s.answers[i]]),
    rs = choices
      .filter(([, a]) => a?.kind === "ron")
      .map(([i, a]) => [i, a.score]);
  if (rs.length === 3) {
    end(s, "途中流局・三家和");
    return;
  }
  if (rs.length) {
    win(s, rs, src);
    return;
  }
  if (s.rob) {
    finishKan(s);
    return;
  }
  if (s.pending) {
    let p = s.ps[src];
    p.riichi = !s.called && p.river.length === 1 ? 2 : 1;
    p.ippatsu = true;
    s.stats[src].reach++;
    damage(s, src, 1000, "リーチ", "partial");
    s.pending = false;
    if (s.hp.includes(0)) {
      end(s, "リーチ攻撃");
      return;
    }
  }
  if (s.ps.every((p) => p.riichi) || fourKans(s)) {
    end(s, "途中流局・" + (fourKans(s) ? "四開槓" : "四家立直"));
    return;
  }
  const claim = choices
    .filter(([, a]) => a)
    .sort((a, b) => +(a[1].kind === "seq") - +(b[1].kind === "seq"))[0];
  if (claim) {
    const [i, a] = claim,
      p = s.ps[i];
    p.hand = p.hand.filter((x) => !a.ids.includes(x));
    p.melds.push({
      kind: a.kind,
      ids: [...a.ids, s.last],
      open: true,
      called: s.last,
      dir: T.dir(src, i),
    });
    s.ps[src].river.at(-1).called = true;
    cancelFirst(s);
    s.turn = i;
    p.draw = null;
    p.ban = a.ban;
    s.rinshan = false;
    s.phase = "turn";
    if (a.kind === "kan") {
      s.kans++;
      draw(s, i, true);
    }
    return;
  }
  if (
    !s.called &&
    s.ps.every(
      (p) => p.river.length === 1 && T.type(p.river[0].id) === T.type(s.last),
    ) &&
    T.type(s.last) >= 27 &&
    T.type(s.last) <= 30
  ) {
    end(s, "途中流局・四風連打");
    return;
  }
  draw(s, (src + 1) % 4);
}
function reply(s, i, n) {
  if (s.phase !== "claim" || i === s.turn || i in s.answers) return;
  let choices = calls(s, i);
  if (n !== -1 && !choices[n]) return;
  if (choices.some((x) => x.kind === "ron") && choices[n]?.kind !== "ron")
    s.ps[i].furiten = true;
  s.answers[i] = choices[n] || null;
  resolve(s);
}
function nine(s) {
  let p = s.ps[s.turn];
  return (
    !s.called &&
    !p.river.length &&
    p.draw !== null &&
    new Set(p.hand.map(T.type).filter((t) => t >= 27 || [0, 8].includes(t % 9)))
      .size >= 9
  );
}
module.exports = {
  names,
  start,
  deal,
  draw,
  damage,
  attack,
  discards,
  riichis,
  discard,
  koptions,
  declareKan,
  calls,
  reply,
  resolve,
  tsumo,
  win,
  nine,
  end,
};
