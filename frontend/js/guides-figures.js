/* Inforia — わかりやすい説明図の部品(guides.js の続き)
 * どの図も、身近なもの(台所・自動販売機・ロッカー・たい焼きなど)か、具体的な数値で見せる。
 * 横幅 360 の SVG。スマホの幅で読める文字の大きさ(11px 以上)にする。
 */

/** 角丸の箱。fill/stroke と、強調(on)を指定 */
function gBox(x, y, w, h, on, o = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 10}" fill="${o.fill || (on ? GC.blueLight : "#fff")}" stroke="${
    o.stroke || (on ? GC.blue : GC.line)
  }" stroke-width="${on ? 2.5 : 1.5}"/>`;
}

function gArrow(x1, y1, x2, y2, id, color = GC.gray, w = 2) {
  return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="${w}" fill="none" marker-end="url(#${id})"/>`;
}

let gIdSeq = 0;
function gId(prefix) {
  gIdSeq += 1;
  return `${prefix}${gIdSeq}`;
}

/* ── 記憶装置と CPU:台所にたとえる ──
 * focus: "aux" | "main" | "cache" | "cpu" | "register" */
function figKitchen(focus) {
  const id = gId("kit");
  const cards = [
    { key: "aux", term: "補助記憶装置", like: "冷蔵庫・棚", note: ["電源を切っても", "残る"] },
    { key: "main", term: "主記憶(メモリ)", like: "作業台", note: ["電源を切ると", "消える"] },
    { key: "cache", term: "キャッシュ", like: "手元の小皿", note: ["よく使うものを", "置いておく"] },
    { key: "cpu", term: "CPU", like: "料理人", note: ["計算して", "指示を出す"] },
  ];
  const w = 82;
  const gap = 8;
  const icon = (key, cx, on) => {
    const c = on ? GC.blue : GC.sub;
    if (key === "aux")
      return `<rect x="${cx - 18}" y="44" width="36" height="52" rx="4" fill="#fff" stroke="${c}" stroke-width="2"/><line x1="${cx - 18}" y1="64" x2="${cx + 18}" y2="64" stroke="${c}" stroke-width="2"/><line x1="${cx + 10}" y1="52" x2="${cx + 10}" y2="58" stroke="${c}" stroke-width="2"/><line x1="${cx + 10}" y1="72" x2="${cx + 10}" y2="82" stroke="${c}" stroke-width="2"/>`;
    if (key === "main")
      return `<rect x="${cx - 30}" y="62" width="60" height="8" rx="2" fill="#fff" stroke="${c}" stroke-width="2"/><line x1="${cx - 24}" y1="70" x2="${cx - 24}" y2="94" stroke="${c}" stroke-width="2"/><line x1="${cx + 24}" y1="70" x2="${cx + 24}" y2="94" stroke="${c}" stroke-width="2"/><rect x="${cx - 18}" y="52" width="14" height="10" rx="2" fill="${GC.amberLight}" stroke="${c}"/><rect x="${cx + 2}" y="54" width="16" height="8" rx="2" fill="${GC.tealLight}" stroke="${c}"/>`;
    if (key === "cache")
      return `<ellipse cx="${cx}" cy="80" rx="24" ry="8" fill="#fff" stroke="${c}" stroke-width="2"/><circle cx="${cx - 6}" cy="74" r="5" fill="${GC.amberLight}" stroke="${c}"/><circle cx="${cx + 6}" cy="74" r="5" fill="${GC.tealLight}" stroke="${c}"/>`;
    return `<path d="M${cx - 14} 50 Q ${cx - 16} 38 ${cx - 4} 40 Q ${cx} 32 ${cx + 6} 40 Q ${cx + 16} 38 ${cx + 14} 50 Z" fill="#fff" stroke="${c}" stroke-width="2"/><circle cx="${cx}" cy="62" r="11" fill="#fff" stroke="${c}" stroke-width="2"/><path d="M${cx - 20} 96 Q ${cx} 70 ${cx + 20} 96 Z" fill="#fff" stroke="${c}" stroke-width="2"/>`;
  };
  const cardSvg = cards
    .map((cd, i) => {
      const x = 4 + i * (w + gap);
      const cx = x + w / 2;
      const on = focus === cd.key || (focus === "register" && cd.key === "cpu");
      return (
        gBox(x, 30, w, 156, on) +
        icon(cd.key, cx, on) +
        gText(cx, 118, cd.term, { size: cd.term.length > 6 ? 10.5 : 12, weight: 800, color: on ? GC.blue : GC.navy }) +
        gText(cx, 138, cd.like, { size: 12, weight: 800, color: GC.amber }) +
        cd.note.map((t, k) => gText(cx, 160 + k * 15, t, { size: 10.5, weight: 700, color: GC.sub })).join("") +
        (i < cards.length - 1 ? gArrow(x + w + 1, 70, x + w + gap - 1, 70, id, GC.gray, 1.5) : "")
      );
    })
    .join("");
  const reg =
    focus === "register"
      ? `<rect x="${4 + (w + gap)}" y="192" width="${3 * w + 2 * gap}" height="24" rx="7" fill="${GC.blueLight}" stroke="${GC.blue}"/>` +
        gText(4 + (w + gap) + (3 * w + 2 * gap) / 2, 209, "レジスタ = 料理人の手の中(CPU の中)", { size: 10.5, weight: 800, color: GC.blue })
      : "";
  return gSvg(
    360,
    262,
    gArrowDef(id, GC.gray) +
      gText(180, 18, "たとえると:台所で料理をする", { size: 13, color: GC.sub }) +
      cardSvg +
      reg +
      `<path d="M30 234 L330 234" stroke="${GC.line}" stroke-width="6" stroke-linecap="round"/>` +
      gText(30, 254, "遅い・たくさん置ける", { size: 10.5, color: GC.sub, anchor: "start", weight: 700 }) +
      gText(330, 254, "速い・少ししか置けない", { size: 10.5, color: GC.sub, anchor: "end", weight: 700 })
  );
}

/* ── 入力装置 → コンピュータ → 出力装置 ── focus: "in" | "out" */
function figInputOutput(focus) {
  const id = gId("io");
  const inOn = focus === "in";
  const outOn = focus === "out";
  const kb = `<rect x="22" y="78" width="78" height="30" rx="5" fill="#fff" stroke="${inOn ? GC.blue : GC.sub}" stroke-width="2"/>${[0, 1, 2, 3, 4, 5]
    .map((k) => `<rect x="${28 + k * 12}" y="84" width="8" height="7" rx="1.5" fill="${inOn ? GC.blueLight : "#e2e8f0"}"/>`)
    .join("")}<rect x="40" y="96" width="44" height="6" rx="1.5" fill="${inOn ? GC.blueLight : "#e2e8f0"}"/>`;
  const pc = `<rect x="140" y="64" width="80" height="56" rx="8" fill="${GC.navy}"/>` + gText(180, 98, "処理", { size: 14, color: "#fff", weight: 800 });
  const mon = `<rect x="262" y="58" width="80" height="54" rx="5" fill="#fff" stroke="${outOn ? GC.blue : GC.sub}" stroke-width="2"/><rect x="268" y="64" width="68" height="40" rx="2" fill="${
    outOn ? GC.blueLight : "#f1f5f9"
  }"/>` + gText(302, 89, "結果", { size: 12, weight: 800, color: outOn ? GC.blue : GC.sub }) + `<rect x="294" y="112" width="16" height="10" fill="${GC.gray}"/>`;
  return gSvg(
    360,
    200,
    gArrowDef(id, GC.blue) +
      gText(180, 22, "データは「入る → 処理される → 出る」の順に流れる", { size: 12.5, color: GC.sub }) +
      (inOn ? gBox(10, 44, 104, 100, true) : "") +
      (outOn ? gBox(250, 44, 104, 100, true) : "") +
      kb +
      pc +
      mon +
      gArrow(104, 92, 134, 92, id, GC.blue, 2.5) +
      gArrow(224, 92, 256, 92, id, GC.blue, 2.5) +
      gText(62, 130, "入力装置", { size: 13, weight: 800, color: inOn ? GC.blue : GC.navy }) +
      gText(180, 140, "コンピュータ", { size: 12, weight: 700, color: GC.sub }) +
      gText(302, 138, "出力装置", { size: 13, weight: 800, color: outOn ? GC.blue : GC.navy }) +
      gText(62, 166, "キーボード・マウス", { size: 10.5, color: GC.sub, weight: 600 }) +
      gText(62, 182, "カメラ・マイク", { size: 10.5, color: GC.sub, weight: 600 }) +
      gText(302, 166, "ディスプレイ", { size: 10.5, color: GC.sub, weight: 600 }) +
      gText(302, 182, "プリンタ・スピーカー", { size: 10.5, color: GC.sub, weight: 600 })
  );
}

