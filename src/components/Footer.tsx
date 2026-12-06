import { useI18n } from '../i18n'
import { botUrl, config } from '../content/config'
import { Logo } from './Graphics'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useI18n()
  const ext = { target: '_blank', rel: 'noopener noreferrer' }
  return (
    <footer className="on-dark bg-text text-bg">
      <div className="wrap flex flex-col gap-10 py-14 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-3xl md:text-4xl">
            <Logo />
          </p>
          <p className="mt-3 text-bg/75">{t.footer.tagline}</p>
          <p className="mt-1 text-bg/75">{t.footer.made}</p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-3 text-bg/85">
          <li>
            <a href={botUrl('footer')} {...ext} className="underline-offset-4 hover:text-highlight hover:underline">
              @{config.links.bot}
            </a>
          </li>
          {config.links.telegram && (
            <li>
              <a href={config.links.telegram} {...ext} className="underline-offset-4 hover:text-highlight hover:underline">
                Telegram
              </a>
            </li>
          )}
          {config.links.instagram && (
            <li>
              <a href={config.links.instagram} {...ext} className="underline-offset-4 hover:text-highlight hover:underline">
                Instagram
              </a>
            </li>
          )}
          {config.links.email && (
            <li>
              <a href={`mailto:${config.links.email}`} className="underline-offset-4 hover:text-highlight hover:underline">
                {config.links.email}
              </a>
            </li>
          )}
        </ul>
      </div>
      <div className="wrap border-t border-bg/15 py-6 text-sm text-bg/65">
        © {YEAR} {t.footer.rights}
      </div>
    </footer>
  )
}
