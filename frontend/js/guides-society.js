/* Inforia — 情報社会の問題解決(society)の「考えるヒント」と説明図
 * guides.js・guides-figures.js のあとに読み込む。
 * meaning: 用語を見て説明を選ぶ問題用 / concept: 説明を見て用語を選ぶ問題用(用語名は出さない)
 */

/* ── 図の部品(この分野用) ── */

/** 複数行のテキスト(行の配列) */
function gLines(x, y, lines, o = {}) {
  const lh = o.lh || (o.size || 12) + 5;
  return lines.map((t, i) => gText(x, y + i * lh, t, o)).join("");
}

/** 1台のスマホを守る、知的財産権の仲間 ── focus: "patent" | "utility" | "design" | "trademark" | "copyright" | "ind" | "all" */
function figIpRights(focus) {
  const rows = [
    { key: "patent", name: "特許権", what: "技術の発明(しくみ)", ex: "例:顔で画面のロックを解くしくみ", ind: true },
    { key: "utility", name: "実用新案権", what: "形や組み合わせの小さな工夫", ex: "例:落としても割れにくいケースの形", ind: true },
    { key: "design", name: "意匠権", what: "見た目のデザイン", ex: "例:本体の形や色の美しさ", ind: true },
    { key: "trademark", name: "商標権", what: "商品の名前やマーク", ex: "例:メーカーのロゴ", ind: true },
    { key: "copyright", name: "著作権", what: "作品(登録しなくても生まれる)", ex: "例:アプリの画面、着信音の曲", ind: false },
  ];
  const on = (r) => focus === "all" || focus === r.key || (focus === "ind" && r.ind);
  const body = rows
    .map((r, i) => {
      const y = 38 + i * 46;
      const o = on(r);
      return (
        gBox(104, y, 250, 40, o, { rx: 8, fill: o ? GC.blueLight : r.ind ? "#fff" : "#f8fafc" }) +
        gText(114, y + 17, r.name, { size: 12.5, weight: 800, anchor: "start", color: o ? GC.blue : GC.navy }) +
        gText(196, y + 17, r.what, { size: 10.5, weight: 700, anchor: "start", color: GC.navy }) +
        gText(114, y + 33, r.ex, { size: 10, weight: 600, anchor: "start", color: GC.sub })
      );
    })
    .join("");
  const phone =
    `<rect x="22" y="70" width="64" height="124" rx="12" fill="#fff" stroke="${GC.navy}" stroke-width="2.5"/>` +
    `<rect x="29" y="84" width="50" height="92" rx="4" fill="${GC.blueLight}"/>` +
    `<circle cx="54" cy="77" r="2.5" fill="${GC.navy}"/>` +
    [0, 1, 2].map((k) => `<rect x="${35 + k * 14}" y="94" width="10" height="10" rx="2" fill="#fff"/>`).join("") +
    gText(54, 212, "1台のスマホ", { size: 11, weight: 800 });
  const indOn = focus === "ind";
  return gSvg(
    360,
    316,
    gText(180, 22, "1台のスマホにも、たくさんの権利が使われている", { size: 12.5, color: GC.sub }) +
      phone +
      body +
      `<path d="M98 40 L94 40 L94 214 L98 214" fill="none" stroke="${indOn ? GC.blue : GC.amber}" stroke-width="2.5"/>` +
      gText(54, 236, "上の4つ", { size: 10.5, weight: 800, color: indOn ? GC.blue : GC.amber }) +
      gText(54, 250, "=産業財産権", { size: 10.5, weight: 800, color: indOn ? GC.blue : GC.amber }) +
      gText(180, 284, "産業財産権は、特許庁に出願して登録すると守られる", { size: 10.5, weight: 700, color: GC.sub }) +
      gText(180, 306, "これらをまとめて「知的財産権」という", { size: 12.5, weight: 800, color: focus === "all" ? GC.blue : GC.navy })
  );
}

/** 1曲の歌にかかわる権利 ── focus: "copy" | "moral" | "neighbor" */
function figSongRights(focus) {
  const box = (x, y, w, key, title, lines) => {
    const on = focus === key;
    return (
      gBox(x, y, w, 30 + lines.length * 15, on, { rx: 10 }) +
      gText(x + 10, y + 20, title, { size: 12.5, weight: 800, anchor: "start", color: on ? GC.blue : GC.navy }) +
      gLines(x + 10, y + 40, lines, { size: 10.5, weight: 700, anchor: "start", color: GC.sub, lh: 15 })
    );
  };
  return gSvg(
    360,
    290,
    gText(180, 22, "1曲の歌にかかわる人と、その権利", { size: 12.5, color: GC.sub }) +
      `<rect x="4" y="34" width="172" height="216" rx="14" fill="#f8fafc" stroke="${GC.line}"/>` +
      `<rect x="184" y="34" width="172" height="216" rx="14" fill="#f8fafc" stroke="${GC.line}"/>` +
      gText(90, 56, "作った人", { size: 13, weight: 800 }) +
      gText(90, 72, "(作詞・作曲した人)", { size: 10.5, weight: 700, color: GC.sub }) +
      gText(270, 56, "伝える人", { size: 13, weight: 800 }) +
      gText(270, 72, "(歌手・レコード会社・放送局)", { size: 10, weight: 700, color: GC.sub }) +
      box(12, 84, 156, "copy", "著作権(財産権)", ["コピー・配信・演奏を", "許可したり断ったりする"]) +
      box(12, 166, 156, "moral", "著作者人格権", ["名前の表示や、勝手に", "作り変えられない権利"]) +
      box(192, 84, 156, "neighbor", "著作隣接権", ["歌う・演奏する・録音する", "放送するなど、作品を", "伝える人の権利"]) +
      gText(180, 274, "著作者人格権は、ほかの人に譲ることができない", { size: 12, weight: 800 })
  );
}

/** レポートの中の引用 ── focus: "quote" | "source" | null */
function figQuote(focus) {
  const qOn = focus === "quote";
  const sOn = focus === "source";
  const gray = (y, w) => `<rect x="34" y="${y}" width="${w}" height="7" rx="3.5" fill="#cbd5e1"/>`;
  return gSvg(
    360,
    290,
    gText(180, 22, "レポートで、ほかの人の文章を使うとき", { size: 12.5, color: GC.sub }) +
      `<rect x="18" y="34" width="324" height="214" rx="8" fill="#fff" stroke="${GC.sub}" stroke-width="1.5"/>` +
      `<rect x="214" y="42" width="120" height="20" rx="10" fill="${GC.tealLight}"/>` +
      gText(274, 56, "自分の文章が中心(主)", { size: 10, weight: 800, color: GC.teal }) +
      gray(70, 280) +
      gray(84, 260) +
      gray(98, 220) +
      `<rect x="30" y="114" width="300" height="50" rx="6" fill="${qOn ? GC.blueLight : "#eff6ff"}" stroke="${qOn ? GC.blue : "#bfdbfe"}" stroke-width="${qOn ? 2.5 : 1.5}"/>` +
      `<rect x="30" y="114" width="5" height="50" fill="${GC.blue}"/>` +
      gText(46, 136, "「情報は、受け手によって", { size: 12, weight: 700, anchor: "start" }) +
      gText(46, 154, "  意味が変わることがある。」", { size: 12, weight: 700, anchor: "start" }) +
      `<rect x="210" y="170" width="124" height="20" rx="10" fill="${GC.blueLight}"/>` +
      gText(272, 184, "「 」で区別する(従)", { size: 10, weight: 800, color: GC.blue }) +
      gray(196, 270) +
      `<line x1="30" y1="212" x2="330" y2="212" stroke="${GC.line}"/>` +
      `<rect x="30" y="218" width="300" height="24" rx="5" fill="${sOn ? GC.amberLight : "#fff"}" stroke="${sOn ? GC.amber : "none"}" stroke-width="2"/>` +
      gText(38, 235, "出典:山田花子『情報と社会』○○出版、2024年", { size: 10.5, weight: 800, anchor: "start", color: sOn ? "#b45309" : GC.navy }) +
      gText(180, 270, "必要な部分だけを「 」でくくり、出典を書く", { size: 12.5, weight: 800 }) +
      gText(180, 286, "(書名・出版社は架空の例)", { size: 10, weight: 600, color: GC.sub })
  );
}

/** クリエイティブ・コモンズの4つの条件 */
function figCcLicense() {
  const rows = [
    ["BY", "表示", "作者の名前を書けば使ってよい"],
    ["NC", "非営利", "お金もうけには使わない"],
    ["ND", "改変禁止", "作り変えずに、そのまま使う"],
    ["SA", "継承", "作り変えたら、同じ条件で公開する"],
  ];
  const body = rows
    .map(([ab, name, desc], i) => {
      const y = 40 + i * 46;
      return (
        `<circle cx="40" cy="${y + 18}" r="18" fill="#fff" stroke="${GC.navy}" stroke-width="2.5"/>` +
        gText(40, y + 23, ab, { size: 12.5, weight: 800, mono: true }) +
        gText(70, y + 15, name, { size: 12.5, weight: 800, anchor: "start", color: GC.blue }) +
        gText(70, y + 32, desc, { size: 11, weight: 700, anchor: "start", color: GC.sub })
      );
    })
    .join("");
  return gSvg(
    360,
    256,
    gText(180, 22, "作者が「この条件なら使ってよい」と示すしるし", { size: 12.5, color: GC.sub }) +
      body +
      gText(180, 244, "条件を組み合わせて使う(例:BY と NC = 名前を書き、非営利なら可)", { size: 10.5, weight: 800 })
  );
}

/** バリアフリーとユニバーサルデザイン ── focus: "bf" | "ud" */
function figBarrierFree(focus) {
  const bOn = focus === "bf";
  const uOn = focus === "ud";
  const person = (x, y, label) =>
    `<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="${GC.navy}" stroke-width="2"/><path d="M${x - 8} ${y + 22} Q ${x} ${y + 4} ${x + 8} ${y + 22}" fill="#fff" stroke="${GC.navy}" stroke-width="2"/>` +
    gText(x, y + 36, label, { size: 9.5, weight: 700, color: GC.sub });
  return gSvg(
    360,
    262,
    gText(180, 22, "入口の段差を例に、2つの考え方を比べる", { size: 12.5, color: GC.sub }) +
      gBox(4, 34, 172, 196, bOn, { fill: bOn ? "#eff6ff" : "#fff" }) +
      gBox(184, 34, 172, 196, uOn, { fill: uOn ? "#eff6ff" : "#fff" }) +
      gText(90, 56, "バリアフリー", { size: 13, weight: 800, color: bOn ? GC.blue : GC.navy }) +
      gText(270, 56, "ユニバーサルデザイン", { size: 12.5, weight: 800, color: uOn ? GC.blue : GC.navy }) +
      // 段差+あとから付けたスロープ
      `<path d="M20 150 L60 150 L60 136 L80 136 L80 122 L100 122 L100 108 L160 108" fill="none" stroke="${GC.navy}" stroke-width="3"/>` +
      `<path d="M20 150 L100 108" stroke="${GC.amber}" stroke-width="4" stroke-dasharray="6 4"/>` +
      gText(44, 98, "あとから", { size: 10, weight: 800, color: GC.amber }) +
      gText(44, 112, "スロープ", { size: 10, weight: 800, color: GC.amber }) +
      gLines(90, 180, ["ある障壁(バリア)を、", "あとから取り除く"], { size: 11, weight: 800, lh: 16 }) +
      // 最初から段差のない入口
      `<path d="M196 150 L344 150" stroke="${GC.navy}" stroke-width="3"/>` +
      `<rect x="314" y="96" width="32" height="54" fill="${GC.tealLight}" stroke="${GC.navy}" stroke-width="2"/>` +
      gText(330, 90, "自動ドア", { size: 9.5, weight: 700, color: GC.sub }) +
      person(212, 110, "高齢者") +
      person(250, 110, "子ども") +
      person(288, 110, "荷物") +
      gLines(270, 180, ["はじめから、だれでも", "使いやすい形にする"], { size: 11, weight: 800, lh: 16 }) +
      gText(180, 252, "取り除く(あとから)か、はじめから作るか", { size: 12.5, weight: 800 })
  );
}