/* ── ソフトウェアの層 ── focus: "app" | "middle" | "os" | "driver" | "firm" */
function figSoftwareLayers(focus) {
  const layers = [
    { key: "app", name: "アプリケーションソフトウェア", ex: "地図・ゲーム・文書作成" },
    { key: "middle", name: "ミドルウェア", ex: "データベースの管理 など" },
    { key: "os", name: "OS(基本ソフトウェア)", ex: "Windows・iOS・Android" },
    { key: "driver", name: "デバイスドライバ", ex: "OS が機器を動かすための通訳" },
    { key: "firm", name: "ファームウェア", ex: "機器の中に組み込まれたソフト" },
    { key: "hw", name: "ハードウェア(機械)", ex: "CPU・メモリ・プリンタ" },
  ];
  const rows = layers
    .map((l, i) => {
      const y = 40 + i * 36;
      const on = focus === l.key;
      const isHw = l.key === "hw";
      return (
        `<rect x="10" y="${y}" width="340" height="30" rx="7" fill="${on ? GC.blueLight : isHw ? "#f1f5f9" : "#fff"}" stroke="${on ? GC.blue : GC.line}" stroke-width="${
          on ? 2.5 : 1.5
        }"/>` +
        gText(20, y + 20, l.name, { size: 12, weight: 800, anchor: "start", color: on ? GC.blue : GC.navy }) +
        gText(340, y + 20, l.ex, { size: 10.5, weight: 600, anchor: "end", color: GC.sub })
      );
    })
    .join("");
  return gSvg(
    360,
    276,
    gText(180, 24, "上ほど人(利用者)に近く、下ほど機械に近い", { size: 12.5, color: GC.sub }) + rows + gText(180, 268, "上の層は、すぐ下の層の機能を使って動く", { size: 12, weight: 800 })
  );
}

/* ── 2進数を区切って、8進数・16進数にする ── */
function figBaseGroup(bits, size) {
  const groups = [];
  for (let i = 0; i < bits.length; i += size) groups.push(bits.slice(i, i + size));
  const digits = groups.map((g) => parseInt(g, 2).toString(size === 4 ? 16 : 8).toUpperCase());
  const gw = size === 4 ? 120 : 84;
  const gap = 16;
  const total = groups.length * gw + (groups.length - 1) * gap;
  const x0 = (360 - total) / 2;
  const id = gId("bg");
  const weights = Array.from({ length: size }, (_, k) => 2 ** (size - 1 - k));
  const body = groups
    .map((g, i) => {
      const x = x0 + i * (gw + gap);
      const cx = x + gw / 2;
      const val = parseInt(g, 2);
      const expr = g
        .split("")
        .map((b, k) => (b === "1" ? weights[k] : null))
        .filter((v) => v !== null)
        .join("+");
      return (
        gBox(x, 40, gw, 38, false, { fill: "#f8fafc" }) +
        gText(cx, 66, g.split("").join(" "), { size: 17, weight: 800, mono: true }) +
        gArrow(cx, 82, cx, 108, id, GC.blue, 2) +
        gText(cx, 126, `${expr || "0"} = ${val}`, { size: 11, color: GC.sub, mono: true }) +
        `<circle cx="${cx}" cy="158" r="20" fill="${GC.blueLight}" stroke="${GC.blue}" stroke-width="2"/>` +
        gText(cx, 165, digits[i], { size: 20, weight: 800, mono: true, color: GC.blue })
      );
    })
    .join("");
  const name = size === 4 ? "16進数" : "8進数";
  const extra =
    size === 4
      ? gText(180, 210, "10〜15は数字が足りないので A〜F を使う(A=10 … F=15)", { size: 11, color: GC.sub, weight: 600 })
      : gText(180, 210, "使う数字は 0〜7 の8種類", { size: 11, color: GC.sub, weight: 600 });
  return gSvg(
    360,
    250,
    gArrowDef(id, GC.blue) +
      gText(180, 24, `2進数を右から${size}けたずつ区切ると、${name}の1けたになる`, { size: 12.5, color: GC.sub }) +
      body +
      extra +
      gText(180, 238, `2進数 ${bits} = ${name} ${digits.join("")}`, { size: 13, weight: 800 })
  );
}

/* ── 電球つきの真理値表(XOR・NOT) ── */
function figTruthBulbs(kind) {
  const bulb = (cx, cy, on) =>
    `<circle cx="${cx}" cy="${cy}" r="10" fill="${on ? GC.amberLight : "#f1f5f9"}" stroke="${on ? GC.amber : GC.gray}" stroke-width="2.5"/>` +
    (on ? `<line x1="${cx}" y1="${cy - 14}" x2="${cx}" y2="${cy - 19}" stroke="${GC.amber}" stroke-width="2.5" stroke-linecap="round"/><line x1="${cx + 12}" y1="${cy - 8}" x2="${cx + 16}" y2="${cy - 12}" stroke="${GC.amber}" stroke-width="2.5" stroke-linecap="round"/><line x1="${cx - 12}" y1="${cy - 8}" x2="${cx - 16}" y2="${cy - 12}" stroke="${GC.amber}" stroke-width="2.5" stroke-linecap="round"/>` : "");
  const isXor = kind === "xor";
  const head = isXor ? ["A", "B", "結果"] : ["入力", "結果"];
  const rows = isXor
    ? [
        [0, 0, 0],
        [0, 1, 1],
        [1, 0, 1],
        [1, 1, 0],
      ]
    : [
        [0, 1],
        [1, 0],
      ];
  const colX = isXor ? [70, 140, 250] : [100, 250];
  const rowH = 40;
  const top = 56;
  const headSvg = head.map((h, c) => gText(colX[c], 48, h, { size: 13, weight: 800, color: GC.sub })).join("");
  const body = rows
    .map((r, i) => {
      const y = top + i * rowH;
      const out = r[r.length - 1];
      return (
        `<rect x="30" y="${y}" width="300" height="${rowH - 4}" rx="8" fill="${out ? "#fffbeb" : "#fff"}" stroke="${out ? GC.amber : GC.line}"/>` +
        r
          .slice(0, -1)
          .map((v, c) => gText(colX[c], y + 24, String(v), { size: 17, weight: 800, mono: true, color: v ? GC.blue : GC.gray }))
          .join("") +
        bulb(colX[colX.length - 1] - 22, y + 18, out) +
        gText(colX[colX.length - 1] + 10, y + 24, String(out), { size: 17, weight: 800, mono: true, color: out ? GC.amber : GC.gray })
      );
    })
    .join("");
  const h = top + rows.length * rowH + 50;
  const title = isXor ? "たとえると:階段の照明(1階と2階のスイッチ)" : "NOT:入力を反対にする";
  const note = isXor ? "AとBがちがうときだけ1(点く)" : "1なら0に、0なら1にする";
  return gSvg(360, h, gText(180, 22, title, { size: 12.5, color: GC.sub }) + headSvg + body + gText(180, h - 16, note, { size: 13, weight: 800 }));
}

