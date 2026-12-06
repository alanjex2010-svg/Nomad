import { useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useI18n } from '../i18n'
import { MAX_LEN, MIN_LEN, TOPICS, type Topic } from '../../api/idea'
import { SparkMark } from './Graphics'
import { IDEA_TOPIC_EVENT } from './City'

type Status = 'idle' | 'sending' | 'success' | 'error'

export function Ideas() {
  const { t, lang } = useI18n()
  const [topic, setTopic] = useState<Topic>('space')
  const [text, setText] = useState('')
  const [trap, setTrap] = useState('') // поле-ловушка для спам-ботов
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')

  // Кнопка «Предложить проблему города» сразу выбирает нужную тему
  useEffect(() => {
    const pick = (e: Event) => {
      const id = (e as CustomEvent).detail
      if (TOPICS.includes(id)) {
        setTopic(id)
        setStatus('idle')
      }
    }
    window.addEventListener(IDEA_TOPIC_EVENT, pick)
    return () => window.removeEventListener(IDEA_TOPIC_EVENT, pick)
  }, [])

  const tooShort = text.trim().length < MIN_LEN

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (tooShort) {
      setError(t.ideas.errLength.replace('{min}', String(MIN_LEN)))
      return
    }
    setStatus('sending')
    setError('')
    try {
      const r = await fetch('/api/idea', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, text: text.trim(), lang, website: trap }),
      })
      if (!r.ok) throw new Error(String(r.status))
      setStatus('success')
      setText('')
    } catch {
      setStatus('error')
      setError(t.ideas.errFail)
    }
  }

  return (
    <section id="ideas" aria-labelledby="ideas-title" className="bg-bg">
      <div className="wrap grid gap-10 py-20 md:py-28 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2 id="ideas-title" className="h-section">
            {t.ideas.title}
          </h2>
          <p className="mt-6 max-w-[38ch] text-lg leading-relaxed text-text/85">{t.ideas.lead}</p>
          <p className="mt-6 flex max-w-[42ch] gap-3 text-[0.95rem] leading-relaxed text-text/75">
            <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-secondary" aria-hidden="true">
              <path
                d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            {t.ideas.note}
          </p>
        </div>

        <div className="on-dark rounded-[28px] bg-text p-6 text-bg md:p-9 lg:col-span-7">
          <AnimatePresence mode="wait" initial={false}>
            {status === 'success' ? (
              <motion.div
                key="ok"
                role="status"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex min-h-[22rem] flex-col items-start justify-center gap-6"
              >
                <SparkMark className="h-12 w-12 text-primary" />
                <p className="font-display text-2xl font-extrabold tracking-[-0.02em] md:text-3xl">{t.ideas.success}</p>
                <button type="button" className="btn btn-secondary" onClick={() => setStatus('idle')}>
                  {t.ideas.again}
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0 }} className="flex flex-col gap-6">
                <fieldset>
                  <legend className="mb-3 font-display text-lg font-bold">{t.ideas.topicLabel}</legend>
                  <div className="flex flex-wrap gap-2">
                    {TOPICS.map((id) => (
                      <label
                        key={id}
                        className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-highlight ${
                          topic === id ? 'bg-highlight text-text' : 'bg-bg/10 text-bg hover:bg-bg/20'
                        }`}
                      >
                        <input
                          type="radio"
                          name="topic"
                          value={id}
                          checked={topic === id}
                          onChange={() => setTopic(id)}
                          className="sr-only"
                        />
                        {t.ideas.topics[id]}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor="idea-text" className="mb-3 block font-display text-lg font-bold">
                    {t.ideas.label}
                  </label>
                  <textarea
                    id="idea-text"
                    rows={6}
                    maxLength={MAX_LEN}
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value)
                      if (error) setError('')
                    }}
                    placeholder={t.ideas.placeholder}
                    aria-describedby="idea-help"
                    aria-invalid={!!error}
                    className="block w-full resize-y rounded-2xl border-2 border-bg/25 bg-bg/5 px-4 py-3 text-lg leading-relaxed text-bg placeholder:text-bg/45 focus:border-accent focus:outline-none"
                  />
                  <div id="idea-help" className="mt-2 flex justify-between gap-4 text-sm">
                    <span role="alert" className="text-highlight">
                      {error}
                    </span>
                    <span className="shrink-0 text-bg/60 tabular-nums">
                      {text.length}/{MAX_LEN}
                    </span>
                  </div>
                </div>

                {/* Ловушка для спам-ботов: скрыта от людей и скринридеров */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={trap}
                  onChange={(e) => setTrap(e.target.value)}
                  className="absolute -left-[9999px] h-px w-px opacity-0"
                />

                <button type="submit" className="btn btn-primary self-start" disabled={status === 'sending'}>
                  {status === 'sending' ? t.ideas.sending : t.ideas.submit}
                  {status !== 'sending' && <SparkMark className="h-4 w-4" />}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
