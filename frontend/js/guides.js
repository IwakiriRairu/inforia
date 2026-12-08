/* Inforia — 問題ごとの「考えるヒント」と、わかりやすい説明図(見本・第1版)
 *
 * ヒント: 答えをそのまま言わずに、用語の成り立ち・身近なたとえ・考える手順を示す。
 * 説明図: 箱と矢印だけの図ではなく、身近なもの(皿・レジの列・電球・スイッチ)や、
 *         具体的な数値で、何が起きているかを見せる。
 * 方針は term-diagrams.js と同じで、AI(Claude)が図の仕様と文を作り、人が確認してから使う。
 * 画像生成AIは使わない(日本語の文字や数値が崩れ、誤った内容を覚えるおそれがあるため)。
 */

const GC = {
  ...DIAGRAM_COLORS,
  sub: "#475569",
  line: "#cbd5e1",
  amber: "#f59e0b",
  amberLight: "#fef3c7",
  blueLight: "#dbeafe",
  tealLight: "#ccfbf1",
  redLight: "#fee2e2",
};

function gText(x, y, text, o = {}) {
  return `<text x="${x}" y="${y}" text-anchor="${o.anchor || "middle"}" font-size="${o.size || 12}" font-weight="${
    o.weight || 700
  }" fill="${o.color || GC.navy}"${o.mono ? ' font-family="ui-monospace, Menlo, monospace"' : ""}>${escapeXml(text)}</text>`;
}

function gSvg(w, h, body) {
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="width:100%; height:auto;" role="img">${body}</svg>`;
}

function gArrowDef(id, color) {
  return `<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${color}"/></marker></defs>`;
}

/* ── 音のデジタル化(標本化・量子化・符号化) ──
 * 実際の波の上で、①測る ②目盛りに合わせる ③0と1で書く、を1枚で見せる。focus: 強調する段階(1〜3、0は全部) */
function figAudioDigitize(focus = 0) {
  const W = 360;
  const H = 300;
  const x = (t) => 74 + t * 42;
  const y = (v) => 178 - v * 30;
  const f = (t) => 2.2 + 1.7 * Math.sin(t * 0.95 + 0.3);
  let d = "";
  for (let t = 0; t <= 6.001; t += 0.1) d += `${d ? "L" : "M"}${x(t).toFixed(1)} ${y(f(t)).toFixed(1)} `;

  const grid = [0, 1, 2, 3, 4]
    .map(
      (v) =>
        `<line x1="58" x2="346" y1="${y(v)}" y2="${y(v)}" stroke="${GC.line}" stroke-dasharray="3 4"/>` +
        gText(50, y(v) + 4, String(v), { size: 11, color: GC.sub, anchor: "end" })
    )
    .join("");

  const samples = [0, 1, 2, 3, 4, 5, 6]
    .map((t) => {
      const v = f(t);
      const q = Math.round(v);
      const bin = q.toString(2).padStart(3, "0");
      return (
        `<line x1="${x(t)}" x2="${x(t)}" y1="${y(0)}" y2="${y(v)}" stroke="${GC.blue}" stroke-width="1.5" stroke-dasharray="2 3" opacity="${
          focus === 0 || focus === 1 ? 1 : 0.45
        }"/>` +
        `<circle cx="${x(t)}" cy="${y(v)}" r="4" fill="#fff" stroke="${GC.blue}" stroke-width="2"/>` +
        (focus === 1 ? "" : `<circle cx="${x(t)}" cy="${y(q)}" r="4.5" fill="${GC.red}"/>`) +
        (focus === 1 || focus === 2 ? "" : gText(x(t), 206, bin, { size: 12, mono: true, color: GC.navy, weight: 800 }))
      );
    })
    .join("");

  const steps = [
    ["①", "一定の間隔で、波の高さを測る", "標本化", GC.blue],
    ["②", "測った値を、いちばん近い目盛りに合わせる", "量子化", GC.red],
    ["③", "目盛りの数を、0と1の並びで書く", "符号化", GC.navy],
  ];
  const legend = steps
    .map(([n, text, name, color], i) => {
      const yy = 232 + i * 22;
      const on = focus === 0 || focus === i + 1;
      return (
        (focus === i + 1 ? `<rect x="8" y="${yy - 15}" width="344" height="21" rx="6" fill="${GC.blueLight}"/>` : "") +
        gText(16, yy, n, { anchor: "start", size: 12, color: on ? color : GC.gray }) +
        gText(34, yy, `${text}(${name})`, { anchor: "start", size: 12, weight: on ? 800 : 600, color: on ? GC.navy : GC.gray })
      );
    })
    .join("");

  return gSvg(
    W,
    H,
    gText(W / 2, 18, "マイクで拾った音(なめらかな波)を、数の並びにする", { size: 12, color: GC.sub }) +
      grid +
      `<path d="${d}" fill="none" stroke="${GC.teal}" stroke-width="3" stroke-linecap="round"/>` +
      samples +
      gText(54, 34, "高さ", { size: 10, color: GC.gray, anchor: "end", weight: 600 }) +
      (focus === 1 || focus === 2 ? "" : gText(8, 210, "0と1", { size: 10, color: GC.gray, anchor: "start", weight: 600 })) +
      legend
  );
}