/* ── 変数:名前のついた箱 ── */
function figVariableBox() {
  const id = gId("vb");
  const box = (x, val, old) =>
    `<path d="M${x} 78 L${x + 20} 62 L${x + 120} 62 L${x + 100} 78 Z" fill="${GC.tealLight}" stroke="${GC.blue}" stroke-width="2"/>` +
    `<rect x="${x}" y="78" width="100" height="70" rx="4" fill="#fff" stroke="${GC.blue}" stroke-width="2"/>` +
    `<rect x="${x + 18}" y="132" width="64" height="22" rx="5" fill="${GC.amberLight}" stroke="${GC.amber}"/>` +
    gText(x + 50, 148, "score", { size: 12, weight: 800, mono: true }) +
    (old ? gText(x + 30, 112, old, { size: 16, weight: 700, mono: true, color: GC.gray }) + `<line x1="${x + 18}" y1="106" x2="${x + 42}" y2="106" stroke="${GC.red}" stroke-width="2.5"/>` : "") +
    gText(x + (old ? 70 : 50), 114, val, { size: 22, weight: 800, mono: true, color: GC.blue });
  return gSvg(
    360,
    232,
    gArrowDef(id, GC.blue) +
      gText(180, 22, "たとえると:名前のラベルをはった箱", { size: 13, color: GC.sub }) +
      gText(80, 48, "score = 80", { size: 13, weight: 800, mono: true }) +
      box(30, "80") +
      gArrow(150, 106, 194, 106, id, GC.blue, 2.5) +
      gText(280, 48, "score = 95", { size: 13, weight: 800, mono: true }) +
      box(230, "95", "80") +
      gText(180, 190, "名前(score)で、中身を取り出せる", { size: 12.5, weight: 800 }) +
      gText(180, 214, "新しく入れると、前の中身(80)は上書きされる", { size: 12, color: GC.sub, weight: 700 })
  );
}

/* ── 番号つきのロッカー(配列・リスト・文字列) ──
 * o: { title, name, values, index (番号の配列), highlight (番号の配列), marks (各セルの下の印), note, sub } */
function figCells(o) {
  const n = o.values.length;
  const cw = Math.min(o.values.some((v) => String(v).length > 2) ? 76 : 60, Math.floor(330 / n));
  const total = cw * n;
  const x0 = (360 - total) / 2;
  const hl = new Set(o.highlight || []);
  const top = o.name ? 52 : 40;
  const cells = o.values
    .map((v, i) => {
      const x = x0 + i * cw;
      const on = hl.has(i);
      return (
        `<rect x="${x + 2}" y="${top}" width="${cw - 4}" height="50" rx="6" fill="${on ? GC.blueLight : "#fff"}" stroke="${on ? GC.blue : GC.sub}" stroke-width="${on ? 2.5 : 1.5}"/>` +
        (String(v).length <= 2 ? `<circle cx="${x + cw - 9}" cy="${top + 25}" r="2" fill="${GC.gray}"/>` : "") +
        gText(x + cw / 2, top + 32, String(v), { size: String(v).length > 2 ? 13 : 17, weight: 800, mono: true, color: on ? GC.blue : GC.navy }) +
        (o.index ? gText(x + cw / 2, top + 72, String(o.index[i]), { size: 12, weight: 800, mono: true, color: on ? GC.blue : GC.sub }) : "") +
        (o.marks && o.marks[i] ? gText(x + cw / 2, top + (o.index ? 96 : 76), o.marks[i], { size: 14, weight: 800, color: o.marks[i] === "○" ? GC.green : GC.gray }) : "")
      );
    })
    .join("");
  const label = o.name ? gText(x0, 44, o.name, { size: 12, weight: 800, anchor: "start", mono: true, color: GC.sub }) : "";
  const idxLabel = o.index && o.indexLabel ? gText(x0 - 6, top + 72, o.indexLabel, { size: 10, weight: 700, anchor: "end", color: GC.gray }) : "";
  const h = top + (o.marks ? (o.index ? 140 : 120) : o.index ? 116 : 96) + (o.sub ? 20 : 0);
  return gSvg(
    360,
    h,
    gText(180, 22, o.title, { size: 12.5, color: GC.sub }) +
      label +
      cells +
      idxLabel +
      gText(180, h - (o.sub ? 34 : 14), o.note, { size: 13, weight: 800 }) +
      (o.sub ? gText(180, h - 12, o.sub, { size: 11.5, weight: 700, color: GC.sub }) : "")
  );
}

/* ── 連想配列:名前(キー)で引く ── */
function figKeyValue() {
  const id = gId("kv");
  const rows = [
    ["りんご", "120"],
    ["みかん", "80"],
    ["ぶどう", "300"],
  ];
  const body = rows
    .map(([k, v], i) => {
      const y = 50 + i * 40;
      const on = k === "みかん";
      return (
        gBox(40, y, 110, 32, on, { rx: 7 }) +
        gText(95, y + 21, k, { size: 14, weight: 800, color: on ? GC.blue : GC.navy }) +
        gArrow(156, y + 16, 196, y + 16, id, on ? GC.blue : GC.gray, 2) +
        gBox(202, y, 110, 32, on, { rx: 7 }) +
        gText(257, y + 21, `${v}円`, { size: 14, weight: 800, mono: true, color: on ? GC.blue : GC.navy })
      );
    })
    .join("");
  return gSvg(
    360,
    232,
    gArrowDef(id, GC.blue) +
      gText(180, 22, "たとえると:値段表(名前で値段を調べる)", { size: 13, color: GC.sub }) +
      gText(95, 42, "キー(名前)", { size: 11, color: GC.sub }) +
      gText(257, 42, "値", { size: 11, color: GC.sub }) +
      body +
      gText(180, 196, 'price["みかん"] → 80', { size: 14, weight: 800, mono: true, color: GC.blue }) +
      gText(180, 220, "番号ではなく、名前(キー)で取り出す", { size: 12.5, weight: 800 })
  );
}

/* ── 関数:自動販売機のように、入れて・処理して・返す ──
 * focus: "all" | "arg" | "ret" */
