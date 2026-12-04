import { useId, type SVGProps } from 'react'

/** Знак Ushqyn: четырёхлучевая искра с вогнутыми гранями */
export const SPARK_PATH = 'M50 0 C53 31 69 47 100 50 C69 53 53 69 50 100 C47 69 31 53 0 50 C31 47 47 31 50 0Z'

export function SparkMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...props}>
      <path d={SPARK_PATH} fill="currentColor" />
    </svg>
  )
}

/** Логотип: искра + словесный знак */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <SparkMark className="h-[1.1em] w-[1.1em] text-primary" />
      <span className="font-display font-extrabold tracking-[-0.04em]">ushqyn</span>
    </span>
  )
}

/**
 * Полоса орнамента: современная геометрическая версия
 * «қошқар мүйіз» (бараньи рога) — ступенчатые завитки.
 */
export function Ornament({
  className = '',
  color = 'currentColor',
  height = 24,
  flip = false,
}: {
  className?: string
  color?: string
  height?: number
  flip?: boolean
}) {
  const id = useId().replace(/:/g, '')
  const s = height / 24
  return (
    <svg
      aria-hidden="true"
      className={`block w-full ${className}`}
      height={height}
      style={flip ? { transform: 'scaleY(-1)' } : undefined}
    >
      <defs>
        <pattern id={`o${id}`} width={48 * s} height={height} patternUnits="userSpaceOnUse">
          <path
            transform={`scale(${s})`}
            d="M24 24V14H14V5H5V15H10V10M24 14H34V5H43V15H38V10"
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="square"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#o${id})`} />
    </svg>
  )
}

/** Один завиток орнамента — для маркеров и штампов */
export function HornMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 26" aria-hidden="true" {...props}>
      <path
        d="M24 25V14H14V5H5V15H10V10M24 14H34V5H43V15H38V10"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="square"
      />
    </svg>
  )
}
