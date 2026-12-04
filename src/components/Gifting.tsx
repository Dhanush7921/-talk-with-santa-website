import { Gift, MousePointerClick, PartyPopper, Sparkles } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { posterSrc } from '../config/site'
import { useInView, usePrefersReducedMotion } from '../lib/hooks'
import { Stage3D } from '../three/Stage3D'
import { SectionHead } from './Story'

const GiftScene = lazy(() => import('../three/GiftScene'))

export default function Gifting() {
  const open = useRef(0)
  const [isOpen, setIsOpen] = useState(false)
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.45 })
  const reduced = usePrefersReducedMotion()
  useEffect(() => {
    if (!inView) return
    const id = window.setTimeout(() => { open.current = 1; setIsOpen(true) }, reduced ? 0 : 700)
    return () => window.clearTimeout(id)
  }, [inView, reduced])
  const toggle = () => { open.current = open.current > 0.5 ? 0 : 1; setIsOpen(open.current > 0.5) }

  return (
    <section id="gifting" aria-labelledby="gift-title" className="relative py-20 sm:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/3 -z-10 mx-auto h-[420px] max-w-4xl rounded-full bg-gold/15 blur-[120px]" />
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr]">
        <div ref={ref} className="glass reveal relative order-2 aspect-[5/4] overflow-hidden rounded-[32px] lg:order-1">
          <Stage3D
            className="absolute inset-0"
            label="Interactive 3D gift box. Use the button to open or close it."
            shadows
            camera={{ position: [0, 1.7, 4.6], fov: 34 }}
            fallback={<img src={posterSrc('psst-gift', 960)} alt="Santa holding a gift (campaign artwork)" className="h-full w-full object-cover" />}
          >
            <Suspense fallback={null}><GiftScene open={open} reduced={reduced} /></Suspense>
          </Stage3D>
          <button onClick={toggle} className="btn-primary absolute bottom-4 left-1/2 z-10 -translate-x-1/2 !py-2.5 !text-[14px]" aria-pressed={isOpen}>
            <MousePointerClick size={16} aria-hidden /> {isOpen ? 'Close the gift' : 'Open the gift'}
          </button>
        </div>
        <div className="order-1 lg:order-2">
          <SectionHead id="gift-title" eyebrow="Gifting Santa" title={<>Every Conversation Comes With <em className="gold-text">a Little Magic.</em></>}
            lead="After the chat, Santa hands over a Christmas surprise — turning a fun conversation into a memory guests take home." />
          <div className="mt-8 grid gap-4">
            {[
              { icon: Gift, t: 'A gift to close every chat', d: 'Gifting is part of the experience, so every visit ends on a happy note.' },
              { icon: PartyPopper, t: 'Made for celebrations', d: 'Ideal for parties, store launches, school events and family gatherings.' },
              { icon: Sparkles, t: 'Ask us how it works', d: 'Our team explains the gifting setup for your home, store or event when you enquire.' },
            ].map((f, i) => (
              <div key={f.t} className="glass sheen reveal flex gap-4 rounded-[20px] p-4" style={{ ['--d' as string]: `${i * 0.1}s` }}>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-b from-[#f3d77a] to-gold text-royal shadow-sm"><f.icon size={20} aria-hidden /></span>
                <div>
                  <h3 className="font-display text-[19px] font-semibold text-royal">{f.t}</h3>
                  <p className="mt-0.5 text-[14.5px] leading-relaxed text-ink/70">{f.d}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[12.5px] text-ink/55">Gift contents and mechanism are confirmed with our team per order.</p>
        </div>
      </div>
    </section>
  )
}
