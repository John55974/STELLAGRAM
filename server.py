# server.py
import os
import time
import sqlite3
import threading
from flask import Flask, request, jsonify
from telegram import Update
from telegram.ext import Updater, CommandHandler, CallbackContext
import shortuuid

# =========================
# إعدادات البوت
# =========================
BOT_TOKEN = "8598895431:AAHPMsVYnhkch4ABgE6XdRI8DJXN28eWKGI"
BOT_USERNAME = "STELLAGRAM1bot"   # بدون @

app = Flask(__name__)
DB_FILE = "auth.db"
CODE_EXPIRY = 300  # 5 دقائق

# =========================
# قاعدة البيانات
# =========================
def init_db():
    con = sqlite3.connect(DB_FILE)
    cur = con.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS login_codes (
            token TEXT PRIMARY KEY,
            telegram_id INTEGER,
            code TEXT,
            created_at INTEGER,
            expires_at INTEGER
        )
    """)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            telegram_id INTEGER PRIMARY KEY,
            username TEXT,
            session_token TEXT,
            created_at INTEGER
        )
    """)
    con.commit()
    con.close()

init_db()

# =========================
# API — إرسال كود للمستخدم
# =========================
@app.route("/send_code", methods=["POST"])
def send_code_api():
    data = request.get_json()
    telegram_id = data.get("telegram_id")

    if not telegram_id:
        return jsonify({"status": "error", "message": "telegram_id required"}), 400

    code = str(shortuuid.ShortUUID().random(length=6))
    token = str(shortuuid.uuid())

    con = sqlite3.connect(DB_FILE)
    cur = con.cursor()
    cur.execute("""
        INSERT INTO login_codes (token, telegram_id, code, created_at, expires_at)
        VALUES (?, ?, ?, ?, ?)
    """, (token, telegram_id, code, int(time.time()), int(time.time()) + CODE_EXPIRY))
    con.commit()
    con.close()

    # إرسال الكود للمستخدم
    updater.bot.send_message(
        chat_id=telegram_id,
        text=f"رمز الدخول الخاص بك هو:\n\n🔐 {code}\n\nصالح لمدة 5 دقائق."
    )

    return jsonify({"status": "ok", "token": token})

# =========================
# API — التحقق من الكود
# =========================
@app.route("/verify_code", methods=["POST"])
def verify_code_api():
    data = request.get_json()
    token = data.get("token")
    code = data.get("code")

    con = sqlite3.connect(DB_FILE)
    cur = con.cursor()
    cur.execute("SELECT telegram_id, code, expires_at FROM login_codes WHERE token=?", (token,))
    row = cur.fetchone()

    if not row:
        return jsonify({"status": "error", "message": "Invalid token"}), 400

    tg_id, real_code, expires_at = row

    if time.time() > expires_at:
        return jsonify({"status": "error", "message": "Code expired"}), 400

    if str(code) != str(real_code):
        return jsonify({"status": "error", "message": "Wrong code"}), 400

    session_token = shortuuid.uuid()

    cur.execute("""
        INSERT OR REPLACE INTO users (telegram_id, username, session_token, created_at)
        VALUES (?, ?, ?, ?)
    """, (tg_id, "", session_token, int(time.time())))
    con.commit()
    con.close()

    return jsonify({"status": "ok", "session_token": session_token})

# =========================
# API — بيانات المستخدم
# =========================
@app.route("/me", methods=["POST"])
def me_api():
    data = request.get_json()
    session_token = data.get("session_token")

    con = sqlite3.connect(DB_FILE)
    cur = con.cursor()
    cur.execute("SELECT telegram_id, username FROM users WHERE session_token=?", (session_token,))
    row = cur.fetchone()
    con.close()

    if not row:
        return jsonify({"status": "error", "message": "Invalid session"}), 403

    return jsonify({
        "status": "ok",
        "telegram_id": row[0],
        "username": row[1]
    })

# =========================
# بوت التليجرام
# =========================
def start(update: Update, context: CallbackContext):
    update.message.reply_text("🌟 أهلاً بك في STELLAGRAM\n\nسجّل الدخول عن طريق الموقع.")

def run_bot():
    updater.start_polling()
    updater.idle = lambda *a, **k: None

# =========================
# تشغيل السيرفر والبوت
# =========================
if __name__ == "__main__":
    updater = Updater(BOT_TOKEN, use_context=True)
    dp = updater.dispatcher
    dp.add_handler(CommandHandler("start", start))

    threading.Thread(target=run_bot, daemon=True).start()

    print("🚀 Server + Bot running…")
    app.run(host="0.0.0.0", port=5000)