/* ── スタック:積み重ねた皿 ── */
function figStackPlates() {
  const plate = (cy, label, top) =>
    `<ellipse cx="112" cy="${cy + 6}" rx="86" ry="13" fill="#e2e8f0"/>` +
    `<ellipse cx="112" cy="${cy}" rx="86" ry="13" fill="${top ? GC.tealLight : "#fff"}" stroke="${GC.blue}" stroke-width="2"/>` +
    gText(112, cy + 5, label, { size: 13, weight: 800 });
  return gSvg(
    360,
    230,
    gArrowDef("stk", GC.red) +
      gArrowDef("stk2", GC.blue) +
      gText(180, 18, "たとえると:積み重ねたお皿", { size: 13, color: GC.sub }) +
      `<rect x="22" y="188" width="180" height="10" rx="3" fill="${GC.line}"/>` +
      plate(170, "A(1番目に置いた)", false) +
      plate(140, "B(2番目)", false) +
      plate(110, "C(最後に置いた)", true) +
      `<path d="M204 104 C 232 90, 252 70, 264 52" fill="none" stroke="${GC.red}" stroke-width="2.5" marker-end="url(#stk)"/>` +
      gText(290, 44, "取り出す", { size: 13, color: GC.red }) +
      `<path d="M150 50 L 132 86" fill="none" stroke="${GC.blue}" stroke-width="2.5" marker-end="url(#stk2)"/>` +
      gText(150, 42, "置く", { size: 13, color: GC.blue }) +
      gText(285, 124, "置くのも", { size: 12, color: GC.sub, weight: 600 }) +
      gText(285, 142, "取り出すのも", { size: 12, color: GC.sub, weight: 600 }) +
      gText(285, 160, "いちばん上だけ", { size: 12, color: GC.sub, weight: 600 }) +
      gText(180, 220, "最後に置いたCが、最初に出る(後入れ先出し)", { size: 13, weight: 800 })
  );
}

