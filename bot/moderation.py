"""Модерация чата участников Ushqyn.

Что делает бот в чате участников (нужны права админа: удалять сообщения,
блокировать участников, приглашать по ссылке, менять описание, закреплять):
  • удаляет мат и оскорбления (русский, казахский, латиница),
    ссылки и рекламу, флуд;
  • 1-е нарушение — предупреждение, 2-е — молчание на час, 3-е и дальше —
    на сутки и сообщение команде. Счётчик обнуляется через 30 дней;
  • пускает в чат только тех, кто записался через бота (заявки на вступление);
  • приветствует новичков и прячет служебные «X вступил(а)»;
  • /rules — правила, /setup — один раз настроить чат (только для команды).

Команда и админы чата под фильтры не попадают.
"""
from __future__ import annotations

import asyncio
import csv
import logging
import re
import time
from pathlib import Path

from telegram import ChatPermissions, InlineKeyboardButton, InlineKeyboardMarkup, Update
from telegram.constants import ChatMemberStatus, MessageEntityType
from telegram.ext import Application, ChatJoinRequestHandler, CommandHandler, ContextTypes, MessageHandler, filters

log = logging.getLogger("ushqyn.moderation")

STRIKE_TTL = 30 * 24 * 3600  # через сколько забываются нарушения
FLOOD_COUNT, FLOOD_WINDOW = 6, 10  # больше 6 сообщений за 10 секунд — флуд
NOTICE_TTL = 60  # через сколько секунд бот убирает свои предупреждения

# ---------------------------------------------------------------- тексты
DESCRIPTION = (
    "Чат участников Ushqyn — молодёжного пространства в Алматы для 13–19 лет. "
    "Ushqyn қатысушыларының чаты. Правила/Ережелер — в закрепе. "
    "Вопросы команде: @{bot}"
)

RULES = """📌 Правила чата Ushqyn

1. Уважаем друг друга. Без мата, оскорблений, травли и шуток про внешность, национальность, религию.
2. Без рекламы, спама и ссылок на другие чаты и каналы.
3. Без 18+, насилия, наркотиков, азартных игр.
4. Не выкладываем чужие фото, номера и адреса без разрешения.
5. Без флуда: мысль — одним сообщением, без лавины стикеров.
6. Конфликт или вопрос к команде — пиши боту @{bot}, это увидит только команда.

За порядком следит бот: 1-е нарушение — предупреждение, 2-е — без сообщений на час, 3-е — на сутки, дальше решает команда.

Если тебя обижают или тебе тяжело — напиши нам через бота. Телефон доверия для детей и подростков: 150 (бесплатно, круглосуточно).

━━━━━━━━━━

📌 Ushqyn чатының ережелері

1. Бір-бірімізді құрметтейміз. Боқтау, қорлау, қудалау және сырт келбет, ұлт, дін туралы әзілдерге болмайды.
2. Жарнама, спам және басқа чаттар мен арналарға сілтеме салмаймыз.
3. 18+, зорлық-зомбылық, есірткі, құмар ойындарға тыйым салынады.
4. Басқалардың суретін, нөмірін және мекенжайын рұқсатсыз салмаймыз.
5. Флуд жоқ: ойыңды бір хабарламамен жаз, стикерлерді үйме.
6. Жанжал немесе командаға сұрақ болса — @{bot} ботына жаз, оны тек команда көреді.

Тәртіпті бот қадағалайды: 1-бұзушылық — ескерту, 2-сі — бір сағат жаза алмайсың, 3-сі — бір тәулік, одан әрі команда шешеді.

Егер сені біреу ренжітсе немесе қиын болса — бот арқылы бізге жаз. Балалар мен жасөспірімдерге арналған сенім телефоны: 150 (тегін, тәулік бойы)."""

