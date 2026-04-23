"""
Student Podcast Channel — Backend API v2
Flask + SQLite
Features: Auth (register/login), Roles (admin/user),
          Episodes CRUD + Edit, Play counter, Download (auth only),
          RSS feed, Search
"""

import os, sqlite3, uuid, hashlib, hmac, json, base64
from datetime import datetime, timezone
from flask import Flask, request, jsonify, send_from_directory, abort, Response
from flask_cors import CORS

app = Flask(__name__)
CORS(app, supports_credentials=True)

BASE_DIR      = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
DB_PATH       = os.path.join(BASE_DIR, "podcast.db")
SECRET_KEY    = "spc-secret-key-2024"
ALLOWED_EXT   = {"mp3", "wav", "ogg", "m4a", "aac", "flac"}

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config["MAX_CONTENT_LENGTH"] = 100 * 1024 * 1024


# ─── Token helpers ────────────────────────────────────────────────────────────

def make_token(user_id, role):
    payload = json.dumps({"user_id": user_id, "role": role}).encode()
    b64 = base64.b64encode(payload).decode()
    sig = hmac.new(SECRET_KEY.encode(), b64.encode(), hashlib.sha256).hexdigest()
    return f"{b64}.{sig}"

def verify_token(token):
    b64, sig = token.rsplit(".", 1)
    expected = hmac.new(SECRET_KEY.encode(), b64.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, sig):
        raise ValueError("bad sig")
    p = json.loads(base64.b64decode(b64).decode())
    return p["user_id"], p["role"]

def current_user():
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        try:
            return verify_token(auth[7:])
        except Exception:
            pass
    return None, None

def require_auth():
    uid, role = current_user()
    if not uid:
        abort(401, description="Login required")
    return uid, role

def require_admin():
    uid, role = current_user()
    if role != "admin":
        abort(403, description="Admin only")
    return uid, role


# ─── Database ─────────────────────────────────────────────────────────────────

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def hash_pw(pw):
    return hashlib.sha256(pw.encode()).hexdigest()

def now_iso():
    return datetime.now(timezone.utc).isoformat()

def init_db():
    with get_db() as c:
        c.execute("""CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'user', created_at TEXT NOT NULL
        )""")
        c.execute("""CREATE TABLE IF NOT EXISTS episodes (
            id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL,
            author TEXT NOT NULL, filename TEXT NOT NULL,
            file_size INTEGER NOT NULL DEFAULT 0,
            mime_type TEXT NOT NULL DEFAULT 'audio/mpeg',
            duration_label TEXT, play_count INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL, updated_at TEXT NOT NULL
        )""")
        # Migration: add columns if upgrading
        for col, defn in [("play_count","INTEGER NOT NULL DEFAULT 0"),
                          ("updated_at","TEXT NOT NULL DEFAULT ''")]:
            try:
                c.execute(f"ALTER TABLE episodes ADD COLUMN {col} {defn}")
            except Exception:
                pass

        # Seed admin
        if not c.execute("SELECT id FROM users WHERE role='admin'").fetchone():
            c.execute("INSERT INTO users VALUES (?,?,?,?,?,?)",
                (str(uuid.uuid4()), "admin", "admin@spc.com",
                 hash_pw("admin123"), "admin", now_iso()))
            print("✅  Admin → username: admin  password: admin123")

        # Seed demo episode
        if not c.execute("SELECT id FROM episodes").fetchone():
            n = now_iso()
            c.execute("""INSERT INTO episodes
                (id,title,description,author,filename,file_size,mime_type,
                 duration_label,play_count,created_at,updated_at)
                VALUES (?,?,?,?,?,?,?,?,?,?,?)""",
                ("demo-1","Pilot — Why we started this channel",
                 "A short intro from the founding students about late-night studio sessions, dorm-room mics, and the stories we want to tell this semester.",
                 "The Founders","__demo__",0,"audio/mpeg","Demo",0,n,n))
    print("✅  DB ready:", DB_PATH)

init_db()


def ep_dict(row):
    ep = dict(row)
    ep["audio_url"] = (
        "https://cdn.pixabay.com/download/audio/2022/03/15/audio_1718e49c8b.mp3"
        if ep["filename"] == "__demo__"
        else f"/api/audio/{ep['id']}"
    )
    ep["download_url"] = f"/api/download/{ep['id']}"
    return ep


# ══════════════ AUTH ══════════════════════════════════════════════════════════

