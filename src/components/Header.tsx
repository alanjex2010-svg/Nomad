import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useI18n } from '../i18n'
import { joinUrl } from '../content/config'
import { Logo } from './Graphics'
import type { Lang } from '../content/translations'

export function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useI18n()
  const opts: { id: Lang; label: string; full: string }[] = [
    { id: 'ru', label: 'RU', full: 'Русский' },
    { id: 'kk', label: 'ҚАЗ', full: 'Қазақша' },
  ]
  return (
    <div role="group" aria-label={t.a11y.language} className={`flex rounded-full bg-text/8 p-1 ${className}`}>
      {opts.map((o) => (
        <button
          key={o.id}
          type="button"
          lang={o.id}
          aria-pressed={lang === o.id}
          aria-label={o.full}
          onClick={() => setLang(o.id)}
          className={`relative min-h-9 min-w-11 rounded-full px-3 font-display text-xs font-bold transition-colors ${
            lang === o.id ? 'text-bg' : 'text-text/75 hover:text-text'
          }`}
        >
          {lang === o.id && (
            <motion.span
              layoutId="lang-pill"
              className="absolute inset-0 rounded-full bg-text"
              transition={{ type: 'spring', stiffness: 500, damping: 35 }}
            />
          )}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  )
}

export function Header() {
  const { t } = useI18n()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  const links = [
    { href: '#zones', label: t.nav.zones },
    { href: '#how', label: t.nav.how },
    { href: '#schedule', label: t.nav.schedule },
    { href: '#city', label: t.nav.city },
    { href: '#parents', label: t.nav.parents },
    { href: '#faq', label: t.nav.faq },
    { href: '#ideas', label: t.nav.ideas },
  ]

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
        scrolled || open ? 'bg-bg/95 shadow-[0_1px_0_color-mix(in_srgb,var(--color-text)_12%,transparent)] backdrop-blur-md' : 'bg-bg'
      }`}
    >
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <a href="#top" className="text-xl md:text-2xl" aria-label="Ushqyn">
          <Logo />
        </a>

        <nav aria-label={t.a11y.menu} className="hidden xl:block">
          <ul className="flex items-center gap-7 text-[0.95rem] text-text/85">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="transition-colors hover:text-accent-strong">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <LangSwitch />
          <a
            href={joinUrl('header')}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary hidden min-h-11 px-5 text-sm sm:inline-flex"
          >
            {t.nav.join}
          </a>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full bg-text/8 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.a11y.close : t.a11y.menu}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-5" aria-hidden="true">
              <span
                className={`absolute left-0 h-0.5 w-5 bg-text transition-transform duration-300 ${open ? 'top-1.5 rotate-45' : 'top-0'}`}
              />
              <span
                className={`absolute left-0 h-0.5 w-5 bg-text transition-transform duration-300 ${open ? 'top-1.5 -rotate-45' : 'top-3'}`}
              />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label={t.a11y.menu}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="absolute inset-x-0 top-16 h-[calc(100dvh-4rem)] bg-bg xl:hidden"
          >
            <ul className="wrap flex flex-col pt-4">
              {links.map((l) => (
                <li key={l.href} className="border-b border-text/15">
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block py-4 font-display text-2xl font-bold tracking-tight"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li className="pt-8">
                <a
                  href={joinUrl('menu')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary w-full"
                >
                  {t.hero.cta}
                </a>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
