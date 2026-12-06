const E = require("./engine"),
  T = require("./tiles");
const lessons = [
  [
    "ツモと打牌",
    "右端がツモ牌です。牌を一度タップして選び、もう一度タップして打牌します。",
    "discard",
  ],
  [
    "味方Bの手番",
    "今度は下段の味方Bが操作対象です。手牌を選んで打牌しましょう。",
    "discard",
  ],
  [
    "味方に白を送る",
    "味方Bには白が2枚あります。味方Aから白を捨て、味方Bでポンしてください。",
    "supply",
  ],
  [
    "白で先制攻撃",
    "「役攻撃」から役牌・白を選んでください。親の1翻は1,500ダメージです。",
    "attack",
  ],
  [
    "公開固定を確認",
    "金枠の白3枚は固定済みです。残りの牌から1枚を選んで打牌してください。",
    "discard",
  ],
  [
    "大三元に発展",
    "すでに攻撃した白・發の暗刻に中の暗刻が加わりました。役攻撃から大三元を選びます。",
    "big",
  ],
  [
    "リーチ攻撃",
    "リーチを選び、西を切って宣言します。宣言牌が通ると1,000ダメージが入ります。",
    "reach",
  ],
  [
    "ツモ和了",
    "完成した手です。「ツモ」で和了し、役とダメージを確認してください。",
    "tsumo",
  ],
  [
    "味方ロンで守る",
    "味方Bの打牌で味方Aが和了できます。「ロン」でダメージを受けずに局を終えましょう。",
    "ron",
  ],
  [
    "最後の一撃",
    "敵の残りは1,000点。役牌・白で攻撃し、勝利を決めてください。",
    "finish",
  ],
];
function setup(n) {
  const s = E.start(),
    t = n === 1 ? 2 : 0;
  s.tutorial = n;
  s.turn = t;
  s.called = true;
  s.ps = E.names.map(T.blank);
  const pool = T.deck();
  function take(k) {
    let idx = pool.findIndex((id) => T.type(id) === k);
    if (idx < 0) throw Error("練習配牌");
    return pool.splice(idx, 1)[0];
  }
  let hand = [0, 1, 2, 9, 10, 11, 18, 19, 20, 31, 31, 31, 27, 29];
  if (n === 2) hand = [0, 1, 3, 9, 10, 12, 18, 19, 20, 23, 24, 25, 27, 31];
  if (n === 5) hand = [31, 31, 31, 32, 32, 32, 33, 33, 33, 0, 1, 9, 10, 27];
  if (n === 6 || n === 7 || n === 8)
    hand = [0, 1, 2, 9, 10, 11, 18, 19, 20, 24, 25, 26, 31, n === 6 ? 29 : 31];
  s.ps[t].hand = hand.map(take);
  s.ps[t].draw = s.ps[t].hand.at(-1);
  if (n === 2) s.ps[2].hand = [31, 31].map(take);
  for (let j = 0; j < 4; j++)
    while (s.ps[j].hand.length < 13) s.ps[j].hand.push(pool.pop());
  s.dead = pool.splice(-14);
  s.wall = pool;
  if (n === 4 || n === 5) {
    let p = s.ps[0];
    for (let k of n === 5 ? [31, 32] : [31]) {
      p.locks.push({
        kind: "trip",
        open: false,
        ids: p.hand.filter((id) => T.type(id) === k),
      });
      p.used.push("役牌・" + T.name(k));
    }
  }
  if (n === 8) {
    const id = s.ps[0].hand.pop();
    s.ps[0].draw = null;
    s.turn = 2;
    s.last = id;
    s.ps[2].river.push({ id });
    s.phase = "claim";
    s.answers = { 1: null, 3: null };
  }
  if (n === 9) s.hp[1] = 1000;
  return s;
}
module.exports = { lessons, setup };
