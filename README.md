# Talk with Santa — Christmas 2026

Advertising and booking website for **TALK WITH SANTA**, the AI-powered Talking & Gifting Santa by **[TIERRA AUTOMATION](https://tierraautomation.in/)**.

**Live site:** https://dhanush7921.github.io/-talk-with-santa-website/

It's a 2D editorial design ("Luxury Christmas — A Magical Winter Experience") built with React, TypeScript, Vite, Tailwind, CSS and a small 2D canvas. There is no 3D or WebGL, no login, no payments, no database and no chatbot. Bookings go to WhatsApp.

## Sections
1. **Cinematic intro.** An 11 s film (`public/video/intro-*.mp4`). It plays once per session; visitors can skip it, or replay it from the footer.
2. **Hero.** Snowy village background, editorial headline and a highlighted *Limited Santas Available — Hurry up* badge. On the right is a 9:16 promo player (see below).
3. **Hurry ticker** and an **infinite two-row poster marquee** showing all 8 posters. It has a pause button and full-screen previews with swipe, zoom and keyboard support.
4. **Story:** *More Than a Gift. A Christmas Memory.*
5. **Features:** I Listen / I Talk / I Answer / I Give Gifts.
6. **Sales:** *Limited Santas. Unlimited Christmas Magic.*, with a Christmas Day countdown (IST).
7. **Booking:** full name, mobile number, city/location and an optional message. Submitting opens WhatsApp (+91 91000 11109) with the enquiry pre-filled.
8. **Footer** and a **floating bottom navigation** (Home · Gallery · Demo · Book Now · Contact · theme switch).

There are light and dark themes; the visitor's choice is saved.

## Promo videos (hero)
The videos are listed in `PROMO_VIDEOS` in `src/config/site.ts`. They play in order (gift reveal, then Santa answering the children) and alternate automatically with a cross-fade. They start muted, and the player has play/pause, sound, progress and next/previous controls. Only one video plays at a time. Playback pauses when the player is scrolled off screen, when the tab is hidden, or while the intro runs.

These are **promotional animations, not footage of the physical product**, and the site labels them that way. To add real product footage, put an `.mp4` (9:16) in `public/video/` and add an entry to `PROMO_VIDEOS`.

## Updating content
`src/config/site.ts` holds the contact details, stock wording (`STOCK`), posters and promo videos. The original art is in `assets-source/`. The web-sized images in `public/img/` are WebP/AVIF at 960 px and 1672 px wide.

## Development
```bash
npm ci
npm run dev
npm run lint && npm run build   # type-check + production build
npm test                        # Playwright: desktop, tablet, mobile
```
The URL flags `?nointro` and `?intro` skip or force the intro.

## Deployment
Every push to `main` runs `.github/workflows/deploy.yml`: lint → build → Playwright tests. If everything passes, the workflow publishes `dist/` to the `gh-pages` branch, which GitHub Pages serves.

© 2026 TIERRA AUTOMATION
