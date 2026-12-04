import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { translations, type Dict, type Lang } from './content/translations'
import { config } from './content/config'

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void }
const I18nContext = createContext<Ctx | null>(null)
const KEY = 'ushqyn-lang'

function initialLang(): Lang {
  try {
    const url = new URLSearchParams(window.location.search).get('lang')
    if (url === 'ru' || url === 'kk') return url
    const saved = localStorage.getItem(KEY)
    if (saved === 'ru' || saved === 'kk') return saved
  } catch {
    /* хранилище недоступно — используем язык по умолчанию */
  }
  return config.defaultLanguage
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang)
  const t = translations[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description)
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      /* ignore */
    }
  }, [lang, t])

  return <I18nContext.Provider value={{ lang, t, setLang }}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}
