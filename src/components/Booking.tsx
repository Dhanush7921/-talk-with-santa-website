import { CheckCircle2, ExternalLink, MessageCircle, Phone, Send, ShieldCheck } from 'lucide-react'
import { useId, useState } from 'react'
import { CONTACT, telHref, waHref } from '../config/site'
import { SectionHead } from './Story'

const USES = ['Home / family', 'Christmas party or celebration', 'Shopping mall', 'School', 'Corporate event', 'Restaurant / business', 'Event organizer', 'Other']
const METHODS = ['WhatsApp', 'Phone call']

type Form = { name: string; phone: string; city: string; qty: string; use: string; method: string; message: string }
type Errors = Partial<Record<keyof Form, string>>
const EMPTY: Form = { name: '', phone: '', city: '', qty: '1', use: '', method: 'WhatsApp', message: '' }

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
  if (clean(f.city, 50).length < 2) e.city = 'Please enter your city.'
  const q = Number(f.qty)
  if (!Number.isInteger(q) || q < 1 || q > 500) e.qty = 'Enter a quantity between 1 and 500.'
  if (!USES.includes(f.use)) e.use = 'Please choose how you’ll use Santa.'
  if (!METHODS.includes(f.method)) e.method = 'Choose a contact method.'
  if (f.message.length > 500) e.message = 'Please keep the message under 500 characters.'
  return e
}