function figFunctionMachine(o = {}) {
  const id = gId("fn");
  const args = o.args || ["4", "6"];
  const name = o.name || "add";
  const body = o.body || "a + b";
  const out = o.out || "10";
  const focus = o.focus || "all";
  const argOn = focus === "arg";
  const retOn = focus === "ret";
  const argSvg = args
    .map((a, i) => {
      const y = 70 + i * 44;
      return gBox(14, y, 56, 34, argOn, { rx: 8 }) + gText(42, y + 23, a, { size: 17, weight: 800, mono: true, color: argOn ? GC.blue : GC.navy }) + gArrow(74, y + 17, 112, y + 17, id, argOn ? GC.blue : GC.gray, 2);
    })
    .join("");
  return gSvg(
    360,
    250,
    gArrowDef(id, GC.blue) +
      gText(180, 22, "たとえると:自動販売機(入れる → 中で処理 → 出てくる)", { size: 12, color: GC.sub }) +
      gText(42, 58, "引数", { size: 12.5, weight: 800, color: argOn ? GC.blue : GC.sub }) +
      argSvg +
      `<rect x="118" y="50" width="124" height="130" rx="12" fill="${GC.navy}"/>` +
      `<rect x="130" y="62" width="100" height="30" rx="6" fill="#1e3a8a"/>` +
      gText(180, 82, `${name}(a, b)`, { size: 13, weight: 800, color: "#fff", mono: true }) +
      gText(180, 120, "return", { size: 11, weight: 700, color: "#93c5fd", mono: true }) +
      gText(180, 142, body, { size: 15, weight: 800, color: "#fff", mono: true }) +
      `<rect x="150" y="158" width="60" height="12" rx="3" fill="#1e3a8a"/>` +
      gText(180, 196, "関数", { size: 12.5, weight: 800, color: GC.sub }) +
      gArrow(246, 115, 282, 115, id, retOn ? GC.blue : GC.gray, 2) +
      gBox(288, 96, 60, 38, retOn, { rx: 8 }) +
      gText(318, 121, out, { size: 18, weight: 800, mono: true, color: retOn ? GC.blue : GC.navy }) +
      gText(318, 86, "戻り値", { size: 12.5, weight: 800, color: retOn ? GC.blue : GC.sub }) +
      gText(180, 236, `${name}(${args.join(", ")}) → ${out}`, { size: 14, weight: 800, mono: true })
  );
}

/* ── スコープ:家全体と部屋 ── focus: "global" | "local" | "scope" */
function figScope(focus) {
  const gOn = focus === "global";
  const lOn = focus === "local";
  return gSvg(
    360,
    262,
    gText(180, 20, "たとえると:家全体(プログラム)と、部屋(関数)", { size: 12.5, color: GC.sub }) +
      `<rect x="10" y="32" width="340" height="190" rx="14" fill="${gOn ? "#eff6ff" : "#f8fafc"}" stroke="${gOn ? GC.blue : GC.sub}" stroke-width="${gOn ? 2.5 : 1.5}"/>` +
      gText(24, 54, "プログラム全体", { size: 12, weight: 800, anchor: "start", color: GC.sub }) +
      `<rect x="24" y="64" width="128" height="40" rx="8" fill="#fff" stroke="${gOn ? GC.blue : GC.line}" stroke-width="2"/>` +
      gText(88, 82, "total", { size: 14, weight: 800, mono: true, color: gOn ? GC.blue : GC.navy }) +
      gText(88, 98, "大域変数", { size: 10.5, weight: 700, color: GC.sub }) +
      `<rect x="168" y="64" width="168" height="144" rx="12" fill="${lOn ? GC.blueLight : "#fff"}" stroke="${lOn ? GC.blue : GC.sub}" stroke-width="${lOn ? 2.5 : 1.5}"/>` +
      gText(180, 86, "関数 calc の中", { size: 12, weight: 800, anchor: "start", color: GC.sub }) +
      `<rect x="200" y="96" width="104" height="40" rx="8" fill="#fff" stroke="${lOn ? GC.blue : GC.line}" stroke-width="2"/>` +
      gText(252, 114, "x", { size: 14, weight: 800, mono: true, color: lOn ? GC.blue : GC.navy }) +
      gText(252, 130, "局所変数", { size: 10.5, weight: 700, color: GC.sub }) +
      gText(252, 164, "中では total も x も", { size: 11, weight: 700, color: GC.sub }) +
      gText(252, 182, "使える ○", { size: 11.5, weight: 800, color: GC.green }) +
      gText(88, 150, "外から x は", { size: 11, weight: 700, color: GC.sub }) +
      gText(88, 168, "使えない ×", { size: 11.5, weight: 800, color: GC.red }) +
      gText(180, 248, "変数が使える範囲(スコープ)は、作った場所で決まる", { size: 12.5, weight: 800 })
  );
}

/* ── 条件分岐:ひし形で道が分かれる ──
 * o: { cond, check, yes, no, taken: true/false/null, title, note } */
function figBranch(o) {
  const id = gId("br");
  const yesOn = o.taken === true;
  const noOn = o.taken === false;
  const dim = (on) => (o.taken === null || o.taken === undefined ? GC.navy : on ? GC.blue : GC.gray);
  return gSvg(
    360,
    o.check ? 276 : 252,
    gArrowDef(id, GC.blue) +
      gArrowDef(id + "g", GC.gray) +
      gText(180, 20, o.title, { size: 12.5, color: GC.sub }) +
      `<path d="M180 36 L292 84 L180 132 L68 84 Z" fill="${GC.amberLight}" stroke="${GC.amber}" stroke-width="2.5"/>` +
      gText(180, 90, o.cond, { size: o.cond.length > 12 ? 12 : 14, weight: 800, mono: /[=<>%]/.test(o.cond) }) +
      `<path d="M68 84 L40 84 L40 160" stroke="${dim(yesOn)}" stroke-width="${yesOn ? 3 : 2}" fill="none" marker-end="url(#${yesOn || o.taken == null ? id : id + "g"})"/>` +
      `<path d="M292 84 L320 84 L320 160" stroke="${dim(noOn)}" stroke-width="${noOn ? 3 : 2}" fill="none" marker-end="url(#${noOn || o.taken == null ? id : id + "g"})"/>` +
      gText(54, 74, "はい", { size: 12, weight: 800, color: dim(yesOn) }) +
      gText(306, 74, "いいえ", { size: 12, weight: 800, color: dim(noOn) }) +
      gBox(4, 166, 150, 44, yesOn, { rx: 10, fill: yesOn ? GC.blueLight : "#fff" }) +
      gText(79, 194, o.yes, { size: 13, weight: 800, color: dim(yesOn) }) +
      gBox(206, 166, 150, 44, noOn, { rx: 10, fill: noOn ? GC.blueLight : "#fff" }) +
      gText(281, 194, o.no, { size: 13, weight: 800, color: dim(noOn) }) +
      (o.check ? `<rect x="40" y="222" width="280" height="26" rx="8" fill="#f1f5f9"/>` + gText(180, 240, o.check, { size: 12.5, weight: 800, mono: true }) : "") +
      gText(180, o.check ? 268 : 240, o.note, { size: 12.5, weight: 800 })
  );
}

