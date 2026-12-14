import { useCallback, useEffect, useState } from 'react'
import Atmosphere from './components/Atmosphere'
import Booking from './components/Booking'
import { BottomNav, Footer } from './components/Chrome'
import Gallery from './components/Gallery'
import Intro from './components/Intro'
import { Features, Hero, Sales, Story, Ticker } from './components/Sections'
import { useGlobalReveal } from './lib/hooks'

const INTRO_KEY = 'tws-intro-seen'

function shouldPlayIntro() {
  try {
    const q = new URLSearchParams(location.search)
    if (q.has('nointro')) return false
    if (q.has('intro')) return true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    if (location.hash && location.hash !== '#home') return false
    return sessionStorage.getItem(INTRO_KEY) !== '1'
  } catch {
    return false
  }
}

/* Customer flow: intro → hero promo → advertising → features → sales → book → WhatsApp */
export default function App() {
  const [intro, setIntro] = useState(shouldPlayIntro)
  useGlobalReveal()
  useEffect(() => {
    if (!intro) return
    document.body.classList.add('no-scroll')
    return () => document.body.classList.remove('no-scroll')
  }, [intro])
  const done = useCallback(() => {
    try { sessionStorage.setItem(INTRO_KEY, '1') } catch { /* storage unavailable */ }
    setIntro(false)
  }, [])
  const replay = useCallback(() => { window.scrollTo({ top: 0, behavior: 'instant' }); setIntro(true) }, [])

  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded-lg bg-card px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      {intro && <Intro onDone={done} />}
      <Atmosphere />
      <main id="main">
        {/* hero video starts only after the intro has finished — never two videos at once */}
        <Hero videoEnabled={!intro} introActive={intro} />
        <Ticker />
        <Gallery />
        <Story />
        <Features />
        <Sales />
        <Ticker tone="gold" />
        <Booking />
      </main>
      <Footer onReplayIntro={replay} />
      <BottomNav />
    </>
  )
}