export function buildMessage(f: Form) {
  const lines = [
    'Hello Tierra Automation! I would like to enquire about the Talk with Santa – AI Talking & Gifting Santa (Christmas 2026).',
    '',
    `Name: ${clean(f.name, 60)}`,
    `Phone: ${f.phone.replace(/[\s()-]/g, '')}`,
    `City: ${clean(f.city, 50)}`,
    `Quantity required: ${Number(f.qty)}`,
    `Intended use: ${f.use}`,
    `Preferred contact: ${f.method}`,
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
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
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
      <label id={`${uid}-${k}-label`} htmlFor={`${uid}-${k}`} className="text-[13.5px] font-semibold text-ink/80">{label}</label>
      {input}
      {errors[k] ? <p id={`${uid}-${k}-err`} className="text-[12.5px] font-medium text-xred">{errors[k]}</p> : hint ? <p className="text-[12px] text-ink/50">{hint}</p> : null}
    </div>
  )
  const a11y = (k: keyof Form) => ({ id: `${uid}-${k}`, name: k, 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${uid}-${k}-err` : undefined })

  return (
    <section id="book" aria-labelledby="book-title" className="relative py-20 sm:py-28">
      <span id="contact" className="absolute -top-20" aria-hidden />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:items-start">
        <div>
          <SectionHead id="book-title" eyebrow="Booking & contact" title={<>Reserve your <em className="red-text">Talking Santa</em></>}
            lead="Fill in your details and we’ll open WhatsApp with your booking enquiry ready to send. Prefer to talk? Call us directly." />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <a href={telHref} className="glass sheen reveal flex items-center gap-4 rounded-[22px] p-5 transition-transform hover:-translate-y-0.5">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-b from-xred to-royal text-white shadow-btn"><Phone size={22} aria-hidden /></span>
              <span><span className="block text-[12px] font-semibold uppercase tracking-wider text-ink/55">Call now</span><span className="font-display text-[22px] font-semibold text-royal">{CONTACT.phoneDisplay}</span></span>
            </a>
            <a href={waHref('Hello Tierra Automation! I would like to know more about the Talk with Santa AI bot.')} target="_blank" rel="noopener noreferrer" className="glass sheen reveal flex items-center gap-4 rounded-[22px] p-5 transition-transform hover:-translate-y-0.5" style={{ ['--d' as string]: '.1s' }}>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#1f9d55] text-white shadow-md"><MessageCircle size={22} aria-hidden /></span>
              <span><span className="block text-[12px] font-semibold uppercase tracking-wider text-ink/55">WhatsApp booking</span><span className="font-display text-[22px] font-semibold text-royal">Chat with us</span></span>
            </a>
          </div>
          <ul className="mt-8 space-y-2.5 text-[14.5px] text-ink/75">
            <li className="flex gap-2.5"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-xred" aria-hidden /> Availability is subject to confirmation by our team.</li>
            <li className="flex gap-2.5"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-xred" aria-hidden /> Pricing and delivery details are shared personally — no online payment.</li>
            <li className="flex gap-2.5"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-xred" aria-hidden /> This website does not store your details. <a href="#privacy" className="font-semibold text-xred underline-offset-2 hover:underline">Privacy</a></li>
          </ul>
        </div>

        <form onSubmit={submit} noValidate className="glass-strong reveal snow-cap rounded-[30px] p-5 sm:p-8" aria-describedby={`${uid}-formnote`}>
          <h3 className="font-display text-[26px] font-semibold text-royal">Booking enquiry</h3>
          <p id={`${uid}-formnote`} className="mt-1 text-[13.5px] text-ink/60">All fields except the message are required.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {field('name', 'Full name', <input {...a11y('name')} className="input" autoComplete="name" maxLength={60} value={f.name} onChange={set('name')} placeholder="e.g. Priya Sharma" />)}
            {field('phone', 'Phone number', <input {...a11y('phone')} className="input" type="tel" inputMode="tel" autoComplete="tel" maxLength={16} value={f.phone} onChange={set('phone')} placeholder="98765 43210" />)}
            {field('city', 'City', <input {...a11y('city')} className="input" autoComplete="address-level2" maxLength={50} value={f.city} onChange={set('city')} placeholder="e.g. Visakhapatnam" />)}
            {field('qty', 'Quantity required', <input {...a11y('qty')} className="input" type="number" inputMode="numeric" min={1} max={500} step={1} value={f.qty} onChange={set('qty')} />)}
            {field('use', 'Intended use', (
              <select {...a11y('use')} className="input" value={f.use} onChange={set('use')}>
                <option value="" disabled>Select…</option>
                {USES.map((u) => <option key={u}>{u}</option>)}
              </select>
            ))}
            {field('method', 'Preferred contact method', (
              <div role="radiogroup" aria-labelledby={`${uid}-method-label`} className="grid grid-cols-2 gap-2" id={`${uid}-method`} tabIndex={-1}>
                {METHODS.map((m) => (
                  <label key={m} className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-3 text-[14px] font-medium transition ${f.method === m ? 'border-xred bg-blush text-royal' : 'border-rose/70 bg-white/70 text-ink/75 hover:border-xred/60'}`}>
                    <input type="radio" name="method" value={m} checked={f.method === m} onChange={set('method')} className="sr-only" />{m}
                  </label>
                ))}
              </div>
            ))}
            <div className="sm:col-span-2">
              {field('message', 'Additional message (optional)', <textarea {...a11y('message')} className="input resize-none" rows={4} maxLength={500} value={f.message} onChange={set('message')} placeholder="Event date, venue, questions…" />, `${f.message.length}/500`)}
            </div>
          </div>
          <button type="submit" className="btn-primary mt-6 w-full !py-3.5 !text-[16px]"><Send size={18} aria-hidden /> Continue on WhatsApp</button>
          <p className="mt-3 text-center text-[12.5px] text-ink/55">Opens WhatsApp with your enquiry pre-filled. You must press <strong>Send</strong> in WhatsApp — nothing is sent from this website.</p>
          {link && (
            <div role="status" className="mt-5 rounded-2xl border border-gold/60 bg-[#fff8e6] p-4 text-[14px] text-ink/80">
              <p className="font-semibold text-royal">WhatsApp should now be open with your enquiry.</p>
              <p className="mt-1">Please tap <strong>Send</strong> in WhatsApp to deliver it. Your booking is not confirmed until our team replies — availability is subject to confirmation.</p>
              <a href={link} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-xred hover:underline">WhatsApp didn’t open? Tap here <ExternalLink size={14} aria-hidden /></a>
            </div>
          )}
        </form>
      </div>
    </section>
  )
}
