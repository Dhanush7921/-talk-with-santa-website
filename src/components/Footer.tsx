import { CalendarHeart, Globe, MessageCircle, Phone, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CONTACT, telHref, waHref } from '../config/site'
import { Logo } from './Navbar'

export function Footer({ onReplayIntro }: { onReplayIntro: () => void }) {
  return (
    <footer className="relative mt-10 overflow-hidden bg-gradient-to-b from-royal to-[#5e0a18] pb-28 pt-16 text-white md:pb-12">
      <div aria-hidden className="absolute inset-x-0 top-0 h-6 bg-[radial-gradient(14px_10px_at_10px_0,#fff_98%,transparent)] bg-[length:28px_10px] opacity-90" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div>
            <div className="inline-flex rounded-2xl bg-white px-4 py-3 shadow-lg"><Logo className="h-9" /></div>
            <p className="mt-5 font-display text-[28px] italic text-[#ffe9a8]">Merry Christmas 2026</p>
            <p className="mt-2 max-w-xs text-[14.5px] leading-relaxed text-white/75">
              <strong className="text-white">Talk with Santa — AI Bot.</strong> An AI-powered Talking &amp; Gifting Santa by Tierra Automation. Limited stock for Christmas 2026.
            </p>
          </div>
          <nav aria-label="Footer">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/55">Explore</h2>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {[['#home', 'Home'], ['#meet', 'Meet Santa'], ['#talking', 'Features'], ['#gallery', 'Gallery'], ['#video', 'Watch Demo'], ['#book', 'Book Now']].map(([h, l]) => (
                <li key={h}><a href={h} className="text-white/85 transition hover:text-[#ffe9a8]">{l}</a></li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/55">Contact</h2>
            <ul className="mt-4 space-y-3 text-[15px]">
              <li><a href={telHref} className="inline-flex items-center gap-2 text-white/85 hover:text-[#ffe9a8]"><Phone size={16} aria-hidden /> {CONTACT.phoneDisplay}</a></li>
              <li><a href={waHref()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-white/85 hover:text-[#ffe9a8]"><MessageCircle size={16} aria-hidden /> WhatsApp</a></li>
              <li><a href={CONTACT.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-white/85 hover:text-[#ffe9a8]"><Globe size={16} aria-hidden /> tierraautomation.in</a></li>
            </ul>
            <button onClick={onReplayIntro} className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/30 px-3.5 py-1.5 text-[13px] text-white/85 transition hover:bg-white/10"><RotateCcw size={14} aria-hidden /> Replay intro</button>
          </div>
          <div id="privacy">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/55">Privacy</h2>
            <div className="mt-4 space-y-2 text-[13.5px] leading-relaxed text-white/75">
              <p>This website has no database, analytics, tracking cookies or advertising scripts, and it never asks for camera or microphone access.</p>
              <p>The booking form runs entirely in your browser. When you press “Continue on WhatsApp”, your details are placed into a WhatsApp message that you review and choose to send. Nothing is sent or stored by this site.</p>
              <p>Messages you send are received by Tierra Automation on WhatsApp and used only to answer your enquiry. WhatsApp’s own privacy policy applies to that conversation. To have your enquiry deleted, message or call us.</p>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-[13px] text-white/60 sm:flex-row">
          <p>Copyright © 2026 TIERRA AUTOMATION. All rights reserved.</p>
          <p>Pricing and availability are confirmed on enquiry. 3D Santa is an original real-time model.</p>
        </div>
      </div>
    </footer>
  )
}

/** Mobile booking bar — hidden over the hero and the booking form so it never covers them. */
export function FloatingCTA() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const book = document.getElementById('book')
    let bookVisible = false
    const update = () => setShow(window.scrollY > window.innerHeight * 0.7 && !bookVisible)
    const io = new IntersectionObserver(([e]) => { bookVisible = e.isIntersecting; update() }, { threshold: 0.05 })
    if (book) io.observe(book)
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => { io.disconnect(); window.removeEventListener('scroll', update) }
  }, [])
  return (
    <div className={`fixed inset-x-3 bottom-3 z-[45] transition-all duration-500 ease-out md:hidden ${show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-24 opacity-0'}`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }} aria-hidden={!show}>
      <div className="glass-strong flex items-center gap-2 rounded-full p-1.5">
        <a href={telHref} tabIndex={show ? 0 : -1} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-blush text-xred" aria-label={`Call ${CONTACT.phoneDisplay}`}><Phone size={19} /></a>
        <a href={waHref('Hello Tierra Automation! I would like to book the Talk with Santa AI bot.')} tabIndex={show ? 0 : -1} target="_blank" rel="noopener noreferrer" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#1f9d55] text-white" aria-label="WhatsApp booking"><MessageCircle size={19} /></a>
        <a href="#book" tabIndex={show ? 0 : -1} className="btn-primary flex-1 !py-3"><CalendarHeart size={17} aria-hidden /> Book Your Santa</a>
      </div>
    </div>
  )
}
