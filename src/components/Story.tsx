import { Ear, Gift, Hand, MessageSquareText, Mic, Sparkles, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { posterSrc } from '../config/site'
import { useInView, usePrefersReducedMotion } from '../lib/hooks'

function SectionHead({ id, eyebrow, title, lead, center = false }: { id: string; eyebrow: string; title: React.ReactNode; lead?: string; center?: boolean }) {
  return (
    <div className={center ? 'mx-auto text-center' : ''}>
      <p className="eyebrow reveal">{eyebrow}</p>
      <h2 id={id} className="section-title mt-4">
        <span className="ln"><span>{title}</span></span>
      </h2>
      {lead && <p className={`section-lead reveal ${center ? 'mx-auto' : ''}`} style={{ ['--d' as string]: '.15s' }}>{lead}</p>}
    </div>
  )
}
export { SectionHead }

/* ───────────── SECTION 03 — MEET YOUR SANTA ───────────── */
const STORY = [
  { icon: Hand, k: 'Greets', t: 'Santa greets every guest', d: 'A warm “Ho ho ho!” welcome that turns heads and draws families, kids and visitors in.', img: 'santa-has-something-to-say' },
  { icon: Ear, k: 'Listens', t: 'Santa listens closely', d: 'Children and grown-ups speak naturally — Santa pays attention to every word and wish.', img: 'what-if-santa-could-talk' },
  { icon: MessageSquareText, k: 'Answers', t: 'Santa answers back', d: 'Friendly, festive replies to questions — a real conversation instead of a silent photo prop.', img: 'santa-can-talk' },
]

export function MeetSanta() {
  const [step, setStep] = useState(0)
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, threshold: 0.3 })
  const reduced = usePrefersReducedMotion()
  useEffect(() => {
    if (!inView || reduced) return
    const id = window.setInterval(() => setStep((s) => (s + 1) % STORY.length), 3600)
    return () => window.clearInterval(id)
  }, [inView, reduced])
  return (
    <section id="meet" aria-labelledby="meet-title" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead id="meet-title" eyebrow="Meet your Santa" title={<>Not Just a Santa. <em className="red-text">A Conversation to Remember.</em></>}
          lead="Tierra Automation’s Talking & Gifting Santa is an AI-powered Christmas character. It greets people, listens to what they say, answers their questions and ends the moment with a gift." />
        <div ref={ref} className="mt-12 grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
          <ol className="flex flex-col gap-3" aria-label="How Santa interacts">
            {STORY.map((s, i) => (
              <li key={s.k}>
                <button onClick={() => setStep(i)} aria-current={step === i}
                  className={`glass sheen reveal flex w-full items-start gap-4 rounded-[22px] p-5 text-left transition-all duration-500 ease-out ${step === i ? 'scale-[1.01] !border-rose ring-2 ring-xred/25' : 'opacity-80 hover:opacity-100'}`}
                  style={{ ['--d' as string]: `${i * 0.12}s` }}>
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition-colors duration-500 ${step === i ? 'bg-gradient-to-b from-xred to-royal text-white shadow-btn' : 'bg-blush text-xred'}`}><s.icon size={22} aria-hidden /></span>
                  <span>
                    <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-gold">Step {i + 1} · {s.k}</span>
                    <span className="mt-0.5 block font-display text-[22px] font-semibold text-royal">{s.t}</span>
                    <span className="mt-1 block text-[15px] leading-relaxed text-ink/70">{s.d}</span>
                    <span className="mt-3 block h-1 overflow-hidden rounded-full bg-blush">
                      <span className="block h-full rounded-full bg-gradient-to-r from-xred to-gold" style={{ width: step === i ? '100%' : '0%', transition: step === i && !reduced ? 'width 3.6s linear' : 'width .3s' }} />
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="reveal relative mx-auto aspect-[4/5] w-full max-w-[460px]" style={{ ['--d' as string]: '.2s' }}>
            {STORY.map((s, i) => (
              <figure key={s.img} className="absolute inset-0 overflow-hidden rounded-[30px] shadow-lift transition-all duration-700 ease-out"
                style={{ opacity: step === i ? 1 : 0, transform: step === i ? 'none' : 'scale(1.04)', filter: step === i ? 'none' : 'blur(6px)' }} aria-hidden={step !== i}>
                <img src={posterSrc(s.img, 960)} alt="" loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: '50% 20%' }} />
              </figure>
            ))}
            {/* floating speech bubble */}
            <div className="glass-strong absolute -left-3 top-8 flex items-center gap-2 rounded-2xl px-4 py-3 sm:-left-8" style={{ animation: 'floaty 4s ease-in-out infinite' }}>
              {step === 1 ? <Mic size={18} className="text-xred" aria-hidden /> : <Volume2 size={18} className="text-xred" aria-hidden />}
              <span className="font-display text-[16px] italic text-royal">{step === 0 ? '“Ho ho ho! Welcome!”' : step === 1 ? 'Listening…' : '“Of course I can talk!”'}</span>
            </div>
            <p className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/90 px-3 py-1 text-[11px] text-ink/60 shadow-sm">Campaign artwork for illustration</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────── SECTION 04 — TALKING SANTA (sample demo) ───────────── */
const SCRIPT: { who: 'child' | 'santa'; text: string }[] = [
  { who: 'child', text: 'Santa, can you really talk?' },
  { who: 'santa', text: 'Of course! What would you like to ask me this Christmas?' },
  { who: 'child', text: 'How do your reindeer fly?' },
  { who: 'santa', text: 'Ho ho ho! A sprinkle of Christmas magic — and lots of carrots!' },
  { who: 'child', text: 'Do you have a surprise for me?' },
  { who: 'santa', text: 'I just might… Let’s see what’s in my gift box!' },
]

export function TalkingSanta() {
  const [shown, setShown] = useState(0)
  const [typing, setTyping] = useState(false)
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.35 })
  const reduced = usePrefersReducedMotion()
  const timers = useRef<number[]>([])

  const play = () => {
    timers.current.forEach(clearTimeout); timers.current = []
    if (reduced) { setShown(SCRIPT.length); return }
    setShown(0)
    let t = 300
    SCRIPT.forEach((line, i) => {
      if (line.who === 'santa') { timers.current.push(window.setTimeout(() => setTyping(true), t)); t += 1100 }
      timers.current.push(window.setTimeout(() => { setTyping(false); setShown(i + 1) }, t))
      t += line.who === 'child' ? 900 : 1500
    })
  }
  useEffect(() => {
    if (!inView) return
    const id = window.setTimeout(play, 0)
    return () => { clearTimeout(id); timers.current.forEach(clearTimeout) }
  }, [inView]) // eslint-disable-line react-hooks/exhaustive-deps

  const speaking = typing || (shown > 0 && SCRIPT[shown - 1].who === 'santa')
  return (
    <section id="talking" aria-labelledby="talk-title" className="relative py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <SectionHead id="talk-title" eyebrow="Talking Santa" title={<>Ask anything. <em className="red-text">Santa replies.</em></>}
            lead="Santa listens to spoken questions and answers in a warm, festive voice — so every visit feels like a real meeting with Santa, not just a photo." />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {['Natural, spoken conversation', 'Festive, friendly replies', 'Interacts with visitors', 'Pairs with the gifting experience'].map((f, i) => (
              <li key={f} className="reveal flex items-center gap-2.5 text-[15px] text-ink/80" style={{ ['--d' as string]: `${i * 0.08}s` }}>
                <Sparkles size={16} className="shrink-0 text-gold" aria-hidden /> {f}
              </li>
            ))}
          </ul>
        </div>
        <div ref={ref} className="glass-strong reveal snow-cap relative rounded-[30px] p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3 border-b border-rose/50 pb-4">
            <div className="flex items-center gap-3">
              <span className="relative grid h-12 w-12 place-items-center rounded-full bg-gradient-to-b from-xred to-royal font-display text-[20px] italic text-white shadow-btn">S
                {speaking && <span className="absolute inset-0 rounded-full border-2 border-xred" style={{ animation: 'pulse-ring 1.4s ease-out infinite' }} />}
              </span>
              <div>
                <p className="font-display text-[19px] font-semibold text-royal">Talking Santa</p>
                <p className="text-[12.5px] text-ink/55">{speaking ? 'Speaking…' : 'Listening'}</p>
              </div>
            </div>
            <div className="flex h-8 items-center gap-[3px]" aria-hidden>
              {Array.from({ length: 14 }).map((_, i) => (
                <span key={i} className="wave-bar block w-[3px] rounded-full bg-gradient-to-b from-xred to-gold"
                  style={{ height: `${10 + ((i * 7) % 18)}px`, animationDelay: `${(i % 7) * 0.09}s`, animationPlayState: speaking ? 'running' : 'paused', opacity: speaking ? 1 : 0.35 }} />
              ))}
            </div>
          </div>
          <div className="flex min-h-[340px] flex-col gap-3 py-5" aria-live="polite">
            {SCRIPT.slice(0, shown).map((l, i) => (
              <div key={i} className={`flex ${l.who === 'child' ? 'justify-end' : 'justify-start'}`} style={{ animation: 'riseIn .45s var(--ease) both' }}>
                <p className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${l.who === 'child' ? 'rounded-br-md bg-blush text-ink' : 'rounded-bl-md bg-gradient-to-b from-xred to-royal text-white shadow-btn'}`}>
                  <span className="mb-0.5 block text-[11px] font-semibold uppercase tracking-wider opacity-70">{l.who === 'child' ? 'Child' : 'Santa'}</span>
                  {l.text}
                </p>
              </div>
            ))}
            {typing && (
              <div className="flex gap-1.5 self-start rounded-2xl rounded-bl-md bg-white px-4 py-3.5 shadow-sm" aria-label="Santa is replying">
                {[0, 1, 2].map((d) => <span key={d} className="typing-dot h-2 w-2 rounded-full bg-xred" style={{ animationDelay: `${d * 0.15}s` }} />)}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rose/50 pt-4">
            <p className="text-[12.5px] font-medium text-ink/60"><strong className="text-xred">Sample demonstration.</strong> Scripted example — no live chatbot is connected to this website.</p>
            <button onClick={play} className="btn-ghost !px-4 !py-2 !text-[13px]">Replay</button>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────── SECTION 06 — HOW IT WORKS ───────────── */
export function HowItWorks() {
  const steps = [
    { n: '01', icon: Hand, t: 'Meet Santa', d: 'Santa welcomes guests with a cheerful greeting and a friendly wave.' },
    { n: '02', icon: Mic, t: 'Talk & ask questions', d: 'Children and adults talk to Santa and hear festive answers.' },
    { n: '03', icon: Gift, t: 'Enjoy a Christmas gift', d: 'The conversation ends with a little Christmas surprise.' },
  ]
  return (
    <section id="how" aria-labelledby="how-title" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead center id="how-title" eyebrow="How it works" title={<>Three steps to <em className="red-text">Christmas magic</em></>} />
        <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
          <span aria-hidden className="absolute left-[16%] right-[16%] top-[64px] hidden h-[2px] bg-gradient-to-r from-rose via-gold to-rose md:block" />
          {steps.map((s, i) => (
            <li key={s.n} className="reveal relative text-center" style={{ ['--d' as string]: `${i * 0.18}s` }}>
              <div className="relative mx-auto grid h-32 w-32 place-items-center" style={{ perspective: '600px' }}>
                <div className="absolute inset-0 rounded-[34px] bg-gradient-to-br from-white to-blush shadow-lift" style={{ transform: 'rotateX(14deg) rotateY(-14deg)' }} />
                <div className="relative grid h-20 w-20 place-items-center rounded-[24px] bg-gradient-to-b from-[#e0273f] to-royal text-white shadow-btn" style={{ animation: `floaty ${4 + i * 0.4}s ease-in-out infinite` }}>
                  <s.icon size={34} aria-hidden />
                </div>
                <span className="absolute -right-1 -top-1 grid h-9 w-9 place-items-center rounded-full bg-gold font-display text-[15px] font-semibold text-white shadow">{s.n}</span>
              </div>
              <h3 className="mt-6 font-display text-[24px] font-semibold text-royal">{s.t}</h3>
              <p className="mx-auto mt-2 max-w-xs text-[15px] leading-relaxed text-ink/70">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
