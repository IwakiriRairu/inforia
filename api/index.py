"""Inforia バックエンド(Flask / Vercel Functions)

認証と学習記録のAPI。データは Neon(PostgreSQL)に保存する。
- 正解の判定・XP・復習日の計算は画面側で行い、サーバーはその結果を保存する(docs/DB設計.md §5)。
- 接続情報は環境変数 DATABASE_URL(Vercel と Neon の連携で自動設定される)。コードには書かない。
- ログイン状態は、署名つきのCookie(HttpOnly / SameSite=Lax)。サーバーに状態を持たない。
"""
import hashlib
import os
import re
import uuid
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

import psycopg
from flask import Flask, jsonify, request, session
from psycopg import errors as pg_errors
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from werkzeug.security import check_password_hash, generate_password_hash

DATABASE_URL = os.environ.get("DATABASE_URL", "")

app = Flask(__name__)
# 秘密鍵: SECRET_KEY があればそれを使う。なければ DATABASE_URL から作る(DBの接続情報は秘密なので、代わりになる)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY") or hashlib.sha256(
    ("inforia-session|" + DATABASE_URL).encode()
).hexdigest()
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=bool(os.environ.get("VERCEL")),
    PERMANENT_SESSION_LIFETIME=timedelta(days=90),  # 同じ端末では、しばらくログインしたままにする
)

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
MIGRATIONS_DIR = Path(__file__).resolve().parent.parent / "backend" / "migrations"
JST = timezone(timedelta(hours=9))
_schema_ready = False

# (ファイル名, 適用済みかを確かめる SQL)。どの SQL も、何度流れても安全に書いてある
MIGRATIONS = [
    ("001_init.sql", "select to_regclass('public.users') is not null as done"),
    (
        "002_progress_sync.sql",
        "select exists (select 1 from information_schema.columns "
        "where table_name = 'answer_logs' and column_name = 'client_id') as done",
    ),
]

REVIEW_STAGES = {"learning", "mastered", "confirmed"}
QUESTION_TYPES = {"basic", "coding", "applied"}
SESSION_MODES = {"genre", "review"}
MAX_INT = 1_000_000_000


def connect():
    # Neon の接続プール(pgbouncer)を通るため、prepared statement は使わない
    return psycopg.connect(DATABASE_URL, row_factory=dict_row, prepare_threshold=None)


def ensure_schema(conn):
    """まだ流していないマイグレーションを順に流す(関数が起動して最初の1回だけ確かめる)"""
    global _schema_ready
    if _schema_ready:
        return
    for name, check in MIGRATIONS:
        if not conn.execute(check).fetchone()["done"]:
            conn.execute((MIGRATIONS_DIR / name).read_text(encoding="utf-8"))
            conn.commit()
    _schema_ready = True


def fail(message, status=400):
    return jsonify({"ok": False, "message": message}), status


def user_json(row):
    return {
        "username": row["username"],
        "email": row["email"],
        "createdAt": row["created_at"].date().isoformat(),
    }


def current_user_row(conn):
    uid = session.get("uid")
    if not uid:
        return None
    return conn.execute(
        "select id, username, email, password_hash, created_at from users where id = %s", (uid,)
    ).fetchone()


def validate_username(name):
    if len(name) < 2 or len(name) > 20:
        return "ユーザー名は2〜20文字で入力してください。"
    return None


def json_body():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


@app.errorhandler(Exception)
def on_error(e):
    # 内部の詳細(接続情報など)は返さない
    app.logger.exception("unhandled error")
    return fail("サーバーでエラーが起きました。しばらくしてからもう一度お試しください。", 500)


@app.get("/api/health")
def health():
    with connect() as conn:
        ensure_schema(conn)
        conn.execute("select 1")
    return jsonify({"ok": True})


@app.post("/api/register")
def register():
    body = json_body()
    username = str(body.get("username", "")).strip()
    email = str(body.get("email", "")).strip()
    password = str(body.get("password", ""))

    err = validate_username(username)
    if err:
        return fail(err)
    if not EMAIL_RE.match(email):
        return fail("メールアドレスの形式が正しくありません。")
    if len(password) < 8:
        return fail("パスワードは8文字以上で入力してください。")

    with connect() as conn:
        ensure_schema(conn)
        if conn.execute("select 1 from users where username = %s", (username,)).fetchone():
            return fail("このユーザー名はすでに使われています。", 409)
        if conn.execute("select 1 from users where email = %s", (email,)).fetchone():
            return fail("このメールアドレスはすでに登録されています。", 409)
        try:
            row = conn.execute(
                "insert into users (username, email, password_hash) values (%s, %s, %s) "
                "returning id, username, email, created_at",
                (username, email, generate_password_hash(password)),
            ).fetchone()
        except pg_errors.UniqueViolation:
            return fail("このユーザー名またはメールアドレスはすでに使われています。", 409)
        conn.execute("insert into user_progress (user_id) values (%s)", (row["id"],))
        conn.execute("insert into user_settings (user_id) values (%s)", (row["id"],))
        conn.commit()

    session.permanent = True
    session["uid"] = str(row["id"])
    return jsonify({"ok": True, "user": user_json(row)})


