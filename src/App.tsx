import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { IntroProvider, useIntro } from './context/IntroContext'
import { LangProvider, useLang } from './i18n/LangContext'
import { CinematicIntro } from './components/CinematicIntro'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { MobileDock } from './components/MobileDock'
import { Marquee } from './components/Marquee'
import { Hero } from './sections/Hero'
import { Story } from './sections/Story'
import { Signature } from './sections/Signature'
import { MenuSection } from './sections/MenuSection'
import { Experience } from './sections/Experience'
import { Reservations } from './sections/Reservations'
import { PrivateEvents } from './sections/PrivateEvents'
import { Catering } from './sections/Catering'
import { Services } from './sections/Services'
import { Visit } from './sections/Visit'
import { Manifesto } from './sections/Manifesto'
import { FlavorOrbit } from './sections/FlavorOrbit'
import { Stamp } from './sections/Stamp'
import { MacawFlight } from './sections/MacawFlight'
import { restaurant } from './data/restaurant'
import { initSmoothScroll, scrollToTarget } from './lib/smoothScroll'
import { ScrollTrigger } from './lib/gsap'
import { isPage, routeFromHash, type Route } from './lib/router'
import { PageTop, PageEnd } from './components/PageChrome'

function Site() {
  const { playing, revealed } = useIntro()
  const { lang, t } = useLang()
  const [route, setRoute] = useState<Route>(() => routeFromHash())
  const pendingAnchor = useRef<string | null>(null)

  // Switching language remounts <main> (scroll scenes re-measure their new text).
  // Keep the visitor on the same section while that happens.
  const scrollBefore = useRef(0)
  const firstLang = useRef(true)
  if (typeof window !== 'undefined') scrollBefore.current = window.scrollY
  useLayoutEffect(() => {
    if (firstLang.current) {
      firstLang.current = false
      return
    }
    const y = scrollBefore.current
    window.dispatchEvent(new Event('mcb:hold-header'))
    ScrollTrigger.refresh()
    window.scrollTo(0, y)
    requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      window.scrollTo(0, y)
    })
  }, [lang])

  useEffect(() => {
    initSmoothScroll()
    // Recalculate pinned sections once fonts and images settle.
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  // Router: pages (#story, #events…) and home anchors (#menu, #reserve…)
  useEffect(() => {
    const onGo = (e: Event) => {
      const target = (e as CustomEvent<string>).detail
      const id = target.replace(/^#/, '')
      if (isPage(id)) {
        if (location.hash !== '#' + id) location.hash = id
        else setRoute(id)
        return
      }
      // a home anchor requested from a page: go home, then scroll there
      pendingAnchor.current = target
      history.pushState(null, '', location.pathname + location.search)
      setRoute('home')
    }
    const onHash = () => setRoute(routeFromHash())
    window.addEventListener('mcb:go', onGo)
    window.addEventListener('hashchange', onHash)
    window.addEventListener('popstate', onHash)
    return () => {
      window.removeEventListener('mcb:go', onGo)
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('popstate', onHash)
    }
  }, [])

  // After a view change: start at the top (or at the requested home anchor).
  const firstRoute = useRef(true)
  useLayoutEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false
      return
    }
    window.dispatchEvent(new Event('mcb:hold-header'))
    window.scrollTo(0, 0)
    ScrollTrigger.refresh()
    const anchor = pendingAnchor.current
    pendingAnchor.current = null
    // wait two frames so pinned scenes have added their scroll space before jumping
    if (anchor) requestAnimationFrame(() => requestAnimationFrame(() => scrollToTarget(anchor, { immediate: true })))
  }, [route])

  // Deep links (#menu, #reserve…) work once the homepage is revealed.
  useEffect(() => {
    if (!revealed || !location.hash || isPage(location.hash.slice(1))) return
    const t = window.setTimeout(() => scrollToTarget(location.hash, { immediate: true }), 60)
    return () => window.clearTimeout(t)
  }, [revealed])

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-brass focus:px-5 focus:py-3 focus:text-ink"
      >
        {t('Skip to content')}
      </a>
      {playing && <CinematicIntro />}
      <Header route={route} />
      <main key={lang + route} id="main" aria-hidden={playing && !revealed ? true : undefined}>
        {route === 'home' && (
          <>
            <Hero />
            <Marquee words={[...restaurant.homepageHighlights, 'Cachapas']} />
            <Signature />
            <MenuSection />
            <Reservations />
            <MacawFlight />
            <Visit />
          </>
        )}
        {route !== 'home' && <PageTop route={route} />}
        {route === 'story' && (
          <>
            <Story />
            <Manifesto />
            <FlavorOrbit />
            <Stamp />
          </>
        )}
        {route === 'experience' && <Experience />}
        {route === 'events' && <PrivateEvents />}
        {route === 'catering' && <Catering />}
        {route === 'more' && <Services />}
        {route !== 'home' && <PageEnd />}
      </main>
      <Footer />
      <MobileDock />
    </>
  )
}

export default function App() {
  return (
    <LangProvider>
      <IntroProvider>
        <Site />
      </IntroProvider>
    </LangProvider>
  )
}
