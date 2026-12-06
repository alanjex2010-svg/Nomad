import { motion } from 'framer-motion'
import { useI18n } from '../i18n'
import { SparkMark } from './Graphics'

/* Четыре этапа сезона — четыре четверти круга */
const STEP_COLORS = ['var(--color-primary)', 'var(--color-secondary)', 'var(--color-accent)', 'var(--color-highlight)']
const DOT = ['bg-primary', 'bg-secondary', 'bg-accent', 'bg-highlight']

/** Кнопка «Предложить проблему» открывает форму идей с темой «Проблема города» */
export const IDEA_TOPIC_EVENT = 'ushqyn:idea-topic'

function SeasonDial({ months }: { months: string }) {
  const r = 84
  const c = 2 * Math.PI * r
  const gap = 10
  const seg = c / 4 - gap
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[19rem]" aria-hidden="true">
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
        <circle cx="100" cy="100" r={r} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="18" />
        {STEP_COLORS.map((color, i) => (
          <motion.circle
            key={color}
            cx="100"
            cy="100"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="18"
            strokeDasharray={`${seg} ${c - seg}`}
            strokeDashoffset={-(i * (c / 4)) - gap / 2}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: '-20% 0px' }}
            transition={{ duration: 0.45, delay: 0.2 + i * 0.35 }}
          />
        ))}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="font-display text-[5.5rem] leading-none font-black tracking-[-0.06em]">3</span>
        <span className="mt-1 font-display text-lg font-bold">{months}</span>
      </div>
    </div>
  )
}

export function City() {
  const { t } = useI18n()
  const c = t.city
  return (
    <section id="city" aria-labelledby="city-title" className="on-dark bg-text text-bg">
      <div className="wrap py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <h2 id="city-title" className="h-section">
              {c.title}
            </h2>
            <p className="mt-6 max-w-[44ch] text-lg leading-relaxed text-bg/85 md:text-xl">{c.lead}</p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <SeasonDial months={c.months} />
            <p className="mt-4 text-center text-bg/75">{c.season}</p>
          </div>
        </div>

        <ol className="mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-2 md:mt-20 lg:grid-cols-4">
          {c.steps.map((st, i) => (
            <li key={st.name} className="border-t-2 border-bg/20 pt-6">
              <div className="flex items-center gap-3">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-display font-extrabold text-text ${DOT[i]}`}>
                  {i + 1}
                </span>
                <h3 className="font-display text-xl font-extrabold tracking-[-0.02em] md:text-2xl">{st.name}</h3>
              </div>
              <p className="mt-3 max-w-[34ch] leading-relaxed text-bg/80">{st.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-14 flex flex-col gap-6 rounded-[28px] bg-bg/[0.07] p-7 md:mt-20 md:flex-row md:items-center md:justify-between md:p-10">
          <div className="flex gap-4">
            <SparkMark className="mt-1 h-7 w-7 shrink-0 text-primary" />
            <div>
              <h3 className="font-display text-xl font-extrabold tracking-[-0.02em] md:text-2xl">{c.joinTitle}</h3>
              <p className="mt-2 max-w-[56ch] leading-relaxed text-bg/80">{c.joinText}</p>
            </div>
          </div>
          <a
            href="#ideas"
            className="btn btn-primary shrink-0 self-start md:self-center"
            onClick={() => window.dispatchEvent(new CustomEvent(IDEA_TOPIC_EVENT, { detail: 'city' }))}
          >
            {c.cta}
          </a>
        </div>
      </div>
    </section>
  )
}