/** フィッシング詐欺の流れと、安全な確かめ方 ── safe: 安全な道すじも並べる */
function figPhishing(safe) {
  const id = gId("ph");
  const step = (x, y, w, h, title, lines, color) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fff" stroke="${color}" stroke-width="2"/>` +
    gText(x + w / 2, y + 20, title, { size: 11.5, weight: 800, color }) +
    gLines(x + w / 2, y + 38, lines, { size: 10, weight: 700, color: GC.sub, lh: 14 });
  const bad =
    step(6, 46, 104, 74, "① 偽のメール", ["「アカウントが", "停止されます」"], GC.red) +
    gArrow(112, 83, 126, 83, id, GC.red) +
    step(128, 46, 104, 74, "② 偽のサイト", ["本物そっくり", "アドレスが少し違う"], GC.red) +
    gArrow(234, 83, 248, 83, id, GC.red) +
    step(250, 46, 104, 74, "③ 盗まれる", ["入力した ID・", "パスワード"], GC.red);
  const good = safe
    ? `<rect x="6" y="150" width="348" height="86" rx="12" fill="#f0fdf4" stroke="${GC.green}" stroke-width="2"/>` +
      gText(18, 172, "安全な確かめ方", { size: 12, weight: 800, anchor: "start", color: GC.green }) +
      gText(18, 194, "メールのリンクは使わず、ブックマークや", { size: 11, weight: 700, anchor: "start" }) +
      gText(18, 212, "公式アプリから自分で開いて、本当か確かめる", { size: 11, weight: 700, anchor: "start" }) +
      gText(18, 228, "(本物:example.com 偽物:examp1e.com など)", { size: 10, weight: 700, anchor: "start", color: GC.sub, mono: true })
    : gText(180, 156, "本物:example.com  偽物:examp1e.com", { size: 11.5, weight: 800, mono: true, color: GC.sub }) +
      gText(180, 180, "メールのリンクは使わず、自分で公式サイトを開く", { size: 12, weight: 800 });
  return gSvg(
    360,
    safe ? 262 : 196,
    gArrowDef(id, GC.red) +
      gText(180, 22, "フィッシング詐欺:偽物のサイトに入力させる", { size: 12.5, color: GC.sub }) +
      bad +
      good +
      (safe ? gText(180, 256, "リンクから開いたページは、偽物のことがある", { size: 12, weight: 800 }) : "")
  );
}

/** マルウェアの仲間 ── focus: 用語名 */
function figMalware(focus) {
  const cards = [
    ["コンピュータウイルス", "ほかのプログラムに", "くっついて増える"],
    ["ワーム", "自分だけで、ネットワーク", "を通って広がる"],
    ["トロイの木馬", "役に立つソフトの", "ふりをして入りこむ"],
    ["ランサムウェア", "データを使えなくして", "身代金を求める"],
    ["スパイウェア", "こっそり情報を", "集めて送る"],
    ["キーロガー", "キーボードで打った", "文字を記録する"],
  ];
  const body = cards
    .map(([name, l1, l2], i) => {
      const x = 6 + (i % 2) * 176;
      const y = 50 + Math.floor(i / 2) * 64;
      const on = focus === name;
      return (
        gBox(x, y, 172, 58, on, { rx: 10 }) +
        gText(x + 10, y + 20, name, { size: 12, weight: 800, anchor: "start", color: on ? GC.blue : GC.navy }) +
        gText(x + 10, y + 37, l1, { size: 10.5, weight: 700, anchor: "start", color: GC.sub }) +
        gText(x + 10, y + 51, l2, { size: 10.5, weight: 700, anchor: "start", color: GC.sub })
      );
    })
    .join("");
  const all = focus === "マルウェア";
  return gSvg(
    360,
    280,
    gText(180, 22, "マルウェア = 悪意のあるソフトウェアのまとめた呼び名", { size: 12, color: all ? GC.blue : GC.sub, weight: all ? 800 : 700 }) +
      gText(180, 40, "入りこみ方や、することで名前が分かれる", { size: 11, color: GC.sub }) +
      body +
      gText(180, 270, "どれも、OS やソフトを最新にし、対策ソフトを使って防ぐ", { size: 11.5, weight: 800 })
  );
}

/** ボットネットと DDoS 攻撃 ── focus: "botnet" | "ddos" */
function figDdos(focus) {
  const id = gId("dd");
  const bOn = focus === "botnet";
  const pos = Array.from({ length: 6 }, (_, i) => [120 + (i % 2) * 56, 52 + Math.floor(i / 2) * 50]);
  // 矢印を先に描き、端末を上に重ねる(左の列の矢印は、右の列の端末の後ろを通る)
  const pcs =
    pos.map(([x, y]) => gArrow(x + 42, y + 14, 266, 128, id, GC.red, 1.5)).join("") +
    pos
      .map(
        ([x, y]) =>
          `<rect x="${x}" y="${y}" width="40" height="28" rx="4" fill="${GC.redLight}" stroke="${GC.red}" stroke-width="2"/>` +
          `<rect x="${x + 14}" y="${y + 28}" width="12" height="6" fill="${GC.red}"/>`
      )
      .join("");
  return gSvg(
    360,
    270,
    gArrowDef(id, GC.red) +
      gText(180, 22, "乗っ取ったたくさんの端末から、いっせいに送りつける", { size: 12, color: GC.sub }) +
      `<circle cx="44" cy="126" r="16" fill="#fff" stroke="${GC.navy}" stroke-width="2.5"/>` +
      `<path d="M22 172 Q 44 136 66 172 Z" fill="#fff" stroke="${GC.navy}" stroke-width="2.5"/>` +
      gText(44, 194, "攻撃する人", { size: 11, weight: 800 }) +
      `<path d="M70 126 L112 126" stroke="${GC.sub}" stroke-width="2" stroke-dasharray="4 3"/>` +
      gText(90, 116, "命令", { size: 10, weight: 700, color: GC.sub }) +
      `<rect x="110" y="42" width="128" height="162" rx="12" fill="${bOn ? "#eff6ff" : "none"}" stroke="${bOn ? GC.blue : GC.line}" stroke-width="${bOn ? 2.5 : 1.5}" stroke-dasharray="${bOn ? "" : "5 4"}"/>` +
      pcs +
      gText(174, 222, "ボットネット", { size: 12, weight: 800, color: bOn ? GC.blue : GC.navy }) +
      gText(174, 238, "(乗っ取られた端末の集まり)", { size: 10, weight: 700, color: GC.sub }) +
      `<rect x="272" y="96" width="70" height="70" rx="8" fill="${focus === "ddos" ? GC.redLight : "#fff"}" stroke="${GC.navy}" stroke-width="2.5"/>` +
      [0, 1, 2].map((k) => `<line x1="282" y1="${112 + k * 16}" x2="332" y2="${112 + k * 16}" stroke="${GC.line}" stroke-width="4"/>`).join("") +
      gText(307, 186, "サーバ", { size: 11, weight: 800 }) +
      gText(307, 202, "パンクして止まる", { size: 10, weight: 800, color: GC.red }) +
      gText(180, 262, "DDoS攻撃:大量のアクセスで、サービスを止める", { size: 12, weight: 800, color: focus === "ddos" ? GC.blue : GC.navy })
  );
}

/** ゼロデイ攻撃・パッチ・セキュリティホールの時間の流れ ── focus: "hole" | "zero" | "patch" */
function figZeroDay(focus) {
  const pts = [
    [40, "① 弱点が", "見つかる"],
    [180, "② 修正(パッチ)", "が公開される"],
    [310, "③ 自分の端末を", "更新する"],
  ];
  const zOn = focus === "zero";
  const pOn = focus === "patch";
  const hOn = focus === "hole";
  return gSvg(
    360,
    232,
    gText(180, 22, "ソフトの弱点(セキュリティホール)が見つかってから", { size: 12.5, color: GC.sub }) +
      `<rect x="40" y="46" width="140" height="30" rx="6" fill="${zOn ? GC.red : GC.redLight}"/>` +
      gText(110, 66, "ゼロデイ攻撃の期間", { size: 11, weight: 800, color: zOn ? "#fff" : GC.red }) +
      `<rect x="180" y="46" width="130" height="30" rx="6" fill="${GC.amberLight}"/>` +
      gText(245, 66, "更新しないと狙われる", { size: 10.5, weight: 800, color: "#b45309" }) +
      `<line x1="20" y1="110" x2="340" y2="110" stroke="${GC.navy}" stroke-width="3"/>` +
      `<path d="M340 110 L330 104 L330 116 Z" fill="${GC.navy}"/>` +
      pts
        .map(([x, a, b], i) => {
          const on = (i === 0 && hOn) || (i === 1 && pOn);
          return (
            `<circle cx="${x}" cy="110" r="9" fill="${on ? GC.blue : "#fff"}" stroke="${GC.navy}" stroke-width="2.5"/>` +
            gText(x, 140, a, { size: 11, weight: 800, color: on ? GC.blue : GC.navy }) +
            gText(x, 156, b, { size: 11, weight: 800, color: on ? GC.blue : GC.navy })
          );
        })
        .join("") +
      gText(180, 190, "パッチが出る前は、守る方法がまだない", { size: 12, weight: 800 }) +
      gText(180, 212, "パッチが出たら、すぐに更新することが大切", { size: 12, weight: 800, color: GC.blue })
  );
}