T = {
    "ru": {
        "warn": "{name}, сообщение удалено: {why}. Это предупреждение — правила в закрепе (/rules).",
        "mute_hour": "{name}, сообщение удалено: {why}. Второе нарушение — час без сообщений.",
        "mute_day": "{name}, сообщение удалено: {why}. Снова нарушение — сутки без сообщений.",
        "why_bad": "мат или оскорбления",
        "why_link": "ссылки и реклама в чате запрещены",
        "why_flood": "флуд",
        "welcome": "Привет, {name}! Добро пожаловать в Ushqyn ✦ Прочитай правила в закрепе — и знакомься 👋",
        "join_first": "Чтобы попасть в чат участников Ushqyn, сначала запишись — это минута 👇",
        "join_btn": "Записаться",
        "approved": "Готово, ты в чате участников Ushqyn ✦ Правила — в закреплённом сообщении.",
        "chat_btn": "Чат участников",
    },
    "kk": {
        "warn": "{name}, хабарлама өшірілді: {why}. Бұл ескерту — ережелер бекітілген хабарламада (/rules).",
        "mute_hour": "{name}, хабарлама өшірілді: {why}. Екінші бұзушылық — бір сағат жаза алмайсың.",
        "mute_day": "{name}, хабарлама өшірілді: {why}. Тағы бұзушылық — бір тәулік жаза алмайсың.",
        "why_bad": "боқтау немесе қорлау",
        "why_link": "чатта сілтеме мен жарнамаға тыйым салынған",
        "why_flood": "флуд",
        "welcome": "Сәлем, {name}! Ushqyn-ға қош келдің ✦ Бекітілген ережелерді оқы да, танысайық 👋",
        "join_first": "Ushqyn қатысушылар чатына кіру үшін алдымен жазыл — бір минут қана 👇",
        "join_btn": "Жазылу",
        "approved": "Дайын, сен Ushqyn қатысушылар чатындасың ✦ Ережелер — бекітілген хабарламада.",
        "chat_btn": "Қатысушылар чаты",
    },
}

# ---------------------------------------------------------------- фильтр мата
# Похожие латинские буквы и цифры → кириллица, чтобы не обходили «xyй», «cyka», «6ля».
LOOKALIKE = str.maketrans({
    "a": "а", "e": "е", "o": "о", "p": "р", "c": "с", "x": "х", "y": "у", "k": "к",
    "m": "м", "t": "т", "h": "н", "b": "в", "3": "з", "0": "о", "6": "б", "@": "а", "ё": "е",
})
PREFIX = r"(?:а|о|за|на|от|по|вы|у|с|съ|рас|раз|до|при|пере|об|обо|под|про|недо|ни|не|из|въ|долбо|мозго)?"
RU_ROOTS = [
    r"ху[йеияю]", r"пизд", r"пезд", r"[е]б(?:а|у|л|ан|ну|ись|ет|и|ыв|ош|ок|ец|ук|$)", r"бля(?!х)",
    r"муда[кч]", r"мудил", r"пид[оа]р", r"пидр", r"г[ао]ндон", r"залуп", r"шлюх", r"чмо(?!к)",
]
WORD_PATTERNS = [re.compile(rf"^{PREFIX}(?:{r})") for r in RU_ROOTS] + [
    re.compile(r"^сук(?:а|и|е|у|ой|ин|ины)$"),
    # казахский
    re.compile(r"^қотақ|^котак"),
    re.compile(r"^с[іи]г(?:ейін|ейин|емін|ем|іп|ип|у)"),
    re.compile(r"^сикт"),
    re.compile(r"^ам(?:ың|ын|ыңды|ынды|ыңа|ына)$"),
]
LATIN = re.compile(r"\b(?:pizd\w*|blya\w*|blyat\w*|suka|huy\w*|hui\w*|xuy\w*|eba[ln]\w*|nahu[iy]\w*|mudak\w*|pidor\w*|fuck\w*|bitch\w*|shit)\b")
WORD_RE = re.compile(r"[a-zа-яёәғқңөұүһі0-9@]+")


# «х у й», «f.u.c.k» → склеиваем одиночные буквы через пробелы и точки
SPACED = re.compile(r"(?<=\b\w)[\s.\-_*]+(?=\w\b)")


def is_bad(text: str) -> bool:
    low = text.lower()
    low = low + " " + SPACED.sub("", low)
    if LATIN.search(low):
        return True
    for w in WORD_RE.findall(low):
        w = re.sub(r"(.)\1+", r"\1", w.translate(LOOKALIKE))  # «суууука» → «сука»
        if any(p.search(w) for p in WORD_PATTERNS):
            return True
    return False


def has_link(msg) -> bool:
    kinds = {MessageEntityType.URL, MessageEntityType.TEXT_LINK}
    ents = list(msg.entities or []) + list(msg.caption_entities or [])
    if any(e.type in kinds for e in ents):
        return True
    text = (msg.text or msg.caption or "").lower()
    return bool(re.search(r"t\.me/|telegram\.me/|https?://|www\.", text))


# ---------------------------------------------------------------- состояние
def students_chat(context: ContextTypes.DEFAULT_TYPE) -> int | None:
    return context.bot_data.get("students_chat_id")


def registered_ids(leads_file: Path) -> set[int]:
    ids: set[int] = set()
    if leads_file.exists():
        with leads_file.open(encoding="utf-8-sig") as f:
            for row in csv.DictReader(f):
                if row.get("Telegram ID", "").isdigit():
                    ids.add(int(row["Telegram ID"]))
    return ids


