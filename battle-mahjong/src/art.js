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
  const ring = (radius, color, weight, dash = "") =>
    `<circle r="${radius}" fill="none" stroke="${color}" stroke-width="${weight}" stroke-dasharray="${dash || "none"}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${r / 8})">
    <circle cy=".6" r="8" fill="#e5d5b8"/>
    <circle r="7.7" fill="${c}"/>${ring(5.7, "#fff1ca", .85)}
    ${ring(4.45, "#f3deab", 1.8, "1 2.4")}
    <circle r="2.7" fill="#f8edd5"/><circle r="1.65" fill="${c}"/></g>`;
}
function bamboo(x, y, color, height) {
  return `<g transform="translate(${x} ${y}) scale(1 ${height / 12})">
    <path d="M-2.4 -6 Q0 -7.2 2.4 -6 L1.8 -1.3 L2.6 .2 L1.8 1.6 L2.2 6 Q0 7 -2.2 6 L-1.8 1.5 L-2.5 .1 L-1.8 -1.2Z" fill="${color}"/>
    <path d="M-.8 -5 L-.7 -2 M-.8 2 L-.7 5 M-2 .2 L2 -.3" fill="none" stroke="#c7ddbb" stroke-width=".85"/></g>`;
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
            n === 1 ? 16 : n < 6 ? 7.2 : 5.45,
            aka ? red : n === 1 ? green : n === 5 && i === 2 ? red : n === 3 ? [green,red,blue][i] : n === 6 && i < 2 ? green : blue,
          ),
        )
        .join("") + (n === 1 ? pip(20, 26, 8, red) : "");
  else if (t === 18)
    body = `<g stroke-linejoin="round"><path d="M14 34 4 48 15 43 23 32" fill="#114d3b"/><path d="M12 37 7 43 17 38" fill="#b4904d"/>
      <path d="M8 32Q9 24 17 18Q16 10 22 6Q30 4 30 13L36 15 29 17Q30 28 21 35Q13 40 8 32Z" fill="#1c6852" stroke="#124536"/>
      <path d="M21 8Q29 6 28 13L24 16 19 15Z" fill="#ad332a"/><circle cx="26" cy="11" r="1.3" fill="#fff4d8"/>
      <path d="M26 19Q25 31 15 35L9 32Q14 23 26 19Z" fill="#24465d"/>
      <path d="M12 31 23 22 M14 32 23 25 M16 32 21 28" fill="none" stroke="#e1c685" stroke-width="1"/>
      <path d="m19 35 1 6 4 1m-9-5-1 5-4 1" fill="none" stroke="#97763a" stroke-width="1.6"/></g>`;
  else if (t < 27)
    body = layouts[n-1].map(([x,y],i) =>
      bamboo(x, y, aka || (n === 7 && i < 3) ? red : green, n <= 4 ? 18 : n < 8 ? 13 : 10)).join("");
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
