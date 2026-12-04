import { useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useI18n } from '../i18n'
import { joinUrl } from '../content/config'
import { useSparks } from './Sparks'
import { HornMark, Ornament, SparkMark } from './Graphics'

const LETTERS = ['U', 'S', 'H', 'Q', 'Y', 'N']

export function Hero() {
  const { t, lang } = useI18n()
  const burst = useSparks()
  const reduce = useReducedMotion()
  const sparkRef = useRef<HTMLSpanElement>(null)
  const fired = useRef(false)

  const igniteFromMark = () => {
    if (fired.current || !sparkRef.current) return
    fired.current = true
    const r = sparkRef.current.getBoundingClientRect()
    burst(r.left + r.width / 2, r.top + r.height / 2, 34)
  }

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-bg"
      onPointerDown={(e) => burst(e.clientX, e.clientY, 18)}
    >
      <div className="wrap flex min-h-[calc(100svh-4rem)] flex-col pt-6 pb-10 md:pt-10 md:pb-14">
        <h1
          id="hero-title"
          aria-label={`Ushqyn — ${t.hero.slogan}`}
          className="relative select-none"
          style={{ containerType: 'inline-size' }}
        >
          <span
            aria-hidden="true"
            className="flex font-display leading-[0.8] font-black tracking-[-0.06em] text-text"
            style={{ fontSize: 'calc(100cqi / 3.98)' }}
          >
            {LETTERS.map((l, i) => (
              <span key={l} className="inline-block overflow-hidden pt-[0.06em] pb-[0.04em]">
                <motion.span
                  className="inline-block"
                  initial={reduce ? false : { y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.08 + i * 0.065, duration: 0.7, ease: [0.2, 0.9, 0.2, 1] }}
                >
                  {l}
                </motion.span>
              </span>
            ))}
            <motion.span
              ref={sparkRef}
              className="ml-[0.02em] inline-block w-[0.34em] self-start pt-[0.02em] text-primary"
              initial={reduce ? false : { scale: 0, rotate: -120 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.6, type: 'spring', stiffness: 260, damping: 14 }}
              onAnimationComplete={igniteFromMark}
            >
              <SparkMark className="w-full" />
            </motion.span>
          </span>
        </h1>

        <div className="mt-6 grid flex-1 content-center gap-8 md:mt-8 md:grid-cols-12 md:content-start md:gap-6">
          <div className="relative md:col-span-7 lg:col-span-6">
            <div className="flex items-end justify-between gap-4">
              <p className="mb-4 text-[0.95rem] text-text/70" lang="kk">
                {t.hero.word}
              </p>
              <div className="relative z-10 -mb-6 md:hidden">
                <AgeStamp small />
              </div>
            </div>
            <motion.p
              key={lang}
              className="on-light inline-block origin-bottom-left -rotate-2 bg-highlight px-4 py-3 font-display text-[clamp(1.6rem,6.4vw,3.1rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance text-text shadow-[6px_6px_0_var(--color-text)] md:px-6 md:py-4"
              initial={reduce ? false : { opacity: 0, scale: 1.25, rotate: -9 }}
              animate={{ opacity: 1, scale: 1, rotate: -2 }}
              transition={{ delay: 0.75, type: 'spring', stiffness: 380, damping: 22 }}
            >
              {t.hero.slogan}
            </motion.p>
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0, duration: 0.5 }}
            >
              <p className="mt-7 max-w-[34ch] text-lg leading-relaxed text-text/85 md:text-xl">{t.hero.sub}</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href={joinUrl('hero')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  onClick={(e) => burst(e.clientX, e.clientY, 30)}
                >
                  {t.hero.cta}
                  <SparkMark className="h-4 w-4" />
                </a>
                <a href="#zones" className="btn btn-ghost">
                  {t.hero.secondary}
                </a>
              </div>
            </motion.div>
          </div>

          <div className="relative hidden items-end justify-end md:col-span-5 md:flex lg:col-span-6">
            <AgeStamp />
          </div>
        </div>

        <div className="mt-10 flex items-center justify-between gap-4 md:mt-6">
          <p className="flex items-center gap-2 text-sm text-text/70" aria-hidden="true">
            <SparkMark className="h-3.5 w-3.5 text-primary" />
            {t.hero.tapHint}
          </p>
        </div>
      </div>
      <Ornament className="text-secondary" color="var(--color-secondary)" height={22} />
    </section>
  )
}

function AgeStamp({ small = false }: { small?: boolean }) {
  const { t } = useI18n()
  return (
    <div
      className={`relative grid shrink-0 rotate-[8deg] place-items-center rounded-full bg-secondary text-center text-text ${
        small ? 'h-24 w-24' : 'h-52 w-52 lg:h-60 lg:w-60'
      }`}
    >
      <div className="flex flex-col items-center">
        <HornMark className={small ? 'mb-1 w-8' : 'mb-2 w-14'} />
        <span className={`font-display font-black tracking-[-0.05em] ${small ? 'text-2xl' : 'text-5xl lg:text-6xl'}`}>
          13–19
        </span>
        <span className={`font-display font-semibold ${small ? 'text-xs' : 'text-lg'}`}>
          {t.hero.age}
        </span>
      </div>
    </div>
  )
}
