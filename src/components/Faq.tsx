import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useI18n } from '../i18n'

export function Faq() {
  const { t } = useI18n()
  const [open, setOpen] = useState<number | null>(0)
  const base = useId()

  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-bg">
      <div className="wrap grid gap-10 py-20 md:py-28 lg:grid-cols-12">
        <h2 id="faq-title" className="h-section lg:col-span-4">
          {t.faq.title}
        </h2>
        <ul className="lg:col-span-8">
          {t.faq.items.map((item, i) => {
            const on = open === i
            const id = `${base}-${i}`
            return (
              <li key={i} className="border-b-2 border-text/20 first:border-t-2">
                <h3>
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls={id}
                    onClick={() => setOpen(on ? null : i)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left md:py-6"
                  >
                    <span className="font-display text-lg font-bold tracking-[-0.02em] md:text-2xl">{item.q}</span>
                    <span
                      aria-hidden="true"
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-300 ${
                        on ? 'rotate-45 bg-primary text-text' : 'bg-text/8 text-text'
                      }`}
                    >
                      <svg viewBox="0 0 16 16" className="h-4 w-4">
                        <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                      </svg>
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      id={id}
                      key="a"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.2, 0.9, 0.2, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[60ch] pb-6 text-lg leading-relaxed text-text/85">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
