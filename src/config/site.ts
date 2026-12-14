/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONTENT — edit this file to update the website.
 *  Contact details, stock wording, posters and the demo video
 *  all live here. See README.md → "Updating content".
 * ─────────────────────────────────────────────────────────────
 */

export const CONTACT = {
  company: 'TIERRA AUTOMATION',
  phoneDisplay: '+91 91000 11109',
  phoneTel: '+919100011109',
  whatsappNumber: '919100011109', // country code + number, digits only
  website: 'https://tierraautomation.in/',
}

export const telHref = `tel:${CONTACT.phoneTel}`
export const waHref = (text?: string) =>
  `https://wa.me/${CONTACT.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}`

/** Stock messaging. Keep it truthful — never add invented counts. */
export const STOCK = {
  available: true, // set to false when sold out
  badge: 'Limited Santas Available',
  hurry: 'Hurry — book yours before they are gone',
  soldOutBadge: 'Christmas 2026 stock fully reserved — enquire for waitlist',
  note: 'Santas are produced in limited numbers for the 2026 season. Availability is confirmed personally by our team when you enquire.',
}

/** Christmas Day, 25 Dec 2026 00:00 in Asia/Kolkata (UTC+05:30). */
export const CHRISTMAS_IST = Date.UTC(2026, 11, 24, 18, 30, 0)

/**
 * Hero promo videos (9:16). They play in this order and alternate automatically.
 * These are PROMOTIONAL ANIMATIONS, not footage of the physical product.
 * To add real product footage later, put the .mp4 in /public/video/ and add an entry.
 */
export type PromoVideo = { id: string; title: string; src: string; poster: string; w: number; h: number }
export const PROMO_VIDEOS: PromoVideo[] = [
  { id: 'gift-reveal', title: 'The magical gift reveal', src: 'video/promo-gift-reveal.mp4', poster: 'video/promo-gift-reveal-poster.webp', w: 720, h: 1280 },
  { id: 'santa-answers', title: 'Santa answers the children', src: 'video/promo-santa-answers.mp4', poster: 'video/promo-santa-answers-poster.webp', w: 1080, h: 1920 },
]

/** Responsive artwork helpers (files in /public/img, generated from assets-source/2026-redesign). */
export const img = (name: string, w: number, ext: 'webp' | 'avif' = 'webp') => asset(`img/${name}-${w}.${ext}`)
export const imgSet = (name: string, widths: number[], ext: 'webp' | 'avif' = 'webp') => widths.map((w) => `${img(name, w, ext)} ${w}w`).join(', ')

export type Poster = { slug: string; title: string; alt: string; w: number; h: number }

/** Campaign posters. Files: public/posters/<slug>-{480,960,1600}.{webp,avif} */
export const POSTERS: Poster[] = [
  { slug: 'santa-has-something-to-say', title: 'This Christmas, Santa Has Something to Say', w: 2061, h: 2576,
    alt: 'Campaign poster: smiling Santa offering a gold gift box on a red velvet stage, text “This Christmas, Santa Has Something to Say”, Talking & Gifting Santa, Christmas 2026, Limited Santas Available, Tierra Automation, call 9100011109.' },
  { slug: 'limited-santas', title: 'Limited Santas. Make This Christmas Count.', w: 2061, h: 2576,
    alt: 'Campaign poster: Santa holding a golden ticket and a red gift in a toy workshop, headline “Limited Santas. Make This Christmas Count.”, Tierra Automation, call 9100011109.' },
  { slug: 'santa-can-talk', title: 'Wait… Santa Can Talk?!', w: 2061, h: 2576,
    alt: 'Comic-style campaign poster: surprised child and Santa saying “Ho Ho Ho!”, headline “Wait… Santa Can Talk?!”, Talking & Gifting Santa, Christmas 2026, Tierra Automation, call 9100011109.' },
  { slug: 'north-pole-magic', title: 'A Little Magic from the North Pole', w: 2061, h: 2576,
    alt: 'Paper-craft campaign poster: Santa posting a gift into a North Pole mailbox, headline “A Little Magic from the North Pole.”, Tierra Automation, call 9100011109.' },
  { slug: 'make-christmas-extraordinary', title: 'Make Christmas Extraordinary', w: 2061, h: 2576,
    alt: 'Campaign poster: Santa in green velvet seated in an armchair offering a gold gift, headline “Make Christmas Extraordinary.”, Tierra Automation, call 9100011109.' },
  { slug: 'psst-gift', title: 'Psst… Santa Has a Gift for You', w: 1771, h: 2576,
    alt: 'Campaign poster: Santa peeking through a doorway holding a burgundy gift, headline “Psst… Santa Has a Gift for You.”, Tierra Automation, call 9100011109.' },
  { slug: 'say-hello', title: 'Say Hello to Your Christmas Surprise', w: 1771, h: 2576,
    alt: 'Balloon-style campaign poster: inflatable Santa waving among floating gifts and balloons, headline “Say Hello to Your Christmas Surprise.”, Tierra Automation, call 9100011109.' },
  { slug: 'what-if-santa-could-talk', title: 'What If Santa Could Talk to You?', w: 1771, h: 2576,
    alt: 'Storybook campaign poster: Santa handing a gift to a child on a pop-up book, headline “What If Santa Could Talk to You?”, Tierra Automation, call 9100011109.' },
]

export const asset = (p: string) => `${import.meta.env.BASE_URL}${p.replace(/^\//, '')}`
export const posterSrc = (slug: string, w: 480 | 960 | 1600, ext: 'webp' | 'avif' = 'webp') =>
  asset(`posters/${slug}-${w}.${ext}`)
export const posterSrcSet = (slug: string, ext: 'webp' | 'avif') =>
  [480, 960, 1600].map((w) => `${posterSrc(slug, w as 480, ext)} ${w}w`).join(', ')