/* ── キュー:レジの列 ── */
function figQueueLine() {
  const person = (cx, label, first, faded) =>
    `<g opacity="${faded ? 0.55 : 1}"><circle cx="${cx}" cy="92" r="13" fill="${first ? GC.tealLight : "#fff"}" stroke="${GC.blue}" stroke-width="2"/>` +
    `<path d="M${cx - 18} 140 Q ${cx} 104 ${cx + 18} 140 Z" fill="${first ? GC.tealLight : "#fff"}" stroke="${GC.blue}" stroke-width="2"/>` +
    gText(cx, 160, label, { size: 13, weight: 800 }) +
    "</g>";
  return gSvg(
    360,
    220,
    gArrowDef("que", GC.red) +
      gArrowDef("que2", GC.blue) +
      gText(180, 18, "たとえると:お店のレジに並ぶ列", { size: 13, color: GC.sub }) +
      `<rect x="14" y="70" width="58" height="70" rx="8" fill="${GC.amberLight}" stroke="${GC.amber}" stroke-width="2"/>` +
      gText(43, 110, "レジ", { size: 14, weight: 800 }) +
      person(110, "A", true) +
      gText(110, 178, "先に並んだ", { size: 10, color: GC.sub, weight: 600 }) +
      person(160, "B") +
      person(210, "C") +
      person(300, "D", false, true) +
      `<path d="M276 118 L 236 118" stroke="${GC.blue}" stroke-width="2.5" stroke-dasharray="4 3" marker-end="url(#que2)"/>` +
      gText(300, 186, "後ろに並ぶ", { size: 12, color: GC.blue }) +
      `<path d="M92 60 C 80 44, 64 44, 52 58" fill="none" stroke="${GC.red}" stroke-width="2.5" marker-end="url(#que)"/>` +
      gText(100, 44, "先頭から会計", { size: 12, color: GC.red, anchor: "start" }) +
      gText(180, 210, "先に並んだAが、最初に出る(先入れ先出し)", { size: 13, weight: 800 })
  );
}

/* ── 2進数:電球の点灯で数を表す ── */
function figBinaryBulbs(bits = "1011") {
  const n = bits.length;
  const step = 76;
  const x0 = 180 - ((n - 1) * step) / 2;
  const weights = bits.split("").map((_, i) => 2 ** (n - 1 - i));
  const sum = bits.split("").reduce((a, b, i) => a + (b === "1" ? weights[i] : 0), 0);
  const bulbs = bits
    .split("")
    .map((b, i) => {
      const cx = x0 + i * step;
      const on = b === "1";
      const rays = on
        ? [-60, -30, 0, 30, 60]
            .map((deg) => {
              const r = (deg - 90) * (Math.PI / 180);
              return `<line x1="${cx + Math.cos(r) * 27}" y1="${84 + Math.sin(r) * 27}" x2="${cx + Math.cos(r) * 36}" y2="${
                84 + Math.sin(r) * 36
              }" stroke="${GC.amber}" stroke-width="2.5" stroke-linecap="round"/>`;
            })
            .join("")
        : "";
      return (
        gText(cx, 34, String(weights[i]), { size: 15, weight: 800, color: GC.blue }) +
        rays +
        `<circle cx="${cx}" cy="84" r="20" fill="${on ? GC.amberLight : "#f1f5f9"}" stroke="${on ? GC.amber : GC.gray}" stroke-width="2.5"/>` +
        `<rect x="${cx - 9}" y="103" width="18" height="12" rx="2" fill="${GC.gray}"/>` +
        gText(cx, 140, on ? "点灯" : "消灯", { size: 11, color: on ? GC.amber : GC.gray }) +
        gText(cx, 164, b, { size: 20, weight: 800, mono: true })
      );
    })
    .join("");
  const expr = bits
    .split("")
    .map((b, i) => (b === "1" ? weights[i] : null))
    .filter((v) => v !== null)
    .join(" + ");
  return gSvg(
    360,
    232,
    gText(20, 34, "重み", { size: 11, color: GC.gray, anchor: "start", weight: 600 }) +
      bulbs +
      gText(20, 164, "2進数", { size: 11, color: GC.gray, anchor: "start", weight: 600 }) +
      `<rect x="40" y="180" width="280" height="30" rx="8" fill="${GC.blueLight}"/>` +
      gText(180, 200, `点いている電球の重みを足す:${expr} = ${sum}`, { size: 13, weight: 800 }) +
      gText(180, 226, "電球1つ=1ビット。左へ1つ進むごとに、重みが2倍になる", { size: 11, color: GC.sub, weight: 600 })
  );
}

/* ── AND・OR:スイッチと電球の回路 ──
 * kind: "and"(1本の線に並べる)/ "or"(2本の道に分ける)。上下に2つの場面を並べる */