@app.post("/api/login")
def login():
    body = json_body()
    email = str(body.get("email", "")).strip()
    password = str(body.get("password", ""))
    with connect() as conn:
        ensure_schema(conn)
        row = conn.execute(
            "select id, username, email, password_hash, created_at from users where email = %s", (email,)
        ).fetchone()
        if not row or not check_password_hash(row["password_hash"], password):
            return fail("メールアドレスまたはパスワードが正しくありません。", 401)
        conn.execute("update users set last_login_at = now() where id = %s", (row["id"],))
        conn.commit()
    session.permanent = True
    session["uid"] = str(row["id"])
    return jsonify({"ok": True, "user": user_json(row)})


@app.post("/api/logout")
def logout():
    session.clear()
    return jsonify({"ok": True})


@app.get("/api/me")
def me():
    with connect() as conn:
        ensure_schema(conn)
        row = current_user_row(conn)
    if not row:
        return fail("ログインしていません。", 401)
    return jsonify({"ok": True, "user": user_json(row)})


@app.patch("/api/me")
def update_me():
    """ユーザー名・メールアドレスの変更(現在のパスワードが必要)"""
    body = json_body()
    username = str(body.get("username", "")).strip()
    email = str(body.get("email", "")).strip()
    password = str(body.get("password", ""))
    with connect() as conn:
        ensure_schema(conn)
        row = current_user_row(conn)
        if not row:
            return fail("ログインしていません。", 401)
        if not check_password_hash(row["password_hash"], password):
            return fail("現在のパスワードが正しくありません。", 403)
        err = validate_username(username)
        if err:
            return fail(err)
        if not EMAIL_RE.match(email):
            return fail("メールアドレスの形式が正しくありません。")
        if conn.execute(
            "select 1 from users where username = %s and id <> %s", (username, row["id"])
        ).fetchone():
            return fail("このユーザー名はすでに使われています。", 409)
        if conn.execute(
            "select 1 from users where email = %s and id <> %s", (email, row["id"])
        ).fetchone():
            return fail("このメールアドレスはすでに登録されています。", 409)
        row = conn.execute(
            "update users set username = %s, email = %s where id = %s "
            "returning id, username, email, created_at",
            (username, email, row["id"]),
        ).fetchone()
        conn.commit()
    return jsonify({"ok": True, "user": user_json(row)})


@app.post("/api/me/password")
def change_password():
    body = json_body()
    current = str(body.get("currentPassword", ""))
    new = str(body.get("newPassword", ""))
    with connect() as conn:
        ensure_schema(conn)
        row = current_user_row(conn)
        if not row:
            return fail("ログインしていません。", 401)
        if not check_password_hash(row["password_hash"], current):
            return fail("現在のパスワードが正しくありません。", 403)
        if len(new) < 8:
            return fail("新しいパスワードは8文字以上で入力してください。")
        conn.execute(
            "update users set password_hash = %s where id = %s",
            (generate_password_hash(new), row["id"]),
        )
        conn.commit()
    return jsonify({"ok": True})


# ── 学習記録 ──────────────────────────────────────────────


def as_int(value, lo=0, hi=MAX_INT):
    try:
        n = int(value)
    except (TypeError, ValueError):
        return lo
    return max(lo, min(hi, n))


def as_date(value):
    if not isinstance(value, str) or not DATE_RE.match(value):
        return None
    try:
        return date.fromisoformat(value)
    except ValueError:
        return None


def as_uuid(value):
    try:
        return uuid.UUID(str(value))
    except (TypeError, ValueError):
        return None


def as_text(value, limit):
    s = str(value or "").strip()
    return s[:limit] if s else None


def jst_today():
    return datetime.now(JST).date()


def load_config(conn):
    rows = conn.execute("select key, value from app_config").fetchall()
    cfg = {r["key"]: r["value"] for r in rows}
    return {
        "reviewAfterWrong": cfg.get("review_after_wrong", 1),
        "reviewAfterCorrect": cfg.get("review_after_correct", 3),
        "reviewFinalCheck": cfg.get("review_final_check", 7),
        "reviewDailyLimit": cfg.get("review_daily_limit", 10),
        "xpByType": cfg.get("xp_by_type", {"basic": 10, "coding": 15, "applied": 25}),
    }


