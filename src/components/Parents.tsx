import { useI18n } from '../i18n'
import { botUrl, config } from '../content/config'
import { HornMark } from './Graphics'

export function Parents() {
  const { t } = useI18n()
  return (
    <section id="parents" aria-labelledby="parents-title" className="on-light bg-bg text-text">
      <div className="wrap py-20 md:py-28">
        <div className="grid gap-6 md:grid-cols-12">
          <h2 id="parents-title" className="h-section md:col-span-7">
            {t.parents.title}
          </h2>
          <p className="max-w-[36ch] self-end text-xl leading-relaxed text-text/85 md:col-span-5">{t.parents.lead}</p>
        </div>

        <div className="mt-12 grid border-t-[3px] border-text md:mt-16 md:grid-cols-3">
          {t.parents.columns.map((c, i) => (
            <article
              key={c.title}
              className={`py-8 md:px-8 md:py-10 ${i > 0 ? 'border-t-2 border-text/20 md:border-t-0 md:border-l-2' : 'md:pl-0'}`}
            >
              <HornMark className={`w-11 ${i === 2 ? 'text-primary' : 'text-secondary'}`} />
              <h3 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em]">{c.title}</h3>
              <ul className="mt-4 flex flex-col gap-3">
                {c.points.map((p) => (
                  <li key={p} className="flex gap-3 leading-snug text-text/85">
                    <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rotate-45 bg-primary" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {config.links.email ? (
          <a href={`mailto:${config.links.email}`} className="btn btn-secondary mt-6">
            {t.parents.contactCta}
            <span className="font-sans text-sm font-normal opacity-75">{config.links.email}</span>
          </a>
        ) : (
          <a href={botUrl('parents')} target="_blank" rel="noopener noreferrer" className="btn btn-secondary mt-6">
            {t.parents.contactCta}
            <span className="font-sans text-sm font-normal opacity-75">@{config.links.bot}</span>
          </a>
        )}
      </div>
    </section>
  )
}