/** ファイアウォール:通してよい通信だけを通す */
function figFirewall() {
  const id = gId("fw");
  return gSvg(
    360,
    232,
    gArrowDef(id, GC.green) +
      gArrowDef(id + "r", GC.red) +
      gText(180, 22, "たとえると:建物の入口の警備員", { size: 12.5, color: GC.sub }) +
      `<rect x="6" y="40" width="120" height="140" rx="12" fill="${GC.blueLight}"/>` +
      gText(66, 62, "学校・家の中の", { size: 11, weight: 800 }) +
      gText(66, 78, "ネットワーク", { size: 11, weight: 800 }) +
      `<rect x="26" y="100" width="34" height="24" rx="3" fill="#fff" stroke="${GC.navy}" stroke-width="2"/>` +
      `<rect x="72" y="100" width="34" height="24" rx="3" fill="#fff" stroke="${GC.navy}" stroke-width="2"/>` +
      `<rect x="142" y="40" width="22" height="140" fill="${GC.amberLight}" stroke="${GC.amber}" stroke-width="2"/>` +
      [0, 1, 2, 3, 4].map((k) => `<line x1="142" y1="${62 + k * 26}" x2="164" y2="${62 + k * 26}" stroke="${GC.amber}" stroke-width="1.5"/>`).join("") +
      gText(153, 198, "ファイアウォール", { size: 11, weight: 800, color: "#b45309" }) +
      gText(290, 62, "インターネット", { size: 11, weight: 800 }) +
      `<path d="M330 96 L172 96" stroke="${GC.green}" stroke-width="2.5" marker-end="url(#${id})"/>` +
      gText(250, 88, "○ 許可した通信", { size: 11, weight: 800, color: GC.green }) +
      `<path d="M330 146 L176 146" stroke="${GC.red}" stroke-width="2.5"/>` +
      `<path d="M176 146 L206 164" stroke="${GC.red}" stroke-width="2.5" marker-end="url(#${id}r)"/>` +
      gText(256, 138, "× あやしい通信", { size: 11, weight: 800, color: GC.red }) +
      gText(180, 224, "決めたルールに合わない通信は、入口で止める", { size: 12.5, weight: 800 })
  );
}

/** 本人確認の3つの要素 ── focus: "multi" | "two" | "bio" | "otp" | "pw" */
function figAuthFactors(focus) {
  const cards = [
    { key: "pw", name: "知っているもの", ex: ["パスワード", "暗証番号"] },
    { key: "otp", name: "持っているもの", ex: ["スマホ", "ワンタイムパスワード"] },
    { key: "bio", name: "本人の特徴", ex: ["指紋", "顔"] },
  ];
  const body = cards
    .map((c, i) => {
      const x = 6 + i * 118;
      const on = focus === c.key || focus === "multi";
      return (
        gBox(x, 40, 112, 120, on, { rx: 12 }) +
        gText(x + 56, 64, c.name, { size: 11.5, weight: 800, color: on ? GC.blue : GC.navy }) +
        `<line x1="${x + 14}" y1="76" x2="${x + 98}" y2="76" stroke="${GC.line}"/>` +
        gLines(x + 56, 100, c.ex, { size: c.ex[1].length > 8 ? 9.5 : 11, weight: 700, color: GC.sub, lh: 20 })
      );
    })
    .join("");
  const notes = {
    multi: ["多要素認証:ちがう種類を2つ以上組み合わせる", "(例:パスワード + スマホに届く番号)"],
    two: ["二段階認証:確認を2回に分けて行う", "(同じ種類を2回でも二段階になる)"],
    bio: ["生体認証:体の特徴を使う", "忘れたり、なくしたりしない"],
    otp: ["ワンタイムパスワード:1回だけ使える番号", "盗まれても、次は使えない"],
    pw: ["パスワード:長く、使い回さない", "サービスごとに変える"],
  };
  const [n1, n2] = notes[focus] || notes.multi;
  return gSvg(
    360,
    232,
    gText(180, 22, "本人かどうかを確かめる、3種類の手がかり", { size: 12.5, color: GC.sub }) +
      body +
      gText(180, 196, n1, { size: 12, weight: 800 }) +
      gText(180, 218, n2, { size: 11, weight: 700, color: GC.sub })
  );
}

/** 暗号化と復号:文字をずらす暗号 ── focus: "enc" | "dec" | null */
function figCipher(focus) {
  const id = gId("cp");
  const eOn = focus === "enc";
  const dOn = focus === "dec";
  const word = (x, t, color, bg) =>
    t
      .split("")
      .map((c, i) => `<rect x="${x + i * 30}" y="64" width="26" height="32" rx="5" fill="${bg}" stroke="${color}" stroke-width="2"/>` + gText(x + i * 30 + 13, 86, c, { size: 16, weight: 800, mono: true, color }))
      .join("");
  return gSvg(
    360,
    232,
    gArrowDef(id, GC.blue) +
      gText(180, 22, "たとえ:アルファベットを3つうしろにずらす暗号", { size: 12.5, color: GC.sub }) +
      gText(51, 54, "元の文", { size: 11, weight: 800, color: GC.sub }) +
      word(8, "CAT", GC.navy, "#fff") +
      gText(180, 54, "暗号文", { size: 11, weight: 800, color: GC.sub }) +
      word(137, "FDW", GC.red, GC.redLight) +
      gText(309, 54, "元の文", { size: 11, weight: 800, color: GC.sub }) +
      word(266, "CAT", GC.navy, "#fff") +
      gArrow(100, 80, 132, 80, id, GC.blue, 2.5) +
      gArrow(228, 80, 262, 80, id, GC.blue, 2.5) +
      gText(116, 120, "暗号化", { size: 12, weight: 800, color: eOn ? GC.blue : GC.navy }) +
      gText(116, 136, "3つ進める", { size: 10, weight: 700, color: GC.sub }) +
      gText(245, 120, "復号", { size: 12, weight: 800, color: dOn ? GC.blue : GC.navy }) +
      gText(245, 136, "3つ戻す", { size: 10, weight: 700, color: GC.sub }) +
      `<rect x="40" y="154" width="280" height="30" rx="8" fill="${GC.amberLight}"/>` +
      gText(180, 174, "「3つずらす」という決まり = 鍵", { size: 12, weight: 800, color: "#b45309" }) +
      gText(180, 214, "鍵を知らない人には、FDW の意味が分からない", { size: 12, weight: 800 })
  );
}

/** 鍵と南京錠のたとえ ── kind: "common" | "public" */
function figKeys(kind) {
  const id = gId("ky");
  const key = (x, y, color) =>
    `<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="${color}" stroke-width="3.5"/><path d="M${x + 8} ${y} L${x + 30} ${y} M${x + 22} ${y} L${x + 22} ${y + 8} M${x + 28} ${y} L${x + 28} ${y + 7}" stroke="${color}" stroke-width="3.5" fill="none"/>`;
  const lock = (x, y, color, open) =>
    `<path d="M${x + 5} ${y} L${x + 5} ${y - 9} Q ${x + 14} ${y - 22} ${x + 23} ${y - 9} L${x + 23} ${open ? y - 4 : y}" fill="none" stroke="${color}" stroke-width="3.5"/><rect x="${x}" y="${y}" width="28" height="22" rx="4" fill="${color}"/>`;
  const person = (x, label) =>
    `<circle cx="${x}" cy="56" r="11" fill="#fff" stroke="${GC.navy}" stroke-width="2.5"/><path d="M${x - 16} 92 Q ${x} 66 ${x + 16} 92 Z" fill="#fff" stroke="${GC.navy}" stroke-width="2.5"/>` +
    gText(x, 110, label, { size: 11, weight: 800 });
  if (kind === "common") {
    return gSvg(
      360,
      250,
      gArrowDef(id, GC.blue) +
        gText(180, 22, "たとえ:同じ合鍵を2人で持つ", { size: 12.5, color: GC.sub }) +
        person(44, "送る人") +
        person(316, "受け取る人") +
        key(28, 134, GC.amber) +
        key(300, 134, GC.amber) +
        `<rect x="140" y="52" width="80" height="54" rx="6" fill="#fff" stroke="${GC.navy}" stroke-width="2.5"/>` +
        lock(166, 84, GC.amber) +
        gText(180, 124, "箱(暗号文)", { size: 11, weight: 800 }) +
        gArrow(70, 76, 134, 76, id, GC.blue, 2) +
        gArrow(226, 76, 290, 76, id, GC.blue, 2) +
        gText(102, 68, "閉める", { size: 10, weight: 700, color: GC.sub }) +
        gText(258, 68, "開ける", { size: 10, weight: 700, color: GC.sub }) +
        gText(180, 164, "閉める鍵と開ける鍵が同じ", { size: 12.5, weight: 800, color: GC.blue }) +
        gText(180, 194, "処理は速いが、相手に合鍵を", { size: 11.5, weight: 700, color: GC.sub }) +
        gText(180, 212, "安全に渡す方法が問題になる", { size: 11.5, weight: 700, color: GC.sub }) +
        gText(180, 240, "暗号化と復号に、同じ鍵を使う", { size: 12.5, weight: 800 })
    );
  }
  return gSvg(
    360,
    270,
    gArrowDef(id, GC.blue) +
      gText(180, 22, "たとえ:だれでも閉められる南京錠を配る", { size: 12.5, color: GC.sub }) +
      person(44, "送る人") +
      person(316, "受け取る人") +
      `<rect x="140" y="52" width="80" height="54" rx="6" fill="#fff" stroke="${GC.navy}" stroke-width="2.5"/>` +
      lock(166, 84, GC.teal) +
      gText(180, 124, "箱(暗号文)", { size: 11, weight: 800 }) +
      gArrow(70, 76, 134, 76, id, GC.blue, 2) +
      gArrow(226, 76, 290, 76, id, GC.blue, 2) +
      gText(102, 68, "閉める", { size: 10, weight: 700, color: GC.sub }) +
      gText(258, 68, "開ける", { size: 10, weight: 700, color: GC.sub }) +
      lock(20, 136, GC.teal, true) +
      gText(66, 146, "公開鍵", { size: 11.5, weight: 800, color: GC.teal, anchor: "start" }) +
      gText(66, 162, "(南京錠・配ってよい)", { size: 9.5, weight: 700, color: GC.sub, anchor: "start" }) +
      key(222, 148, GC.red) +
      gText(296, 146, "秘密鍵", { size: 11.5, weight: 800, color: GC.red, anchor: "end" }) +
      gText(352, 164, "(本人だけが持つ)", { size: 9.5, weight: 700, color: GC.sub, anchor: "end" }) +
      gText(180, 200, "受け取る人が南京錠を配り、送る人はそれで閉める", { size: 11, weight: 700, color: GC.sub }) +
      gText(180, 218, "開けられるのは、秘密鍵を持つ本人だけ", { size: 11, weight: 700, color: GC.sub }) +
      gText(180, 256, "暗号化と復号に、ちがう鍵を使う", { size: 12.5, weight: 800 })
  );
}