function figSwitchLogic(kind) {
  // letterOnly: 回路の中には文字だけを置く(状態は場面の左下にまとめて書く)
  const sw = (x, y, on, label, letterOnly = false) =>
    `<circle cx="${x}" cy="${y}" r="5" fill="${GC.navy}"/><circle cx="${x + 46}" cy="${y}" r="5" fill="${GC.navy}"/>` +
    (on
      ? `<line x1="${x}" y1="${y}" x2="${x + 46}" y2="${y}" stroke="${on ? GC.blue : GC.navy}" stroke-width="4" stroke-linecap="round"/>`
      : `<line x1="${x}" y1="${y}" x2="${x + 38}" y2="${y - 24}" stroke="${GC.navy}" stroke-width="4" stroke-linecap="round"/>`) +
    (letterOnly
      ? gText(x - 4, y - 9, label, { size: 13, color: on ? GC.blue : GC.gray, weight: 800, anchor: "end" })
      : gText(x + 23, y + 24, `${label}:${on ? "オン" : "オフ"}`, { size: 12, color: on ? GC.blue : GC.gray, weight: 800 }));
  const bulb = (cx, cy, lit) =>
    `<circle cx="${cx}" cy="${cy}" r="18" fill="${lit ? GC.amberLight : "#f1f5f9"}" stroke="${lit ? GC.amber : GC.gray}" stroke-width="3"/>` +
    (lit
      ? [-60, -20, 20, 60]
          .map((deg) => {
            const r = (deg - 90) * (Math.PI / 180);
            return `<line x1="${cx + Math.cos(r) * 24}" y1="${cy + Math.sin(r) * 24}" x2="${cx + Math.cos(r) * 33}" y2="${
              cy + Math.sin(r) * 33
            }" stroke="${GC.amber}" stroke-width="3" stroke-linecap="round"/>`;
          })
          .join("")
      : "");
  const wire = (d) => `<path d="${d}" stroke="${GC.sub}" stroke-width="3" fill="none" stroke-linejoin="round"/>`;

  // 1つの場面(高さ 112)。oy: 上端
  const scene = (oy, a, b) => {
    const lit = kind === "and" ? a && b : a || b;
    const cy = oy + 52;
    let body;
    if (kind === "and") {
      body =
        wire(`M28 ${cy} L60 ${cy} M106 ${cy} L150 ${cy} M196 ${cy} L254 ${cy}`) +
        sw(60, cy, a, "A") +
        sw(150, cy, b, "B") +
        bulb(272, cy, lit);
    } else {
      const t = cy - 16;
      const u = cy + 26;
      body =
        wire(`M28 ${cy} L70 ${cy} M70 ${t} L70 ${u} M70 ${t} L118 ${t} M70 ${u} L118 ${u} M164 ${t} L194 ${t} L194 ${u} L164 ${u} M194 ${cy} L254 ${cy}`) +
        sw(118, t, a, "A", true) +
        sw(118, u, b, "B", true) +
        gText(20, oy + 102, `A:${a ? "オン" : "オフ"} B:${b ? "オン" : "オフ"}`, { size: 12, color: GC.sub, weight: 800, anchor: "start" }) +
        bulb(272, cy, lit);
    }
    return (
      `<rect x="8" y="${oy}" width="344" height="112" rx="12" fill="#fff" stroke="${lit ? GC.amber : GC.line}" stroke-width="${lit ? 2.5 : 1.5}"/>` +
      gText(20, cy - 8, "電気", { size: 10, color: GC.gray, anchor: "start", weight: 600 }) +
      body +
      gText(326, cy + 44, lit ? "点く(1)" : "点かない(0)", { size: 12, color: lit ? GC.amber : GC.gray, weight: 800, anchor: "end" })
    );
  };

  const title = kind === "and" ? "AND(かつ):スイッチを1本の線に並べる" : "OR(または):スイッチを2本の道に分ける";
  const cases = kind === "and" ? [[true, true], [true, false]] : [[true, false], [false, false]];
  const summary = kind === "and" ? "AもBもオンのときだけ、電気が通る" : "どちらか1つでもオンなら、電気が通る";
  return gSvg(
    360,
    300,
    gText(180, 20, title, { size: 13, color: GC.sub }) +
      scene(34, ...cases[0]) +
      scene(156, ...cases[1]) +
      gText(180, 290, summary, { size: 13, weight: 800 })
  );
}