/* ── for 文と while 文 ── focus: "for" | "while" | "both" */
function figLoopCompare(focus) {
  const fOn = focus === "for";
  const wOn = focus === "while";
  const panel = (x, on, title, sub, lines) =>
    gBox(x, 36, 166, 196, on, { fill: on ? "#eff6ff" : "#fff" }) +
    gText(x + 83, 60, title, { size: 14, weight: 800, color: on ? GC.blue : GC.navy, mono: true }) +
    gText(x + 83, 80, sub, { size: 11, weight: 700, color: GC.sub }) +
    lines.map((l, i) => gText(x + 14, 108 + i * 22, l[0], { size: 12, weight: l[1] ? 800 : 600, anchor: "start", color: l[2] || GC.navy })).join("");
  const check = "✓";
  return gSvg(
    360,
    262,
    gText(180, 22, "どちらも「同じことを何回もする」ための文", { size: 12.5, color: GC.sub }) +
      panel(8, fOn, "for 文", "回数が決まっている", [
        ["例:腕立てを3回する", true],
        [`1回目 ${check}`, false, GC.green],
        [`2回目 ${check}`, false, GC.green],
        [`3回目 ${check}`, false, GC.green],
        ["→ 3回で終わり", true],
      ]) +
      panel(186, wOn, "while 文", "条件が成り立つ間", [
        ["例:宿題が残っている間", true],
        ["  1問解く", false],
        ["残っている? → はい", false, GC.blue],
        ["  もう1問解く…", false],
        ["残っていない → 終わり", true],
      ]) +
      gText(180, 252, "回数で決めるなら for、条件で決めるなら while", { size: 12.5, weight: 800 })
  );
}

/* ── 順次・分岐・反復(構造化プログラミング)── focus: "seq" | "branch" | "loop" | "all" */
function figThreeStructures(focus) {
  const id = gId("ts");
  const on = (k) => focus === k || focus === "all";
  const box = (x, y, w, t, k) => gBox(x, y, w, 26, on(k), { rx: 6 }) + gText(x + w / 2, y + 18, t, { size: 11, weight: 800, color: on(k) ? GC.navy : GC.gray });
  const dia = (cx, cy, t, k) =>
    `<path d="M${cx} ${cy - 16} L${cx + 40} ${cy} L${cx} ${cy + 16} L${cx - 40} ${cy} Z" fill="${on(k) ? GC.amberLight : "#f8fafc"}" stroke="${on(k) ? GC.amber : GC.line}" stroke-width="2"/>` +
    gText(cx, cy + 4, t, { size: 10.5, weight: 800, color: on(k) ? GC.navy : GC.gray });
  const col = (k) => (on(k) ? GC.blue : GC.line);
  const seq =
    box(8, 56, 84, "起きる", "seq") +
    gArrow(50, 82, 50, 96, id, col("seq")) +
    box(8, 98, 84, "着替える", "seq") +
    gArrow(50, 124, 50, 138, id, col("seq")) +
    box(8, 140, 84, "家を出る", "seq");
  const br =
    dia(166, 72, "雨?", "branch") +
    `<path d="M126 72 L114 72 L114 120" stroke="${col("branch")}" stroke-width="2" fill="none" marker-end="url(#${id})"/>` +
    `<path d="M206 72 L218 72 L218 120" stroke="${col("branch")}" stroke-width="2" fill="none" marker-end="url(#${id})"/>` +
    gText(112, 62, "はい", { size: 10, color: GC.sub }) +
    gText(216, 62, "いいえ", { size: 10, color: GC.sub }) +
    box(100, 124, 64, "傘を持つ", "branch") +
    box(170, 124, 64, "持たない", "branch");
  const loop =
    dia(302, 72, "宿題ある?", "loop") +
    gArrow(302, 88, 302, 110, id, col("loop")) +
    box(264, 112, 76, "1問解く", "loop") +
    `<path d="M340 125 L352 125 L352 72 L346 72" stroke="${col("loop")}" stroke-width="2" fill="none" marker-end="url(#${id})"/>` +
    gText(308, 104, "はい", { size: 10, color: GC.sub, anchor: "start" }) +
    `<path d="M262 72 L252 72 L252 164 L270 164" stroke="${col("loop")}" stroke-width="2" fill="none" marker-end="url(#${id})"/>` +
    gText(258, 154, "いいえ", { size: 10, color: GC.sub, anchor: "start" }) +
    gText(276, 168, "終わり", { size: 10.5, weight: 800, anchor: "start", color: on("loop") ? GC.navy : GC.gray });
  const head = (x, t, k) => gText(x, 44, t, { size: 13, weight: 800, color: on(k) ? GC.blue : GC.gray });
  return gSvg(
    360,
    226,
    gArrowDef(id, GC.blue) +
      gText(180, 20, "どんな手順も、この3つの形の組み合わせで書ける", { size: 12, color: GC.sub }) +
      head(50, "順次", "seq") +
      head(166, "分岐", "branch") +
      head(302, "反復", "loop") +
      seq +
      br +
      loop +
      gText(50, 196, "上から順に", { size: 11, weight: 700, color: on("seq") ? GC.navy : GC.gray }) +
      gText(166, 196, "条件で選ぶ", { size: 11, weight: 700, color: on("branch") ? GC.navy : GC.gray }) +
      gText(302, 196, "条件の間くり返す", { size: 11, weight: 700, color: on("loop") ? GC.navy : GC.gray }) +
      gText(180, 220, focus === "all" ? "順次・分岐・反復で組み立てる" : "", { size: 12.5, weight: 800 })
  );
}

/* ── フローチャートの記号 ── */
function figFlowchartShapes() {
  const id = gId("fc");
  const rows = [
    [`<rect x="24" y="44" width="96" height="30" rx="15" fill="#fff" stroke="${GC.navy}" stroke-width="2"/>`, "端子", "始め・終わり"],
    [`<rect x="24" y="92" width="96" height="30" fill="#fff" stroke="${GC.navy}" stroke-width="2"/>`, "処理", "計算・代入など"],
    [`<path d="M72 138 L120 156 L72 174 L24 156 Z" fill="${GC.amberLight}" stroke="${GC.amber}" stroke-width="2"/>`, "判断", "条件で道が分かれる"],
  ];
  const legend = rows
    .map(([shape, name, desc], i) => {
      const y = 64 + i * 50;
      return shape + gText(72, y, name, { size: 12, weight: 800 }) + gText(132, y, desc, { size: 11, weight: 700, anchor: "start", color: GC.sub });
    })
    .join("");
  const ex =
    `<rect x="238" y="40" width="96" height="26" rx="13" fill="#fff" stroke="${GC.navy}" stroke-width="1.5"/>` +
    gText(286, 58, "はじめ", { size: 11 }) +
    gArrow(286, 66, 286, 80, id) +
    `<rect x="238" y="82" width="96" height="26" fill="#fff" stroke="${GC.navy}" stroke-width="1.5"/>` +
    gText(286, 100, "点数を読む", { size: 11 }) +
    gArrow(286, 108, 286, 122, id) +
    `<path d="M286 124 L330 142 L286 160 L242 142 Z" fill="${GC.amberLight}" stroke="${GC.amber}" stroke-width="1.5"/>` +
    gText(286, 146, "60以上?", { size: 10.5 }) +
    gArrow(286, 160, 286, 178, id) +
    `<rect x="238" y="180" width="96" height="26" fill="#fff" stroke="${GC.navy}" stroke-width="1.5"/>` +
    gText(286, 198, "合格と表示", { size: 11 });
  return gSvg(
    360,
    248,
    gArrowDef(id, GC.gray) +
      gText(180, 20, "処理の流れを、決まった形の記号と矢印で表す", { size: 12.5, color: GC.sub }) +
      legend +
      `<line x1="224" y1="36" x2="224" y2="210" stroke="${GC.line}" stroke-dasharray="3 4"/>` +
      gText(286, 222, "例", { size: 11, color: GC.sub }) +
      ex +
      gText(180, 242, "ひし形は「判断」:条件で道が分かれる", { size: 12.5, weight: 800 })
  );
}

