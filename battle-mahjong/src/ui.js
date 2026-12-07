const E = require("./engine"),
  T = require("./tiles"),
  H = require("./hand"),
  A = require("./attack"),
  AI = require("./ai"),
  Art = require("./art"),
  Tut = require("./tutorial"),
  DB = require("./storage"),
  Sound = require("./audio");
const root = document.querySelector("#app"),
  dlg = document.querySelector("dialog"),
  fx = document.querySelector("#fx"),
  num = (n) => n.toLocaleString("ja-JP");
const cfg = Object.assign(
  {
    level: 1,
    style: "バランス型",
    shanten: true,
    outs: false,
    wait: true,
    highlight: true,
    explain: true,
    breakdown: true,
    recommend: false,
    support: false,
    sound: true,
    bgm: true,
    speed: 1,
    think: 450,
    auto: false,
  },
  DB.get("settings", {}),
);
const labels = {
  shanten: "シャンテン数",
  outs: "有効牌",
  wait: "待ち牌",
  highlight: "役攻撃の強調",
  explain: "役の説明",
  breakdown: "点数の内訳",
  recommend: "推奨打牌",
  support: "味方への援護候補",
  sound: "効果音",
  bgm: "BGM",
  auto: "自動ツモ切り",
};
let s = null,
  selected = null,
  ready = false,
  timer,
  fxTimer,
  serial = 0,
  lessonDone = false,
  claimSeat = null,
  attackList = [],
  rows = [],
  storageOK = true;
const btn = (name, action, css = "", disabled = false) =>
  '<button class="' +
  css +
  '" data-a="' +
  action +
  '" ' +
  (disabled ? "disabled" : "") +
  ">" +
  name +
  "</button>";
const tiles = (ids, css = "") =>
  '<span class="tiles ' +
  css +
  '">' +
  ids.map((i) => Art.tile(i, "", 'tabindex="-1"')).join("") +
  "</span>";
function modal(title, body) {
  clearTimeout(timer);
  dlg.innerHTML =
    "<h2>" +
    title +
    "</h2>" +
    body +
    "<footer>" +
    btn("閉じる", "close") +
    "</footer>";
  if (!dlg.open) dlg.showModal();
}
const levelNames = ["初級", "中級", "上級"];
function select(k, opts) {
  return (
    '<select data-c="' +
    k +
    '">' +
    opts
      .map(
        ([v, n]) =>
          '<option value="' +
          v +
          '" ' +
          (cfg[k] == v ? "selected" : "") +
          ">" +
          n +
          "</option>",
      )
      .join("") +
    "</select>"
  );
}
const meaning = {
  一盃口: "同じ順子を2組、門前で揃えます。",
  三色同順: "同じ並びの順子を萬・筒・索で揃えます。",
  一気通貫: "同じ色で123・456・789の順子を揃えます。",
  三色同刻: "同じ数字の刻子を萬・筒・索で揃えます。",
  三暗刻: "鳴かずに揃えた刻子または槓子が3組あります。",
  三槓子: "カンを3組成立させています。",
  小三元: "三元牌の2組を刻子、残りを雀頭にします。",
  大三元: "白・發・中のすべてを刻子または槓子にします。",
  小四喜: "風牌の3組を刻子、残りを雀頭にします。",
  大四喜: "東・南・西・北のすべてを刻子または槓子にします。",
};
function settings() {
  modal(
    "対局設定",
    Object.entries(labels)
      .map(
        ([k, v]) =>
          "<label>" +
          v +
          '<input data-c="' +
          k +
          '" type="checkbox" ' +
          (cfg[k] ? "checked" : "") +
          "></label>",
      )
      .join("") +
      "<label>演出速度" +
      select("speed", [
        [0, "スキップ"],
        [1, "標準"],
        [2, "高速"],
      ]) +
      "</label><label>CPU思考速度" +
      select("think", [
        [650, "ゆっくり"],
        [450, "標準"],
        [80, "高速"],
      ]) +
      "</label>",
  );
}
function head() {
  return (
    '<header class="mast"><span class="brand">BATTLE MAHJONG</span><div class="pair">' +
    (s ? btn("中断", "home") : "") +
    btn("遊び方", "rules") +
    btn("設定", "settings") +
    "</div></header>"
  );
}
const rules =
  "<p>味方A・Bを操作して、敵チームの50,000点を削り切れば勝利です。双方の手牌を見て、牌をタップで選び、再タップか「打牌」で確定します。</p><p>打牌前に「役攻撃」を選ぶと、構成牌を公開して敵にダメージを与えます。金枠の牌は局終了まで固定され、打牌や組み替えはできません。攻撃公開だけなら門前のままです。使った面子は上位役や和了に再利用できます。</p><p>役牌・一盃口は1翻。三色同順・一気通貫は門前2翻／副露1翻。三色同刻・三暗刻・三槓子は2翻。小三元は4翻相当、大三元・小四喜・大四喜は役満です。役牌は種類ごと、他は役ごとに各人1局1回です。</p><p>途中攻撃は30符ロン換算。リーチ成立で1,000点。敵からのロンとツモは通常の和了点が追加ダメージになります。味方ロンは0点で局を終了します。ドラは和了時のみ加算します。</p><p>数え役満・複合役満あり。ダブル役満・包・流し満貫・積み棒・供託・流局罰符なし。カンドラ即乗り、喰い替え禁止。ダブロンあり、三家和は流局。親は毎局交代します。</p>";
