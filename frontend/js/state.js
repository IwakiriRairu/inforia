/* Inforia — 学習状態の管理
 * 正解の判定・XP・復習日の計算は画面側で行い、結果をサーバー(Neon)に保存する。
 * localStorage は、画面をすぐ出すための控えと、送れなかった分の待ち行列として使う。
 *   - ページを開いたとき: syncState() でサーバーの記録を読み、控えを置き換える
 *     (送れていない分があるときは、先にそれを送る。この端末の記録のほうが新しいため)
 *   - 回答・セッション終了のとき: 控えを更新し、変わった分をサーバーへ送る
 */

const STORAGE_KEY = "inforia_state_v1";
const PENDING_KEY = "inforia_pending_v1";
const CONFIG_KEY = "inforia_config_v1";

/* ── XP・レベルの定義 ──
 * 出題タイプごとに正解時のXPを変える(応用問題ほど高得点)。
 * レベルNからN+1に必要なXPは「100 + (N-1)×20」で、レベルが上がるほど
 * 必要量が増えていく(RPGでよくあるカーブ)。
 *   Lv.1→2: 100XP / Lv.2→3: 120XP / Lv.3→4: 140XP …
 */
const XP_BY_TYPE = {  // 値はサーバーの設定表(app_config)で上書きされる
  basic: 10, // 用語の一問一答
  coding: 15, // コーディング(コード選択式)問題
  applied: 25, // 共通テスト対策の応用問題
};

function xpRequiredForLevel(level) {
  return 100 + (level - 1) * 20;
}

function levelFromXp(xp) {
  let level = 1;
  let remaining = xp;
  while (remaining >= xpRequiredForLevel(level)) {
    remaining -= xpRequiredForLevel(level);
    level += 1;
  }
  return level;
}

function xpProgressInLevel(xp) {
  let level = 1;
  let remaining = xp;
  while (remaining >= xpRequiredForLevel(level)) {
    remaining -= xpRequiredForLevel(level);
    level += 1;
  }
  const needed = xpRequiredForLevel(level);
  return { level, current: remaining, needed, percent: (remaining / needed) * 100 };
}