/* ── 手順(アルゴリズム):番号つきのカード ── */
function figSteps(title, steps, note) {
  const id = gId("st");
  const body = steps
    .map((s, i) => {
      const y = 40 + i * 44;
      return (
        `<circle cx="34" cy="${y + 17}" r="14" fill="${GC.blue}"/>` +
        gText(34, y + 22, String(i + 1), { size: 13, color: "#fff", weight: 800 }) +
        gBox(56, y, 290, 34, false, { rx: 8 }) +
        gText(70, y + 22, s, { size: 13, weight: 700, anchor: "start" }) +
        (i < steps.length - 1 ? gArrow(34, y + 32, 34, y + 42, id, GC.gray, 1.5) : "")
      );
    })
    .join("");
  const h = 40 + steps.length * 44 + 30;
  return gSvg(360, h, gArrowDef(id, GC.gray) + gText(180, 22, title, { size: 12.5, color: GC.sub }) + body + gText(180, h - 10, note, { size: 12.5, weight: 800 }));
}

/* ── 線形探索と二分探索 ── focus: "linear" | "binary" */
function figSearch(focus) {
  const vals = [3, 8, 12, 19, 25, 31, 40, 47];
  const target = 31;
  const cw = 38;
  const x0 = (360 - cw * vals.length) / 2;
  const row = (y, states) =>
    vals
      .map((v, i) => {
        const st = states[i];
        const fill = st === "hit" ? GC.tealLight : st === "look" ? GC.blueLight : st === "out" ? "#f1f5f9" : "#fff";
        const stroke = st === "hit" ? GC.teal : st === "look" ? GC.blue : GC.line;
        return (
          `<rect x="${x0 + i * cw + 2}" y="${y}" width="${cw - 4}" height="30" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${st === "hit" || st === "look" ? 2.5 : 1.5}"/>` +
          gText(x0 + i * cw + cw / 2, y + 20, String(v), { size: 13, weight: 800, mono: true, color: st === "out" ? GC.gray : GC.navy })
        );
      })
      .join("");
  const lOn = focus === "linear";
  const bOn = focus === "binary";
  const linStates = vals.map((v, i) => (i < 5 ? "look" : i === 5 ? "hit" : ""));
  const linNums = vals.map((_, i) => (i <= 5 ? gText(x0 + i * cw + cw / 2, 112, String(i + 1), { size: 10.5, weight: 800, color: GC.blue }) : "")).join("");
  const b1 = vals.map((_, i) => (i === 3 ? "look" : ""));
  const b2 = vals.map((_, i) => (i <= 3 ? "out" : i === 5 ? "hit" : ""));
  return gSvg(
    360,
    322,
    gText(180, 20, `小さい順に並んだ8枚のカードから「${target}」を探す`, { size: 12.5, color: GC.sub }) +
      `<rect x="4" y="32" width="352" height="112" rx="12" fill="${lOn ? "#eff6ff" : "#fff"}" stroke="${lOn ? GC.blue : GC.line}" stroke-width="${lOn ? 2.5 : 1.5}"/>` +
      gText(16, 54, "線形探索:前から1枚ずつ見る", { size: 12.5, weight: 800, anchor: "start", color: lOn ? GC.blue : GC.navy }) +
      row(68, linStates) +
      linNums +
      gText(344, 134, "6回目で見つかる", { size: 12, weight: 800, anchor: "end", color: GC.navy }) +
      `<rect x="4" y="154" width="352" height="140" rx="12" fill="${bOn ? "#eff6ff" : "#fff"}" stroke="${bOn ? GC.blue : GC.line}" stroke-width="${bOn ? 2.5 : 1.5}"/>` +
      gText(16, 176, "二分探索:真ん中と比べて、半分を捨てる", { size: 12.5, weight: 800, anchor: "start", color: bOn ? GC.blue : GC.navy }) +
      row(188, b1) +
      gText(16, 236, "① 真ん中の19と比べる → 31の方が大きいので、左半分は捨てる", { size: 10.5, weight: 700, anchor: "start", color: GC.sub }) +
      row(244, b2) +
      gText(344, 290, "② 残りの真ん中の31 → 2回目で見つかる", { size: 10.5, weight: 800, anchor: "end", color: GC.navy }) +
      gText(180, 314, "二分探索は、データが並んでいるときに使える", { size: 12, weight: 800 })
  );
}

/* ── 並べ替え(ソート)の1場面 ──
 * rows: [{ label, values, hl: [番号], note }] */
function figSortRows(title, rows, note) {
  const cw = 40;
  const body = rows
    .map((r, ri) => {
      const y = 44 + ri * 62;
      const x0 = 84;
      const hl = new Set(r.hl || []);
      const cells = r.values
        .map((v, i) => {
          const on = hl.has(i);
          return (
            `<rect x="${x0 + i * cw + 2}" y="${y}" width="${cw - 4}" height="34" rx="6" fill="${on ? GC.amberLight : "#fff"}" stroke="${on ? GC.amber : GC.sub}" stroke-width="${on ? 2.5 : 1.5}"/>` +
            gText(x0 + i * cw + cw / 2, y + 23, String(v), { size: 15, weight: 800, mono: true })
          );
        })
        .join("");
      return (
        gText(12, y + 22, r.label, { size: 12, weight: 800, anchor: "start", color: GC.blue }) +
        cells +
        (r.note ? gText(84, y + 50, r.note, { size: 10.5, weight: 700, anchor: "start", color: GC.sub }) : "")
      );
    })
    .join("");
  const h = 44 + rows.length * 62 + 22;
  return gSvg(360, h, gText(180, 22, title, { size: 12.5, color: GC.sub }) + body + gText(180, h - 10, note, { size: 12.5, weight: 800 }));
}

/* ── 木構造(フォルダ)── */
function figTree() {
  const node = (x, y, t, root) =>
    `<rect x="${x - 46}" y="${y}" width="92" height="28" rx="6" fill="${root ? GC.blueLight : "#fff"}" stroke="${root ? GC.blue : GC.sub}" stroke-width="2"/>` +
    `<path d="M${x - 38} ${y + 9} L${x - 30} ${y + 9} L${x - 27} ${y + 12} L${x - 18} ${y + 12} L${x - 18} ${y + 21} L${x - 38} ${y + 21} Z" fill="${GC.amberLight}" stroke="${GC.amber}"/>` +
    gText(x + 8, y + 19, t, { size: 12, weight: 800 });
  const line = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x1} ${(y1 + y2) / 2} L${x2} ${(y1 + y2) / 2} L${x2} ${y2}" stroke="${GC.sub}" stroke-width="2" fill="none"/>`;
  return gSvg(
    360,
    222,
    gText(180, 20, "たとえると:パソコンのフォルダ(上から枝分かれする)", { size: 12.5, color: GC.sub }) +
      node(180, 34, "書類", true) +
      line(180, 62, 90, 92) +
      line(180, 62, 270, 92) +
      node(90, 92, "学校", false) +
      node(270, 92, "写真", false) +
      line(90, 120, 50, 150) +
      line(90, 120, 146, 150) +
      line(270, 120, 270, 150) +
      node(50, 150, "数学", false) +
      node(146, 150, "情報", false) +
      node(270, 150, "旅行", false) +
      gText(180, 206, "1つの親から、いくつもの子に分かれる(階層)", { size: 12.5, weight: 800 })
  );
}

