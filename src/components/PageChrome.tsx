import { useLang } from '../i18n/LangContext'
import { goTo, PAGES, type Page, type Route } from '../lib/router'
import { scrollToTarget } from '../lib/smoothScroll'

export const pageLabels: Record<Page, string> = {
  story: 'Our Story',
  experience: 'Experience',
  events: 'Private Events',
  catering: 'Catering',
  more: 'Gift Cards & Careers',
}

const linkTo = (target: string) => (e: React.MouseEvent) => {
  e.preventDefault()
  goTo(target)
}

/** Top of a secondary page: way back home + where you are. */
export function PageTop({ route }: { route: Route }) {
  const { t } = useLang()
  if (route === 'home') return null
  return (
    <nav aria-label={t('Breadcrumb')} className="container-x relative z-10 pt-24 md:pt-28">
      <ol className="flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-sand">
        <li>
          <a href="#top" onClick={linkTo('#top')} className="link-underline inline-flex min-h-11 items-center gap-2 text-ivory/85 hover:text-ivory">
            <span aria-hidden>←</span> {t('Back to home')}
          </a>
        </li>
        <li aria-hidden className="text-brass/60">/</li>
        <li aria-current="page" className="text-brass">
          {t(pageLabels[route])}
        </li>
      </ol>
    </nav>
  )
}

/** End of a secondary page: the essentials, and the other pages. */
export function PageEnd() {
  const { t } = useLang()
  return (
    <section aria-label={t('Continue')} className="relative border-t border-ivory/10 bg-espresso py-16 md:py-20">
      <div className="container-x flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-brass">{t('Continue')}</p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
            {PAGES.map((p) => (
              <li key={p}>
                <a href={'#' + p} onClick={linkTo('#' + p)} className="link-underline font-display text-xl text-cream/85 hover:text-ivory md:text-2xl">
                  {t(pageLabels[p])}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href="#reserve"
            onClick={(e) => {
              e.preventDefault()
              scrollToTarget('#reserve')
            }}
            className="btn btn-solid"
          >
            <span>{t('Reserve a Table')}</span>
            <span aria-hidden className="btn-arrow">→</span>
          </a>
          <a
            href="#menu"
            onClick={(e) => {
              e.preventDefault()
              scrollToTarget('#menu')
            }}
            className="btn btn-ghost"
          >
            <span>{t('Explore Menu')}</span>
            <span aria-hidden className="btn-arrow">→</span>
          </a>
        </div>
      </div>
    </section>
  )
}
