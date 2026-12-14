import { CalendarHeart, Globe, Home, Images, MessageCircle, Phone, PlayCircle, RotateCcw, Contact } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CONTACT, asset, telHref, waHref } from '../config/site'
import ThemeToggle from './ThemeToggle'

/* ─────────────── 09 · CONTACT & FOOTER ─────────────── */
export function Footer({ onReplayIntro }: { onReplayIntro: () => void }) {
  return (
    <footer id="contact" className="relative overflow-hidden bg-bg2 pb-36 pt-20 sm:pb-32">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <span className="inline-flex rounded-2xl bg-white px-3.5 py-2.5 shadow-sm"><img src={asset('brand/tierra-logo.webp')} alt="TIERRA AUTOMATION" width={640} height={211} loading="lazy" className="h-9 w-auto" /></span>
            <p className="display sparkle-text mt-6 text-[44px] leading-none sm:text-[56px]" style={{ backgroundImage: 'linear-gradient(100deg,#b80f2b,#d4a94a 40%,#b80f2b 70%,#d4a94a)', backgroundSize: '200% 100%' }}>Merry Christmas 2026</p>
            <p className="mt-4 max-w-[360px] text-[15px] leading-relaxed text-mute">Talk with Santa — the AI-powered Talking &amp; Gifting Santa by Tierra Automation.</p>
          </div>
          <div>
            <h2 className="kicker text-gold">Contact</h2>
            <ul className="mt-5 space-y-3 text-[16px]">
              <li><a href={telHref} className="inline-flex items-center gap-2.5 hover:text-red"><Phone size={17} aria-hidden /> {CONTACT.phoneDisplay}</a></li>
              <li><a href={waHref()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 hover:text-red"><MessageCircle size={17} aria-hidden /> WhatsApp {CONTACT.phoneDisplay}</a></li>
              <li><a href={CONTACT.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 hover:text-red"><Globe size={17} aria-hidden /> tierraautomation.in</a></li>
            </ul>
          </div>
          <div id="privacy">
            <h2 className="kicker text-gold">Privacy</h2>
            <p className="mt-5 text-[13.5px] leading-relaxed text-mute">No accounts, payments, cookies, analytics or database. The booking form only prepares a WhatsApp message that you choose to send to Tierra Automation, who use it solely to answer your enquiry.</p>
            <button onClick={onReplayIntro} className="btn-soft mt-5 !px-4 !py-2 !text-[13px]"><RotateCcw size={14} aria-hidden /> Replay intro</button>
          </div>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-2 border-t border-line pt-6 text-[13px] text-mute sm:flex-row">
          <p>Copyright © 2026 TIERRA AUTOMATION. All rights reserved.</p>
          <p>Videos and illustrations are promotional artwork. Pricing &amp; availability on enquiry.</p>
        </div>
      </div>
    </footer>
  )
}

/* ─────────────── 10 · FLOATING BOTTOM NAV ─────────────── */
const LINKS = [
  { href: '#home', label: 'Home', icon: Home },
  { href: '#gallery', label: 'Gallery', icon: Images },
  { href: '#demo', label: 'Demo', icon: PlayCircle },
  { href: '#contact', label: 'Contact', icon: Contact },
]
export function BottomNav() {
  const [active, setActive] = useState('#home')
  useEffect(() => {
    const ids = ['home', 'gallery', 'demo', 'book', 'contact']
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(`#${e.target.id}`) }), { rootMargin: '-45% 0px -50% 0px' })
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])
  return (
    <nav aria-label="Main" className="pointer-events-none fixed inset-x-0 bottom-3 z-50 flex justify-center px-2.5 sm:bottom-5" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="glass pointer-events-auto flex w-full max-w-[620px] items-center justify-between gap-0.5 rounded-full p-1.5 sm:gap-1" style={{ animation: 'riseIn .9s var(--ease) .4s both', boxShadow: '0 1px 2px rgba(80,10,20,.1), 0 10px 30px -8px rgba(80,10,20,.35), inset 0 1px 0 rgba(255,255,255,.4)' }}>
        {LINKS.slice(0, 3).map((l) => <NavItem key={l.href} {...l} active={active === l.href} />)}
        <a href="#book" className="btn-primary shrink-0 !gap-1.5 !px-3.5 !py-2.5 !text-[12.5px] sm:!px-6 sm:!text-[13.5px]"><CalendarHeart size={16} aria-hidden className="hidden sm:block" /> Book Now</a>
        <NavItem {...LINKS[3]} active={active === '#contact'} />
        <ThemeToggle />
      </div>
    </nav>
  )
}
function NavItem({ href, label, icon: Icon, active }: { href: string; label: string; icon: typeof Home; active: boolean }) {
  return (
    <a href={href} aria-current={active ? 'true' : undefined}
      className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] font-semibold transition-colors sm:flex-none sm:flex-row sm:gap-1.5 sm:px-3 sm:text-[13.5px] ${active ? 'bg-red/10 text-red' : 'text-ink/75 hover:text-red'}`}>
      <Icon size={17} aria-hidden /> <span>{label}</span>
    </a>
  )
}