/* ── グラフ構造(路線図)── */
function figGraph() {
  const st = { A: [60, 80], B: [180, 64], C: [300, 90], D: [110, 168], E: [250, 174] };
  const edges = [
    ["A", "B"],
    ["B", "C"],
    ["A", "D"],
    ["B", "E"],
    ["D", "E"],
    ["C", "E"],
  ];
  const names = { A: "あおば", B: "かわべ", C: "さくら", D: "たかだ", E: "みなと" };
  const labelPos = { A: [0, -20, "middle"], B: [0, -20, "middle"], C: [18, 5, "start"], D: [0, 32, "middle"], E: [0, 32, "middle"] };
  return gSvg(
    360,
    244,
    gText(180, 20, "たとえると:電車の路線図(駅=点、線路=線)", { size: 12.5, color: GC.sub }) +
      edges.map(([a, b]) => `<line x1="${st[a][0]}" y1="${st[a][1]}" x2="${st[b][0]}" y2="${st[b][1]}" stroke="${GC.teal}" stroke-width="4" stroke-linecap="round"/>`).join("") +
      Object.entries(st)
        .map(([k, [x, y]]) => {
          const [dx, dy, anchor] = labelPos[k];
          return `<circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="${GC.navy}" stroke-width="3"/>` + gText(x + dx, y + dy, names[k], { size: 12, weight: 800, anchor });
        })
        .join("") +
      gText(180, 236, "点と点の「つながり」を表す。順番や上下は決まっていない", { size: 12, weight: 800 })
  );
}

/* ── 再帰:マトリョーシカ ── */
function figRecursion() {
  const dolls = [
    [50, 1.0, "fact(3)", "3 × fact(2)"],
    [148, 0.8, "fact(2)", "2 × fact(1)"],
    [244, 0.62, "fact(1)", "1(止まる)"],
  ];
  const doll = (cx, s, on) => {
    const by = 150;
    return (
      `<ellipse cx="${cx}" cy="${by - 34 * s}" rx="${30 * s}" ry="${36 * s}" fill="${on ? GC.amberLight : "#fff"}" stroke="${GC.red}" stroke-width="2.5"/>` +
      `<circle cx="${cx}" cy="${by - 90 * s}" r="${22 * s}" fill="#fff" stroke="${GC.red}" stroke-width="2.5"/>` +
      `<circle cx="${cx}" cy="${by - 88 * s}" r="${12 * s}" fill="#fde68a"/>`
    );
  };
  const id = gId("rc");
  return gSvg(
    360,
    250,
    gArrowDef(id, GC.blue) +
      gText(180, 20, "たとえると:マトリョーシカ(中に、少し小さい自分が入っている)", { size: 11.5, color: GC.sub }) +
      dolls.map(([cx, s, , ], i) => doll(cx, s, i === 2)).join("") +
      gArrow(86, 110, 118, 110, id, GC.blue, 2) +
      gArrow(176, 116, 220, 116, id, GC.blue, 2) +
      dolls.map(([cx, , call, body]) => gText(cx, 176, call, { size: 12, weight: 800, mono: true }) + gText(cx, 196, body, { size: 10.5, weight: 700, color: GC.sub })).join("") +
      gText(318, 112, "3×2×1", { size: 13, weight: 800, mono: true, color: GC.blue }) +
      gText(318, 132, "= 6", { size: 15, weight: 800, mono: true, color: GC.blue }) +
      gText(180, 236, "関数の中で、同じ関数を小さい問題で呼ぶ。止まる条件が必要", { size: 11.5, weight: 800 })
  );
}

/* ── コンパイラとインタプリタ:翻訳と通訳 ── focus: "compiler" | "interpreter" */
function figTranslate(focus) {
  const id = gId("tr");
  const cOn = focus === "compiler";
  const iOn = focus === "interpreter";
  const doc = (x, y, lines, on) =>
    `<rect x="${x}" y="${y}" width="46" height="56" rx="4" fill="#fff" stroke="${on ? GC.blue : GC.sub}" stroke-width="2"/>` +
    Array.from({ length: lines }, (_, k) => `<line x1="${x + 8}" y1="${y + 12 + k * 9}" x2="${x + 38}" y2="${y + 12 + k * 9}" stroke="${GC.line}" stroke-width="3"/>`).join("");
  return gSvg(
    360,
    290,
    gArrowDef(id, GC.blue) +
      gText(180, 20, "たとえると:外国語の本を読む2つの方法", { size: 12.5, color: GC.sub }) +
      `<rect x="4" y="32" width="352" height="116" rx="12" fill="${cOn ? "#eff6ff" : "#fff"}" stroke="${cOn ? GC.blue : GC.line}" stroke-width="${cOn ? 2.5 : 1.5}"/>` +
      gText(16, 54, "コンパイラ = 翻訳家", { size: 13, weight: 800, anchor: "start", color: cOn ? GC.blue : GC.navy }) +
      doc(24, 66, 5, cOn) +
      gArrow(76, 94, 128, 94, id, GC.blue, 2.5) +
      gText(102, 84, "まとめて", { size: 10, weight: 700, color: GC.sub }) +
      doc(134, 66, 5, cOn).replace(/fill="#fff"/, `fill="${GC.tealLight}"`) +
      gText(157, 136, "機械語", { size: 10.5, weight: 800, color: GC.sub }) +
      gArrow(186, 94, 222, 94, id, GC.blue, 2.5) +
      gText(290, 90, "そのあとで実行", { size: 12, weight: 800 }) +
      gText(290, 110, "(実行は速い)", { size: 10.5, weight: 700, color: GC.sub }) +
      `<rect x="4" y="158" width="352" height="100" rx="12" fill="${iOn ? "#eff6ff" : "#fff"}" stroke="${iOn ? GC.blue : GC.line}" stroke-width="${iOn ? 2.5 : 1.5}"/>` +
      gText(16, 180, "インタプリタ = 同時通訳", { size: 13, weight: 800, anchor: "start", color: iOn ? GC.blue : GC.navy }) +
      ["1行目", "2行目", "3行目"]
        .map((t, k) => {
          const x = 20 + k * 112;
          return gBox(x, 196, 56, 28, iOn, { rx: 6 }) + gText(x + 28, 215, t, { size: 11, weight: 800 }) + gText(x + 82, 215, "→実行", { size: 11, weight: 800, color: GC.blue });
        })
        .join("") +
      gText(180, 246, "1行ずつ訳して、すぐ実行する(すぐ試せる)", { size: 11, weight: 700, color: GC.sub }) +
      gText(180, 280, "まとめて訳すか、1行ずつ訳すかのちがい", { size: 12.5, weight: 800 })
  );
}

