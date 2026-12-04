# Ushqyn — лендинг

Молодёжное пространство в Алматы. Vite + React + TypeScript + Tailwind CSS + Framer Motion.

## Запуск на своём компьютере

Нужен Node.js 20+ (https://nodejs.org).

```bash
npm install      # один раз
npm run dev      # сайт откроется на http://localhost:5173
npm run build    # готовая версия для публикации — в папке dist/
```

## Где менять контент

| Что | Файл |
|---|---|
| Ссылки (Telegram, Instagram, имя бота, почта), цифры трекшна, адрес сайта | `src/content/config.ts` |
| Все тексты на русском и казахском | `src/content/translations.ts` |
| Картинка-превью для Telegram | `public/og.png` (1200×630) |

Места, которые нужно заполнить, помечены `TODO` — найдите их поиском.

## Telegram-бот

Кнопки «Вступить» ведут в Telegram-бота из папки `bot/`. Как его запустить — в `bot/README.md`.
После правок текстов на сайте обновите данные бота: `npm run bot:content`.

## Деплой (бесплатно)

### Вариант 1 — Vercel
1. Загрузите папку проекта на GitHub (новый репозиторий → «uploading an existing file» или `git push`).
2. Зайдите на https://vercel.com → **Add New → Project** → выберите репозиторий.
3. Vercel сам определит Vite. Нажмите **Deploy**. Через минуту сайт будет на `https://<имя>.vercel.app`.
4. Впишите этот адрес в `siteUrl` в `src/content/config.ts` и запушьте — это нужно для превью в Telegram.
5. **Для формы «Есть идея?»** в Vercel откройте проект → **Settings → Environment Variables** и добавьте
   `TELEGRAM_TOKEN` и `ADMIN_CHAT_ID` (те же значения, что в `bot/.env`). Затем **Deployments → Redeploy**.
   Идеи будут приходить в чат команды в Telegram — анонимно, только тема и текст.

### Вариант 2 — Netlify (без GitHub)

> На Netlify форма анонимных идей работать не будет (ей нужна серверная функция из папки `api/`). Для неё выбирайте Vercel.
1. Выполните `npm run build`.
2. Откройте https://app.netlify.com/drop и перетащите папку `dist/`.
3. Сайт получит адрес `https://<имя>.netlify.app`. Впишите его в `siteUrl`, пересоберите и перетащите снова.

Превью в Telegram кэшируется: если поменяли картинку или текст, отправьте ссылку боту @WebpageBot, чтобы обновить.
