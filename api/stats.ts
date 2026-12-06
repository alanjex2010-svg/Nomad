/* Число «хотят к нам» из Google Таблицы → сайт.
   Таблица подключена к Google-форме; на опубликованном листе в ячейке A1
   формула считает подростков с интересом 4–5 или оставивших ник.
   Опубликован ТОЛЬКО этот лист с числом — ответы закрыты.
   Vercel кэширует ответ на 10 минут. */
import { config } from '../src/content/config.ts'

export async function fetchWaitlist(): Promise<number | null> {
  if (!config.waitlistSheetCsv) return null
  try {
    const r = await fetch(config.waitlistSheetCsv, { redirect: 'follow' })
    if (!r.ok) return null
    const n = parseInt((await r.text()).split(/[,\n]/)[0].replace(/\D/g, ''), 10)
    return Number.isFinite(n) && n >= 0 ? n : null
  } catch {
    return null
  }
}

export async function GET(): Promise<Response> {
  const waitlist = await fetchWaitlist()
  return Response.json(
    { waitlist },
    { headers: { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=86400' } },
  )
}