/** 電子署名と電子証明書:はんこと印鑑証明 ── focus: "sign" | "cert" */
function figSignature(focus) {
  const sOn = focus === "sign";
  const cOn = focus === "cert";
  return gSvg(
    360,
    238,
    gText(180, 22, "たとえると:書類のはんこと、印鑑証明書", { size: 12.5, color: GC.sub }) +
      gBox(4, 36, 172, 160, sOn, { fill: sOn ? "#eff6ff" : "#fff" }) +
      gBox(184, 36, 172, 160, cOn, { fill: cOn ? "#eff6ff" : "#fff" }) +
      gText(90, 58, "電子署名", { size: 13, weight: 800, color: sOn ? GC.blue : GC.navy }) +
      gText(90, 74, "= 電子のはんこ", { size: 11, weight: 700, color: GC.sub }) +
      `<rect x="40" y="86" width="56" height="70" rx="3" fill="#fff" stroke="${GC.sub}" stroke-width="1.5"/>` +
      [0, 1, 2].map((k) => `<line x1="48" y1="${98 + k * 10}" x2="88" y2="${98 + k * 10}" stroke="${GC.line}" stroke-width="3"/>`).join("") +
      `<circle cx="112" cy="136" r="14" fill="none" stroke="${GC.red}" stroke-width="2.5"/>` +
      gText(112, 141, "印", { size: 12, weight: 800, color: GC.red }) +
      gLines(90, 176, ["だれが作ったか", "書きかえられていないか"], { size: 10, weight: 700, color: GC.navy, lh: 13 }) +
      gText(270, 58, "電子証明書", { size: 13, weight: 800, color: cOn ? GC.blue : GC.navy }) +
      gText(270, 74, "= 印鑑証明書", { size: 11, weight: 700, color: GC.sub }) +
      `<rect x="232" y="86" width="76" height="70" rx="3" fill="${GC.amberLight}" stroke="${GC.amber}" stroke-width="1.5"/>` +
      gText(270, 106, "証明書", { size: 11, weight: 800, color: "#b45309" }) +
      gText(270, 124, "このはんこは", { size: 9, weight: 700 }) +
      gText(270, 138, "本人のもの", { size: 9, weight: 700 }) +
      gLines(270, 176, ["認証局(信頼できる機関)が", "本人のものだと証明する"], { size: 10, weight: 700, color: GC.navy, lh: 13 }) +
      gText(180, 226, "はんこ(署名)が本物かを、証明書で確かめる", { size: 12, weight: 800 })
  );
}

/** HTTP と HTTPS:通信の中身が見えるか ── focus: "https" | "tls" */
function figHttps(focus) {
  const row = (y, scheme, lockOn, content, color, note) =>
    `<rect x="6" y="${y}" width="348" height="84" rx="12" fill="#fff" stroke="${lockOn ? GC.green : GC.red}" stroke-width="2"/>` +
    `<rect x="16" y="${y + 10}" width="200" height="24" rx="12" fill="#f1f5f9"/>` +
    (lockOn
      ? `<rect x="26" y="${y + 19}" width="10" height="9" rx="2" fill="${GC.green}"/><path d="M28 ${y + 19} L28 ${y + 15} Q31 ${y + 10} 34 ${y + 15} L34 ${y + 19}" fill="none" stroke="${GC.green}" stroke-width="2"/>`
      : "") +
    gText(lockOn ? 42 : 26, y + 27, scheme, { size: 11, weight: 800, anchor: "start", mono: true }) +
    gText(16, y + 56, "途中で見ると:", { size: 10.5, weight: 700, anchor: "start", color: GC.sub }) +
    gText(98, y + 56, content, { size: 11.5, weight: 800, anchor: "start", mono: true, color }) +
    gText(16, y + 74, note, { size: 10.5, weight: 800, anchor: "start", color });
  return gSvg(
    360,
    232,
    gText(180, 22, "同じパスワードを送ったとき、途中で見られたら", { size: 12.5, color: GC.sub }) +
      row(34, "http://example.com", false, "password=hana2024", GC.red, "そのまま読めてしまう") +
      row(126, "https://example.com", true, "x8#Kq!2vZ@p0...", GC.green, "暗号化されていて読めない") +
      gText(180, 228, focus === "tls" ? "暗号化のしくみが SSL/TLS。HTTPS はこれを使う" : "HTTPS は、SSL/TLS で暗号化した通信", { size: 12, weight: 800 })
  );
}

/** 情報セキュリティの3つの要素 */
function figCia() {
  const rows = [
    ["機密性", "見てよい人だけが見られる", "例:成績はパスワードで守る"],
    ["完全性", "内容が正しく、書きかえられていない", "例:点数を勝手に変えられない"],
    ["可用性", "使いたいときに使える", "例:テスト中にサーバが止まらない"],
  ];
  const body = rows
    .map(([name, what, ex], i) => {
      const y = 38 + i * 60;
      return (
        gBox(6, y, 348, 52, false, { rx: 10 }) +
        `<rect x="6" y="${y}" width="78" height="52" rx="10" fill="${GC.blueLight}"/>` +
        gText(45, y + 31, name, { size: 13, weight: 800, color: GC.blue }) +
        gText(96, y + 22, what, { size: 11.5, weight: 800, anchor: "start" }) +
        gText(96, y + 41, ex, { size: 10.5, weight: 700, anchor: "start", color: GC.sub })
      );
    })
    .join("");
  return gSvg(360, 248, gText(180, 22, "情報を守るとは、この3つを保つこと", { size: 12.5, color: GC.sub }) + body + gText(180, 240, "どれか1つでも欠けると、安全とはいえない", { size: 12, weight: 800 }));
}

/** オプトインとオプトアウト ── focus: "in" | "out" */
function figOptInOut(focus) {
  const panel = (x, on, title, checked, l1, l2) =>
    gBox(x, 36, 172, 170, on, { fill: on ? "#eff6ff" : "#fff" }) +
    gText(x + 86, 60, title, { size: 13, weight: 800, color: on ? GC.blue : GC.navy }) +
    gText(x + 86, 80, "申し込み画面の最初の状態", { size: 9.5, weight: 700, color: GC.sub }) +
    `<rect x="${x + 12}" y="92" width="148" height="34" rx="6" fill="#fff" stroke="${GC.line}"/>` +
    `<rect x="${x + 20}" y="101" width="16" height="16" rx="3" fill="${checked ? GC.blue : "#fff"}" stroke="${checked ? GC.blue : GC.sub}" stroke-width="2"/>` +
    (checked ? `<path d="M${x + 23} 109 L${x + 27} 114 L${x + 34} 104" stroke="#fff" stroke-width="2.5" fill="none"/>` : "") +
    gText(x + 42, 114, "お知らせを受け取る", { size: 10.5, weight: 700, anchor: "start" }) +
    gText(x + 86, 152, l1, { size: 11, weight: 800 }) +
    gText(x + 86, 170, l2, { size: 11, weight: 800 });
  return gSvg(
    360,
    236,
    gText(180, 22, "広告メールを送ってよいかの、決め方のちがい", { size: 12.5, color: GC.sub }) +
      panel(4, focus === "in", "オプトイン", false, "自分で「受け取る」を", "選んだ人だけに届く") +
      panel(184, focus === "out", "オプトアウト", true, "最初から届く。いやなら", "自分で止める手続きをする") +
      gText(180, 228, "in = 参加を選ぶ、out = 抜けることを選ぶ", { size: 12, weight: 800 })
  );
}

/** Cookie:お店のスタンプカード */
function figCookie() {
  const id = gId("ck");
  const card = (x, y) =>
    `<rect x="${x}" y="${y}" width="66" height="40" rx="5" fill="${GC.amberLight}" stroke="${GC.amber}" stroke-width="2"/>` +
    gText(x + 33, y + 17, "Cookie", { size: 10, weight: 800, color: "#b45309" }) +
    gText(x + 33, y + 32, "id=123", { size: 10, weight: 800, mono: true });
  return gSvg(
    360,
    262,
    gArrowDef(id, GC.blue) +
      gText(180, 22, "たとえると:お店がくれる会員カード", { size: 12.5, color: GC.sub }) +
      gText(60, 48, "あなたのブラウザ", { size: 11, weight: 800 }) +
      gText(300, 48, "Webサイト", { size: 11, weight: 800 }) +
      `<line x1="60" y1="56" x2="60" y2="210" stroke="${GC.line}" stroke-width="2" stroke-dasharray="4 4"/>` +
      `<line x1="300" y1="56" x2="300" y2="210" stroke="${GC.line}" stroke-width="2" stroke-dasharray="4 4"/>` +
      gText(14, 82, "1回目", { size: 11, weight: 800, anchor: "start", color: GC.blue }) +
      gArrow(64, 90, 294, 90, id, GC.blue, 2) +
      gText(180, 84, "はじめて見る", { size: 10.5, weight: 700, color: GC.sub }) +
      gArrow(296, 122, 132, 122, id, GC.blue, 2) +
      gText(214, 116, "このカードを持っていて", { size: 10.5, weight: 700, color: GC.sub }) +
      card(62, 104) +
      gText(14, 172, "2回目", { size: 11, weight: 800, anchor: "start", color: GC.blue }) +
      card(62, 158) +
      gArrow(132, 178, 294, 178, id, GC.blue, 2) +
      gText(214, 172, "カードを見せる", { size: 10.5, weight: 700, color: GC.sub }) +
      gText(214, 200, "「おかえりなさい」", { size: 11.5, weight: 800, color: GC.blue }) +
      gText(180, 234, "サイトが、ブラウザに小さな情報を預けておくしくみ", { size: 11.5, weight: 800 }) +
      gText(180, 252, "ログイン状態の保存などに使う", { size: 10.5, weight: 700, color: GC.sub })
  );
}

/** トレーサビリティ:たどれる記録 */
function figTraceability() {
  const id = gId("tr");
  const st = ["農場", "工場", "お店", "あなた"];
  const sub = ["いつ・どこで育てた", "いつ加工した", "いつ届いた", "QRコードで調べる"];
  return gSvg(
    360,
    196,
    gArrowDef(id, GC.blue) +
      gArrowDef(id + "a", GC.amber) +
      gText(180, 22, "例:食べ物がどこから来たか、さかのぼって調べる", { size: 12, color: GC.sub }) +
      st
        .map((s, i) => {
          const x = 6 + i * 89;
          return (
            gBox(x, 44, 80, 50, i === 3, { rx: 10 }) +
            gText(x + 40, 66, s, { size: 13, weight: 800 }) +
            gText(x + 40, 84, sub[i], { size: 8.5, weight: 700, color: GC.sub }) +
            (i < 3 ? gArrow(x + 81, 69, x + 88, 69, id, GC.blue, 2) : "")
          );
        })
        .join("") +
      `<path d="M320 104 L320 128 L46 128 L46 108" fill="none" stroke="${GC.amber}" stroke-width="2.5" marker-end="url(#${id}a)"/>` +
      gText(184, 146, "記録をたどって、さかのぼれる", { size: 11, weight: 800, color: "#b45309" }) +
      gText(180, 182, "問題が起きたとき、原因の場所をすぐ見つけられる", { size: 12, weight: 800 })
  );
}