/* ── 3種類のエラー ── focus: "syntax" | "runtime" | "logic" */
function figErrors(focus) {
  const cards = [
    { key: "syntax", name: "構文エラー", code: "prnt(10)", when: "動かす前に見つかる", what: "書き方(文法)のまちがい" },
    { key: "runtime", name: "実行時エラー", code: "x = 10 / 0", when: "動かしている途中で止まる", what: "0で割る など" },
    { key: "logic", name: "論理エラー", code: "平均 = 合計 * 人数", when: "最後まで動く", what: "でも答えがちがう" },
  ];
  const body = cards
    .map((c, i) => {
      const y = 34 + i * 70;
      const on = focus === c.key;
      return (
        gBox(6, y, 348, 62, on, { fill: on ? "#eff6ff" : "#fff" }) +
        gText(18, y + 22, c.name, { size: 13, weight: 800, anchor: "start", color: on ? GC.blue : GC.navy }) +
        `<rect x="140" y="${y + 8}" width="204" height="22" rx="5" fill="#f1f5f9"/>` +
        gText(148, y + 24, c.code, { size: 12, weight: 700, anchor: "start", mono: true, color: GC.red }) +
        gText(18, y + 50, c.when, { size: 11.5, weight: 800, anchor: "start", color: GC.navy }) +
        gText(344, y + 50, c.what, { size: 11, weight: 700, anchor: "end", color: GC.sub })
      );
    })
    .join("");
  return gSvg(360, 268, gText(180, 20, "いつ、どんな形で見つかるかで分ける", { size: 12.5, color: GC.sub }) + body + gText(180, 260, "論理エラーは止まらないので、いちばん気づきにくい", { size: 12, weight: 800 }));
}

/* ── クラスとインスタンス:たい焼き ── focus: "class" | "instance" */
function figClassInstance(focus) {
  const id = gId("ci");
  const cOn = focus === "class";
  const iOn = focus === "instance";
  const fish = (cx, cy, s, fill, stroke) =>
    `<path d="M${cx - 34 * s} ${cy} Q ${cx - 10 * s} ${cy - 26 * s} ${cx + 22 * s} ${cy} Q ${cx - 10 * s} ${cy + 26 * s} ${cx - 34 * s} ${cy} Z" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>` +
    `<path d="M${cx + 18 * s} ${cy} L${cx + 38 * s} ${cy - 16 * s} L${cx + 38 * s} ${cy + 16 * s} Z" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>` +
    `<circle cx="${cx - 20 * s}" cy="${cy - 4 * s}" r="${3 * s}" fill="${stroke}"/>`;
  const items = [
    ["あん", 238, 70],
    ["クリーム", 238, 136],
    ["チーズ", 238, 202],
  ];
  return gSvg(
    360,
    262,
    gArrowDef(id, GC.blue) +
      gText(180, 20, "たとえると:たい焼きの「型」と、焼けたたい焼き", { size: 12.5, color: GC.sub }) +
      `<rect x="10" y="70" width="130" height="110" rx="14" fill="${cOn ? GC.blueLight : "#e2e8f0"}" stroke="${cOn ? GC.blue : GC.sub}" stroke-width="${cOn ? 3 : 2}"/>` +
      fish(78, 125, 1.2, "#cbd5e1", GC.sub) +
      gText(75, 200, "クラス(型・設計図)", { size: 12.5, weight: 800, color: cOn ? GC.blue : GC.navy }) +
      gText(75, 220, "中身の種類を決めておく", { size: 10.5, weight: 700, color: GC.sub }) +
      gArrow(146, 104, 186, 74, id, GC.blue, 2) +
      gArrow(146, 125, 186, 136, id, GC.blue, 2) +
      gArrow(146, 146, 186, 198, id, GC.blue, 2) +
      items.map(([label, cx, cy]) => fish(cx, cy, 0.95, iOn ? GC.amberLight : "#fef3c7", GC.amber) + gText(cx + 58, cy + 5, label, { size: 11.5, weight: 800, anchor: "start" })).join("") +
      gText(270, 244, "インスタンス(1つ1つの実物)", { size: 12.5, weight: 800, color: iOn ? GC.blue : GC.navy })
  );
}

/* ── 言語の水準:人に近い ⇔ 機械に近い ── focus: "high" | "asm" | "machine" */
function figLanguageLevels(focus) {
  const rows = [
    { key: "high", name: "高水準言語", ex: "total = a + b", note: "人が読みやすい(Python など)" },
    { key: "asm", name: "アセンブリ言語", ex: "ADD R1, R2", note: "機械語を記号に置きかえた" },
    { key: "machine", name: "機械語", ex: "0001 0010 0110", note: "CPUがそのまま読める" },
  ];
  const body = rows
    .map((r, i) => {
      const y = 40 + i * 64;
      const on = focus === r.key;
      return (
        gBox(40, y, 314, 54, on, { fill: on ? "#eff6ff" : "#fff" }) +
        gText(52, y + 22, r.name, { size: 13, weight: 800, anchor: "start", color: on ? GC.blue : GC.navy }) +
        gText(342, y + 22, r.note, { size: 10.5, weight: 700, anchor: "end", color: GC.sub }) +
        gText(52, y + 44, r.ex, { size: 13, weight: 800, anchor: "start", mono: true, color: GC.teal })
      );
    })
    .join("");
  return gSvg(
    360,
    256,
    gText(180, 22, "同じ「足し算」でも、書き方の水準がちがう", { size: 12.5, color: GC.sub }) +
      `<path d="M20 44 L20 222" stroke="${GC.line}" stroke-width="6" stroke-linecap="round"/>` +
      gText(20, 38, "人", { size: 11, weight: 800, color: GC.sub }) +
      gText(20, 240, "機械", { size: 11, weight: 800, color: GC.sub }) +
      body +
      gText(196, 250, "高水準ほど人に近く、低いほど機械に近い", { size: 12, weight: 800 })
  );
}

/* ── 数を箱に入れて計算する(コード問題用)── */
function figBoxesCalc(o) {
  const n = o.boxes.length;
  const bw = 90;
  const gap = 30;
  const x0 = (360 - (n * bw + (n - 1) * gap)) / 2;
  const boxes = o.boxes
    .map(([name, val], i) => {
      const x = x0 + i * (bw + gap);
      return (
        `<rect x="${x}" y="44" width="${bw}" height="56" rx="8" fill="#fff" stroke="${GC.blue}" stroke-width="2"/>` +
        gText(x + bw / 2, 80, val, { size: 22, weight: 800, mono: true, color: GC.blue }) +
        `<rect x="${x + 20}" y="92" width="${bw - 40}" height="20" rx="5" fill="${GC.amberLight}" stroke="${GC.amber}"/>` +
        gText(x + bw / 2, 107, name, { size: 12, weight: 800, mono: true })
      );
    })
    .join("");
  return gSvg(
    360,
    222,
    gText(180, 24, o.title, { size: 12.5, color: GC.sub }) +
      boxes +
      `<rect x="30" y="128" width="300" height="38" rx="10" fill="${GC.blueLight}"/>` +
      gText(180, 153, o.expr, { size: 16, weight: 800, mono: true }) +
      gText(180, 194, o.note, { size: 12.5, weight: 800 }) +
      (o.sub ? gText(180, 214, o.sub, { size: 11, weight: 700, color: GC.sub }) : "")
  );
}