function defaultState() {
  return {
    xp: 0,
    streak: 0,
    lastActiveDate: null, // "YYYY-MM-DD"
    unitProgress: {
      // genreId: { correctIds: [termId, ...] }
    },
    genreStats: {
      // genreId: { answered: n, correct: n }
    },
    badges: [], // 獲得済みバッジID
    totalAnswered: 0,
    totalCorrect: 0,
    sessionsCompleted: 0,
    review: {
      // questionId: { genreId, stage: "learning"|"mastered"|"confirmed", due: "YYYY-MM-DD"|null,
      //               consecutive: n, lastAnswerDate: "YYYY-MM-DD" }
    },
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return { ...defaultState(), ...parsed };
  } catch (e) {
    return defaultState();
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/* デモ・動作確認用: 日付を進めて「次の日」の復習を確かめられるようにする(マイページから操作) */
const DEV_OFFSET_KEY = "inforia_dev_offset_days";

function devOffsetDays() {
  try {
    return Number(localStorage.getItem(DEV_OFFSET_KEY)) || 0;
  } catch (e) {
    return 0;
  }
}

function setDevOffsetDays(n) {
  localStorage.setItem(DEV_OFFSET_KEY, String(Math.max(0, n)));
}

function dateToStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function todayStr() {
  const d = new Date();
  d.setDate(d.getDate() + devOffsetDays());
  return dateToStr(d);
}

function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return dateToStr(new Date(y, m - 1, d + n));
}

function shortDate(dateStr) {
  const [, m, d] = dateStr.split("-").map(Number);
  return `${m}/${d}`;
}

function daysBetween(a, b) {
  const msPerDay = 24 * 60 * 60 * 1000;
  const parse = (x) => {
    const [y, m, d] = x.split("-").map(Number);
    return new Date(y, m - 1, d);
  };
  return Math.round((parse(b) - parse(a)) / msPerDay);
}

/** 学習した日をストリークに反映する(1日1回のみカウント) */
function touchStreak(state) {
  const today = todayStr();
  if (state.lastActiveDate === today) {
    return state; // 今日はすでにカウント済み
  }
  if (state.lastActiveDate) {
    const diff = daysBetween(state.lastActiveDate, today);
    state.streak = diff === 1 ? state.streak + 1 : 1;
  } else {
    state.streak = 1;
  }
  state.lastActiveDate = today;
  return state;
}

function unlockBadge(state, id, newlyUnlocked) {
  if (!state.badges.includes(id)) {
    state.badges.push(id);
    newlyUnlocked.push(id);
  }
}

/* ── 復習のルール(数値はすべて仮の初期値) ──
 * 誤答 → 翌日 / 正解 → 3日後 / 異なる日に2回連続で正解 → 習得 / 習得の7日後に最終確認 /
 * 最終確認で誤答 → 習得を解除して翌日。同じ日の2回目以降の回答は復習日の判定に使わない。
 * 「習得」は問題単位の目安で、概念の理解そのものではない。
 */
// 初期値。サーバーの設定表(app_config)の値で上書きする(applyConfig)
let REVIEW_AFTER_WRONG = 1;
let REVIEW_AFTER_CORRECT = 3;
let REVIEW_FINAL_CHECK = 7;
let REVIEW_DAILY_LIMIT = 10;

function applyConfig(cfg) {
  if (!cfg) return;
  const num = (v, d) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
  REVIEW_AFTER_WRONG = num(cfg.reviewAfterWrong, REVIEW_AFTER_WRONG);
  REVIEW_AFTER_CORRECT = num(cfg.reviewAfterCorrect, REVIEW_AFTER_CORRECT);
  REVIEW_FINAL_CHECK = num(cfg.reviewFinalCheck, REVIEW_FINAL_CHECK);
  REVIEW_DAILY_LIMIT = num(cfg.reviewDailyLimit, REVIEW_DAILY_LIMIT);
  if (cfg.xpByType) {
    for (const k of Object.keys(XP_BY_TYPE)) XP_BY_TYPE[k] = num(cfg.xpByType[k], XP_BY_TYPE[k]);
  }
}

try {
  applyConfig(JSON.parse(localStorage.getItem(CONFIG_KEY)));
} catch (e) {
  /* 控えがなければ初期値のまま */
}

function isMastered(state, qid) {
  const r = state.review[qid];
  return !!r && (r.stage === "mastered" || r.stage === "confirmed");
}

function masteredCount(state, genreId) {
  return Object.values(state.review).filter(
    (r) => r.genreId === genreId && (r.stage === "mastered" || r.stage === "confirmed")
  ).length;
}

/** 期限が来た(今日以前の)復習。期限の古い順 */
function getDueReviewIds(state) {
  const today = todayStr();
  return Object.entries(state.review)
    .filter(([, r]) => r.due && r.due <= today)
    .sort((a, b) => (a[1].due < b[1].due ? -1 : a[1].due > b[1].due ? 1 : 0))
    .map(([id]) => id);
}

function nextReviewDate(state) {
  const dues = Object.values(state.review)
    .map((r) => r.due)
    .filter(Boolean)
    .sort();
  return dues[0] || null;
}

/** 1回の回答を復習の状態に反映する。結果の説明文を返す */
function updateReview(state, genreId, qid, isCorrect) {
  const today = todayStr();
  let r = state.review[qid];
  if (r && r.lastAnswerDate === today) {
    return { counted: false, text: "今日は回答済みの問題なので、復習日は変わりません。" };
  }
  if (!r) r = state.review[qid] = { genreId, stage: "learning", due: null, consecutive: 0, lastAnswerDate: null };
  r.lastAnswerDate = today;

  if (!isCorrect) {
    const wasFinal = r.stage === "mastered";
    r.stage = "learning";
    r.consecutive = 0;
    r.due = addDays(today, REVIEW_AFTER_WRONG);
    return {
      counted: true,
      text: `${wasFinal ? "最終確認で間違えたので、習得を解除しました。" : ""}明日(${shortDate(r.due)})、もう一度出ます。`,
    };
  }
  if (r.stage === "mastered") {
    r.stage = "confirmed";
    r.due = null;
    return { counted: true, text: "最終確認をクリアしました。この問題は習得済みです。" };
  }
  r.consecutive += 1;
  if (r.consecutive >= 2) {
    r.stage = "mastered";
    r.due = addDays(today, REVIEW_FINAL_CHECK);
    return { counted: true, text: `習得しました。${REVIEW_FINAL_CHECK}日後(${shortDate(r.due)})に最終確認が出ます。` };
  }
  r.due = addDays(today, REVIEW_AFTER_CORRECT);
  return { counted: true, text: `${REVIEW_AFTER_CORRECT}日後(${shortDate(r.due)})に、復習として出ます。` };
}

/** 1問の解答を記録する(正解時はXP・進捗・バッジも更新)。{ newlyUnlocked, xpAward, review } を返す
 * meta: { selectedChoice, sessionId, mode, sessionGenreId }(サーバーの回答記録に使う) */
function recordAnswer(state, genreId, qid, isCorrect, questionType, meta = {}) {
  const beforeLevel = levelFromXp(state.xp);
  const newlyUnlocked = [];

  state.totalAnswered += 1;
  touchStreak(state);

  if (!state.genreStats[genreId]) {
    state.genreStats[genreId] = { answered: 0, correct: 0 };
  }
  state.genreStats[genreId].answered += 1;

  // 習得済みの問題は、同じ問題を繰り返してXPを稼ぐことを防ぐため、XPを半分にする
  const baseXp = XP_BY_TYPE[questionType] ?? XP_BY_TYPE.basic;
  const xpAward = isMastered(state, qid) ? Math.floor(baseXp / 2) : baseXp;
  let awarded = 0;

  if (isCorrect) {
    state.totalCorrect += 1;
    state.genreStats[genreId].correct += 1;
    state.xp += xpAward;
    awarded = xpAward;

    if (state.totalCorrect === 1) unlockBadge(state, "first-quiz", newlyUnlocked);

    const afterLevel = levelFromXp(state.xp);
    if (afterLevel > beforeLevel && afterLevel >= 5) {
      unlockBadge(state, "level-5", newlyUnlocked);
    }
  }

  const review = updateReview(state, genreId, qid, isCorrect);

  if (state.streak >= 3) unlockBadge(state, "streak-3", newlyUnlocked);
  if (state.streak >= 7) unlockBadge(state, "streak-7", newlyUnlocked);

  saveState(state);
  queueSync({
    reviewIds: [qid],
    answers: [
      {
        id: newId(),
        sessionId: meta.sessionId || null,
        mode: meta.mode || "genre",
        sessionGenreId: meta.sessionGenreId || null,
        questionId: qid,
        genreId,
        questionType: questionType || "basic",
        selectedChoice: meta.selectedChoice ?? 0,
        isCorrect,
        xpAwarded: awarded,
        answerDate: todayStr(),
      },
    ],
  });
  return { newlyUnlocked, xpAward: awarded, review };
}

/** セッション(10問)完了時に呼ぶ。獲得バッジ一覧を返す。meta: { sessionId, mode, genreId } */
function recordSessionComplete(state, correctCount, totalCount, meta = {}) {
  const newlyUnlocked = [];
  state.sessionsCompleted += 1;
  unlockBadge(state, "session-clear", newlyUnlocked);
  if (correctCount === totalCount) {
    unlockBadge(state, "perfect", newlyUnlocked);
  }
  saveState(state);
  queueSync({
    sessions: meta.sessionId
      ? [{ id: meta.sessionId, mode: meta.mode || "genre", genreId: meta.genreId || null, correctCount, totalCount }]
      : [],
  });
  return newlyUnlocked;
}

/** 習得率 = 習得した問題数 ÷ ジャンルの問題数 */
function unitProgressPercent(state, genreId) {
  if (typeof genreQuestionTotal === "undefined") return 0;
  const total = genreQuestionTotal(genreId);
  return total === 0 ? 0 : Math.round((masteredCount(state, genreId) / total) * 100);
}

function accuracyPercent(state) {
  if (state.totalAnswered === 0) return 0;
  return Math.round((state.totalCorrect / state.totalAnswered) * 100);
}

function genreAccuracyPercent(state, genreId) {
  const s = state.genreStats[genreId];
  if (!s || s.answered === 0) return null;
  return Math.round((s.correct / s.answered) * 100);
}

/** デモ用: 学習記録の例を入れる(復習が数問たまっている状態にする) */
function seedDemoState() {
  const today = todayStr();
  const st = defaultState();
  st.xp = 340;
  st.streak = 5;
  st.lastActiveDate = addDays(today, -1);
  st.totalAnswered = 46;
  st.totalCorrect = 33;
  st.sessionsCompleted = 4;
  st.badges = ["first-quiz", "streak-3", "session-clear"];
  st.genreStats = {
    society: { answered: 10, correct: 7 },
    design: { answered: 6, correct: 5 },
    programming: { answered: 24, correct: 15 },
    network: { answered: 6, correct: 6 },
  };
  const mk = (genreId, stage, due, consecutive) => ({ genreId, stage, due, consecutive, lastAnswerDate: addDays(today, -2) });
  const items = {
    code_p2: mk("programming", "learning", today, 0),
    code_p6: mk("programming", "learning", addDays(today, -1), 0),
    programming_17: mk("programming", "learning", today, 0), // 2進数
    programming_21: mk("programming", "learning", today, 1), // AND演算
    programming_9: mk("programming", "learning", addDays(today, 2), 1),
    app_prog2: mk("programming", "mastered", addDays(today, 5), 2),
    programming_0: mk("programming", "confirmed", null, 2),
    programming_1: mk("programming", "confirmed", null, 2),
    society_0: mk("society", "confirmed", null, 2),
    design_0: mk("design", "mastered", addDays(today, 3), 2),
    network_0: mk("network", "learning", addDays(today, 1), 1),
  };
  st.review = items;
  return st;
}

/* ── サーバーとの同期 ───────────────────────────── */

function newId() {
  if (window.crypto?.randomUUID) return crypto.randomUUID();
  const h = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0"));
  h[6] = "4" + h[6][1];
  h[8] = ((parseInt(h[8], 16) & 0x3f) | 0x80).toString(16);
  const x = h.join("");
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`;
}

function emptyPending() {
  return { seq: 0, replace: false, reviewIds: [], answers: [], sessions: [] };
}

function loadPending() {
  try {
    return { ...emptyPending(), ...JSON.parse(localStorage.getItem(PENDING_KEY)) };
  } catch (e) {
    return emptyPending();
  }
}

function savePending(p) {
  localStorage.setItem(PENDING_KEY, JSON.stringify(p));
}

function hasPending(p) {
  return p.seq > 0;
}

/** 送る分を待ち行列に足して、送信を始める。送れなくても、次に開いたときに送り直す */
function queueSync({ reviewIds = [], answers = [], sessions = [], replace = false } = {}) {
  const p = loadPending();
  p.seq += 1;
  p.replace = p.replace || replace;
  p.reviewIds = [...new Set([...p.reviewIds, ...reviewIds])];
  p.answers.push(...answers);
  p.sessions.push(...sessions);
  savePending(p);
  return flushSync();
}

let syncChain = Promise.resolve(true);

/** 待ち行列をサーバーへ送る(重ならないよう、順番に)。送れたら true */
function flushSync() {
  syncChain = syncChain.then(sendPending, sendPending);
  return syncChain;
}

async function sendPending() {
  // 送っている間に増えた分があれば、続けて送る(最大10回)
  for (let round = 0; round < 10; round++) {
    const p = loadPending();
    if (!hasPending(p)) return true;
    if (typeof api !== "function" || !currentUserEmail()) return false;
    const st = loadState();
    const ids = p.replace ? Object.keys(st.review) : p.reviewIds;
    const review = {};
    ids.forEach((id) => {
      if (st.review[id]) review[id] = st.review[id];
    });
    const answers = p.answers.slice(0, 200);
    const sessions = p.sessions.slice(0, 50);
    const { review: _omit, ...progress } = st;
    const r = await api("PUT", "/api/state", { state: progress, review, replaceReview: p.replace, answers, sessions });
    if (!r.ok) return false;

    const now = loadPending();
    if (now.seq === p.seq && now.answers.length === answers.length && now.sessions.length === sessions.length) {
      localStorage.removeItem(PENDING_KEY);
      return true;
    }
    now.answers = now.answers.slice(answers.length);
    now.sessions = now.sessions.slice(sessions.length);
    if (p.replace) now.replace = false;
    if (now.seq === p.seq) now.reviewIds = [];
    savePending(now);
  }
  return true;
}

/** 学習記録をまるごと置き換える(マイページのデモ操作・記録の消去) */
function replaceProgress(state) {
  saveState(state);
  return queueSync({ replace: true });
}

/** ページを開いたときに呼ぶ。サーバーの記録で控えを置き換えて、state を返す。
 * 通信できないときは、控えのまま進める(最大 timeoutMs 待つ) */
async function syncState(timeoutMs = 4000) {
  try {
    return await fetchState(timeoutMs);
  } finally {
    // 受け取ったら骨組み(スケルトン)を外す。描画は同じ流れの中で続くので、空の画面は見えない
    document.body.classList.remove("is-loading");
  }
}

async function fetchState(timeoutMs) {
  if (typeof api !== "function" || !currentUserEmail()) return loadState();
  const timeout = new Promise((resolve) => setTimeout(() => resolve(null), timeoutMs));
  const work = (async () => {
    if (hasPending(loadPending())) {
      await flushSync();
      return; // この端末の記録のほうが新しいので、読み込まない
    }
    const r = await api("GET", "/api/state");
    if (r.ok && r.state && !hasPending(loadPending())) {
      applyConfig(r.config);
      localStorage.setItem(CONFIG_KEY, JSON.stringify(r.config || {}));
      saveState({ ...defaultState(), ...r.state, review: r.state.review || {} });
    }
  })();
  await Promise.race([work.catch(() => {}), timeout]);
  return loadState();
}
