import { Gift, MessageCircleHeart, PlayCircle, Sparkles, TreePine } from 'lucide-react'
import { lazy, Suspense, useRef, useState } from 'react'
import { STOCK, posterSrc } from '../config/site'
import { makeSantaCtl } from '../three/Santa'
import { Stage3D } from '../three/Stage3D'

const HeroScene = lazy(() => import('../three/HeroScene'))

const LINES = ['Ho ho ho! Merry Christmas!', 'What would you like to ask me?', 'I have a little surprise for you!']

export function SantaFallback({ label = 'Campaign illustration shown because 3D is unavailable on this device' }: { label?: string }) {
  return (
    <figure className="relative mx-auto flex h-full max-h-[620px] items-center justify-center p-4">
      <img src={posterSrc('santa-has-something-to-say', 960)} alt="Illustrated Santa offering a gift (campaign artwork)" className="h-full max-h-[560px] w-auto rounded-3xl object-contain shadow-lift" />
      <figcaption className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-white/85 px-3 py-1 text-[11px] font-medium text-ink/70">{label}</figcaption>
    </figure>
  )
}

export default function Hero() {
  const ctl = useRef(makeSantaCtl())
  const [bubble, setBubble] = useState<string | null>(null)
  const idx = useRef(0)
  const timer = useRef<number>(0)

  const poke = () => {
    // R3F's clock is separate from the page clock, so hold the state open and release it on a timer
    ctl.current.waveUntil = Number.POSITIVE_INFINITY
    ctl.current.talkUntil = Number.POSITIVE_INFINITY
    window.setTimeout(() => { ctl.current.waveUntil = 0 }, 2600)
    window.setTimeout(() => { ctl.current.talkUntil = 0 }, 1700)
    ctl.current.giftOpen = ctl.current.giftOpen > 0.5 ? 0 : 1
    setBubble(LINES[idx.current++ % LINES.length])
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setBubble(null), 2600)
  }

  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate overflow-hidden pt-[92px] lg:min-h-[100svh]">
      {/* ambient glows */}
      <div aria-hidden className="pointer-events-none absolute -left-40 top-24 -z-10 h-[520px] w-[520px] rounded-full bg-rose/40 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute -right-32 top-0 -z-10 h-[420px] w-[420px] rounded-full bg-gold/20 blur-[110px]" />

      <div className="mx-auto grid max-w-7xl items-center gap-2 px-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-6">
        {/* 3D Santa */}
        <div className="relative order-2 h-[58svh] min-h-[380px] lg:order-1 lg:h-[calc(100svh-120px)] lg:min-h-[560px]">
          <Stage3D
            className="stage-fade absolute inset-0"
            label="Interactive 3D Santa Claus holding a gift. Click Santa to make him wave and talk."
            shadows
            camera={{ position: [0, 1.4, 8.5], fov: 30, near: 0.1, far: 60 }}
            fallback={<SantaFallback />}
          >
            <Suspense fallback={null}>
              <HeroScene ctl={ctl} onPoke={poke} />
            </Suspense>
          </Stage3D>
          <div aria-live="polite" className="pointer-events-none absolute left-1/2 top-[12%] z-10 -translate-x-[10%]">
            {bubble && (
              <div key={bubble} className="relative rounded-2xl bg-white px-4 py-2.5 font-display text-[17px] italic text-royal shadow-lift" style={{ animation: 'riseIn .35s var(--ease) both' }}>
                {bubble}
                <span className="absolute -bottom-2 left-6 h-4 w-4 rotate-45 bg-white" />
              </div>
            )}
          </div>
          <p className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/80 px-3 py-1 text-[11.5px] font-medium text-ink/65 shadow-sm backdrop-blur">
            Real-time 3D model · tap Santa to say hello
          </p>
        </div>

        {/* Copy */}
        <div className="hero-scrim relative z-10 order-1 pt-6 text-center lg:order-2 lg:pt-0 lg:text-left">
          <p className="eyebrow reveal in-view" style={{ ['--d' as string]: '.2s' }}>
            <Sparkles size={14} aria-hidden /> AI Talking &amp; Gifting Santa
          </p>
          <h1 id="hero-title" className="mt-5 font-display text-[44px] font-semibold leading-[1.02] tracking-tight sm:text-[60px] xl:text-[76px]">
            <span className="ln in-view"><span className="text-royal" style={{ ['--d' as string]: '.35s' }}>This Christmas,</span></span>
            <span className="ln in-view"><span className="red-text italic" style={{ ['--d' as string]: '.5s' }}>Santa Talks Back.</span></span>
          </h1>
          <p className="reveal in-view mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-ink/75 lg:mx-0 lg:text-[18px]" style={{ ['--d' as string]: '.7s' }}>
            Meet your AI-powered Talking &amp; Gifting Santa. Ask questions, enjoy magical conversations and discover special Christmas surprises.
          </p>
          <p className="reveal in-view mt-6 inline-flex items-center gap-2 rounded-full border border-gold/60 bg-white/80 px-4 py-2 text-[14px] font-semibold text-royal shadow-sm" style={{ ['--d' as string]: '.85s' }}>
            <span className="relative grid h-2.5 w-2.5 place-items-center"><span className="absolute h-2.5 w-2.5 rounded-full bg-xred" /><span className="absolute h-2.5 w-2.5 rounded-full bg-xred" style={{ animation: 'pulse-ring 1.8s ease-out infinite' }} /></span>
            {STOCK.available ? STOCK.badge : STOCK.soldOutBadge}
          </p>
          <div className="reveal in-view mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start" style={{ ['--d' as string]: '1s' }}>
            <a href="#book" className="btn-primary w-full sm:w-auto"><Gift size={18} aria-hidden /> Reserve Your Santa</a>
            <a href="#video" className="btn-ghost w-full sm:w-auto"><PlayCircle size={18} aria-hidden /> Watch Santa in Action</a>
          </div>
        </div>
      </div>

      {/* feature strip */}
      <div className="mx-auto mt-6 grid max-w-7xl gap-5 px-4 pb-10 sm:grid-cols-3 sm:px-6 lg:-mt-16">
        {[
          { icon: MessageCircleHeart, t: 'Talking Santa', d: 'Interactive conversations — fun, friendly and full of Christmas cheer.', href: '#talking' },
          { icon: Gift, t: 'Gifting Santa', d: 'Surprise your loved ones and guests with special gifts from Santa.', href: '#gifting' },
          { icon: TreePine, t: 'Christmas Experience', d: 'A North Pole moment that brings joy and wonder to any celebration.', href: '#meet' },
        ].map((c, i) => (
          <a key={c.t} href={c.href} className="glass sheen snow-cap reveal group rounded-[24px] p-5 transition-transform duration-500 ease-out hover:-translate-y-1" style={{ ['--d' as string]: `${0.15 * i}s` }}>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-b from-xred to-royal text-white shadow-btn"><c.icon size={20} aria-hidden /></span>
            <h2 className="mt-3 font-display text-[22px] font-semibold text-royal">{c.t}</h2>
            <p className="mt-1 text-[14.5px] leading-relaxed text-ink/70">{c.d}</p>
          </a>
        ))}
      </div>
    </section>
  )
}
