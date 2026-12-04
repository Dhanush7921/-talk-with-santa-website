import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import AudioToggle from './components/AudioToggle'
import Booking from './components/Booking'
import { FloatingCTA, Footer } from './components/Footer'
import Gallery from './components/Gallery'
import Gifting from './components/Gifting'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import WinterBackdrop from './components/WinterBackdrop'
import { IdealFor, LimitedStock, VideoShowcase } from './components/Sections'
import { HowItWorks, MeetSanta, TalkingSanta } from './components/Story'
import { useGlobalReveal } from './lib/hooks'
import { bindGlobalInput } from './three/pointer'

const Intro = lazy(() => import('./components/Intro'))
const GlobalSnow = lazy(() => import('./three/GlobalSnow'))

const INTRO_KEY = 'tws-intro-seen'

function shouldPlayIntro() {
  try {
    const q = new URLSearchParams(location.search)
    if (q.has('nointro')) return false
    if (q.has('intro')) return true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    if (location.hash && location.hash !== '#home') return false // deep links go straight to content
    return sessionStorage.getItem(INTRO_KEY) !== '1'
  } catch {
    return false
  }
}

export default function App() {
  const [intro, setIntro] = useState(shouldPlayIntro)
  useGlobalReveal()
  useEffect(() => {
    if (!intro) return
    document.body.classList.add('no-scroll')
    return () => document.body.classList.remove('no-scroll')
  }, [intro])
  useEffect(bindGlobalInput, [])

  const done = useCallback(() => {
    try { sessionStorage.setItem(INTRO_KEY, '1') } catch { /* storage unavailable */ }
    setIntro(false)
  }, [])
  const replay = useCallback(() => { window.scrollTo({ top: 0 }); setIntro(true) }, [])

  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded-lg bg-white px-4 py-2 text-royal focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      {intro && <Suspense fallback={<div className="fixed inset-0 z-[90] bg-[#fff6f8]" />}><Intro onDone={done} /></Suspense>}
      <WinterBackdrop />
      <Suspense fallback={null}><GlobalSnow /></Suspense>
      <Navbar />
      <main id="main">
        <Hero />
        <MeetSanta />
        <TalkingSanta />
        <Gifting />
        <HowItWorks />
        <Gallery />
        <VideoShowcase />
        <IdealFor />
        <LimitedStock />
        <Booking />
      </main>
      <Footer onReplayIntro={replay} />
      <FloatingCTA />
      <AudioToggle />
    </>
  )
}
