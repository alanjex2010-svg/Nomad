import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import { handleIdea } from './api/idea.ts'
import { config } from './src/content/config.ts'
import { translations } from './src/content/translations.ts'

/* Подставляет адрес сайта, заголовок и описание из content/ в index.html,
   чтобы превью в Telegram и поисковиках брались из того же конфига. */
function siteMeta(): Plugin {
  const t = translations[config.defaultLanguage]
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  return {
    name: 'ushqyn-site-meta',
    transformIndexHtml(html) {
      return html
        .replaceAll('__SITE_URL__', config.siteUrl.replace(/\/$/, ''))
        .replaceAll('__TITLE__', esc(t.meta.title))
        .replaceAll('__DESCRIPTION__', esc(t.meta.description))
        .replaceAll('__LANG__', config.defaultLanguage)
    },
  }
}

/* Локально обслуживает /api/idea тем же кодом, что и функция на Vercel.
   Токен и ID чата берутся из bot/.env. */
function localIdeaApi(): Plugin {
  const readEnv = () => {
    try {
      return Object.fromEntries(
        readFileSync('bot/.env', 'utf8')
          .split('\n')
          .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
          .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
      )
    } catch {
      return {}
    }
  }
  return {
    name: 'ushqyn-local-idea-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Только точный адрес /api/idea — сам файл api/idea.ts браузер грузит как модуль.
        if (req.url?.split('?')[0] !== '/api/idea') return next()
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end()
          return
        }
        let raw = ''
        req.on('data', (c) => (raw += c))
        req.on('end', async () => {
          let data: unknown = null
          try {
            data = JSON.parse(raw)
          } catch {
            /* ignore */
          }
          const env = readEnv()
          const r = await handleIdea(data, { token: env.TELEGRAM_TOKEN, chatId: env.ADMIN_CHAT_ID })
          res.statusCode = r.status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(r.body))
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), siteMeta(), localIdeaApi()],
})
