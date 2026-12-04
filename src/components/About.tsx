import { useI18n } from '../i18n'
import { SparkMark } from './Graphics'

export function About() {
  const { t } = useI18n()
  const [home, school, us] = t.about.places
  return (
    <section aria-labelledby="about-title" className="on-dark bg-text text-bg">
      <div className="wrap py-20 md:py-28">
        <ol className="grid grid-cols-1 gap-0 sm:grid-cols-3">
          {[home, school].map((p, i) => (
            <li key={p} className="flex items-baseline gap-4 border-b border-bg/20 py-4 sm:block sm:border-b-0 sm:border-l sm:py-0 sm:pl-5">
              <span className="font-display text-sm text-highlight">{i + 1}</span>
              <span className="block font-display text-[clamp(2rem,6vw,4.25rem)] leading-none font-extrabold tracking-[-0.04em] text-bg/50 sm:mt-3">
                {p}
              </span>
            </li>
          ))}
          <li className="flex items-baseline gap-4 py-4 sm:block sm:border-l-4 sm:border-primary sm:py-0 sm:pl-5">
            <span className="font-display text-sm text-highlight">3</span>
            <span className="flex items-center gap-2 font-display text-[clamp(2rem,6vw,4.25rem)] leading-none font-extrabold tracking-[-0.04em] text-primary sm:mt-3">
              {us}
              <SparkMark className="h-[0.45em] w-[0.45em] text-highlight" />
            </span>
          </li>
        </ol>

        <div className="mt-14 grid gap-6 md:mt-20 md:grid-cols-12">
          <h2 id="about-title" className="font-display text-xl font-bold text-highlight md:col-span-4 md:text-2xl">
            {t.about.title}
          </h2>
          <p className="max-w-[56ch] text-xl leading-relaxed text-bg md:col-span-8 md:text-2xl md:leading-snug">
            {t.about.text}
          </p>
        </div>
      </div>
    </section>
  )
}
