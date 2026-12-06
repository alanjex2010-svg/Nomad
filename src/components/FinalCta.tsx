import { useI18n } from '../i18n'
import { config, joinUrl } from '../content/config'
import { useSparks } from './Sparks'
import { Ornament, SparkMark } from './Graphics'

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.4 13.2 1.7 11.7c-1-.3-1-1 .2-1.5L20.5 3c.9-.3 1.6.2 1.4 1.3Z"
      />
    </svg>
  )
}
function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function FinalCta() {
  const { t } = useI18n()
  const burst = useSparks()
  const ext = { target: '_blank', rel: 'noopener noreferrer' }
  return (
    <section aria-labelledby="final-title" className="on-dark relative overflow-hidden bg-text text-bg">
      <Ornament color="var(--color-primary)" height={22} />
      <div className="wrap py-20 md:py-32">
        <h2
          id="final-title"
          className="font-display text-[clamp(3rem,13vw,9.5rem)] leading-[0.88] font-black tracking-[-0.055em] text-balance"
        >
          {t.final.title}
          <SparkMark className="ml-[0.08em] inline h-[0.55em] w-[0.55em] align-[0.1em] text-primary" />
        </h2>
        <p className="mt-8 max-w-[36ch] text-xl leading-relaxed font-medium">{t.final.text}</p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={joinUrl('final')}
            {...ext}
            onClick={(e) => burst(e.clientX, e.clientY, 34)}
            className="btn btn-primary min-h-16 px-8 text-lg"
          >
            {t.final.form}
          </a>
          {config.links.telegram && (
            <a href={config.links.telegram} {...ext} className="btn btn-secondary min-h-16 px-7 text-lg">
              <TelegramIcon />
              {t.final.telegram}
            </a>
          )}
          {config.links.instagram && (
            <a href={config.links.instagram} {...ext} className="btn btn-secondary min-h-16 px-7 text-lg">
              <InstagramIcon />
              {t.final.instagram}
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
