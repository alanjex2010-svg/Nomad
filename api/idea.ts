/* Анонимные идеи с сайта → чат команды в Telegram.
   На Vercel это серверная функция по адресу /api/idea.
   Локально тот же код вызывает dev-сервер Vite (см. vite.config.ts).

   Нужны переменные окружения (на Vercel: Settings → Environment Variables):
     TELEGRAM_TOKEN — токен бота Ushqyn
     ADMIN_CHAT_ID  — ID чата команды (в чате с ботом напишите /id)

   Анонимность: мы НЕ отправляем и НЕ сохраняем имя, контакты, IP или
   другие данные о человеке — только тему и текст идеи. */

export const TOPICS = ['space', 'events', 'rules', 'city', 'other'] as const
export type Topic = (typeof TOPICS)[number]

const TOPIC_NAMES: Record<Topic, string> = {
  space: 'Пространство и зоны',
  events: 'События и расписание',
  rules: 'Правила и сообщество',
  city: 'Проблема города',
  other: 'Другое',
}

export const MIN_LEN = 10
export const MAX_LEN = 1000

type Env = { token?: string; chatId?: string }
type Result = { status: number; body: { ok: boolean; error?: string } }

export async function handleIdea(data: unknown, env: Env): Promise<Result> {
  const d = (data ?? {}) as Record<string, unknown>
  // Ловушка для спам-ботов: человек это поле не видит и не заполняет.
  if (typeof d.website === 'string' && d.website.trim() !== '') return { status: 200, body: { ok: true } }

  const text = typeof d.text === 'string' ? d.text.trim() : ''
  const topic: Topic = TOPICS.includes(d.topic as Topic) ? (d.topic as Topic) : 'other'
  const lang = d.lang === 'kk' ? 'қазақша' : 'русский'
  if (text.length < MIN_LEN || text.length > MAX_LEN) return { status: 400, body: { ok: false, error: 'length' } }
  if (!env.token || !env.chatId) return { status: 503, body: { ok: false, error: 'not_configured' } }

  const message = `💡 Анонимная идея с сайта\nТема: ${TOPIC_NAMES[topic]} · язык: ${lang}\n\n${text}`
  try {
    const r = await fetch(`https://api.telegram.org/bot${env.token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.chatId, text: message, disable_web_page_preview: true }),
    })
    if (!r.ok) return { status: 502, body: { ok: false, error: 'telegram' } }
  } catch {
    return { status: 502, body: { ok: false, error: 'network' } }
  }
  return { status: 200, body: { ok: true } }
}

/* Обработчик Vercel */
export async function POST(request: Request): Promise<Response> {
  let data: unknown = null
  try {
    data = await request.json()
  } catch {
    /* пустое или неверное тело — handleIdea вернёт ошибку длины */
  }
  const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
  const res = await handleIdea(data, { token: env.TELEGRAM_TOKEN, chatId: env.ADMIN_CHAT_ID })
  return Response.json(res.body, { status: res.status })
}
