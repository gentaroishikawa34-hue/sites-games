const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  E = require("../src/engine"),
  T = require("../src/tiles"),
  H = require("../src/hand"),
  A = require("../src/attack"),
  AI = require("../src/ai"),
  U = require("../src/tutorial");
function ids(ts) {
  let c = {};
  return ts.map((t) => t * 4 + ((c[t] = (c[t] || 0) + 1) - 1));
}
function all(s) {
  return [
    ...s.wall,
    ...s.dead,
    ...s.ps.flatMap((p) => [
      ...p.hand,
      ...p.melds.flatMap((g) => g.ids),
      ...p.river.filter((r) => !r.called).map((r) => r.id),
    ]),
  ];
}
function inventory(s) {
  assert.equal(all(s).length, 136);
  assert.equal(new Set(all(s)).size, 136);
}
function pass(s) {
  for (let i = 0; i < 4 && s.phase === "claim"; i++)
    if (i !== s.turn) E.reply(s, i, -1);
}
test("牌山・対局再開・打牌順", () => {
  let s = E.start();
  inventory(s);
  assert.equal(s.wall.length, 69);
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s);
  E.discard(s, s.ps[0].draw);
  pass(s);
  assert.equal(s.turn, 1);
  inventory(s);
});
test("全練習の牌保存", () => {
  for (let n = 0; n < 10; n++) inventory(U.setup(n));
});
test("白の固定・再攻撃不可・門前・局跨ぎHP", () => {
  let s = U.setup(3);
  let i = A.options(s, 0).findIndex((a) => a.name === "役牌・白");
  assert(E.attack(s, i));
  assert.equal(s.hp[1], 48500);
  let g = s.ps[0].locks[0];
  assert(!E.discard(s, g.ids[0]));
  assert(!A.options(s, 0).some((a) => a.name === "役牌・白"));
  assert(!s.ps[0].melds.length);
  s.round++;
  E.deal(s);
  assert.equal(s.hp[1], 48500);
  assert.equal(s.ps[0].used.length, 0);
});
test("大三元と既存固定面子", () => {
  let s = U.setup(5);
  let n = A.options(s, 0).findIndex((a) => a.name === "大三元");
  assert(E.attack(s, n));
  assert.equal(s.hp[1], 2000);
  assert.equal(s.ps[0].locks.length, 3);
  assert(!H.accepts(s.ps[0], ["z555", "z666", "z77", "z777-!"]));
});
test("リーチ成立後のみ千点", () => {
  let s = U.setup(6),
    id = s.ps[0].draw;
  assert(E.riichis(s).includes(id));
  E.discard(s, id, true);
  assert.equal(s.hp[1], 50000);
  pass(s);
  assert.equal(s.hp[1], 49000);
  assert(s.ps[0].riichi);
});
test("味方ロンとフリテン", () => {
  let s = U.setup(8);
  assert(E.calls(s, 0).some((c) => c.kind === "ron"));
  let ss = structuredClone(s);
  E.reply(ss, 0, -1);
  assert(ss.ps[0].furiten);
  s.ps[0].river.push({ id: s.last });
  assert(!E.calls(s, 0).some((c) => c.kind === "ron"));
  s.ps[0].river = [];
  E.reply(s, 0, 0);
  assert.equal(s.phase, "end");
  assert.deepEqual(s.hp, [50000, 50000]);
});
test("通常和了・親子の点数・途中攻撃加算", () => {
  let s = U.setup(7);
  let res = H.score(s, 0, s.ps[0].draw);
  assert(res.hupai.length);
  assert.equal(res.fu, 30);
  E.damage(s, 0, 1000, "途中", "partial");
  E.tsumo(s);
  assert.equal(s.hp[1], 49000 - res.defen);
  assert.equal(A.points(2, true), 2900);
  assert.equal(A.points(4, false), 7700);
});
test("国士無双", () => {
  let s = U.setup(7),
    p = s.ps[0];
  p.hand = ids([0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33, 33]);
  p.draw = p.hand.at(-1);
  assert.equal(H.score(s, 0, p.draw).defen, 48000);
});
test("ポンとチーの向き・手番と所有権", () => {
  let s = U.setup(2);
  E.discard(s, s.ps[0].draw);
  assert(!E.calls(s, 2).some((x) => x.kind === "seq"));
  let j = E.calls(s, 2).findIndex((x) => x.kind === "trip");
  E.reply(s, 2, j);
  pass(s);
  assert.equal(s.turn, 2);
  assert.equal(s.ps[2].melds.length, 1);
  inventory(s);
});
test("暗槓・嶺上・ドラ", () => {
  let s = U.setup(3),
    p = s.ps[0];
  p.hand = ids([0, 0, 0, 0, 2, 3, 4, 9, 10, 11, 18, 19, 20, 31]);
  p.draw = p.hand.at(-1);
  let r = s.dead[0],
    w = s.wall.length;
  E.declareKan(s, 0);
  pass(s);
  assert.equal(p.draw, r);
  assert.equal(s.wall.length, w - 1);
  assert.equal(s.dead.length, 14);
  assert.equal(H.indicators(s).length, 2);
  assert(!p.melds[0].open);
});
test("CPU情報境界", () => {
  let s = E.start(),
    v = AI.view(s, 1);
  assert(!("wall" in v));
  assert(!("hand" in v.ps[0]));
  assert(!("draw" in v.ps[2]));
  assert.equal(v.ps[3].hand.length, 13);
});
test("勝利・回復なし", () => {
  let s = U.setup(9);
  E.attack(
    s,
    A.options(s, 0).findIndex((a) => a.name === "役牌・白"),
  );
  assert.equal(s.phase, "result");
  assert.deepEqual(s.hp, [50000, 0]);
});
test("ダブロンと宣言牌ロン", () => {
  let s = U.setup(8);
  s.turn = 1;
  s.answers = { 3: null };
  s.ps[2] = structuredClone(s.ps[0]);
  s.pending = true;
  for (let i of [0, 2])
    E.reply(
      s,
      i,
      E.calls(s, i).findIndex((a) => a.kind === "ron"),
    );
  assert.equal(s.phase, "end");
  assert.equal(s.stats[0].wins + s.stats[2].wins, 2);
  assert.equal(s.hp[0], 50000);
  assert.equal(s.stats[1].reach, 0);
});
test("荒牌流局", () => {
  let s = E.start();
  s.wall = [];
  E.discard(s, s.ps[0].draw);
  pass(s);
  assert.match(s.reason, /荒牌/);
  assert.deepEqual(s.hp, [50000, 50000]);
});
test("途中攻撃の全種類・食い下がり・連風", () => {
  let s = U.setup(3),
    p = s.ps[0];
  function check(ts, name, han, melds = []) {
    p.hand = ids(ts);
    p.locks = [];
    p.melds = melds;
    p.used = [];
    p.draw = p.hand.at(-1);
    const a = A.options(s, 0).find((a) => a.name === name);
    assert(a, name);
    assert.equal(a.han, han);
    assert.equal(
      new Set(a.groups.flatMap((g) => g.ids)).size,
      a.groups.flatMap((g) => g.ids).length,
    );
  }
  check([27, 27, 27, 1], "役牌・東", 2);
  check([0, 0, 1, 1, 2, 2, 3], "一盃口", 1);
  check([0, 1, 2, 9, 10, 11, 18, 19, 20, 8], "三色同順", 2);
  check([0, 1, 2, 3, 4, 5, 6, 7, 8, 21], "一気通貫", 2);
  check([1, 1, 1, 10, 10, 10, 19, 19, 19, 3], "三色同刻", 2);
  check([1, 1, 1, 10, 10, 10, 19, 19, 19, 3], "三暗刻", 2);
  check([31, 31, 31, 32, 32, 32, 33, 33, 1], "小三元", 4);
  check([27, 27, 27, 28, 28, 28, 29, 29, 29, 30, 30, 4], "小四喜", 13);
  check([27, 27, 27, 28, 28, 28, 29, 29, 29, 30, 30, 30, 4], "大四喜", 13);
  check([3, 4, 5, 6, 7, 8, 21], "一気通貫", 1, [
    { kind: "seq", ids: [0, 4, 8], called: 0, open: true, dir: "-" },
  ]);
  check(
    [31, 32],
    "三槓子",
    2,
    [0, 9, 18].map((t) => ({
      kind: "kan",
      open: false,
      ids: [0, 1, 2, 3].map((k) => t * 4 + k),
    })),
  );
});
test("同一牌を使い回す順子は攻撃できない", () => {
  let s = U.setup(3);
  s.ps[0].hand = ids([0, 1, 2, 2, 3]);
  assert(!A.options(s, 0).some((a) => a.name === "一盃口"));
});
test("副露のみで成立する三刻子は三暗刻の対象外", () => {
  let s = U.setup(3),
    p = s.ps[0];
  p.hand = ids([9, 9, 9, 18, 18, 18, 23]);
  p.melds = [{ kind: "trip", ids: [0, 1, 2], called: 2, dir: "-", open: true }];
  assert(!A.options(s, 0).some((a) => a.name === "三暗刻"));
});
test("チーよりポン優先", () => {
  let s = E.start();
  s.turn = 0;
  s.phase = "claim";
  s.last = 8;
  s.ps[0].river = [{ id: 8 }];
  s.ps[1].hand = ids([0, 1, 9, 11, 14, 16, 18, 20, 22, 25, 27, 29, 31]);
  s.ps[2].hand = [9, 10, ...ids([3, 7, 9, 11, 13, 15, 18, 22, 27, 28, 29])];
  E.reply(
    s,
    1,
    E.calls(s, 1).findIndex((c) => c.kind === "seq"),
  );
  E.reply(
    s,
    2,
    E.calls(s, 2).findIndex((c) => c.kind === "trip"),
  );
  E.reply(s, 3, -1);
  assert.equal(s.turn, 2);
});
