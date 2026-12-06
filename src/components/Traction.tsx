import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'
import { useI18n } from '../i18n'
import { config } from '../content/config'
import { Ornament } from './Graphics'

function Counter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20% 0px' })
  const reduce = useReducedMotion()
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (reduce) {
      setN(value)
      return
    }
    const c = animate(0, value, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [inView, value, reduce])

  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden="true">{n.toLocaleString('ru-RU')}</span>
      <span className="sr-only">{value.toLocaleString('ru-RU')}</span>
    </span>
  )
}

function useWaitlist() {
  const [n, setN] = useState(config.stats.waitlist)
  useEffect(() => {
    let alive = true
    fetch('/api/stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (alive && typeof d?.waitlist === 'number') setN(d.waitlist)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])
  return n
}

export function Traction() {
  const { t } = useI18n()
  const waitlist = useWaitlist()
  const rows = [
    // «Участников» показываем, только когда они появятся (members > 0)
    ...(config.stats.members > 0 ? [{ value: config.stats.members, label: t.traction.members }] : []),
    { value: waitlist, label: t.traction.waitlist },
  ]
  return (
    <section aria-labelledby="traction-title" className="bg-bg">
      <Ornament color="var(--color-secondary)" height={18} />
      <div className="wrap py-20 md:py-28">
        <h2 id="traction-title" className="h-section">
          {t.traction.title}
        </h2>
        <dl className="mt-10 md:mt-14">
          {rows.map((r) => (
            <div
              key={r.label}
              className="flex flex-col border-t-2 border-text/20 py-5 sm:flex-row sm:items-baseline sm:gap-8 md:py-7"
            >
              <dt className="order-2 mt-1 max-w-[18ch] font-display text-lg font-semibold tracking-[-0.02em] text-text md:text-2xl">
                {r.label}
              </dt>
              <dd className="order-1 font-display text-[clamp(4.25rem,17vw,11rem)] leading-[0.9] font-black tracking-[-0.06em] text-text sm:min-w-[0.5em]">
                <Counter value={r.value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
