import { motion } from 'framer-motion'
import { useI18n } from '../i18n'
import { HornMark } from './Graphics'

export function Problem() {
  const { t } = useI18n()
  return (
    <section aria-labelledby="problem-title" className="on-light overflow-x-clip bg-bg text-text">
      <div className="wrap grid gap-10 py-20 md:py-28 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <h2 id="problem-title" className="h-section">
              {t.problem.title}
            </h2>
            <p className="mt-6 max-w-[38ch] text-lg leading-relaxed text-text/80">{t.problem.lead}</p>
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <ul className="flex flex-col">
            {t.problem.quotes.map((q, i) => (
              <motion.li
                key={q.who}
                initial={{ opacity: 0, x: i % 2 ? 24 : -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-15% 0px' }}
                transition={{ duration: 0.6, ease: [0.2, 0.9, 0.2, 1] }}
                className={`border-t-2 border-text py-8 first:border-t-0 first:pt-0 md:py-10 ${i % 2 ? 'md:pl-16' : ''}`}
              >
                <figure>
                  <blockquote className="font-display text-[clamp(1.3rem,4.6vw,2rem)] leading-[1.2] font-semibold tracking-[-0.02em] text-pretty">
                    «{q.text}»
                  </blockquote>
                  <figcaption className="mt-4 flex items-center gap-3 text-text/75">
                    <HornMark className="w-7 text-secondary" />
                    {q.who}
                  </figcaption>
                </figure>
              </motion.li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-text/75">{t.problem.note}</p>
        </div>
      </div>
    </section>
  )
}