def iso(d):
    return d.isoformat() if d else None


@app.get("/api/state")
def get_state():
    """ログイン中のユーザーの学習記録(画面の state.js と同じ形)と、調整できる数値"""
    with connect() as conn:
        ensure_schema(conn)
        user = current_user_row(conn)
        if not user:
            return fail("ログインしていません。", 401)
        uid = user["id"]
        conn.execute("insert into user_progress (user_id) values (%s) on conflict do nothing", (uid,))
        p = conn.execute("select * from user_progress where user_id = %s", (uid,)).fetchone()
        badges = conn.execute(
            "select badge_id from user_badges where user_id = %s order by earned_at, badge_id", (uid,)
        ).fetchall()
        reviews = conn.execute("select * from review_state where user_id = %s", (uid,)).fetchall()
        config = load_config(conn)
        conn.commit()

    state = {
        "xp": p["xp"],
        "streak": p["streak"],
        "lastActiveDate": iso(p["last_active_date"]),
        "genreStats": p["genre_stats"] or {},
        "badges": [b["badge_id"] for b in badges],
        "totalAnswered": p["total_answered"],
        "totalCorrect": p["total_correct"],
        "sessionsCompleted": p["sessions_completed"],
        "review": {
            r["question_id"]: {
                "genreId": r["genre_id"],
                "stage": r["stage"],
                "due": iso(r["due_date"]),
                "consecutive": r["consecutive"],
                "lastAnswerDate": iso(r["last_answer_date"]),
            }
            for r in reviews
        },
    }
    return jsonify({"ok": True, "state": state, "config": config})


def clean_genre_stats(raw):
    out = {}
    if isinstance(raw, dict):
        for gid, s in list(raw.items())[:50]:
            if isinstance(s, dict):
                out[str(gid)[:50]] = {"answered": as_int(s.get("answered")), "correct": as_int(s.get("correct"))}
    return out


def clean_review(raw):
    rows = []
    if not isinstance(raw, dict):
        return rows
    for qid, r in list(raw.items())[:5000]:
        if not isinstance(r, dict):
            continue
        qid = as_text(qid, 100)
        genre = as_text(r.get("genreId"), 50)
        stage = r.get("stage")
        if not qid or not genre or stage not in REVIEW_STAGES:
            continue
        rows.append(
            (qid, genre, stage, as_date(r.get("due")), as_int(r.get("consecutive"), 0, 100), as_date(r.get("lastAnswerDate")))
        )
    return rows


def clean_answers(raw):
    """回答の記録。学習日は画面の日付を使う(デモの「日付を進める」に合わせるため)。範囲外は今日にする"""
    today = jst_today()
    rows = []
    if not isinstance(raw, list):
        return rows
    for a in raw[:200]:
        if not isinstance(a, dict):
            continue
        qid = as_text(a.get("questionId"), 100)
        genre = as_text(a.get("genreId"), 50)
        if not qid or not genre:
            continue
        qtype = a.get("questionType") if a.get("questionType") in QUESTION_TYPES else "basic"
        d = as_date(a.get("answerDate"))
        if not d or d < today - timedelta(days=2) or d > today + timedelta(days=90):
            d = today
        rows.append(
            {
                "client_id": as_uuid(a.get("id")),
                "session_id": as_uuid(a.get("sessionId")),
                "mode": a.get("mode") if a.get("mode") in SESSION_MODES else "genre",
                "session_genre": as_text(a.get("sessionGenreId"), 50),
                "question_id": qid,
                "genre_id": genre,
                "question_type": qtype,
                "selected_choice": as_int(a.get("selectedChoice"), 0, 50),
                "is_correct": bool(a.get("isCorrect")),
                "xp_awarded": as_int(a.get("xpAwarded"), 0, 1000),
                "answer_date": d,
            }
        )
    return rows


