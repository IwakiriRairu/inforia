/* Inforia — 認証(サーバー連携)
 * ユーザー情報とパスワードは、バックエンド(Flask + Neon)に保存する。
 * ログイン状態はサーバーが発行するCookieで保つ(同じ端末では、しばらく自動でログインしたままになる)。
 * 画面の表示を速くするため、ログイン中のユーザー名などは localStorage に控えを置く。
 * 控えは表示用で、本当にログインしているかは /api/me で確かめる。
 */

const SESSION_KEY = "inforia_session_v1";

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
  } catch (e) {
    return null;
  }
}

function writeCache(user) {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ email: user.email, username: user.username, createdAt: user.createdAt })
  );
}

function clearCache() {
  localStorage.removeItem(SESSION_KEY);
}

/** 学習記録の控え(state.js)を消す。別のユーザーの記録が混ざらないように、ログイン・登録・ログアウトで呼ぶ */
function clearProgressCache() {
  ["inforia_state_v1", "inforia_pending_v1"].forEach((k) => localStorage.removeItem(k));
}

function currentUserEmail() {
  return readCache()?.email || null;
}

function currentUserName() {
  const c = readCache();
  if (!c) return "";
  return c.username || (c.email ? c.email.split("@")[0] : "");
}

/** 登録日(マイページ用) */
function currentUserCreatedAt() {
  return readCache()?.createdAt || null;
}

function validateUsername(username) {
  if (username.length < 2 || username.length > 20) {
    return "ユーザー名は2〜20文字で入力してください。";
  }
  return null;
}

/** APIを呼ぶ。通信できないときも、{ ok:false, message } の形で返す */
async function api(method, path, body) {
  try {
    const res = await fetch(path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      credentials: "same-origin",
    });
    const data = await res.json().catch(() => null);
    if (!data) return { ok: false, status: res.status, message: "サーバーに接続できませんでした。" };
    return { status: res.status, ...data };
  } catch (e) {
    return { ok: false, status: 0, message: "サーバーに接続できませんでした。通信状況を確認してください。" };
  }
}

async function registerUser(username, email, password) {
  const r = await api("POST", "/api/register", { username, email, password });
  if (r.ok) {
    clearProgressCache();
    writeCache(r.user);
  }
  return r;
}

async function loginUser(email, password) {
  const r = await api("POST", "/api/login", { email, password });
  if (r.ok) {
    clearProgressCache();
    writeCache(r.user);
  }
  return r;
}

async function logout() {
  // まだ送れていない学習記録があれば、先に送る
  if (typeof flushSync === "function") await flushSync();
  await api("POST", "/api/logout");
  clearProgressCache();
  clearCache();
  window.location.href = "login.html";
}

async function changePassword(currentPassword, newPassword) {
  return api("POST", "/api/me/password", { currentPassword, newPassword });
}

/** ユーザー名・メールアドレスの変更(本人確認のため現在のパスワードが必要) */
async function updateAccount(username, email, password) {
  const r = await api("PATCH", "/api/me", { username, email, password });
  if (r.ok) writeCache(r.user);
  return r;
}

/** ログインが必要なページの先頭で呼ぶ。控えがなければログイン画面へ。控えがあっても、サーバーで確かめる */
function requireAuth() {
  if (!currentUserEmail()) {
    window.location.href = "login.html";
    return;
  }
  api("GET", "/api/me").then((r) => {
    if (r.status === 401) {
      // サーバー側でログインが切れている(別の端末でログアウトした、など)
      clearCache();
      window.location.href = "login.html";
    } else if (r.ok) {
      writeCache(r.user); // 他の端末での変更を反映
    }
  });
}

/* ── 画面の小さな動き:トースト通知・入力欄のシェイク ── */

/** 上から短く知らせる通知。afterReload なら、再読み込みのあとに出す */
function showToast(message, { afterReload = false } = {}) {
  if (afterReload) {
    sessionStorage.setItem("inforia_toast", message);
    return;
  }
  let el = document.getElementById("appToast");
  if (!el) {
    el = document.createElement("div");
    el.id = "appToast";
    el.className = "app-toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }
  el.textContent = message;
  if (!el.classList.contains("show")) {
    getComputedStyle(el).opacity; // 隠れた位置を確定させてから、下りてくる動きを始める
    setTimeout(() => el.classList.add("show"), 20);
  }
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => el.classList.remove("show"), 2400);
}

document.addEventListener("DOMContentLoaded", () => {
  const pending = sessionStorage.getItem("inforia_toast");
  if (pending) {
    sessionStorage.removeItem("inforia_toast");
    setTimeout(() => showToast(pending), 250);
  }
});

/** 入力欄を左右に揺らし、直すまで赤い枠にする */
function shakeFields(...inputs) {
  inputs.filter(Boolean).forEach((input) => {
    const wrap = input.closest(".input-wrap") || input;
    wrap.classList.remove("shake");
    void wrap.offsetWidth;
    wrap.classList.add("shake", "input-error");
    input.addEventListener("input", () => wrap.classList.remove("input-error"), { once: true });
  });
}

/** エラー文を出し、文の中身から当てはまる入力欄を揺らす。fields = { username, email, password } */
function showFormError(errorEl, message, fields = {}) {
  errorEl.textContent = message;
  errorEl.classList.add("show");
  const targets = [];
  if (message.includes("ユーザー名")) targets.push(fields.username);
  if (message.includes("メール")) targets.push(fields.email);
  if (message.includes("パスワード")) targets.push(fields.password);
  shakeFields(...targets);
}