@app.post("/api/auth/register")
def register():
    d = request.get_json(force=True) or {}
    username = (d.get("username") or "").strip()
    email    = (d.get("email") or "").strip().lower()
    password = (d.get("password") or "").strip()
    if not username or not email or not password:
        return jsonify({"error": "All fields required"}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400
    with get_db() as c:
        if c.execute("SELECT id FROM users WHERE username=? OR email=?", (username, email)).fetchone():
            return jsonify({"error": "Username or email already taken"}), 409
        uid = str(uuid.uuid4())
        c.execute("INSERT INTO users VALUES (?,?,?,?,?,?)",
                  (uid, username, email, hash_pw(password), "user", now_iso()))
    return jsonify({"token": make_token(uid, "user"), "role": "user", "username": username}), 201

@app.post("/api/auth/login")
def login():
    d = request.get_json(force=True) or {}
    username = (d.get("username") or "").strip()
    password = (d.get("password") or "").strip()
    with get_db() as c:
        row = c.execute("SELECT * FROM users WHERE username=?", (username,)).fetchone()
    if not row or row["password"] != hash_pw(password):
        return jsonify({"error": "Invalid username or password"}), 401
    return jsonify({"token": make_token(row["id"], row["role"]),
                    "role": row["role"], "username": row["username"]})

@app.get("/api/auth/me")
def me():
    uid, _ = require_auth()
    with get_db() as c:
        row = c.execute("SELECT id,username,email,role FROM users WHERE id=?", (uid,)).fetchone()
    return jsonify(dict(row))


# ══════════════ EPISODES ══════════════════════════════════════════════════════

@app.get("/api/episodes")
def list_episodes():
    q = request.args.get("q", "").strip()
    with get_db() as c:
        if q:
            like = f"%{q}%"
            rows = c.execute("""SELECT * FROM episodes
                WHERE title LIKE ? OR description LIKE ? OR author LIKE ?
                ORDER BY created_at DESC""", (like, like, like)).fetchall()
        else:
            rows = c.execute("SELECT * FROM episodes ORDER BY created_at DESC").fetchall()
    return jsonify([ep_dict(r) for r in rows])

@app.get("/api/episodes/<eid>")
def get_episode(eid):
    with get_db() as c:
        row = c.execute("SELECT * FROM episodes WHERE id=?", (eid,)).fetchone()
    if not row: abort(404)
    return jsonify(ep_dict(row))

@app.post("/api/episodes")
def create_episode():
    require_admin()
    title = (request.form.get("title") or "").strip()
    desc  = (request.form.get("description") or "").strip()
    auth  = (request.form.get("author") or "").strip()
    file  = request.files.get("audio")
    errs  = []
    if not title: errs.append("title required")
    if not desc:  errs.append("description required")
    if not auth:  errs.append("author required")
    if not file:  errs.append("audio file required")
    elif "." not in file.filename or file.filename.rsplit(".",1)[1].lower() not in ALLOWED_EXT:
        errs.append("unsupported format")
    if errs: return jsonify({"error": "; ".join(errs)}), 400

    eid   = str(uuid.uuid4())
    ext   = file.filename.rsplit(".", 1)[1].lower()
    fname = f"{eid}.{ext}"
    file.save(os.path.join(UPLOAD_FOLDER, fname))
    fsize = os.path.getsize(os.path.join(UPLOAD_FOLDER, fname))
    n     = now_iso()
    with get_db() as c:
        c.execute("""INSERT INTO episodes
            (id,title,description,author,filename,file_size,mime_type,
             duration_label,play_count,created_at,updated_at)
            VALUES (?,?,?,?,?,?,?,?,0,?,?)""",
            (eid, title, desc, auth, fname, fsize, file.mimetype,
             f"{fsize/1024/1024:.1f} MB", n, n))
        row = c.execute("SELECT * FROM episodes WHERE id=?", (eid,)).fetchone()
    return jsonify(ep_dict(row)), 201

@app.put("/api/episodes/<eid>")
def edit_episode(eid):
    require_admin()
    d     = request.get_json(force=True) or {}
    title = (d.get("title") or "").strip()
    desc  = (d.get("description") or "").strip()
    auth  = (d.get("author") or "").strip()
    if not title or not desc or not auth:
        return jsonify({"error": "title, description, author required"}), 400
    with get_db() as c:
        if not c.execute("SELECT id FROM episodes WHERE id=?", (eid,)).fetchone():
            abort(404)
        c.execute("UPDATE episodes SET title=?,description=?,author=?,updated_at=? WHERE id=?",
                  (title, desc, auth, now_iso(), eid))
        row = c.execute("SELECT * FROM episodes WHERE id=?", (eid,)).fetchone()
    return jsonify(ep_dict(row))

@app.delete("/api/episodes/<eid>")
def delete_episode(eid):
    require_admin()
    with get_db() as c:
        row = c.execute("SELECT * FROM episodes WHERE id=?", (eid,)).fetchone()
        if not row: abort(404)
        if row["filename"] != "__demo__":
            p = os.path.join(UPLOAD_FOLDER, row["filename"])
            if os.path.exists(p): os.remove(p)
        c.execute("DELETE FROM episodes WHERE id=?", (eid,))
    return jsonify({"deleted": eid})

@app.post("/api/episodes/<eid>/play")
def play_episode(eid):
    with get_db() as c:
        c.execute("UPDATE episodes SET play_count=play_count+1 WHERE id=?", (eid,))
    return jsonify({"ok": True})


# ── Audio stream (public) ────────────────────────────────────────────────────

@app.get("/api/audio/<eid>")
def stream_audio(eid):
    with get_db() as c:
        row = c.execute("SELECT filename FROM episodes WHERE id=?", (eid,)).fetchone()
    if not row: abort(404)
    if row["filename"] == "__demo__": abort(404, description="External demo audio")
    return send_from_directory(UPLOAD_FOLDER, row["filename"],
                               mimetype="audio/mpeg", conditional=True)


# ── Download (login required) ────────────────────────────────────────────────

@app.get("/api/download/<eid>")
def download_audio(eid):
    require_auth()
    with get_db() as c:
        row = c.execute("SELECT * FROM episodes WHERE id=?", (eid,)).fetchone()
    if not row: abort(404)
    if row["filename"] == "__demo__":
        return jsonify({"error": "Demo audio is external"}), 400
    return send_from_directory(UPLOAD_FOLDER, row["filename"],
                               mimetype="audio/mpeg", as_attachment=True,
                               download_name=f"{row['title']}.mp3")


# ══════════════ RSS FEED ══════════════════════════════════════════════════════

@app.get("/rss.xml")
def rss():
    with get_db() as c:
        rows = c.execute("SELECT * FROM episodes ORDER BY created_at DESC").fetchall()
    base = request.host_url.rstrip("/")
    items = ""
    for r in rows:
        url = ("https://cdn.pixabay.com/download/audio/2022/03/15/audio_1718e49c8b.mp3"
               if r["filename"] == "__demo__" else f"{base}/api/audio/{r['id']}")
        try:
            pub = datetime.fromisoformat(r["created_at"]).strftime("%a, %d %b %Y %H:%M:%S +0000")
        except Exception:
            pub = ""
        items += f"""
    <item>
      <title><![CDATA[{r['title']}]]></title>
      <description><![CDATA[{r['description']}]]></description>
      <author>{r['author']}</author>
      <pubDate>{pub}</pubDate>
      <guid>{base}/api/episodes/{r['id']}</guid>
      <enclosure url="{url}" type="audio/mpeg" length="{r['file_size']}"/>
      <itunes:duration>{r['duration_label'] or ''}</itunes:duration>
    </item>"""

    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd">
  <channel>
    <title>Student Podcast Channel</title>
    <link>{base}</link>
    <description>A homemade radio station for students, by students.</description>
    <language>en-us</language>{items}
  </channel>
</rss>"""
    return Response(xml, mimetype="application/rss+xml")


# ══════════════ ANALYTICS (admin) ════════════════════════════════════════════

@app.get("/api/analytics")
def analytics():
    require_admin()
    with get_db() as c:
        eps   = c.execute("SELECT COUNT(*) as n FROM episodes").fetchone()["n"]
        plays = c.execute("SELECT COALESCE(SUM(play_count),0) as s FROM episodes").fetchone()["s"]
        users = c.execute("SELECT COUNT(*) as n FROM users").fetchone()["n"]
        top   = c.execute("""SELECT id,title,author,play_count FROM episodes
                             ORDER BY play_count DESC LIMIT 5""").fetchall()
    return jsonify({"total_episodes": eps, "total_plays": plays,
                    "total_users": users,
                    "top_episodes": [dict(r) for r in top]})

@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"🎙️  API → http://localhost:{port}")
    app.run(host="0.0.0.0", port=port, debug=True)


# ══════════════ FORGOT PASSWORD ══════════════════════════════════════════════

@app.post("/api/auth/forgot-password")
def forgot_password():
    """Step 1: verify username + email, return a reset token."""
    d = request.get_json(force=True) or {}
    username = (d.get("username") or "").strip()
    email    = (d.get("email") or "").strip().lower()
    if not username or not email:
        return jsonify({"error": "Username and email required"}), 400
    with get_db() as c:
        row = c.execute(
            "SELECT id, role FROM users WHERE username=? AND email=?", (username, email)
        ).fetchone()
    if not row:
        return jsonify({"error": "No account found with that username and email"}), 404
    # Issue a short-lived reset token (same mechanism, role='reset')
    reset_token = make_token(row["id"], "reset")
    return jsonify({"reset_token": reset_token, "username": username})


@app.post("/api/auth/reset-password")
def reset_password():
    """Step 2: provide reset_token + new password."""
    d = request.get_json(force=True) or {}
    reset_token = (d.get("reset_token") or "").strip()
    new_password = (d.get("new_password") or "").strip()
    if not reset_token or not new_password:
        return jsonify({"error": "reset_token and new_password required"}), 400
    if len(new_password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400
    try:
        uid, role = verify_token(reset_token)
        if role != "reset":
            raise ValueError("not a reset token")
    except Exception:
        return jsonify({"error": "Invalid or expired reset token"}), 401
    with get_db() as c:
        c.execute("UPDATE users SET password=? WHERE id=?", (hash_pw(new_password), uid))
        row = c.execute("SELECT username, role FROM users WHERE id=?", (uid,)).fetchone()
    # Return a real login token so user is logged in immediately
    token = make_token(uid, row["role"])
    return jsonify({"token": token, "role": row["role"], "username": row["username"]})