/** バックアップ:別の場所に複製を置く */
function figBackup() {
  const id = gId("bk");
  return gSvg(
    360,
    214,
    gArrowDef(id, GC.blue) +
      gText(180, 22, "壊れたり消えたりしたときのために、別の場所に複製を置く", { size: 11.5, color: GC.sub }) +
      gBox(10, 48, 110, 80, false, { rx: 10 }) +
      gText(65, 80, "パソコン", { size: 12.5, weight: 800 }) +
      gText(65, 100, "(元のデータ)", { size: 10, weight: 700, color: GC.sub }) +
      gArrow(124, 70, 210, 60, id, GC.blue, 2) +
      gArrow(124, 106, 210, 116, id, GC.blue, 2) +
      gText(166, 52, "複製", { size: 10.5, weight: 800, color: GC.blue }) +
      gBox(214, 38, 140, 44, true, { rx: 10 }) +
      gText(284, 66, "外付けの記録装置", { size: 11.5, weight: 800 }) +
      gBox(214, 96, 140, 44, true, { rx: 10 }) +
      gText(284, 124, "クラウド", { size: 11.5, weight: 800 }) +
      gText(180, 172, "同じ場所に置くと、一緒に壊れることがある", { size: 11.5, weight: 700, color: GC.sub }) +
      gText(180, 198, "元と別の場所に、定期的に複製する", { size: 12.5, weight: 800 })
  );
}

/** デジタルタトゥー:消しても複製が残る */
function figDigitalTattoo() {
  const copies = [
    [208, 44, "スクショ"],
    [306, 60, "転載"],
    [208, 108, "まとめサイト"],
    [306, 124, "検索結果"],
  ];
  return gSvg(
    360,
    228,
    gText(180, 22, "一度広まった投稿は、元を消しても残り続ける", { size: 12.5, color: GC.sub }) +
      `<rect x="16" y="64" width="120" height="84" rx="10" fill="#fff" stroke="${GC.sub}" stroke-width="2" stroke-dasharray="6 4"/>` +
      gText(76, 98, "元の投稿", { size: 12, weight: 800, color: GC.sub }) +
      gText(76, 118, "削除した", { size: 11, weight: 800, color: GC.red }) +
      `<line x1="40" y1="84" x2="112" y2="132" stroke="${GC.red}" stroke-width="2.5"/>` +
      copies
        .map(([x, y]) => `<line x1="138" y1="106" x2="${x - 46}" y2="${y + 20}" stroke="${GC.line}" stroke-width="1.5"/>`)
        .join("") +
      copies
        .map(
          ([x, y, t]) =>
            `<rect x="${x - 44}" y="${y}" width="88" height="40" rx="8" fill="${GC.redLight}" stroke="${GC.red}" stroke-width="2"/>` +
            gText(x, y + 25, t, { size: 11, weight: 800, color: GC.red })
        )
        .join("") +
      gText(180, 206, "入れ墨(タトゥー)のように、消すのがむずかしい", { size: 12, weight: 800 })
  );
}

/** パスワードの使い回し */
function figPasswordReuse() {
  const svc = ["ゲーム", "SNS", "通販"];
  const side = (x, same, title) => {
    const on = !same;
    return (
      gBox(x, 36, 172, 196, on, { fill: on ? "#f0fdf4" : "#fef2f2", stroke: on ? GC.green : GC.red }) +
      gText(x + 86, 58, title, { size: 12.5, weight: 800, color: on ? GC.green : GC.red }) +
      svc
        .map((s, i) => {
          const y = 72 + i * 40;
          const leaked = same || i === 0;
          return (
            `<rect x="${x + 12}" y="${y}" width="64" height="30" rx="6" fill="#fff" stroke="${GC.sub}"/>` +
            gText(x + 44, y + 20, s, { size: 11, weight: 800 }) +
            `<rect x="${x + 84}" y="${y}" width="76" height="30" rx="6" fill="${leaked ? GC.redLight : "#fff"}" stroke="${leaked ? GC.red : GC.sub}"/>` +
            gText(x + 122, y + 20, same ? "hana2024" : ["G7#kq", "s!9Lm", "T2@wv"][i], { size: 10.5, weight: 800, mono: true, color: leaked ? GC.red : GC.navy })
          );
        })
        .join("") +
      gText(x + 86, 210, same ? "1つもれると、全部入られる" : "もれても、被害は1つだけ", { size: 11, weight: 800, color: on ? GC.green : GC.red })
    );
  };
  return gSvg(
    360,
    262,
    gText(180, 22, "ゲームのパスワードがもれたら、どうなる?", { size: 12.5, color: GC.sub }) +
      side(4, true, "× 使い回し") +
      side(184, false, "○ サービスごとに変える") +
      gText(180, 254, "長く推測されにくいものを、サービスごとに", { size: 12, weight: 800 })
  );
}

