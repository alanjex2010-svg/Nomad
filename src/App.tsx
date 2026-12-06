import { MotionConfig } from 'framer-motion'
import { I18nProvider, useI18n } from './i18n'
import { SparksProvider } from './components/Sparks'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Problem } from './components/Problem'
import { About } from './components/About'
import { Zones } from './components/Zones'
import { Journey } from './components/Journey'
import { City } from './components/City'
import { Schedule } from './components/Schedule'
import { Traction } from './components/Traction'
import { Parents } from './components/Parents'
import { Faq } from './components/Faq'
import { Ideas } from './components/Ideas'
import { FinalCta } from './components/FinalCta'
import { Footer } from './components/Footer'

function Page() {
  const { t } = useI18n()
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] rounded-full bg-highlight px-5 py-3 font-semibold text-text focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t.a11y.skip}
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Problem />
        <About />
        <Zones />
        <Journey />
        <Schedule />
        <Traction />
        <City />
        <Parents />
        <Faq />
        <Ideas />
        <FinalCta />
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <I18nProvider>
        <SparksProvider>
          <Page />
        </SparksProvider>
      </I18nProvider>
    </MotionConfig>
  )
}
