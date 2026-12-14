import { ExternalLink, MessageCircle, Phone, Send, ShieldCheck } from 'lucide-react'
import { useId, useState } from 'react'
import { CONTACT, telHref, waHref } from '../config/site'
import { BgArt, HurryBadge } from './Sections'

type Form = { name: string; phone: string; location: string; message: string }
type Errors = Partial<Record<keyof Form, string>>
const EMPTY: Form = { name: '', phone: '', location: '', message: '' }

/** Strip control characters and collapse whitespace — the value only ever goes into a URL-encoded WhatsApp text. */
const clean = (v: string, max: number) =>
  Array.from(v, (ch) => { const n = ch.charCodeAt(0); return n < 32 || n === 127 || ch === '<' || ch === '>' ? ' ' : ch })
    .join('').replace(/\s+/g, ' ').trim().slice(0, max)

export function validate(f: Form): Errors {
  const e: Errors = {}
  const name = clean(f.name, 60)
  if (name.length < 2) e.name = 'Please enter your full name.'
  else if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(name)) e.name = 'Use letters, spaces, dots or hyphens only.'
  const digits = f.phone.replace(/[\s()-]/g, '')
  if (!/^(\+?91)?[6-9]\d{9}$/.test(digits)) e.phone = 'Enter a valid 10-digit Indian mobile number.'
  if (clean(f.location, 80).length < 2) e.location = 'Please enter your location.'
  if (f.message.length > 500) e.message = 'Please keep the message under 500 characters.'
  return e
}

export function buildMessage(f: Form) {
  const lines = [
    'Hello Tierra Automation! I would like to enquire about the Talk with Santa – AI Talking & Gifting Santa (Christmas 2026).',
    '',
    `Name: ${clean(f.name, 60)}`,
    `Mobile: ${f.phone.replace(/[\s()-]/g, '')}`,
    `Location: ${clean(f.location, 80)}`,
  ]
  const msg = clean(f.message, 500)
  if (msg) lines.push(`Message: ${msg}`)
  lines.push('', 'Please confirm availability. Thank you!')
  return lines.join('\n')
}