/* ── 「考えるヒント」 ── */
Object.assign(TERM_HINTS, {
  個人情報: {
    meaning: "「個人」はひとりの人。名前や生年月日のように、組み合わせると「だれのことか」が分かってしまう情報のこと。",
    concept: "名前・生年月日・住所のように、それを見ると「どの人か」が特定できる情報。ひとりの人(個人)についての情報を何と呼ぶ?",
  },
  プライバシー: {
    meaning: "英語の privacy は「ひとりにしておいてもらうこと」。家の中の様子や日記のように、他人に知られたくない私生活に関係する。",
    concept: "家の中の様子や日記のように、私生活のことを他人に知られたくないという権利。英語から来たカタカナの言葉。",
  },
  肖像権: {
    meaning: "「肖像」は、人の顔や姿を写した絵や写真のこと。勝手に撮られたり、ネットにのせられたりしない権利。",
    concept: "自分の顔や姿を、勝手に撮られたり公開されたりしない権利。顔や姿を写したものを、漢字で何と言う?",
  },
  パブリシティ権: {
    meaning: "publicity は「世の中に知られること・宣伝」。有名人の名前や写真には、人を集めるお金の価値がある。それを守る権利。",
    concept: "有名人の名前や写真を、勝手に商品の宣伝に使われない権利。名前や顔が持つ「お金を生む力」を守る。英語の「宣伝・知名度」から来た言葉。",
  },
  著作権: {
    meaning: "「著作」は、文章・音楽・絵などを作ること。作った作品を、ほかの人が勝手にコピーしたり配ったりできないようにする。",
    concept: "小説・音楽・絵などの作品を守る権利。特許とちがって、作った瞬間に生まれ、登録はいらない。",
  },
  著作者人格権: {
    meaning: "作品と作者の「心(人格)」の結びつきを守る権利。作者名の表示や、勝手に作り変えられないことなど。ほかの人に譲れない。",
    concept: "作品を作った人の「人格(気持ち・名誉)」を守る権利。名前の表示や、勝手に作り変えられないこと。お金の権利とちがい、譲ることができない。",
  },
  著作隣接権: {
    meaning: "「隣接」は、となり合っていること。作品を作った人のとなりで、歌手・レコード会社・放送局など「作品を伝える人」が持つ権利。",
    concept: "作った人ではなく、歌手・演奏家・レコード会社・放送局など「作品を人々に伝える人」の権利。著作権の「となり」にある権利。",
  },
  産業財産権: {
    meaning: "「産業」に役立つアイデアやデザインを守る権利のグループ。特許権・実用新案権・意匠権・商標権の4つ。特許庁への出願・登録が必要。",
    concept: "特許権・実用新案権・意匠権・商標権の4つをまとめた呼び名。ものづくりや商売(産業)に関わる権利。",
  },
  特許権: {
    meaning: "「特別に許す」と書く。新しい技術の発明をした人に、一定の期間、その発明を独り占めで使うことを国が許す。",
    concept: "新しい技術の「発明」を守る権利。特許庁に出願し、認められると、決まった期間は発明した人だけが使える。",
  },
  実用新案権: {
    meaning: "「実用」は実際に役立つこと、「新案」は新しい工夫。発明ほど高度でなくてもよい、物の形や組み合わせの工夫を守る。",
    concept: "発明ほど高度でなくてもよい、物の形や組み合わせの「役に立つ新しい工夫」を守る権利。",
  },
  意匠権: {
    meaning: "「意匠」は、見た目を美しくするための工夫(デザイン)のこと。製品の形・模様・色を守る。",
    concept: "製品の「見た目のデザイン」(形・模様・色)を守る権利。デザインを表す、少しむずかしい漢字2文字の言葉。",
  },
  商標権: {
    meaning: "「商標」は、商品につけるしるし(マーク)のこと。会社のロゴや商品名を、ほかの会社がまねできないようにする。",
    concept: "会社のロゴや商品の名前など、「どの会社の商品か」を見分けるマークを守る権利。更新すれば、ずっと守り続けられる。",
  },
  知的財産権: {
    meaning: "「知的」は、頭を使って生み出したもの。発明・デザイン・作品など、目に見えない「アイデアの財産」を守る権利をまとめた呼び名。",
    concept: "発明・デザイン・マーク・作品など、頭で生み出した「財産」を守る権利をすべてまとめた呼び名。著作権も産業財産権も、この中に入る。",
  },
  クリエイティブ・コモンズ: {
    meaning: "creative は「創作の」、commons は「みんなで使う共有地」。作者が「この条件なら自由に使ってよい」と示すためのしるし。",
    concept: "作者が「名前を書けば使ってよい」「お金もうけには使わないで」など、使ってよい条件を示すための国際的なしるし(ライセンス)。",
  },
  引用: {
    meaning: "「引いて用いる」と書く。ほかの人の文章の一部を、自分の文章の中で使うこと。出典を書き、「」で区別するなどの条件がある。",
    concept: "ほかの人の文章の一部を、出典を書いて「」でくくり、自分の文章の中で使うこと。自分の文章が中心(主)でなければならない。",
  },
  出典: {
    meaning: "「出どころ」となる本や資料のこと。レポートで「この文はどの本・どのサイトから来たか」を書いておく。",
    concept: "使った文章や情報が「どこから出たか」という元の本やサイトのこと。レポートの最後に、書名・作者・URL などを書く。",
  },
  二次利用: {
    meaning: "「二次」は2回目。もともとの目的とは別の目的で、作品をもう一度使うこと。たとえば、新聞の写真をポスターに使うなど。",
    concept: "もとの作品を、最初とは別の目的でもう一度使うこと。新聞の写真をポスターに使う、など。「2回目の利用」と考えよう。",
  },
  海賊版: {
    meaning: "船をおそって宝をうばう「海賊」のように、権利を持つ人の許可なく作られたコピー品のこと。マンガの違法サイトなど。",
    concept: "権利を持つ人の許可なく複製された、不正な製品。人の宝をうばう「海の盗賊」にたとえた言葉。",
  },
  不正コピー: {
    meaning: "「不正」は正しくないこと。許可をもらわずにソフトや作品を複製する「行為」のこと。",
    concept: "著作権を持つ人の許可を得ないで、ソフトや作品を複製する「行為」。正しくない(不正な)複製と考えよう。",
  },
  情報モラル: {
    meaning: "moral は「道徳・正しい行い」。ネットやスマホを使うときに、人を傷つけず、ルールを守って行動するための考え方。",
    concept: "情報社会で、ほかの人を傷つけず、正しく行動するための考え方や態度。「道徳」を英語で何と言う?",
  },
  情報リテラシー: {
    meaning: "literacy は、もとは「読み書きの力」。情報を集め、正しいか見きわめ、うまく使って、発信する力のこと。",
    concept: "情報を集める・見きわめる・使う・発信する、という一連の力。英語で「読み書きの力」を表す言葉が使われている。",
  },
  メディアリテラシー: {
    meaning: "テレビ・新聞・ネットなどのメディアの情報を、そのまま信じず「本当かな?」「だれが何のために?」と読み解く力。",
    concept: "テレビやネットのニュースを、うのみにせず「だれが・何のために伝えているか」を考えて読み解く力。情報を伝える媒体の名前がつく。",
  },
  デジタルシティズンシップ: {
    meaning: "citizenship は「市民であること」。デジタル社会の一員(市民)として、責任をもって、よりよく使っていこうという考え方。",
    concept: "「〜してはいけない」と禁止するだけでなく、デジタル社会の一員(市民)として、責任ある使い方を自分で考えていこうという考え方。",
  },
  デジタルデバイド: {
    meaning: "divide は「分ける・分かれ目」。パソコンやネットを使える人と使えない人の間に、得られる情報や機会の差が生まれること。",
    concept: "ネットを使える人と使えない人の間にできる「格差」。地域や年齢、収入などで生まれる。英語で「分かれ目」は divide。",
  },
  情報弱者: {
    meaning: "情報を手に入れたり使いこなしたりする機会や力が少なく、不利になってしまう人のこと。",
    concept: "情報を手に入れる機会や使う力が少なく、不利な立場になってしまう人。情報について「弱い立場の人」と考えよう。",
  },
  ユニバーサルデザイン: {
    meaning: "universal は「すべての人の」。はじめから、年齢や障がいの有無に関係なく、だれでも使いやすいように作ること。",
    concept: "あとから障壁を取り除くのではなく、「はじめから」すべての人が使いやすいように作るという考え方。英語で「すべての人の」は universal。",
  },
  バリアフリー: {
    meaning: "barrier は「障壁(じゃまなもの)」、free は「〜がない」。段差などの障壁を、あとから取り除くこと。",
    concept: "階段にスロープを付けるなど、すでにある障壁(バリア)を取り除くこと。「〜がない」は英語で free。",
  },
  アクセシビリティ: {
    meaning: "access は「近づく・利用する」、-ability は「できる度合い」。だれもが情報や機器をどれくらい使えるか、という度合い。",
    concept: "目や耳が不自由な人も含めて、だれもが情報や機器を「どれだけ使えるか」という度合い。英語の access(利用する)から来た言葉。",
  },
  個人情報保護法: {
    meaning: "名前のとおり、個人情報を集めたり使ったりする会社などに、正しい扱い方を義務づける法律。",
    concept: "会社や団体が、名前や住所などのデータを集めて使うときの、正しい扱い方を定めた法律。",
  },
  マイナンバー法: {
    meaning: "日本に住む一人ひとりにつけられた12けたの番号(マイナンバー)の使い方と、その番号の守り方を定めた法律。",
    concept: "一人ひとりにつけられた12けたの番号について、使ってよい場面や守り方を定めた法律。番号の英語での呼び方が名前に入る。",
  },
  不正アクセス禁止法: {
    meaning: "他人の ID やパスワードを勝手に使ってログインすることなど、許可なくコンピュータに入りこむ行為を禁じる法律。",
    concept: "他人の ID やパスワードを勝手に使ってログインすることを禁じる法律。友だちのアカウントに入るだけでも違反になる。",
  },
  特定電子メール法: {
    meaning: "宣伝のメール(広告メール)を、受け取ることに同意していない人に送ることなどを規制する法律。迷惑メール対策。",
    concept: "迷惑メールを減らすため、同意していない人への広告メールの送信を規制する法律。電子メールの法律と考えよう。",
  },
  プロバイダ責任制限法: {
    meaning: "ネット上で悪口を書かれたときなどに、サービスを運営する会社(プロバイダ)の責任の範囲や、書いた人の情報の開示請求を定めた法律。",
    concept: "ネットで悪口を書かれたとき、サイトを運営する会社に削除や、書いた人の情報の開示を求める手続きなどを定めた法律。",
  },
  電子署名法: {
    meaning: "紙のはんこと同じように、電子の書類にした電子署名にも、本人が作ったという効力を認める法律。",
    concept: "電子の書類に付けた「電子のはんこ」に、紙のはんこと同じような効力を認めた法律。",
  },
  サイバーセキュリティ基本法: {
    meaning: "「サイバー」はネットやコンピュータの世界。国がサイバー攻撃からどう守るか、その基本の方針を定めた法律。",
    concept: "ネットやコンピュータへの攻撃から国を守るための、国の取り組みの基本を定めた法律。",
  },
  知的財産基本法: {
    meaning: "発明や作品などの知的財産を、どう生み出し、守り、活用していくか、国の基本の方針を定めた法律。",
    concept: "発明・デザイン・作品などの「アイデアの財産」を生み出し、守り、活用するための、国の基本方針を定めた法律。",
  },
  フィッシング詐欺: {
    meaning: "fishing(魚つり)のように、本物そっくりのメールをえさにして偽サイトに誘い、ID やパスワードをつり上げる詐欺。",
    concept: "本物そっくりのメールで偽サイトに誘い、ID やパスワードを入力させて盗む詐欺。えさで魚をつることにたとえた名前。",
  },
  ワンクリック詐欺: {
    meaning: "one click(1回クリック)しただけで「登録完了。料金を払え」と表示して、お金を払わせようとする詐欺。",
    concept: "リンクを1回押しただけで「契約しました。料金を払ってください」と表示する詐欺。あわてて払わず、無視してよい。",
  },
  なりすまし: {
    meaning: "「なりすます」は、その人のふりをすること。他人の ID を使ったり、他人のふりをしたアカウントを作ったりする。",
    concept: "他人のふりをして、メールを送ったりサービスを使ったりすること。「その人に成りきる」ことを表す言葉。",
  },
  スパムメール: {
    meaning: "受け取る人の都合を考えず、一方的に大量に送られてくる迷惑メールのこと。",
    concept: "頼んでもいないのに、広告などが一方的に大量に送りつけられる迷惑メール。",
  },
  チェーンメール: {
    meaning: "chain は「くさり」。「〇人に回してください」と転送を求め、くさりのようにつながって広がっていくメール。",
    concept: "「このメールを5人に転送して」と、転送を求めて広がっていくメール。くさり(chain)のようにつながる。",
  },
  デマ情報: {
    meaning: "根拠のない、まちがった情報のこと。災害のときなどに広まりやすい。もとはドイツ語の「デマゴギー」(うその宣伝)から。",
    concept: "根拠がなく、まちがっている情報。災害のときに「動物園からライオンが逃げた」のように広まることがある。カタカナ2文字+情報。",
  },
  フェイクニュース: {
    meaning: "fake は「にせもの」。本当のニュースのように見せかけた、うその報道や情報のこと。",
    concept: "本物の報道のように見せかけた、うそのニュース。英語で「にせもの」は fake。",
  },
  ステルスマーケティング: {
    meaning: "stealth は「こっそり・隠れて」。宣伝だと分からないように宣伝すること(ステマ)。2023年から法律で規制されている。",
    concept: "お金をもらっているのに、ふつうの感想のように見せかける宣伝。レーダーに映らない「こっそり」飛ぶ飛行機と同じ言葉がつく。",
  },
  炎上: {
    meaning: "火が燃え広がるように、SNS の投稿などに批判のコメントが一気に集まり、広がっていくこと。",
    concept: "SNS の投稿に批判が殺到し、どんどん広がっていくこと。火が燃え上がる様子にたとえた言葉。",
  },
  誹謗中傷: {
    meaning: "「誹謗」は悪口を言うこと、「中傷」は根拠のないことで人を傷つけること。ネットでの書きこみでも罪になることがある。",
    concept: "根拠のないことで他人を悪く言い、名誉を傷つけること。ネットの書きこみでも、名誉毀損や侮辱の罪になることがある。",
  },
  ネットいじめ: {
    meaning: "SNS やメッセージアプリなど、インターネットの上で行われるいじめ。悪口・仲間外し・画像の拡散など。",
    concept: "グループから外す、悪口を書く、写真を広めるなど、インターネットの上で行われるいじめ。",
  },
  SNS疲れ: {
    meaning: "SNS で「いいね」の数や、すぐ返信しなきゃという気持ちに追われて、心がつかれてしまうこと。",
    concept: "「いいね」の数を気にしたり、すぐに返信しなければと感じたりして、心がつかれてしまうこと。",
  },
  ネット依存: {
    meaning: "「依存」は、それなしでいられなくなること。インターネットをやめたくてもやめられず、生活に影響が出る状態。",
    concept: "やめようと思ってもインターネットを使い続けてしまい、睡眠や生活に影響が出る状態。",
  },
  ゲーム障害: {
    meaning: "ゲームをする時間を自分で調整できず、生活や健康に大きな支障が出る状態。WHO(世界保健機関)が病気の1つと認めている。",
    concept: "ゲームを自分でやめられず、勉強や睡眠などに大きな支障が出る状態。WHO が病気の1つとして認めている。",
  },
  スマホ依存: {
    meaning: "スマートフォンが手元にないと落ち着かず、使うのをやめられなくなる状態。",
    concept: "スマートフォンを手放せず、ないと不安になってしまう状態。インターネット全体ではなく、特定の機器の名前がつく。",
  },
  情報セキュリティ: {
    meaning: "security は「安全」。情報を、見てよい人だけが(機密性)、正しいまま(完全性)、使いたいときに使える(可用性)ように守ること。",
    concept: "機密性・完全性・可用性の3つを保って、情報を守ること。英語で「安全」を表す言葉。",
  },
  マルウェア: {
    meaning: "mal は「悪い」、ware は「ソフトウェア」。ウイルス・ワーム・ランサムウェアなど、悪意のあるソフトをまとめた呼び名。",
    concept: "ウイルス・ワーム・スパイウェアなど、悪意のあるソフトをまとめた呼び名。英語の mal(悪い)から始まる。",
  },
  コンピュータウイルス: {
    meaning: "病気のウイルスが体の細胞に入りこんで増えるように、ほかのプログラムにくっついて増え、害をあたえるプログラム。",
    concept: "ほかのプログラムにくっついて(感染して)増え、害をあたえるプログラム。かぜなどの病気の原因にたとえた名前。",
  },
  ワーム: {
    meaning: "worm は「虫(いもむし)」。ほかのプログラムにくっつかなくても、自分だけで複製してネットワークを通って広がる。",
    concept: "ほかのプログラムにくっつかず、自分だけで複製を作ってネットワークを広がっていくプログラム。はいまわる「虫」の英語。",
  },
  トロイの木馬: {
    meaning: "ギリシャ神話で、贈り物の大きな木馬の中に兵士がかくれて城に入りこんだ話から。便利なソフトのふりをして入りこむ。",
    concept: "役に立つソフトのふりをして入りこみ、中で悪いことをするプログラム。ギリシャ神話の、兵士がかくれた贈り物の話が由来。",
  },
  ランサムウェア: {
    meaning: "ransom は「身代金」。パソコンのデータを暗号化して使えなくし、「元に戻してほしければお金を払え」と要求する。",
    concept: "データを暗号化して使えなくし、元に戻すかわりにお金(身代金)を要求するマルウェア。英語で「身代金」は ransom。",
  },
  スパイウェア: {
    meaning: "spy は「スパイ(こっそり探る人)」。利用者が気づかないうちに、閲覧の記録や個人情報を集めて外へ送るソフト。",
    concept: "利用者が気づかないうちに、情報をこっそり集めて外へ送るソフト。こっそり探る人(spy)の名前がつく。",
  },
  キーロガー: {
    meaning: "key は「キーボードのキー」、log は「記録」。キーボードで打った文字を記録して、パスワードなどを盗む。",
    concept: "キーボードで打った文字を記録して、パスワードなどを盗み出すプログラム。キーの記録(log)をとるもの。",
  },
  ボットネット: {
    meaning: "bot は「ロボット」、net は「網・つながり」。乗っ取られて、攻撃する人の命令どおりに動く端末が、たくさんつながったもの。",
    concept: "乗っ取られて、ロボットのように命令どおり動く端末が、たくさんつながった集まり。攻撃の土台に使われる。",
  },
  DDoS攻撃: {
    meaning: "Distributed(分散した)Denial of Service(サービス停止)。たくさんの端末から一度に大量のアクセスを送り、サーバを止める。",
    concept: "たくさんの端末から、いっせいに大量のアクセスを送りつけて、サーバのサービスを止めてしまう攻撃。アルファベット4文字の名前。",
  },
  標的型攻撃: {
    meaning: "「標的」は、ねらいをつけた的のこと。特定の会社や組織だけをねらい、仕事のメールのふりをしてウイルスを送るなどする。",
    concept: "だれでもではなく、特定の会社や組織だけにねらいを定めて行う攻撃。取引先のふりをしたメールが使われる。弓矢の「的」をイメージしよう。",
  },
  ゼロデイ攻撃: {
    meaning: "弱点が見つかってから、修正プログラム(パッチ)が出るまでの「0日目」のうちに、その弱点をつく攻撃。",
    concept: "ソフトの弱点に対する修正プログラムが「まだ出ていない」うちに、その弱点をついてくる攻撃。守る日数が0日、という名前。",
  },
  ソーシャルエンジニアリング: {
    meaning: "social は「人と人との」。機械ではなく、人の油断や思いこみをついて、パスワードなどを聞き出す手口。",
    concept: "電話で上司のふりをする、肩ごしに画面をのぞくなど、技術ではなく「人の心のすき」をついて情報を盗む手口。",
  },
  ファイアウォール: {
    meaning: "firewall は「防火壁」。火事が広がらないようにする壁のように、外からのあやしい通信が入ってこないよう止める。",
    concept: "決めたルールに合わない通信を止めて、ネットワークの中を守るしくみ。火事を止める「防火壁」を英語で何と言う?",
  },
  ウイルス対策ソフト: {
    meaning: "マルウェアを見つけて取り除くソフト。新しいマルウェアに対応するため、定義ファイルを最新にしておくことが大切。",
    concept: "パソコンに入りこんだ悪いソフトを見つけて、取り除いてくれるソフト。「アンチウイルス」とも呼ばれる。",
  },
  パッチ: {
    meaning: "patch は、服の穴をふさぐ「当て布」。ソフトの不具合や弱点(穴)をふさぐための、修正のプログラム。",
    concept: "ソフトの不具合や弱点をふさぐ、修正のプログラム。服の穴に当てる布にたとえた名前。",
  },
  セキュリティホール: {
    meaning: "hole は「穴」。ソフトの作りのミスでできた、安全上の「穴」のこと。攻撃する人はここから入りこむ。",
    concept: "ソフトの作りのミスでできた、安全上の欠陥。攻撃者が入りこむ「穴」にたとえた言葉。",
  },
  多要素認証: {
    meaning: "「知っているもの(パスワード)」「持っているもの(スマホ)」「本人の特徴(指紋)」のうち、ちがう種類を2つ以上組み合わせる。",
    concept: "パスワード(知っているもの)と、スマホに届く番号(持っているもの)のように、ちがう種類の手がかりを組み合わせる本人確認。",
  },
  二段階認証: {
    meaning: "「段階」はステップのこと。ログインの確認を2回のステップに分けて行う。同じ種類の手がかりを2回使う場合もある。",
    concept: "パスワードを入れたあと、もう1回確認するというように、本人確認を「2回の手順」に分けて行う方式。",
  },
  生体認証: {
    meaning: "「生体」は生きている体のこと。指紋・顔・目の虹彩など、体の特徴で本人かどうかを確かめる。",
    concept: "指紋や顔など、体の特徴で本人かどうかを確かめる方式。忘れたり、なくしたりすることがない。",
  },
  ワンタイムパスワード: {
    meaning: "one time は「1回だけ」。一度使うと使えなくなる、使い捨てのパスワード。スマホのアプリや SMS で届く。",
    concept: "1回だけ使える、使い捨てのパスワード。もし盗まれても、次のログインには使えない。",
  },
  パスワード管理: {
    meaning: "パスワードを安全に作り、しまい、使うこと。長く推測されにくいものを、サービスごとに変えるのが基本。",
    concept: "推測されにくいパスワードを作り、使い回さず、安全にしまっておくこと。",
  },
  暗号化: {
    meaning: "決まり(鍵)を使って、データを第三者には読めない形に変えること。鍵を知っている人だけが元に戻せる。",
    concept: "データを、鍵を知らない人には意味が分からない形に変えること。「CAT」を「FDW」にするようなこと。",
  },
  復号: {
    meaning: "「復」は元にもどること。暗号化されたデータを、鍵を使って元の読める形にもどすこと。",
    concept: "意味の分からない暗号文を、鍵を使って元の読める文にもどすこと。「元にもどす」の漢字1文字が入る。",
  },
  共通鍵暗号方式: {
    meaning: "暗号化と復号に「共通の(同じ)鍵」を使う方式。合鍵のイメージ。速いが、相手に鍵を安全に渡すのがむずかしい。",
    concept: "閉める鍵と開ける鍵が同じ「合鍵」の方式。処理は速いが、相手に鍵を安全に渡す方法が問題になる。",
  },
  公開鍵暗号方式: {
    meaning: "だれでも使ってよい「公開された鍵」で暗号化し、本人だけが持つ「秘密鍵」で復号する方式。南京錠を配るイメージ。",
    concept: "だれでも閉められる南京錠を配り、開ける鍵は本人だけが持つイメージ。暗号化と復号でちがう鍵を使う方式。",
  },
  電子署名: {
    meaning: "電子の書類に付ける「電子のはんこ」。だれが作ったか、とちゅうで書きかえられていないかを確かめられる。",
    concept: "電子の文書に付けて、作った人と、書きかえられていないことを証明するしくみ。紙の書類のはんこやサインにあたる。",
  },
  電子証明書: {
    meaning: "「印鑑証明書」の電子版のようなもの。電子署名が本当にその人のものかを、認証局という信頼できる機関が証明する。",
    concept: "認証局という機関が発行する、「この人は本人です」と示すデジタルの証明書。印鑑証明書にあたる。",
  },
  "SSL/TLS": {
    meaning: "Web の通信を暗号化して、とちゅうで盗み見られたり書きかえられたりしないようにするしくみ。HTTPS はこれを使っている。",
    concept: "Web の通信を暗号化して安全にするしくみ。HTTPS の「S」を支えている。アルファベット3文字の名前が2つ並ぶ。",
  },
  HTTPS通信: {
    meaning: "HTTP に Secure(安全)の S が付いたもの。SSL/TLS で暗号化した Web の通信で、アドレスバーに鍵マークが出る。",
    concept: "アドレスが「https://」で始まり、鍵マークが表示される、暗号化された Web の通信。",
  },
  サイバー犯罪: {
    meaning: "「サイバー」はネットやコンピュータの世界のこと。コンピュータやネットワークを悪用した犯罪をまとめて言う。",
    concept: "不正アクセスやネット詐欺など、コンピュータやネットワークを悪用した犯罪のまとめた呼び名。",
  },
  不正アクセス: {
    meaning: "許可を得ていない人が、他人の ID を使ったり弱点をついたりして、コンピュータやサービスに入りこむこと。",
    concept: "許可がないのに、他人のシステムやアカウントに入りこむ行為。法律で禁止されている。",
  },
  データ漏えい: {
    meaning: "「漏えい」は、中のものがもれ出ること。守るべき情報が、外部にもれてしまうこと。",
    concept: "顧客の名簿などの大事な情報が、外部にもれ出てしまうこと。水がもれるイメージ。",
  },
  バックアップ: {
    meaning: "back up は「予備として支える」。壊れたり消えたりしたときのために、データの複製を別の場所に保存しておくこと。",
    concept: "データが消えたときのために、複製を別の場所に保存しておくこと。",
  },
  リスクマネジメント: {
    meaning: "risk は「危険」、management は「管理」。危険を予想して評価し、対策を決めて実行し、見直すまでの全体の管理。",
    concept: "起こりうる危険を予想して、対策を決めて実行し、見直していく管理のやり方全体。英語で「管理」は management。",
  },
  リスクアセスメント: {
    meaning: "assessment は「評価」。どんな危険があるかを洗い出し、起こりやすさと影響の大きさで評価すること。",
    concept: "どんな危険があるかを洗い出し、どれくらい起こりやすく、どれくらい影響が大きいかを評価する作業。英語で「評価」は assessment。",
  },
  "BCP(事業継続計画)": {
    meaning: "Business Continuity Plan の略。地震や感染症などが起きても、大事な仕事を止めない(または早く再開する)ための計画。",
    concept: "災害が起きても、会社の大事な仕事を続けたり、早く再開したりするために前もって決めておく計画。英語3文字の略で呼ばれる。",
  },
  コンプライアンス: {
    meaning: "compliance は「従うこと」。法律や社会のルールを守って行動すること。会社では「法令遵守」とも言う。",
    concept: "法律や社会のルールをきちんと守ること。「法令遵守」と訳されるカタカナの言葉。",
  },
  情報公開制度: {
    meaning: "国や市町村などが持っている行政の情報を、国民が求めたら見せる(開示する)しくみ。",
    concept: "役所が持っている文書を、国民が請求すると見せてもらえるしくみ。",
  },
  知る権利: {
    meaning: "国民が、国や役所の持つ情報などを自由に知ることができる権利。情報公開制度はこの権利を支えるしくみ。",
    concept: "国民が政治や社会の情報を自由に受け取り、求めることができる権利。情報公開制度を支える考え方。",
  },
  忘れられる権利: {
    meaning: "昔の自分の情報が、いつまでもネットに残らないよう、削除を求める権利。ヨーロッパ(EU)では規則で認められている。",
    concept: "ネットに残った昔の自分の情報を、消してほしいと求める権利。「覚えておかれない」権利と考えよう。",
  },
  オプトイン: {
    meaning: "opt は「選ぶ」、in は「中へ」。本人が「参加する(受け取る)」と選んだときにだけ、メールなどを送る方式。",
    concept: "本人が前もって「受け取る」と同意したときにだけ、広告メールなどを送る方式。英語の in(中へ・参加)がつく。",
  },
  オプトアウト: {
    meaning: "opt は「選ぶ」、out は「外へ」。最初は送られてきて、本人が「やめたい」と言ったら止める方式。",
    concept: "最初から送られてきて、いやなら本人が「やめる」と申し出る方式。英語の out(外へ・抜ける)がつく。",
  },
  "クッキー(Cookie)": {
    meaning: "Web サイトが、訪れた人のブラウザに小さな情報を預けておくしくみ。お店の会員カードのように、次に来たとき「同じ人だ」と分かる。",
    concept: "Web サイトがブラウザに小さな情報を預け、次に来たときに同じ人だと分かるようにするしくみ。お菓子と同じ名前。",
  },
  トレーサビリティ: {
    meaning: "trace は「たどる」、ability は「できること」。商品がいつ・どこで作られ、どう運ばれたかを、さかのぼってたどれること。",
    concept: "食べ物などが、いつ・どこで作られ、どう運ばれてきたかを記録して、あとからたどれるようにすること。",
  },
  デジタルタトゥー: {
    meaning: "tattoo は入れ墨。一度ネットに出た投稿や写真は、コピーされて広がり、入れ墨のように消すのがむずかしいということ。",
    concept: "一度ネットに出た情報が、コピーされて残り続け、消すことがむずかしいこと。肌に彫った絵にたとえた言葉。",
  },
  "e-ラーニング": {
    meaning: "e は electronic(電子の)の頭文字。インターネットを使って、パソコンやスマホで学ぶ学び方。",
    concept: "インターネットを使い、パソコンやスマホで学ぶ学習の形。電子メールと同じ頭文字がつく。",
  },
  テレワーク: {
    meaning: "tele は「離れた」、work は「働く」。情報通信技術を使って、会社から離れた家などで働くこと。",
    concept: "パソコンとネットを使い、会社に行かずに家などで働くこと。テレビや電話と同じ「離れた」の意味の言葉がつく。",
  },
  シェアリングエコノミー: {
    meaning: "share は「分け合う」、economy は「経済」。使っていない車や部屋などを、個人どうしで貸し借りするしくみ。",
    concept: "空いている部屋や車などを、ネットを通して個人どうしで貸し借りする経済のしくみ。英語で「分け合う」は share。",
  },
  プラットフォーマー: {
    meaning: "platform は「土台・乗り場」。たくさんの人や会社が集まる、巨大なネットサービスの土台を運営する会社。",
    concept: "検索・通販・SNS など、たくさんの人や会社が集まる巨大なネットの土台を運営する事業者。駅の乗り場を表す英語から。",
  },
  サブスクリプション: {
    meaning: "subscription は、もとは雑誌などの「定期購読」。毎月決まった料金を払って、その間はサービスを使い放題にする方式。",
    concept: "毎月決まった料金を払うと、その期間はサービスを使える方式(サブスク)。音楽や動画の配信でよく使われる。",
  },
  キャッシュレス決済: {
    meaning: "cash は「現金」、less は「〜なし」。クレジットカードや電子マネー、QR コードなど、現金を使わない支払い方。",
    concept: "クレジットカード・電子マネー・QR コードなど、現金を使わない支払い方。英語で「現金なし」と表す言葉が入る。",
  },
});

