const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  E = require("../src/engine"),
  T = require("../src/tiles"),
  H = require("../src/hand"),
  A = require("../src/attack"),
  AI = require("../src/ai");
test("実牌山で両チームを操作し、局更新から対戦決着まで進行する", () => {
  let s = E.start(),
    steps = 0;
  while (s.phase !== "result" && steps++ < 16000) {
    const prior = s.hp.slice();
    if (s.phase === "end") {
      s.round++;
      E.deal(s);
    } else if (s.phase === "claim") {
      let i = [0, 1, 2, 3].find((i) => i !== s.turn && !(i in s.answers));
      let c = E.calls(s, i);
      E.reply(s, i, AI.chooseCall(AI.view(s, i), i, c, "速攻型"));
    } else {
      let p = s.ps[s.turn],
        i = s.turn;
      if (H.score(s, i, p.draw)) E.tsumo(s);
      else if (A.options(s, i).length) E.attack(s, 0);
      else if (E.koptions(s).length) E.declareKan(s, 0);
      else {
        let rows = AI.rank(AI.view(s, i), i, 0, "速攻型");
        assert(rows[0]);
        let id = rows[0].id;
        assert(E.discard(s, id, E.riichis(s).includes(id)));
      }
    }
    let all = [
      ...s.wall,
      ...s.dead,
      ...s.ps.flatMap((p) => [
        ...p.hand,
        ...p.melds.flatMap((g) => g.ids),
        ...p.river.filter((r) => !r.called).map((r) => r.id),
      ]),
    ];
    assert.equal(all.length, 136);
    assert.equal(new Set(all).size, 136);
    assert(s.hp.every((h, i) => h <= prior[i]));
  }
  assert.equal(s.phase, "result");
});
