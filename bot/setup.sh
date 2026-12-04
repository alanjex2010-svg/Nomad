#!/bin/bash
# Настройка бота Ushqyn за один запуск:
#   1) спрашивает токен бота и ключ Gemini,
#   2) проверяет токен в Telegram и узнаёт имя бота,
#   3) записывает .env и прописывает имя бота на сайт,
#   4) обновляет данные для бота из сайта и (по желанию) запускает его.
# Запуск:  cd ~/Projects/ushqyn/bot && ./setup.sh
set -e
cd "$(dirname "$0")"
PY=./venv/bin/python

if [ ! -x "$PY" ]; then
  echo "→ Создаю окружение Python…"
  python3 -m venv venv
  ./venv/bin/pip install -q -r requirements.txt
fi

# Показывает начало и конец ключа, чтобы было видно, что он вставился целиком.
mask() { local v="$1"; [ ${#v} -gt 12 ] && echo "${v:0:6}…${v: -4} (${#v} символов)" || echo "$v"; }

echo ""
echo "Вставьте токен бота от @BotFather и нажмите Enter"
echo "(Cmd+V чтобы вставить; пусто + Enter — оставить текущий):"
read -r TOKEN
TOKEN="${TOKEN//[[:space:]]/}"
[ -n "$TOKEN" ] && echo "  получил: $(mask "$TOKEN")"
echo ""
echo "Вставьте ключ Gemini и нажмите Enter (пусто + Enter — оставить текущий):"
read -r GEMINI
GEMINI="${GEMINI//[[:space:]]/}"
[ -n "$GEMINI" ] && echo "  получил: $(mask "$GEMINI")"
echo ""

TOKEN="$TOKEN" GEMINI="$GEMINI" $PY - <<'PYEOF'
import json, os, re, sys, urllib.request
from pathlib import Path

env_path = Path(".env")
env = {}
if env_path.exists():
    for line in env_path.read_text().splitlines():
        if "=" in line and not line.lstrip().startswith("#"):
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip()

token = os.environ["TOKEN"].strip() or env.get("TELEGRAM_TOKEN", "")
gemini = os.environ["GEMINI"].strip() or env.get("GEMINI_API_KEY", "")
if not token:
    sys.exit("❌ Токен не указан. Получите его у @BotFather командой /newbot.")

try:
    with urllib.request.urlopen(f"https://api.telegram.org/bot{token}/getMe", timeout=15) as r:
        me = json.load(r)["result"]
except Exception:
    sys.exit("❌ Telegram не принял токен. Проверьте, что скопировали его целиком.")
username = me["username"]
print(f"✓ Токен верный, бот: @{username}")

env_path.write_text(
    "# Токен бота от @BotFather\n"
    f"TELEGRAM_TOKEN={token}\n"
    "# Ключ Gemini: https://aistudio.google.com/apikey\n"
    f"GEMINI_API_KEY={gemini}\n"
    f"GEMINI_MODEL={env.get('GEMINI_MODEL') or 'gemini-3.8-flash'}\n"
    "# ID чата команды для заявок и вопросов (добавьте бота в чат и напишите /id)\n"
    f"ADMIN_CHAT_ID={env.get('ADMIN_CHAT_ID', '')}\n"
)
env_path.chmod(0o600)
print("✓ Сохранено в bot/.env")
if not gemini:
    print("⚠ Ключ Gemini не указан — запись и расписание работают, а на вопросы бот отвечать не сможет.")

cfg = Path("../src/content/config.ts")
text = cfg.read_text(encoding="utf-8")
new = re.sub(r"bot: '[^']*'", f"bot: '{username}'", text, count=1)
if new != text:
    cfg.write_text(new, encoding="utf-8")
print(f"✓ Кнопки «Вступить» на сайте ведут в https://t.me/{username}")
PYEOF

echo "→ Обновляю данные для бота из сайта…"
export PATH="$HOME/.local/node/bin:$PATH"
(cd .. && npm run -s bot:content)

echo ""
read -rp "Запустить бота сейчас? [Y/n] " ANSWER
if [[ ! "$ANSWER" =~ ^[NnНн] ]]; then
  echo "Бот запускается. Остановить: Ctrl+C"
  exec $PY bot.py
else
  echo "Запустить позже:  cd ~/Projects/ushqyn/bot && ./venv/bin/python bot.py"
fi