function title() {
  clearTimeout(timer);
  s = null;
  fx.innerHTML = "";
  Sound.music(false);
  const saved = DB.get("match", null),
    rec = DB.get("record", { wins: 0, loss: 0, draw: 0, damage: 0 });
  root.innerHTML =
    head() +
    '<section class="title"><div class="heroart">' +
    [32, 33, 31].map((t) => Art.tile(t * 4)).join("") +
    '</div><h1>バトル麻雀</h1><div class="en">BATTLE MAHJONG</div><p class="lead">和了を待つか、今ここで仕掛けるか。</p><div class="startmenu"><div class="levels"><label>難易度 ' +
    select(
      "level",
      levelNames.map((n, i) => [i, n]),
    ) +
    "</label><label>敵の戦術 " +
    select(
      "style",
      AI.styles.map((n) => [n, n]),
    ) +
    "</label></div>" +
    (saved && saved.phase !== "result"
      ? btn("対局を再開", "resume", "primary")
      : "") +
    btn(
      "CPU対戦を開始",
      "start",
      saved && saved.phase !== "result" ? "" : "primary",
    ) +
    '<div class="pair">' +
    btn("練習対局", "tutorial") +
    btn("対戦記録", "record") +
    '</div></div></section><p class="foot">二対二 コンビ打ち　／　各チーム 五万点</p>';
}
function save() {
  if (s && s.tutorial === undefined) storageOK = DB.set("match", s);
}
const announced = new Set();
function playDiscard(id, reach = false) {
  if (!E.discard(s, id, reach)) return false;
  if (cfg.sound) Sound.discard();
  return true;
}
function syncMusic() {
  Sound.music(!!s && cfg.bgm && !document.hidden && s.phase !== "result");
}
function startGame(state) {
  announced.clear();
  s = state;
  serial = s.serial || 0;
  selected = null;
  ready = false;
  lessonDone = false;
  syncMusic();
  refresh();
}
function eventFX() {
  if (!s.event || s.serial === serial) return;
  serial = s.serial;
  let e = s.event;
  if (cfg.sound) Sound.event(e);
  if (cfg.speed) {
    clearTimeout(fxTimer);
    const guard = !e.value;
    const tier = guard ? "guard" : e.value >= 32000 ? "yakuman" : e.value >= 7700 ? "major" : e.value >= 2000 ? "strike" : "light";
    const duration = cfg.speed === 2 ? 440 : tier === "yakuman" ? 1200 : 850;
    const faces = e.ids.slice(0, 12).map(id => '<span class="impact-tile">' + Art.svg(id) + '</span>').join("");
    fx.innerHTML = `<div class="fxbox ${tier} ${e.i % 2 ? "hostile" : "allied"}" style="--duration:${duration}ms">
      <div class="impact-seat">${E.names[e.i]}　${guard ? "防御" : e.kind === "win" ? "和了" : "役攻撃"}</div>
      <strong>${e.name}</strong><small>${guard ? "DEFENSE" : num(e.value) + " DAMAGE"}</small>
      ${faces ? '<div class="impact-hand">'+faces+'</div>' : ''}</div>`;
    fxTimer = setTimeout(() => (fx.innerHTML = ""), duration);
  }
}
function refresh() {
  clearTimeout(timer);
  if (!s) return;
  save();
  eventFX();
  if (s.phase === "result" && s.tutorial === undefined && !s.recorded) {
    let r = DB.get("record", {
      wins: 0,
      loss: 0,
      draw: 0,
      damage: 0,
      yaku: {},
    });
    let key = s.hp[0] === s.hp[1] ? "draw" : s.hp[0] ? "wins" : "loss";
    r[key]++;
    r.damage += s.stats[0].damage + s.stats[2].damage;
    r.yaku ??= {};
    for (let i of [0, 2])
      for (let [y, n] of Object.entries(s.stats[i].yaku))
        r.yaku[y] = (r.yaku[y] || 0) + n;
    DB.set("record", r);
    s.recorded = true;
    save();
  }
  if (s.tutorial !== undefined && !lessonDone) {
    let n = s.tutorial;
    if (
      (n === 6 && s.stats[0].reach) ||
      (n === 2 && s.ps[2].melds.length) ||
      (n === 9 && s.phase === "result")
    )
      complete();
  }
  render();
  if (s.phase === "result") Sound.music(false);
  const fresh = attackList.map(a => s.turn + "/" + a.name).filter(key => !announced.has(key));
  if (fresh.length) {
    fresh.forEach(key => announced.add(key));
    if (cfg.sound && !lessonDone) Sound.ready();
  }
  if (dlg.open || lessonDone || !["turn", "claim"].includes(s.phase)) return;
  if (s.phase === "claim") {
    for (let i = 0; i < 4; i++) {
      if (i === s.turn || i in s.answers) continue;
      const choices = E.calls(s, i);
      if (
        i % 2 === 0 &&
        choices.length &&
        (s.tutorial === undefined ||
          (s.tutorial === 2 && i === 2) ||
          (s.tutorial === 8 && i === 0))
      ) {
        claimSeat = i;
        render();
        return;
      }
      let choice =
        i % 2 ? AI.chooseCall(AI.view(s, i), i, choices, cfg.style) : -1;
      if (s.tutorial !== undefined) choice = -1;
      E.reply(s, i, choice);
      timer = setTimeout(refresh, 0);
      return;
    }
  }
  if (s.phase === "turn" && s.turn % 2) timer = setTimeout(cpu, cfg.think);
  else if (
    s.phase === "turn" &&
    cfg.auto &&
    s.tutorial === undefined &&
    s.ps[s.turn].draw !== null &&
    !attackList.length &&
    !H.score(s, s.turn, s.ps[s.turn].draw) &&
    !ready &&
    !E.koptions(s).length &&
    E.discards(s.ps[s.turn]).includes(s.ps[s.turn].draw)
  )
    timer = setTimeout(() => {
      playDiscard(s.ps[s.turn].draw);
      refresh();
    }, 900);
}
function cpu() {
  if (!s || s.phase !== "turn" || !(s.turn % 2) || dlg.open) return;
  let i = s.turn,
    p = s.ps[i],
    v = AI.view(s, i);
  if (H.score(s, i, p.draw)) {
    E.tsumo(s);
    refresh();
    return;
  }
  let at = A.options(s, i);
  if (at.length) {
    let idx = at.findIndex((a) => {
      let added = a.groups.filter(
        (g) => !p.locks.includes(g) && !p.melds.includes(g),
      );
      return (
        a.damage >= s.hp[0] ||
        cfg.level === 0 ||
        H.distance({ ...p, locks: [...p.locks, ...added] }) <=
          H.distance(p) + (cfg.style === "速攻型" ? 1 : 0)
      );
    });
    if (idx >= 0) {
      E.attack(s, idx);
      refresh();
      return;
    }
  }
  let k = E.koptions(s);
  if (k.length) {
    E.declareKan(s, 0);
    refresh();
    return;
  }
  let ranked = AI.rank(v, i, cfg.level, cfg.style),
    reach = E.riichis(s),
    pick = ranked[0].id;
  playDiscard(pick, reach.includes(pick));
  refresh();
}
function complete() {
  lessonDone = true;
  DB.set(
    "tutorial",
    Math.max(DB.get("tutorial", 0), Math.min(10, s.tutorial + 1)),
  );
}
function guide() {
  if (s.tutorial === undefined) return "";
  let n = s.tutorial;
  return (
    '<div class="guide"><strong>練習 ' +
    (n + 1) +
    " / 10　" +
    Tut.lessons[n][0] +
    "</strong><div>" +
    Tut.lessons[n][1] +
    "</div>" +
    (lessonDone
      ? btn(n === 9 ? "練習を終了" : "次の練習へ", "nextlesson", "primary")
      : "") +
    "</div>"
  );
}
function scoreText(e) {
  let r = e.score;
  if (!r || !cfg.breakdown) return "";
  return (
    "　" +
    r.hupai.map((h) => h.name + " " + h.fanshu).join("・") +
    "　" +
    (r.damanguan ? r.damanguan + "倍役満" : r.fu + "符 " + r.fanshu + "翻")
  );
}
function result() {
  let final = s.phase === "result";
  return (
    '<section class="panel">' +
    (final
      ? "<h1>" +
        (s.hp[0] === s.hp[1] ? "DRAW" : s.hp[0] ? "WIN" : "LOSE") +
        "</h1>"
      : "") +
    "<h2>" +
    s.reason +
    "</h2>" +
    s.log
      .filter((e) => e.kind === "win")
      .map(
        (e) =>
          "<p>" +
          E.names[e.i] +
          " " +
          e.name +
          "　" +
          num(e.value) +
          "点" +
          scoreText(e) +
          "</p>",
      )
      .join("") +
    (final
      ? "<p>対戦局数 " +
        (s.round + 1) +
        "局　／　最終点棒 " +
        s.hp.map(num).join(" 対 ") +
        "</p><table><tr><th>貢献度</th>" +
        E.names.map((n) => "<th>" + n + "</th>").join("") +
        "</tr>" +
        Object.entries({
          damage: "総ダメージ",
          partial: "途中攻撃",
          winDamage: "和了打点",
          max: "最大打点",
          attacks: "攻撃回数",
          wins: "和了回数",
          reach: "リーチ",
          guards: "味方ロン",
        })
          .map(
            ([k, v]) =>
              "<tr><th>" +
              v +
              "</th>" +
              s.stats.map((st) => "<td>" + num(st[k]) + "</td>").join("") +
              "</tr>",
          )
          .join("") +
        "</table><p>成立役　" +
        [...new Set(s.stats.flatMap((st) => Object.keys(st.yaku)))].join("・") +
        "</p>"
      : "") +
    (s.tutorial === undefined
      ? '<div class="pair result-actions">' +
        btn(final ? "再戦する" : "次局へ", final ? "new" : "next", "primary") +
        btn("タイトルへ", "home") +
        "</div>"
      : "") +
    "</section>"
  );
}
function riverBoard() {
  return '<div class="board"><div class="rivers">' +
    [1, 2, 0, 3]
      .map((i) => {
        const q = s.ps[i];
        return (
          '<div class="river ' +
          (i % 2 ? "cpu" : "") +
          '"><div class="label">' +
          E.names[i] +
          "・" +
          "東南西北"[(i - (s.round % 4) + 4) % 4] +
          (q.riichi ? " 立直" : "") +
          (i % 2 ? '<i class="backs" title="非公開手牌"></i>' : "") +
          '</div><div class="tiles mini">' +
          q.river
            .map((r, n) =>
              Art.tile(
                r.id,
                (n < q.river.length - 6 ? "earlier " : "") + (r.called ? "called " : "") + (r.reach ? "reach" : ""),
                'tabindex="-1"',
              ),
            )
            .join("") +
          "</div>" +
          [...q.melds, ...(i % 2 ? q.locks : [])]
            .map(
              (g) =>
                '<div class="label mini">' +
                (q.locks.includes(g) ? "固定" : g.open ? "副露" : "暗槓") +
                tiles(g.ids, "mini") +
                "</div>",
            )
            .join("") +
          "</div>"
        );
      })
      .join("") +
    '</div><div class="turn">' +
    (s.phase === "turn"
      ? E.names[s.turn] + " の打牌"
      : s.phase === "claim"
        ? E.names[s.turn] +
          " の" +
          (s.rob ? "カン宣言" : "打牌") +
          "　" +
          T.name(T.type(s.last))
        : s.reason) +
    "</div></div>";
}
function render() {
  claimSeat = null;
  let human = s.phase === "turn" && s.turn % 2 === 0,
    p = s.ps[s.turn];
  if (s.phase === "claim")
    claimSeat =
      [0, 2].find(
        (i) => i !== s.turn && !(i in s.answers) && E.calls(s, i).length,
      ) ?? null;
  attackList = human ? A.options(s, s.turn) : [];
  rows =
    human && (cfg.recommend || cfg.support || cfg.outs || selected !== null)
      ? AI.rank(AI.view(s, s.turn), s.turn, 1, "連携型", true)
      : [];
  let hud =
    '<div class="hud">' +
    s.hp
      .map(
        (h, k) =>
          '<section class="hp ' +
          (k ? "red" : "") +
          '"><small>' +
          (k ? "敵チーム" : "味方チーム") +
          "</small><strong>" +
          num(h) +
          '</strong><div class="bar"><i style="width:' +
          h / 500 +
          '%"></i></div></section>',
      )
      .join("") +
    "</div>";
  let info =
    '<div class="info"><strong>' +
    "東南西北"[Math.floor(s.round / 4) % 4] +
    ((s.round % 4) + 1) +
    "局</strong><span>親 " +
    E.names[s.round % 4] +
    "</span><span>残り " +
    s.wall.length +
    " 枚</span><span>ドラ表示</span>" +
    tiles(H.indicators(s), "mini") +
    btn("卓の詳細", "table", "table-details") +
    "</div>";
  const board = riverBoard();
  let racks = [0, 2]
    .map((i) => {
      let q = s.ps[i],
        ids = q.hand
          .slice()
          .sort((a, b) => +(a === q.draw) - +(b === q.draw) || a - b),
        active = human && s.turn === i,
        wait = cfg.wait && q.draw === null ? H.waits(q) : [];
      return (
        '<section class="rack ' +
        (active ? "active" : "") +
        '"><h3>' +
        E.names[i] +
        (active ? "　● 操作中" : "") +
        (q.riichi ? "　立直" : "") +
        "　<small>" +
        (cfg.shanten
          ? ["和了形", "聴牌"][H.distance(q) + 1] ||
            H.distance(q) + "シャンテン"
          : "") +
        (wait.length ? "　待ち " + wait.map(T.name).join("・") : "") +
        '</small></h3><div class="tiles hand">' +
        ids
          .map((id) =>
            Art.tile(
              id,
              [
                q.locks.some((g) => g.ids.includes(id)) ? "lock" : "",
                q.draw === id ? "draw" : "",
                active && selected === id ? "sel" : "",
                active && cfg.recommend && rows[0]?.id === id ? "rec" : "",
              ].join(" "),
              active &&
                E.discards(q).includes(id) &&
                (!ready || E.riichis(s).includes(id))
                ? 'data-a="tile-' + id + '"'
                : 'tabindex="-1"',
            ),
          )
          .join("") +
        "</div></section>"
      );
    })
    .join("");
  let actions = "";
  if (human && !lessonDone) {
    actions =
      btn(
        ready ? "リーチ宣言打牌" : "打牌",
        "drop",
        "primary",
        selected === null,
      ) +
      btn(
        "役攻撃" + (attackList.length ? " " + attackList.length : ""),
        "attack",
        cfg.highlight && attackList.length ? "primary" : "",
        !attackList.length,
      ) +
      btn(ready ? "リーチ取消" : "リーチ", "reach", "", !E.riichis(s).length) +
      btn("ツモ", "tsumo", "", !H.score(s, s.turn, p.draw)) +
      btn("カン", "kan", "", !E.koptions(s).length) +
      (E.nine(s) ? btn("九種九牌", "nine") : "");
  }
  if (claimSeat !== null && !lessonDone) {
    let c = E.calls(s, claimSeat);
    actions =
      "<b>" +
      E.names[claimSeat] +
      "</b>" +
      c
        .map((a, n) =>
          btn(
            { ron: "ロン", seq: "チー", trip: "ポン", kan: "カン" }[a.kind] +
              (a.ids
                ? " " + a.ids.map((x) => T.name(T.type(x))).join("")
                : "　" + (claimSeat % 2 === s.turn % 2 ? "防御" : "和了")),
            "call-" + n,
            a.kind === "ron" ? "primary" : "",
          ),
        )
        .join("") +
      btn("スキップ", "pass");
  }
  let row = rows.find((r) => r.id === selected) || rows[0],
    hint =
      human && row
        ? [
            cfg.recommend ? "推奨 " + T.name(T.type(rows[0].id)) : "",
            cfg.outs
              ? "打 " +
                T.name(row.t) +
                " → 有効 " +
                row.effective.map(T.name).join("・") +
                "（見えていない牌 " +
                row.outs +
                "枚）"
              : "",
            cfg.support && rows.some((r) => r.support)
              ? "援護候補 " +
                [
                  ...new Set(
                    rows.filter((r) => r.support).map((r) => T.name(r.t)),
                  ),
                ].join("・")
              : "",
          ]
            .filter(Boolean)
            .join(" ／ ")
        : "";
  root.innerHTML =
    head() +
    hud +
    guide() +
    info +
    (s.phase === "end" || s.phase === "result" ? result() : "") +
    board +
    '<div class="hands">' +
    racks +
    '</div><div class="actions">' +
    actions +
    '</div><div class="hint">' +
    hint +
    "</div>" +
    (!storageOK ? "<p>このブラウザでは対局を保存できません。</p>" : "") +
    '<details class="log"><summary>攻撃履歴　' +
    s.log.length +
    "件" +
    (s.log[0] ? "　直近 " + s.log[0].name + " " + num(s.log[0].value) : "") +
    "</summary>" +
    s.log
      .map(
        (e) =>
          "<div>" +
          E.names[e.i] +
          "　" +
          e.name +
          "　" +
          num(e.value) +
          scoreText(e) +
          "</div>",
      )
      .join("") +
    "</details>";
}
function doAction(a) {
  if (a === "close") {
    dlg.close();
    return;
  }
  if (a === "table" && s) return modal("捨て牌・副露・固定牌", riverBoard());
  if (a === "settings") return settings();
  if (a === "rules") return modal("遊び方", rules);
  if (a === "home") {
    save();
    return title();
  }
  if (a === "record") {
    let r = DB.get("record", { wins: 0, loss: 0, draw: 0, damage: 0 });
    return modal(
      "対戦記録",
      "<p>" +
        r.wins +
        "勝　" +
        r.loss +
        "敗　" +
        r.draw +
        "分</p><p>累計ダメージ　" +
        num(r.damage) +
        "</p><p>" +
        Object.entries(r.yaku || {})
          .map(([k, n]) => k + " ×" + n)
          .join("・") +
        "</p>",
    );
  }
  if (
    a === "start" &&
    DB.get("match", null)?.phase &&
    !["result"].includes(DB.get("match", null).phase)
  )
    return modal(
      "新しい対局を開始",
      "<p>中断中の対局を置き換えます。</p>" +
        btn("新しい対局を開始", "new", "primary"),
    );
  if (a === "start" || a === "new") {
    dlg.close();
    return startGame(E.start());
  }
  if (a === "resume") return startGame(DB.get("match", null));
  if (a === "tutorial") {
    let done = DB.get("tutorial", 0);
    return modal(
      "練習対局",
      Tut.lessons
        .map(([n], i) =>
          btn(
            (done > i ? "✓ " : "") + (i + 1) + "　" + n,
            "lesson-" + i,
            "choice",
          ),
        )
        .join(""),
    );
  }
  if (a.startsWith("lesson-")) {
    dlg.close();
    return startGame(Tut.setup(+a.split("-")[1]));
  }
  if (a === "nextlesson")
    return s.tutorial === 9 ? title() : startGame(Tut.setup(s.tutorial + 1));
  if (a === "next") {
    announced.clear();
    s.round++;
    E.deal(s);
    selected = null;
    ready = false;
    return refresh();
  }
  if (!s || lessonDone) return;
  const n = s.tutorial;
  function prompt() {
    modal("練習の目標", "<p>" + Tut.lessons[n][1] + "</p>");
  }
  if (a.startsWith("tile-")) {
    let id = +a.slice(5);
    if (selected !== id) {
      selected = id;
      render();
      return;
    }
    a = "drop";
  }
  if (a === "drop") {
    if (
      n !== undefined &&
      (![0, 1, 2, 4, 6].includes(n) ||
        (n === 2 && T.type(selected) !== 31) ||
        (n === 6 && (!ready || T.type(selected) !== 29)))
    )
      return prompt();
    if (playDiscard(selected, ready)) {
      selected = null;
      ready = false;
      if ([0, 1, 4].includes(n)) complete();
    }
    return refresh();
  }
  if (a === "reach") {
    if (n !== undefined && n !== 6) return prompt();
    ready = !ready;
    selected = null;
    return render();
  }
  if (a === "attack") {
    if (n !== undefined && ![3, 5, 9].includes(n)) return prompt();
    return modal(
      "役攻撃を選択",
      (cfg.explain
        ? "<p>選んだ構成を公開して固定します。閉じると温存できます。</p>"
        : "") +
        attackList
          .map(
            (v, j) =>
              '<button class="choice" data-a="hit-' +
              j +
              '"><b>' +
              v.name +
              "　" +
              num(v.damage) +
              " 点</b>" +
              (cfg.explain
                ? '<div class="hint">' +
                  (meaning[v.name] ||
                    "三元牌・自風牌・場風牌を3枚以上揃えます。") +
                  "</div>"
                : "") +
              '<span class="tiles mini">' +
              v.groups
                .map(
                  (g) =>
                    g.ids
                      .map((i) =>
                        Art.tile(i)
                          .replace(/^<button /, "<span ")
                          .replace("</button>", "</span>"),
                      )
                      .join("") + " ",
                )
                .join("") +
              "</span></button>",
          )
          .join(""),
    );
  }
  if (a.startsWith("hit-")) {
    let j = +a.slice(4);
    if (
      (n === 5 && attackList[j].name !== "大三元") ||
      ([3, 9].includes(n) && attackList[j].name !== "役牌・白")
    )
      return prompt();
    dlg.close();
    if (E.attack(s, j) && [3, 5].includes(n)) complete();
    selected = null;
    ready = false;
    return refresh();
  }
  if (a === "kan") {
    if (n !== undefined) return prompt();
    return modal(
      "カン",
      E.koptions(s)
        .map((k, j) =>
          btn(
            (k.kind === "closed" ? "暗槓" : "加槓") +
              " " +
              T.name(T.type(k.ids[0])),
            "kong-" + j,
            "choice",
          ),
        )
        .join(""),
    );
  }
  if (a.startsWith("kong-")) {
    dlg.close();
    E.declareKan(s, +a.slice(5));
  }
  if (a === "tsumo") {
    if (n !== undefined && n !== 7) return prompt();
    E.tsumo(s);
    if (n === 7 && s.phase === "end") complete();
  }
  if (a === "nine") {
    if (n !== undefined) return prompt();
    if (E.nine(s)) E.end(s, "途中流局・九種九牌");
  }
  if (a === "pass" || a.startsWith("call-")) {
    let idx = a === "pass" ? -1 : +a.slice(5);
    if (
      (n === 2 && (claimSeat !== 2 || E.calls(s, 2)[idx]?.kind !== "trip")) ||
      (n === 8 && E.calls(s, claimSeat)[idx]?.kind !== "ron")
    )
      return prompt();
    E.reply(s, claimSeat, idx);
    if (n === 8 && s.phase === "end") complete();
  }
  selected = null;
  ready = false;
  refresh();
}
document.addEventListener("click", (ev) => {
  let b = ev.target.closest("[data-a]");
  if (b && !b.disabled) {
    if (cfg.sound || cfg.bgm) Sound.unlock();
    doAction(b.dataset.a);
  }
});
document.addEventListener("change", (ev) => {
  let el = ev.target,
    k = el.dataset.c;
  if (!k) return;
  cfg[k] =
    el.type === "checkbox"
      ? el.checked
      : ["level", "think", "speed"].includes(k)
        ? +el.value
        : el.value;
  DB.set("settings", cfg);
  if (cfg.sound || cfg.bgm) Sound.unlock();
  if (k === "sound") Sound.effects(cfg.sound);
  if (k === "bgm") syncMusic();
});
Sound.effects(cfg.sound);
document.addEventListener("visibilitychange", syncMusic);
dlg.addEventListener("close", () => {
  if (s) refresh();
});
title();
