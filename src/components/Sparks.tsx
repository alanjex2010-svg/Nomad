import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react'

type Burst = (x: number, y: number, count?: number) => void
const SparksContext = createContext<Burst>(() => {})
export const useSparks = () => useContext(SparksContext)

type P = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  rot: number
  vr: number
  color: string
  star: boolean
}

/* Цвета искр берутся из токенов палитры (index.css) */
const TOKENS = ['--color-primary', '--color-highlight', '--color-secondary', '--color-primary', '--color-accent']
const readColors = () => {
  const css = getComputedStyle(document.documentElement)
  return TOKENS.map((v) => css.getPropertyValue(v).trim() || 'orange')
}

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  // вогнутая четырёхлучевая искра — та же, что в логотипе
  const k = r * 0.18
  ctx.beginPath()
  ctx.moveTo(0, -r)
  ctx.quadraticCurveTo(k, -k, r, 0)
  ctx.quadraticCurveTo(k, k, 0, r)
  ctx.quadraticCurveTo(-k, k, -r, 0)
  ctx.quadraticCurveTo(-k, -k, 0, -r)
  ctx.fill()
}

/** Полноэкранный холст для искр. Работает только по действию пользователя
 *  и один раз при загрузке; при prefers-reduced-motion отключён. */
export function SparksProvider({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const parts = useRef<P[]>([])
  const raf = useRef(0)
  const reduced = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced.current = mq.matches
    const on = () => (reduced.current = mq.matches)
    mq.addEventListener('change', on)
    const resize = () => {
      const c = canvas.current
      if (!c) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      c.width = window.innerWidth * dpr
      c.height = window.innerHeight * dpr
      c.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    return () => {
      mq.removeEventListener('change', on)
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(raf.current)
    }
  }, [])

  const tick = useCallback(function step() {
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    ctx.clearRect(0, 0, c.width, c.height)
    parts.current = parts.current.filter((p) => p.life < p.max)
    for (const p of parts.current) {
      p.life++
      p.vy += 0.16
      p.vx *= 0.985
      p.x += p.vx
      p.y += p.vy
      p.rot += p.vr
      const t = 1 - p.life / p.max
      ctx.save()
      ctx.globalAlpha = Math.min(1, t * 1.6)
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.fillStyle = p.color
      if (p.star) drawStar(ctx, p.size * (0.6 + t * 0.6))
      else ctx.fillRect(-p.size / 2, -p.size / 5, p.size, p.size / 2.5)
      ctx.restore()
    }
    if (parts.current.length) raf.current = requestAnimationFrame(step)
  }, [])

  const burst = useCallback<Burst>(
    (x, y, count = 26) => {
      if (reduced.current) return
      const was = parts.current.length
      const colors = readColors()
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2
        const v = 3 + Math.random() * 7
        parts.current.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 3.5,
          life: 0,
          max: 45 + Math.random() * 35,
          size: 5 + Math.random() * 9,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          color: colors[i % colors.length],
          star: Math.random() > 0.45,
        })
      }
      if (!was) raf.current = requestAnimationFrame(tick)
    },
    [tick],
  )

  return (
    <SparksContext.Provider value={burst}>
      {children}
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] h-full w-full" />
    </SparksContext.Provider>
  )
}