Object.assign(QUESTION_HINTS, {
  app_soc1: "写真に写っている友だちの立場になって考えよう。自分の顔が、知らないうちにネットにのっていたらどう思う?",
  app_soc2: "1つのサービスからパスワードがもれたとき、ほかのサービスはどうなるかを、選択肢ごとに考えてみよう。",
  app_soc3: "そのメールが偽物だったとしたら、メールの中のリンクの先はどこにつながっているだろう?",
  app_soc4: "ほかの人の文章を使ってよい条件を思い出そう。「どこから持ってきたか」と「どこからどこまでか」が分かる必要がある。",
});

(function attachSocietyGuides() {
  const T = (term, svg, caption) => {
    TERM_DIAGRAMS[term] = { svg, caption };
  };

  T("知的財産権", figIpRights("all"), "知的財産権は、頭で生み出したものを守る権利のまとめた呼び名");
  T("産業財産権", figIpRights("ind"), "産業財産権は、特許権・実用新案権・意匠権・商標権の4つ");
  T("特許権", figIpRights("patent"), "特許権は、技術の発明を守る");
  T("実用新案権", figIpRights("utility"), "実用新案権は、形や組み合わせの工夫を守る");
  T("意匠権", figIpRights("design"), "意匠権は、見た目のデザインを守る");
  T("商標権", figIpRights("trademark"), "商標権は、商品の名前やマークを守る");
  T("著作権", figSongRights("copy"), "著作権は、作品のコピーや配信を決める権利");
  T("著作者人格権", figSongRights("moral"), "著作者人格権は、作者の名誉や気持ちを守る。譲れない");
  T("著作隣接権", figSongRights("neighbor"), "著作隣接権は、作品を伝える人の権利");
  T("引用", figQuote("quote"), "引用は、必要な部分を「 」で区別し、出典を書いて使う");
  T("出典", figQuote("source"), "出典は、使った情報の元の本やサイト");
  T("クリエイティブ・コモンズ", figCcLicense(), "クリエイティブ・コモンズは、使ってよい条件を示すしるし");
  T("バリアフリー", figBarrierFree("bf"), "バリアフリーは、ある障壁をあとから取り除く");
  T("ユニバーサルデザイン", figBarrierFree("ud"), "ユニバーサルデザインは、はじめから誰でも使える形にする");
  T("フィッシング詐欺", figPhishing(true), "フィッシング詐欺は、偽物のサイトに入力させて盗む");

  ["マルウェア", "コンピュータウイルス", "ワーム", "トロイの木馬", "ランサムウェア", "スパイウェア", "キーロガー"].forEach((t) =>
    T(t, figMalware(t), t === "マルウェア" ? "マルウェアは、悪意のあるソフトのまとめた呼び名" : `${t}は、マルウェアの一種`)
  );
  T("ボットネット", figDdos("botnet"), "ボットネットは、乗っ取られた端末の集まり");
  T("DDoS攻撃", figDdos("ddos"), "DDoS攻撃は、たくさんの端末から大量に送りつけて止める");
  T("ゼロデイ攻撃", figZeroDay("zero"), "ゼロデイ攻撃は、修正が出る前の弱点をつく");
  T("パッチ", figZeroDay("patch"), "パッチは、弱点や不具合をふさぐ修正プログラム");
  T("セキュリティホール", figZeroDay("hole"), "セキュリティホールは、ソフトの安全上の欠陥");
  T("ファイアウォール", figFirewall(), "ファイアウォールは、ルールに合わない通信を止める");
  T("多要素認証", figAuthFactors("multi"), "多要素認証は、ちがう種類の手がかりを組み合わせる");
  T("二段階認証", figAuthFactors("two"), "二段階認証は、確認を2回の手順に分ける");
  T("生体認証", figAuthFactors("bio"), "生体認証は、体の特徴で確かめる");
  T("ワンタイムパスワード", figAuthFactors("otp"), "ワンタイムパスワードは、1回だけ使えるパスワード");
  T("暗号化", figCipher("enc"), "暗号化は、鍵を使って読めない形に変えること");
  T("復号", figCipher("dec"), "復号は、鍵を使って元の形にもどすこと");
  T("共通鍵暗号方式", figKeys("common"), "共通鍵暗号方式は、暗号化と復号に同じ鍵を使う");
  T("公開鍵暗号方式", figKeys("public"), "公開鍵暗号方式は、公開鍵で暗号化し、秘密鍵で復号する");
  T("電子署名", figSignature("sign"), "電子署名は、電子の書類のはんこ");
  T("電子証明書", figSignature("cert"), "電子証明書は、はんこが本人のものだと証明する");
  T("HTTPS通信", figHttps("https"), "HTTPS は、暗号化された Web の通信");
  T("SSL/TLS", figHttps("tls"), "SSL/TLS は、Web の通信を暗号化するしくみ");
  T("情報セキュリティ", figCia(), "情報セキュリティは、機密性・完全性・可用性を保つこと");
  T("オプトイン", figOptInOut("in"), "オプトインは、同意した人にだけ送る");
  T("オプトアウト", figOptInOut("out"), "オプトアウトは、断られるまで送る");
  T("クッキー(Cookie)", figCookie(), "Cookie は、サイトがブラウザに情報を預けるしくみ");
  T("トレーサビリティ", figTraceability(), "トレーサビリティは、作られた道すじをたどれること");
  T("バックアップ", figBackup(), "バックアップは、別の場所に複製を置くこと");
  T("デジタルタトゥー", figDigitalTattoo(), "デジタルタトゥーは、消しても残り続ける記録");
  const riskSteps = figSteps(
    "危険にそなえる手順",
    ["危険を洗い出す", "起こりやすさと影響の大きさを評価", "対策を決めて実行する", "うまくいったか見直す"],
    "①②がリスクアセスメント、全体がリスクマネジメント"
  );
  T("リスクアセスメント", riskSteps, "リスクアセスメントは、危険を洗い出して評価すること");
  T("リスクマネジメント", riskSteps, "リスクマネジメントは、評価・対策・見直しまでの全体");

  const qs = typeof APPLIED_QUESTIONS !== "undefined" ? APPLIED_QUESTIONS.society || [] : [];
  const Q = (id, svg, caption) => {
    const q = qs.find((x) => x.id === id);
    if (q) q.image = { svg, caption };
  };
  Q(
    "app_soc1",
    figSteps("友だちが写った写真を投稿する前に", ["だれが写っているかを確かめる", "本人に「投稿していい?」と聞く", "OK なら投稿する(位置情報は外す)"], "あとで伝えるのではなく、投稿する前に許可を取る"),
    "他人が写った写真は、投稿する前に本人の許可を取る"
  );
  Q("app_soc2", figPasswordReuse(), "使い回すと、1つもれただけで全部に入られる");
  Q("app_soc3", figPhishing(true), "メールのリンクではなく、自分で公式サイトを開いて確かめる");
  Q("app_soc4", figQuote(null), "引用の条件:出典を書き、引用部分を「 」で区別する");
})();