export default function Booking() {
  const [f, setF] = useState<Form>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [link, setLink] = useState<string | null>(null)
  const uid = useId()
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setF((p) => ({ ...p, [k]: e.target.value }))
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate(f)
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) { document.getElementById(`${uid}-${first}`)?.focus(); setLink(null); return }
    const url = waHref(buildMessage(f))
    setLink(url)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const field = (k: keyof Form, label: string, input: React.ReactNode, hint?: string) => (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label id={`${uid}-${k}-label`} htmlFor={`${uid}-${k}`} className="text-[13px] font-semibold text-ink/80">{label}</label>
      {input}
      {errors[k] ? <p id={`${uid}-${k}-err`} className="text-[12.5px] font-medium text-red">{errors[k]}</p> : hint ? <p className="text-[12px] text-mute">{hint}</p> : null}
    </div>
  )
  const a11y = (k: keyof Form) => ({ id: `${uid}-${k}`, name: k, 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${uid}-${k}-err` : undefined })

  return (
    <section id="book" aria-labelledby="book-title" className="relative isolate overflow-hidden py-24 sm:py-32">
      <BgArt name="bg-cream" parallax={0.06} position="50% 40%" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-bg via-bg/25 to-bg dark:via-bg/80" />
      <div className="mx-auto grid max-w-[1200px] items-start gap-12 px-5 sm:px-8 lg:grid-cols-[.95fr_1.05fr] lg:gap-16">
        <div className="lg:pt-6">
          <p className="kicker reveal flex items-center gap-3 text-gold"><span className="h-px w-8 bg-current opacity-70" />Book your Santa</p>
          <h2 id="book-title" className="h-section reveal mt-5" style={{ ['--d' as string]: '.1s' }}>Bring the Magic <em className="text-gradient-red font-serif italic">Home.</em></h2>
          <p className="lead reveal mt-5 max-w-[440px]" style={{ ['--d' as string]: '.2s' }}>Share four quick details. We open WhatsApp with your enquiry ready — just press send and our team will reply.</p>
          <div className="reveal mt-7" style={{ ['--d' as string]: '.25s' }}><HurryBadge /></div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <a href={telHref} className="glass reveal flex items-center gap-4 rounded-3xl p-4 transition-transform duration-500 hover:-translate-y-1" style={{ ['--d' as string]: '.3s' }}>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red text-white"><Phone size={20} aria-hidden /></span>
              <span><span className="kicker block !text-[10px] !tracking-[0.2em] text-mute">Call now</span><span className="display text-[19px]">{CONTACT.phoneDisplay}</span></span>
            </a>
            <a href={waHref('Hello Tierra Automation! I would like to book the Talk with Santa AI bot.')} target="_blank" rel="noopener noreferrer" className="glass reveal flex items-center gap-4 rounded-3xl p-4 transition-transform duration-500 hover:-translate-y-1" style={{ ['--d' as string]: '.35s' }}>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#1f9d55] text-white"><MessageCircle size={20} aria-hidden /></span>
              <span><span className="kicker block !text-[10px] !tracking-[0.2em] text-mute">WhatsApp</span><span className="display text-[19px]">Chat with us</span></span>
            </a>
          </div>
          <p className="mt-6 flex items-start gap-2 text-[13px] text-mute"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden /> No payment online. Availability and details are confirmed personally by our team. This site stores nothing.</p>
        </div>

        <form onSubmit={submit} noValidate className="glass reveal rounded-[32px] p-5 sm:p-8" style={{ ['--d' as string]: '.15s' }} aria-describedby={`${uid}-formnote`}>
          <h3 className="display text-[30px] leading-tight">Book your Santa</h3>
          <p id={`${uid}-formnote`} className="mt-1 text-[13.5px] text-mute">Message is optional; everything else is required.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {field('name', 'Full name', <input {...a11y('name')} className="input" autoComplete="name" maxLength={60} value={f.name} onChange={set('name')} placeholder="e.g. Priya Sharma" />)}
            {field('phone', 'Mobile number', <input {...a11y('phone')} className="input" type="tel" inputMode="tel" autoComplete="tel" maxLength={16} value={f.phone} onChange={set('phone')} placeholder="98765 43210" />)}
            <div className="sm:col-span-2">
              {field('location', 'City / Location', <input {...a11y('location')} className="input" autoComplete="address-level2" maxLength={80} value={f.location} onChange={set('location')} placeholder="e.g. Visakhapatnam" />)}
            </div>
            <div className="sm:col-span-2">
              {field('message', 'Message (optional)', <textarea {...a11y('message')} className="input resize-none" rows={4} maxLength={500} value={f.message} onChange={set('message')} placeholder="Event date, venue or any question…" />, `${f.message.length}/500`)}
            </div>
          </div>
          <button type="submit" className="btn-primary mt-6 w-full !py-4 !text-[16px]"><Send size={18} aria-hidden /> Send WhatsApp Enquiry</button>
          <p className="mt-3 text-center text-[12.5px] text-mute">Opens WhatsApp (+91 91000 11109) with your details. You must press <strong className="text-ink">Send</strong> in WhatsApp.</p>
          {link && (
            <div role="status" className="mt-5 rounded-2xl border border-gold/60 bg-gold/10 p-4 text-[14px]">
              <p className="font-semibold">WhatsApp should now be open with your enquiry.</p>
              <p className="mt-1 text-mute">Please tap Send in WhatsApp to deliver it. Your booking is confirmed only when our team replies — availability is subject to confirmation.</p>
              <a href={link} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-red hover:underline">WhatsApp didn’t open? Tap here <ExternalLink size={14} aria-hidden /></a>
            </div>
          )}
        </form>
      </div>
    </section>
  )
}
