const T = require("./tiles");
const red = "#a72d2a",
  green = "#166347",
  blue = "#223f64",
  kanji = "一二三四五六七八九";
function text(x, y, size, color, word) {
  return (
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-size="' +
    size +
    '" fill="' +
    color +
    '" text-anchor="middle" font-family="serif" font-weight="bold">' +
    word +
    "</text>"
  );
}
function pip(x, y, r, c) {
  return (
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    r +
    '" fill="none" stroke="' +
    c +
    '" stroke-width="2.4"/><circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    r * 0.43 +
    '" fill="' +
    c +
    '"/>'
  );
}
const layouts = [
  [[20, 26]],
  [
    [20, 16],
    [20, 36],
  ],
  [
    [11, 12],
    [20, 26],
    [29, 40],
  ],
  [
    [12, 15],
    [28, 15],
    [12, 37],
    [28, 37],
  ],
  [
    [10, 12],
    [30, 12],
    [20, 26],
    [10, 40],
    [30, 40],
  ],
  [
    [12, 12],
    [28, 12],
    [12, 26],
    [28, 26],
    [12, 40],
    [28, 40],
  ],
  [
    [10, 10],
    [20, 17],
    [30, 24],
    [12, 32],
    [28, 32],
    [12, 44],
    [28, 44],
  ],
  [
    [12, 9],
    [28, 9],
    [12, 20],
    [28, 20],
    [12, 32],
    [28, 32],
    [12, 44],
    [28, 44],
  ],
  Array.from({ length: 9 }, (_, i) => [
    9 + (i % 3) * 11,
    12 + Math.floor(i / 3) * 14,
  ]),
];
function svg(id) {
  const t = T.type(id),
    n = (t % 9) + 1,
    aka = T.code(id)[1] === "0";
  let body = "";
  if (t < 9)
    body =
      text(20, 26, 26, aka ? red : blue, kanji[n - 1]) +
      text(20, 46, 20, red, "萬");
  else if (t < 18)
    body =
      layouts[n - 1]
        .map(([x, y], i) =>
          pip(
            x,
            y,
            n === 1 ? 13 : n < 6 ? 5.6 : 4.1,
            aka ? red : [green, blue, red][(Math.floor(i / 3) + n) % 3],
          ),
        )
        .join("") + (n === 1 ? pip(20, 26, 7, red) : "");
  else if (t === 18)
    body =
      '<path d="M9 36 Q4 24 17 20 Q16 10 23 8 Q29 7 27 14 L34 16 L27 18 Q30 35 15 36 L6 44 L9 31 M16 35 L17 43 M20 34 L23 41" fill="#197150" stroke="#134637" stroke-width="2"/><circle cx="24" cy="12" r="1.5" fill="#fff"/><path d="M9 30L22 21L16 31Z" fill="#c49c4e"/>';
  else if (t < 27)
    body = layouts[n - 1]
      .map(([x, y], i) => {
        let c = aka ? red : i % 3 === 2 ? blue : green;
        return (
          '<path d="M' +
          x +
          " " +
          (y - 4) +
          'v8 m-2 -7h4 m-4 3h4 m-4 4h4" stroke="' +
          c +
          '" fill="none" stroke-width="2.6" stroke-linecap="round"/>'
        );
      })
      .join("");
  else if (t === 31)
    body =
      '<rect x="7" y="8" width="26" height="36" rx="2" fill="none" stroke="#466186" stroke-width="2"/><rect x="10" y="11" width="20" height="30" rx="1" fill="none" stroke="#8b9bb0"/>';
  else
    body = text(
      20,
      39,
      33,
      t === 33 ? red : t === 32 ? green : blue,
      T.name(t),
    );
  return '<svg viewBox="0 0 40 52" aria-hidden="true">' + body + "</svg>";
}
exports.tile = (id, classes = "", attrs = "") =>
  '<button class="tile ' +
  classes +
  '" aria-label="' +
  (T.code(id)[1] === "0" ? "赤" : "") +
  T.name(T.type(id)) +
  '" ' +
  attrs +
  ">" +
  svg(id) +
  "</button>";
exports.svg = svg;