@app.put("/api/state")
def put_state():
    """画面で計算した学習記録を保存する。
    review は変わった問題だけ(replaceReview が true のときは全部を置き換える)。
    answers は新しい回答の記録、sessions は終わったセッション。"""
    body = json_body()
    st = body.get("state") if isinstance(body.get("state"), dict) else None
    if st is None:
        return fail("記録の形式が正しくありません。")
    replace = bool(body.get("replaceReview"))
    review_rows = clean_review(body.get("review"))
    answers = clean_answers(body.get("answers"))
    finished = [s for s in (body.get("sessions") or []) if isinstance(s, dict)][:50]
    badges = sorted({as_text(b, 50) for b in (st.get("badges") or []) if as_text(b, 50)})[:100]

    with connect() as conn:
        ensure_schema(conn)
        user = current_user_row(conn)
        if not user:
            return fail("ログインしていません。", 401)
        uid = user["id"]
        conn.execute("insert into user_progress (user_id) values (%s) on conflict do nothing", (uid,))
        # 同じユーザーの保存が重なったときは、順番に処理する
        conn.execute("select 1 from user_progress where user_id = %s for update", (uid,))
        conn.execute(
            "update user_progress set xp = %s, streak = %s, last_active_date = %s, total_answered = %s, "
            "total_correct = %s, sessions_completed = %s, genre_stats = %s, updated_at = now() "
            "where user_id = %s",
            (
                as_int(st.get("xp")),
                as_int(st.get("streak"), 0, 100000),
                as_date(st.get("lastActiveDate")),
                as_int(st.get("totalAnswered")),
                as_int(st.get("totalCorrect")),
                as_int(st.get("sessionsCompleted")),
                Jsonb(clean_genre_stats(st.get("genreStats"))),
                uid,
            ),
        )

        conn.execute("delete from user_badges where user_id = %s and not (badge_id = any(%s::text[]))", (uid, badges))
        if badges:
            conn.execute(
                "insert into user_badges (user_id, badge_id) select %s, b from unnest(%s::text[]) as b "
                "on conflict do nothing",
                (uid, badges),
            )

        if replace:
            conn.execute("delete from review_state where user_id = %s", (uid,))
        if review_rows:
            cols = list(zip(*review_rows))
            conn.execute(
                "insert into review_state (user_id, question_id, genre_id, stage, due_date, consecutive, last_answer_date) "
                "select %s, q, g, s, d, c, l from unnest(%s::text[], %s::text[], %s::text[], %s::date[], %s::int[], %s::date[]) "
                "as t(q, g, s, d, c, l) "
                "on conflict (user_id, question_id) do update set genre_id = excluded.genre_id, stage = excluded.stage, "
                "due_date = excluded.due_date, consecutive = excluded.consecutive, last_answer_date = excluded.last_answer_date",
                (uid, *[list(c) for c in cols]),
            )

        # セッション: 回答が属するセッションを先に作る(すでにあれば何もしない)
        sess = {}
        for a in answers:
            if a["session_id"]:
                sess.setdefault(a["session_id"], (a["mode"], a["session_genre"]))
        for s in finished:
            sid = as_uuid(s.get("id"))
            if sid:
                mode = s.get("mode") if s.get("mode") in SESSION_MODES else "genre"
                sess.setdefault(sid, (mode, as_text(s.get("genreId"), 50)))
        for sid, (mode, genre) in sess.items():
            conn.execute(
                "insert into sessions (id, user_id, mode, genre_id) values (%s, %s, %s, %s) on conflict (id) do nothing",
                (sid, uid, mode, None if mode == "review" else genre),
            )
        own = set()
        if sess:
            own = {
                r["id"]
                for r in conn.execute(
                    "select id from sessions where id = any(%s::uuid[]) and user_id = %s", (list(sess.keys()), uid)
                ).fetchall()
            }
        for s in finished:
            sid = as_uuid(s.get("id"))
            if sid in own:
                conn.execute(
                    "update sessions set finished_at = coalesce(finished_at, now()), correct_count = %s, total_count = %s "
                    "where id = %s and user_id = %s",
                    (as_int(s.get("correctCount"), 0, 1000), as_int(s.get("totalCount"), 0, 1000), sid, uid),
                )

        if answers:
            conn.execute(
                "insert into answer_logs (user_id, client_id, session_id, question_id, genre_id, question_type, "
                "selected_choice, is_correct, xp_awarded, answer_date) "
                "select %s, ci, si, q, g, t, sc, ic, xp, d from unnest(%s::uuid[], %s::uuid[], %s::text[], %s::text[], "
                "%s::text[], %s::smallint[], %s::boolean[], %s::smallint[], %s::date[]) as u(ci, si, q, g, t, sc, ic, xp, d) "
                "on conflict (user_id, client_id) where client_id is not null do nothing",
                (
                    uid,
                    [a["client_id"] for a in answers],
                    [a["session_id"] if a["session_id"] in own else None for a in answers],
                    [a["question_id"] for a in answers],
                    [a["genre_id"] for a in answers],
                    [a["question_type"] for a in answers],
                    [a["selected_choice"] for a in answers],
                    [a["is_correct"] for a in answers],
                    [a["xp_awarded"] for a in answers],
                    [a["answer_date"] for a in answers],
                ),
            )
        conn.commit()
    return jsonify({"ok": True})