/* ── プログラムの繰り返し:1回ごとの値の変化を表にする ── */
function figTraceTable(title, headers, rows, note, colW = [64, 70, 130, 70]) {
  const x0 = (360 - colW.reduce((a, b) => a + b, 0)) / 2;
  const rowH = 28;
  const top = 34;
  const cellX = (c) => x0 + colW.slice(0, c).reduce((a, b) => a + b, 0);
  const head =
    `<rect x="${x0}" y="${top}" width="${colW.reduce((a, b) => a + b, 0)}" height="${rowH}" rx="6" fill="${GC.navy}"/>` +
    headers.map((h, c) => gText(cellX(c) + colW[c] / 2, top + 19, h, { size: 12, color: "#fff" })).join("");
  const body = rows
    .map((r, i) => {
      const yy = top + rowH * (i + 1);
      const last = i === rows.length - 1;
      return (
        `<rect x="${x0}" y="${yy}" width="${colW.reduce((a, b) => a + b, 0)}" height="${rowH}" fill="${last ? GC.tealLight : i % 2 ? "#f8fafc" : "#fff"}" stroke="${GC.line}"/>` +
        r.map((v, c) => gText(cellX(c) + colW[c] / 2, yy + 19, v, { size: 13, mono: c > 0, weight: c === r.length - 1 ? 800 : 700 })).join("")
      );
    })
    .join("");
  const h = top + rowH * (rows.length + 1) + 44;
  return gSvg(
    360,
    h,
    gText(180, 20, title, { size: 13, color: GC.sub }) + head + body + gText(180, h - 14, note, { size: 13, weight: 800 })
  );
}

/* ── 用語ごとの「考えるヒント」(基本問題。用語名で引く) ──
 * meaning: 用語を見て説明を選ぶ問題用。用語の成り立ちやたとえから、意味を考えさせる
 * concept: 説明を見て用語を選ぶ問題用。用語名は出さずに、考え方の道すじを示す */
const AD_STEPS = "音をデジタルにする3つの段階(①測る → ②目盛りに合わせる → ③0と1で書く)のうち、どの段階の説明かを考えてみよう。";
const TERM_HINTS = {
  標本化: {
    meaning:
      "「標本」は、全体から一部だけを取り出したもの(アンケートの「標本調査」と同じ)。なめらかに続く音の波から、何を一部だけ取り出すのかを考えてみよう。",
    concept: AD_STEPS,
  },
  量子化: {
    meaning:
      "「量」は高さ(大きさ)のこと。測った高さが 2.7 のように中途半端なとき、目盛りに合わせるにはどうする? 定規で長さを測る場面を思い浮かべよう。",
    concept: AD_STEPS,
  },
  符号化: {
    meaning: "「符号」は、決まりに従って置き換えた記号のこと。コンピュータが扱える記号は、何種類だったかを思い出そう。",
    concept: AD_STEPS,
  },
  "A/D変換": {
    meaning: "A は Analog(なめらかに続く量)、D は Digital(とびとびの数)。どちらからどちらへ変えるのかに注目しよう。",
    concept: "なめらかに続く量を「アナログ」、とびとびの数を「デジタル」という。英語の頭文字に注目しよう。",
  },
  スタック: {
    meaning: "英語の stack は「積み重ね」。積み重ねたお皿は、どこに置いて、どこから取り出す?",
    concept: "最後に入れたものが最初に出る。上に積んで、上から取るもの(お皿や本)を思い浮かべよう。英語で「積み重ね」は何と言う?",
  },
  キュー: {
    meaning: "英語の queue は「行列」。お店のレジの列では、だれから会計が始まる?",
    concept: "先に入れたものが先に出る。お店で順番を待つ「行列」を思い浮かべよう。英語で「行列」は何と言う?",
  },
  "2進数": {
    meaning: "10進数は、0〜9の10種類の数字を使い、10ごとに桁が上がる。では「2」進数は、何種類の数字を使うだろう?",
    concept: "0〜9の10種類の数字で表すのが10進数。使う数字が0と1の2種類だけなら、何と呼ぶ?",
  },
  AND演算: {
    meaning: "AND は日本語で「かつ」。「晴れ かつ 休日なら出かける」とき、出かけるのはどんな日?",
    concept: "「晴れ ◯◯ 休日なら出かける」の ◯◯ には、両方そろったときだけ成り立つ言葉が入る。その言葉を英語にすると?",
  },
  OR演算: {
    meaning: "OR は日本語で「または」。「雨 または 雪なら傘を持つ」とき、傘を持つのはどんな日?",
    concept: "「雨 ◯◯ 雪なら傘を持つ」の ◯◯ には、どちらか一方で成り立つ言葉が入る。その言葉を英語にすると?",
  },
};