async def is_team(context: ContextTypes.DEFAULT_TYPE, user_id: int, admin_chat_id: str) -> bool:
    if not admin_chat_id:
        return False
    try:
        m = await context.bot.get_chat_member(int(admin_chat_id), user_id)
        return m.status in (ChatMemberStatus.OWNER, ChatMemberStatus.ADMINISTRATOR, ChatMemberStatus.MEMBER)
    except Exception:
        return False


async def is_exempt(context: ContextTypes.DEFAULT_TYPE, chat_id: int, user_id: int) -> bool:
    """Админы чата не модерируются. Кэш на 10 минут, чтобы не дёргать Telegram."""
    cache = context.bot_data.setdefault("admin_cache", {})
    ts, admins = cache.get(chat_id, (0, set()))
    if time.time() - ts > 600:
        try:
            admins = {a.user.id for a in await context.bot.get_chat_administrators(chat_id)}
        except Exception:
            admins = set()
        cache[chat_id] = (time.time(), admins)
    return user_id in admins


def lang_of_user(user) -> str:
    return "kk" if (user.language_code or "").startswith("kk") else "ru"


async def notice(context: ContextTypes.DEFAULT_TYPE, chat_id: int, text: str) -> None:
    """Сообщение в чат, которое само исчезнет через минуту."""
    m = await context.bot.send_message(chat_id, text)

    async def _drop() -> None:
        await asyncio.sleep(NOTICE_TTL)
        try:
            await context.bot.delete_message(chat_id, m.message_id)
        except Exception:
            pass

    context.application.create_task(_drop())


