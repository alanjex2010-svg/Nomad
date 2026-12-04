import { useI18n } from '../i18n'
import { SparkMark } from './Graphics'

export function Schedule() {
  const { t } = useI18n()
  // индекс сегодняшнего дня (Пн = 0)
  const today = (new Date().getDay() + 6) % 7

  return (
    <section id="schedule" aria-labelledby="schedule-title" className="on-dark bg-text text-bg">
      <div className="wrap py-20 md:py-28">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="schedule-title" className="h-section">
            {t.schedule.title}
          </h2>
          <p className="text-bg/75 md:max-w-[26ch] md:text-right">{t.schedule.hours}</p>
        </div>

        <ol className="mt-12 grid gap-2 lg:mt-16 lg:grid-cols-7">
          {t.schedule.days.map((d, i) => {
            const isToday = i === today
            return (
              <li
                key={d.name}
                aria-current={isToday ? 'date' : undefined}
                className={`grid grid-cols-[4.5rem_1fr] gap-4 rounded-[22px] p-4 sm:grid-cols-[9rem_1fr] lg:flex lg:min-h-[19rem] lg:flex-col lg:gap-5 lg:p-5 ${
                  isToday ? 'bg-highlight text-text' : 'bg-bg/8'
                }`}
              >
                <div>
                  <p className="font-display text-3xl leading-none font-extrabold tracking-[-0.03em]" aria-hidden="true">
                    {d.short}
                  </p>
                  <h3 className={`sr-only sm:not-sr-only sm:mt-1.5 sm:block sm:text-sm ${isToday ? 'text-text/80' : 'text-bg/70'}`}>{d.name}</h3>
                  {isToday && <p className="mt-2 text-xs font-bold">{t.schedule.today}</p>}
                </div>
                <ul className="flex flex-col gap-3">
                  {d.events.map((e) => (
                    <li
                      key={e.time + e.title}
                      className={e.highlight ? `-mx-1 rounded-2xl bg-primary p-3 text-text` : ''}
                    >
                      <p
                        className={`font-display text-sm font-bold ${
                          e.highlight || isToday ? '' : 'text-highlight'
                        }`}
                      >
                        {e.time}
                      </p>
                      <p className="mt-0.5 leading-snug font-semibold">
                        {e.title}
                        {e.highlight && <SparkMark className="ml-1.5 inline h-3.5 w-3.5 align-baseline" />}
                      </p>
                      <p className={`mt-0.5 text-sm ${e.highlight || isToday ? 'opacity-75' : 'text-bg/65'}`}>
                        {t.zones.items[e.zone].name}
                      </p>
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
