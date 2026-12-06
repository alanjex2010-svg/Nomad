/* Выгружает контент сайта для Telegram-бота, чтобы сайт и бот не расходились.
   Запуск: npm run bot:content
   Создаёт:
     bot/content/ushqyn_info.md  — справка, по которой бот отвечает на вопросы
     bot/content/bot_content.json — зоны (для выбора интересов), расписание, ссылки */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { config } from '../src/content/config.ts'
import { translations, type Dict, type Lang, type ZoneId } from '../src/content/translations.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'bot', 'content')
mkdirSync(outDir, { recursive: true })

/* «Доски и флипчарты» → «доски и флипчарты», но «Arduino», «3D-печать», «Ushqyn Night» не трогаем */
const lowerCyr = (s: string) => (/^[А-ЯЁӘҒҚҢӨҰҮҺІ]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s)

const ZONES: ZoneId[] = ['study', 'make', 'chembio', 'lounge', 'hall', 'qadam']

function infoMd(lang: Lang, t: Dict): string {
  const L: string[] = []
  const h = (s: string) => L.push('', `## ${s}`)
  L.push(`# Ushqyn (${lang === 'ru' ? 'русский' : 'қазақша'})`, '', t.meta.description, '', t.hero.slogan, '', t.hero.sub)
  h(t.about.title)
  L.push(t.about.text)
  h(t.zones.title)
  for (const id of ZONES) {
    const z = t.zones.items[id]
    L.push(`- ${z.name} (${z.short}): ${z.text} [${z.tags.join(', ')}]`)
  }
  h(t.journey.title)
  L.push(t.journey.lead)
  t.journey.levels.forEach((l, i) => L.push(`${i + 1}. ${l.name}: ${l.text}`))
  L.push('', `${t.journey.earnTitle} (${t.journey.unit}):`)
  t.journey.earn.forEach((e) => L.push(`- ${e.what}: ${e.amount}`))
  L.push('', `${t.journey.spendTitle}:`)
  t.journey.spend.forEach((e) => L.push(`- ${e.what}: ${e.amount}`))
  L.push('', `${t.journey.council.title}: ${t.journey.council.text}`)
  L.push(`${t.journey.night.title}: ${t.journey.night.text}`)
  h(t.city.title)
  L.push(t.city.lead, t.city.season)
  t.city.steps.forEach((st, i) => L.push(`${i + 1}. ${st.name}: ${st.text}`))
  L.push(`${t.city.joinTitle}: ${t.city.joinText}`)
  h(t.schedule.title)
  L.push(t.schedule.hours)
  for (const d of t.schedule.days) {
    L.push(`- ${d.name}: ` + d.events.map((e) => `${e.time} ${e.title} (${t.zones.items[e.zone].name})`).join('; '))
  }
  h(t.parents.title)
  L.push(t.parents.lead)
  for (const c of t.parents.columns) L.push(`${c.title}: ${c.points.join('; ')}`)
  h(t.faq.title)
  for (const f of t.faq.items) L.push(`- ${f.q} ${f.a}`)
  h(t.ideas.title)
  L.push(`${t.ideas.lead} ${t.ideas.note} Форма — на сайте: ${config.siteUrl}/#ideas`)
  h('Контакты / Байланыс')
  const contacts = [
    ['Telegram-бот', `https://t.me/${config.links.bot}`],
    ['Telegram-канал', config.links.telegram],
    ['Instagram', config.links.instagram],
    ['Email', config.links.email],
  ].filter(([, v]) => v)
  contacts.forEach(([k, v]) => L.push(`${k}: ${v}`))
  L.push(`Сайт: ${config.siteUrl}`)
  return L.join('\n')
}

const md =
  '<!-- Файл создан автоматически командой npm run bot:content. Не редактируйте вручную — меняйте src/content/translations.ts -->\n\n' +
  (['ru', 'kk'] as Lang[]).map((l) => infoMd(l, translations[l])).join('\n\n---\n\n') +
  '\n'

const json = {
  links: config.links,
  siteUrl: config.siteUrl,
  zones: ZONES.map((id) => ({
    id,
    ru: translations.ru.zones.items[id].name,
    kk: translations.kk.zones.items[id].name,
    // Пояснение простыми словами — бот показывает его при выборе интересов
    about: {
      ru: `${translations.ru.zones.items[id].short}: ${translations.ru.zones.items[id].tags.map(lowerCyr).join(', ')}`,
      kk: `${translations.kk.zones.items[id].short}: ${translations.kk.zones.items[id].tags.map(lowerCyr).join(', ')}`,
    },
  })),
  schedule: Object.fromEntries(
    (['ru', 'kk'] as Lang[]).map((l) => {
      const t = translations[l]
      return [
        l,
        {
          hours: t.schedule.hours,
          days: t.schedule.days.map((d) => ({
            name: d.name,
            short: d.short,
            events: d.events.map((e) => ({
              time: e.time,
              title: e.title,
              zone: t.zones.items[e.zone].name,
              highlight: !!e.highlight,
            })),
          })),
        },
      ]
    }),
  ),
}

writeFileSync(join(outDir, 'ushqyn_info.md'), md)
writeFileSync(join(outDir, 'bot_content.json'), JSON.stringify(json, null, 2) + '\n')
console.log('✓ bot/content/ushqyn_info.md и bot/content/bot_content.json обновлены')
