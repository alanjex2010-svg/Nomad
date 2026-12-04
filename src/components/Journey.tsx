import { useRef } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useI18n } from '../i18n'
import { HornMark, SparkMark } from './Graphics'

/* Цвета узлов: искра разгорается от уровня к уровню */
const NODE = [
  'bg-bg border-text text-text',
  'bg-highlight border-text text-text',
  'bg-primary border-text text-text',
  'bg-text border-text text-highlight',
]

export function Journey() {
  const { t } = useI18n()
  const track = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start 85%', 'end 55%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })
  const headX = useTransform(progress, (v) => `${v * 100}%`)

  return (
    <section id="how" aria-labelledby="how-title" className="on-light bg-bg text-text">
      <div className="wrap py-20 md:py-28">
        <div className="grid gap-6 md:grid-cols-12">
          <h2 id="how-title" className="h-section md:col-span-7">
            {t.journey.title}
          </h2>
          <p className="max-w-[40ch] self-end text-lg leading-relaxed text-text/80 md:col-span-5">{t.journey.lead}</p>
        </div>

        {/* Фитиль уровней */}
        <ol ref={track} className="relative mt-14 grid gap-10 md:mt-20 md:grid-cols-4 md:gap-6">
          {/* горизонтальный фитиль (десктоп) */}
          <div className="absolute top-[22px] right-0 left-0 hidden h-1 rounded bg-text/15 md:block" aria-hidden="true">
            <motion.div className="h-full origin-left rounded bg-primary" style={{ scaleX: progress }} />
            <motion.div className="absolute top-1/2 -ml-3 h-6 w-6 -translate-y-1/2 text-primary" style={{ left: headX }}>
              <SparkMark className="h-full w-full" />
            </motion.div>
          </div>
          {/* вертикальный фитиль (мобильный) */}
          <div className="absolute top-2 bottom-2 left-[22px] w-1 rounded bg-text/15 md:hidden" aria-hidden="true">
            <motion.div className="w-full origin-top rounded bg-primary" style={{ scaleY: progress, height: '100%' }} />
          </div>

          {t.journey.levels.map((lvl, i) => (
            <li key={lvl.name} className="relative flex gap-5 md:block">
              <span
                className={`relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full border-[3px] font-display text-lg font-extrabold ${NODE[i]}`}
              >
                {i + 1}
              </span>
              <div className="md:mt-6">
                <h3 className="font-display text-2xl font-extrabold tracking-[-0.03em] md:text-[1.7rem]">{lvl.name}</h3>
                <p className="mt-2 max-w-[30ch] leading-relaxed text-text/80">{lvl.text}</p>
              </div>
            </li>
          ))}
        </ol>

        {/* Экономика искр */}
        <div className="mt-20 grid gap-5 md:mt-28 md:grid-cols-2">
          <Ledger title={t.journey.earnTitle} rows={t.journey.earn} unit={t.journey.unit} tone="earn" />
          <Ledger title={t.journey.spendTitle} rows={t.journey.spend} unit={t.journey.unit} tone="spend" />
        </div>

        {/* Культура */}
        <div className="mt-5 grid gap-5 md:grid-cols-5">
          <article className="on-dark rounded-[28px] bg-text p-7 text-bg md:col-span-3 md:p-10">
            <HornMark className="w-12 text-highlight" />
            <h3 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.03em] md:text-3xl">
              {t.journey.council.title}
            </h3>
            <p className="mt-3 max-w-[48ch] text-lg leading-relaxed text-bg/85">{t.journey.council.text}</p>
          </article>
          <article className="rounded-[28px] bg-primary p-7 text-text md:col-span-2 md:p-10">
            <SparkMark className="h-10 w-10 text-text" />
            <h3 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.03em] md:text-3xl">
              {t.journey.night.title}
            </h3>
            <p className="mt-3 text-lg leading-relaxed">{t.journey.night.text}</p>
          </article>
        </div>
      </div>
    </section>
  )
}

function Ledger({
  title,
  rows,
  unit,
  tone,
}: {
  title: string
  rows: { what: string; amount: string }[]
  unit: string
  tone: 'earn' | 'spend'
}) {
  return (
    <div className={`rounded-[28px] border-[3px] border-text p-7 md:p-9 ${tone === 'earn' ? 'bg-secondary/20' : 'bg-bg'}`}>
      <h3 className="font-display text-xl font-extrabold tracking-[-0.02em] md:text-2xl">{title}</h3>
      <ul className="mt-5">
        {rows.map((r) => (
          <li key={r.what} className="flex items-baseline justify-between gap-4 border-t-2 border-dashed border-text/30 py-3.5">
            <span className="leading-snug">{r.what}</span>
            <span className="flex shrink-0 items-center gap-1.5 font-display text-lg font-bold whitespace-nowrap">
              {r.amount}
              <SparkMark className="h-4 w-4 text-secondary" />
              <span className="sr-only">{unit}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