/* ── 手作り問題の「考えるヒント」(問題IDで引く) ── */
const QUESTION_HINTS = {
  code_p2:
    "まず range(3) が「いくつから、いくつまで」の数を出すかを書き出そう。次に、1回ごとに x がいくつになるかを、表にして追いかけよう。",
};

/* ── 見本の説明図を、用語と問題に結びつける ── */
(function attachGuides() {
  const ad = {
    標本化: [1, "①の段階が標本化:一定の間隔で波の高さを測る"],
    量子化: [2, "②の段階が量子化:測った値を、いちばん近い目盛りに合わせる"],
    符号化: [3, "③の段階が符号化:目盛りの数を0と1の並びで書く"],
    "A/D変換": [0, "A/D変換は ①標本化 → ②量子化 → ③符号化 の順に進む"],
  };
  Object.entries(ad).forEach(([term, [focus, caption]]) => {
    TERM_DIAGRAMS[term] = { svg: figAudioDigitize(focus), caption };
  });
  TERM_DIAGRAMS["スタック"] = { svg: figStackPlates(), caption: "スタックは、積み重ねたお皿と同じ。最後に入れたものが最初に出る" };
  TERM_DIAGRAMS["キュー"] = { svg: figQueueLine(), caption: "キューは、レジの列と同じ。先に入れたものが先に出る" };
  TERM_DIAGRAMS["2進数"] = { svg: figBinaryBulbs("1011"), caption: "2進数の1011は、10進数の11" };
  TERM_DIAGRAMS["AND演算"] = { svg: figSwitchLogic("and"), caption: "ANDは、両方が1(オン)のときだけ1" };
  TERM_DIAGRAMS["OR演算"] = { svg: figSwitchLogic("or"), caption: "ORは、どちらか一方でも1(オン)なら1" };

  const codeP2 = (typeof CODING_QUESTIONS !== "undefined" ? CODING_QUESTIONS.programming : []).find((q) => q.id === "code_p2");
  if (codeP2) {
    codeP2.image = {
      svg: figTraceTable(
        "range(3) は 0, 1, 2 の3つを順に出す",
        ["回", "i", "x = x + i", "x"],
        [
          ["始め", "-", "x = 10", "10"],
          ["1回目", "0", "10 + 0", "10"],
          ["2回目", "1", "10 + 1", "11"],
          ["3回目", "2", "11 + 2", "13"],
        ],
        "最後の x は 13(3は含まれない)"
      ),
      caption: "1回ごとに、i と x の値を表にして追いかける",
    };
  }
})();

/** 問題の「考えるヒント」。用意がなければ null */
function questionHint(q) {
  if (QUESTION_HINTS[q.id]) return QUESTION_HINTS[q.id];
  const h = q.term && TERM_HINTS[q.term];
  if (!h) return null;
  return q.direction === "term" ? h.concept : h.meaning;
}
