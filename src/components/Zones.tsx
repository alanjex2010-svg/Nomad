import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useI18n } from '../i18n'
import type { ZoneId } from '../content/translations'

/* Расположение зон на плане 4×4 (колонка, ряд, ширина, высота) и их цвета.
   Все цвета — ссылки на токены палитры из index.css. */
const C = {
  bg: 'var(--color-bg)',
  text: 'var(--color-text)',
  primary: 'var(--color-primary)',
  secondary: 'var(--color-secondary)',
  highlight: 'var(--color-highlight)',
  skyTint: 'color-mix(in srgb, var(--color-accent) 55%, var(--color-bg))',
  pineTint: 'color-mix(in srgb, var(--color-secondary) 35%, var(--color-text))',
}
/* «Стена» комнаты: цвет пола, смешанный с тёмной хвоей */
const wall = (c: string) => `color-mix(in srgb, ${c} 68%, var(--color-text))`

const PLAN: { id: ZoneId; x: number; y: number; w: number; h: number; bg: string; fg: string; stripe: string; label?: string }[] = [
  { id: 'hall', label: 'Event Hall', x: 0, y: 0, w: 2, h: 2, bg: C.primary, fg: C.text, stripe: C.primary },
  { id: 'make', x: 2, y: 0, w: 2, h: 1, bg: C.highlight, fg: C.text, stripe: C.highlight },
  { id: 'chembio', x: 2, y: 1, w: 2, h: 1, bg: C.skyTint, fg: C.text, stripe: C.skyTint },
  { id: 'lounge', x: 0, y: 2, w: 2, h: 2, bg: C.secondary, fg: C.text, stripe: C.secondary },
  { id: 'study', label: 'Study', x: 2, y: 2, w: 1, h: 2, bg: C.bg, fg: C.text, stripe: C.bg },
  { id: 'qadam', x: 3, y: 2, w: 1, h: 2, bg: C.pineTint, fg: C.bg, stripe: C.secondary },
]

const ORDER: ZoneId[] = ['study', 'make', 'chembio', 'lounge', 'hall', 'qadam']

const ISO = 0.58 // сжатие по вертикали
const LIFT = 12 // насколько «поднимается» выбранная зона

/* Порядок отрисовки: сначала дальние комнаты, потом ближние */
const PAINT_ORDER = [...PLAN].sort((a, b) => a.y + a.h / 2 - a.x - a.w / 2 - (b.y + b.h / 2 - b.x - b.w / 2))

function walls(color: string, depth: number) {
  // «стены» комнаты — слоистая тень вниз по экрану
  return Array.from({ length: depth }, (_, i) => `${-(i + 1)}px ${i + 1}px 0 ${color}`).join(',')
}

export function Zones() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const [active, setActive] = useState<ZoneId>('make')
  const zone = t.zones.items[active]
  const activeColor = PLAN.find((p) => p.id === active)!

  return (
    <section id="zones" aria-labelledby="zones-title" className="relative overflow-hidden bg-bg">
      <div className="wrap py-20 md:py-28">
        <h2 id="zones-title" className="h-section max-w-[14ch]">
          {t.zones.title}
        </h2>

        <div className="mt-8 grid items-center gap-10 lg:mt-4 lg:grid-cols-12">
          {/* План: 2D-изометрия (поворот 45° + сжатие по вертикали) */}
          <div className="min-w-0 lg:col-span-7">
            <div className="relative mx-auto grid h-[clamp(17rem,78vw,31rem)] place-items-center">
              <div
                className="relative"
                style={{ width: 'min(60vw, 25rem)', aspectRatio: '1', transform: `scale(1, ${ISO}) rotate(-45deg)` }}
              >
                {/* пол */}
                <div
                  className="absolute -inset-[5%] rounded-[8px] bg-text"
                  style={{ boxShadow: walls('color-mix(in srgb, var(--color-text) 70%, black)', 12) }}
                  aria-hidden="true"
                />
                {PAINT_ORDER.map((p) => {
                  const on = p.id === active
                  const zone = t.zones.items[p.id]
                  return (
                    <motion.button
                      key={p.id}
                      type="button"
                      aria-pressed={on}
                      aria-controls="zone-panel"
                      aria-label={`${zone.name}: ${zone.short}`}
                      onClick={() => setActive(p.id)}
                      className="absolute rounded-[4px]"
                      style={{
                        left: `calc(${p.x * 25}% + 3px)`,
                        top: `calc(${p.y * 25}% + 3px)`,
                        width: `calc(${p.w * 25}% - 6px)`,
                        height: `calc(${p.h * 25}% - 6px)`,
                        background: p.bg,
                        zIndex: on ? 20 : 1,
                      }}
                      initial={false}
                      animate={{
                        x: on ? LIFT : 0,
                        y: on ? -LIFT : 0,
                        boxShadow: walls(wall(p.bg), on ? 6 + LIFT : 6),
                      }}
                      whileHover={reduce || on ? undefined : { x: 4, y: -4, boxShadow: walls(wall(p.bg), 10) }}
                      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    >
                      <span
                        className="pointer-events-none absolute top-1/2 left-1/2 block text-center"
                        style={{ transform: `translate(-50%, -50%) rotate(45deg) scale(1, ${1 / ISO})`, color: p.fg }}
                      >
                        <span className="block font-display text-[clamp(0.62rem,2.6vw,0.95rem)] leading-[1.05] font-bold whitespace-nowrap">
                          {p.label ?? zone.name}
                        </span>
                      </span>
                    </motion.button>
                  )
                })}
              </div>
            </div>
            <p className="text-center text-sm text-text/70" aria-hidden="true">
              {t.zones.hint}
            </p>
          </div>

          {/* Описание */}
          <div className="min-w-0 lg:col-span-5">
            <div className="-mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-2 lg:flex-wrap lg:overflow-visible">
              {ORDER.map((id) => {
                const on = id === active
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={on}
                    aria-controls="zone-panel"
                    onClick={() => setActive(id)}
                    className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${
                      on ? 'bg-text text-bg shadow-[inset_0_0_0_2px_var(--color-accent)]' : 'bg-text/8 text-text hover:bg-text/15'
                    }`}
                  >
                    {t.zones.items[id].name}
                  </button>
                )
              })}
            </div>

            <div id="zone-panel" aria-live="polite" className="relative min-h-[17rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={active + t.meta.title}
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="on-dark rounded-[28px] p-7 md:p-9"
                  style={{ background: C.text, color: C.bg, boxShadow: `inset 0 10px 0 ${activeColor.stripe}` }}
                >
                  <h3 className="font-display text-3xl leading-none font-extrabold tracking-[-0.03em] md:text-4xl">
                    {zone.name}
                  </h3>
                  <p className="mt-2 font-semibold opacity-80">{zone.short}</p>
                  <p className="mt-5 text-lg leading-relaxed">{zone.text}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {zone.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border-2 px-3 py-1 text-sm font-semibold"
                        style={{ borderColor: 'var(--color-accent)' }}
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </motion.article>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