# ---------------------------------------------------------------- обработчики
def build(admin_chat_id: str, leads_file: Path, bot_username: callable, notify_admin) -> list:
    async def punish(update: Update, context: ContextTypes.DEFAULT_TYPE, why_key: str) -> None:
        msg, user, chat_id = update.effective_message, update.effective_user, update.effective_chat.id
        try:
            await msg.delete()
        except Exception as e:
            log.warning("Не удалось удалить сообщение: %s", e)
        now = time.time()
        strikes = context.bot_data.setdefault("strikes", {})
        recent = [t for t in strikes.get(user.id, []) if now - t < STRIKE_TTL] + [now]
        strikes[user.id] = recent
        lang = lang_of_user(user)
        t = T[lang]
        name = user.first_name or "Участник"
        why = t[why_key]
        n = len(recent)
        if n == 1:
            await notice(context, chat_id, t["warn"].format(name=name, why=why))
            return
        hours = 1 if n == 2 else 24
        try:
            await context.bot.restrict_chat_member(
                chat_id, user.id, ChatPermissions.no_permissions(), until_date=int(now + hours * 3600)
            )
        except Exception as e:
            log.warning("Не удалось ограничить участника: %s", e)
        await notice(context, chat_id, t["mute_hour" if n == 2 else "mute_day"].format(name=name, why=why))
        if n >= 3:
            tag = f"@{user.username}" if user.username else f"id {user.id}"
            await notify_admin(
                context,
                f"⚠ Чат участников: {name} ({tag}) нарушил правила {n}-й раз за месяц ({T['ru'][why_key]}). "
                "Бот выключил ему сообщения на сутки — решите, что дальше.",
            )

    async def on_group_message(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        chat, msg, user = update.effective_chat, update.effective_message, update.effective_user
        if not msg or not user or chat.id != students_chat(context) or user.is_bot:
            return
        if await is_exempt(context, chat.id, user.id):
            return
        text = msg.text or msg.caption or ""
        if text and is_bad(text):
            await punish(update, context, "why_bad")
            return
        if has_link(msg) or getattr(msg, "forward_origin", None) and getattr(msg.forward_origin, "chat", None):
            await punish(update, context, "why_link")
            return
        # флуд
        now = time.time()
        flood = context.bot_data.setdefault("flood", {})
        times = [t for t in flood.get(user.id, []) if now - t < FLOOD_WINDOW] + [now]
        flood[user.id] = times
        if len(times) > FLOOD_COUNT:
            flood[user.id] = []
            await punish(update, context, "why_flood")

    async def on_new_members(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        chat, msg = update.effective_chat, update.effective_message
        if chat.id != students_chat(context):
            return
        try:
            await msg.delete()  # прячем служебное «X вступил(а)»
        except Exception:
            pass
        for u in msg.new_chat_members or []:
            if not u.is_bot:
                await notice(context, chat.id, T[lang_of_user(u)]["welcome"].format(name=u.first_name))

    async def on_left(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        if update.effective_chat.id == students_chat(context):
            try:
                await update.effective_message.delete()
            except Exception:
                pass

    async def on_migrate(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        """Telegram превратил группу в супергруппу — у неё новый ID."""
        msg = update.effective_message
        if msg.migrate_to_chat_id and update.effective_chat.id == students_chat(context):
            context.bot_data["students_chat_id"] = msg.migrate_to_chat_id
            context.bot_data.pop("invite_link", None)
            log.info("Чат участников стал супергруппой: %s", msg.migrate_to_chat_id)

    async def on_join_request(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        req = update.chat_join_request
        if req.chat.id != students_chat(context):
            return
        user = req.from_user
        t = T[lang_of_user(user)]
        if user.id in registered_ids(leads_file) or await is_team(context, user.id, admin_chat_id):
            await req.approve()
            log.info("Принят в чат участников (Telegram ID %s)", user.id)
            try:
                await context.bot.send_message(req.user_chat_id, t["approved"])
            except Exception:
                pass
            return
        await req.decline()
        try:
            await context.bot.send_message(
                req.user_chat_id,
                t["join_first"],
                reply_markup=InlineKeyboardMarkup(
                    [[InlineKeyboardButton(t["join_btn"], url=f"https://t.me/{bot_username()}?start=join_chat")]]
                ),
            )
        except Exception:
            pass

    async def cmd_rules(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        await update.effective_message.reply_text(RULES.format(bot=bot_username()))

    async def cmd_setup(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        """Один раз в новом чате участников: /setup (только для команды)."""
        chat, user, msg = update.effective_chat, update.effective_user, update.effective_message
        if chat.type not in ("group", "supergroup") or str(chat.id) == admin_chat_id:
            return
        if not await is_team(context, user.id, admin_chat_id):
            await msg.reply_text("Настраивать чат может только команда Ushqyn.")
            return
        report = []
        context.bot_data["students_chat_id"] = chat.id
        context.bot_data.pop("invite_link", None)
        report.append("✓ Это чат участников — бот следит за порядком")
        bot = bot_username()
        steps = [
            ("описание", lambda: context.bot.set_chat_description(chat.id, DESCRIPTION.format(bot=bot))),
            (
                "права участников",
                lambda: context.bot.set_chat_permissions(
                    chat.id,
                    ChatPermissions(
                        can_send_messages=True, can_send_photos=True, can_send_videos=True,
                        can_send_audios=True, can_send_voice_notes=True, can_send_video_notes=True,
                        can_send_documents=False, can_send_polls=False, can_send_other_messages=True,
                        can_add_web_page_previews=False, can_change_info=False,
                        can_invite_users=False, can_pin_messages=False, can_manage_topics=False,
                    ),
                ),
            ),
        ]
        for name, fn in steps:
            try:
                await fn()
                report.append(f"✓ {name}")
            except Exception as e:
                report.append(f"✗ {name}: {e}")
        try:
            rules = await context.bot.send_message(chat.id, RULES.format(bot=bot))
            await context.bot.pin_chat_message(chat.id, rules.message_id, disable_notification=True)
            report.append("✓ правила закреплены")
        except Exception as e:
            report.append(f"✗ правила: {e}")
        try:
            await invite_link(context)
            report.append("✓ ссылка-заявка для записавшихся")
        except Exception as e:
            report.append(f"✗ ссылка: {e}")
        try:
            await msg.delete()
        except Exception:
            pass
        await notify_admin(context, "Чат участников настроен:\n" + "\n".join(report))

    group_text = filters.ChatType.GROUPS & ~filters.COMMAND & ~filters.StatusUpdate.ALL
    return [
        CommandHandler("setup", cmd_setup, filters=filters.ChatType.GROUPS),
        CommandHandler("rules", cmd_rules, filters=filters.ChatType.GROUPS),
        MessageHandler(filters.StatusUpdate.NEW_CHAT_MEMBERS, on_new_members),
        MessageHandler(filters.StatusUpdate.LEFT_CHAT_MEMBER, on_left),
        MessageHandler(filters.StatusUpdate.MIGRATE, on_migrate),
        MessageHandler(group_text, on_group_message),
        ChatJoinRequestHandler(on_join_request),
    ]


async def invite_link(context: ContextTypes.DEFAULT_TYPE) -> str | None:
    """Ссылка в чат участников с заявкой на вступление (бот одобряет записавшихся)."""
    chat_id = students_chat(context)
    if not chat_id:
        return None
    link = context.bot_data.get("invite_link")
    if not link:
        inv = await context.bot.create_chat_invite_link(chat_id, name="Ushqyn bot", creates_join_request=True)
        link = context.bot_data["invite_link"] = inv.invite_link
    return link


def register(app: Application, **kw) -> None:
    for h in build(**kw):
        app.add_handler(h, group=1)
