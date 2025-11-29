from telethon import TelegramClient
import os
from dotenv import load_dotenv

# تحميل بيانات .env
load_dotenv()

API_ID = int(os.getenv("API_ID"))
API_HASH = os.getenv("API_HASH")
PHONE = os.getenv("PHONE")

# إنشاء الكلاينت
client = TelegramClient("session", API_ID, API_HASH)

async def main():
    print("🔵 جاري تسجيل الدخول...")
    await client.start(PHONE)
    print("✅ تم تسجيل الدخول بنجاح!")
    print("البوت جاهز للعمل.")

with client:
    client.loop.run_until_complete(main())
