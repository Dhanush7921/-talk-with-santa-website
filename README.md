# Talk with Santa — Christmas 2026

Advertising and booking website for **TALK WITH SANTA — AI BOT**, the AI-powered Talking & Gifting Santa by **[TIERRA AUTOMATION](https://tierraautomation.in/)**.

**Live site:** https://dhanush7921.github.io/-talk-with-santa-website/

This is a product-selling website, not a chatbot. It does not connect to the Santa AI backend, and it collects no data. Enquiries go to WhatsApp, and the visitor sends them.

## Features

- **Real-time 3D Santa.** An original procedural model built from real geometry with a jointed rig (shoulders, elbows, hands, neck, eyes, brows, mouth and hat). It breathes, sways, waves, follows the cursor with its head, blinks and changes expression, and the camera moves as you scroll. Click Santa to make him wave and talk.
- **GPU 3D snowfall** across the whole site, drawn by a custom shader. It has background, middle and foreground layers, wind drift, rotating flakes, opacity that fades with depth and a soft-focus foreground. It never blocks clicks (`pointer-events: none`).
- **Cinematic intro film** (11 s): snowy mountains under northern lights → forest flythrough → illuminated village → Santa reveal → gift opening → TIERRA AUTOMATION branding → cross-fade into the homepage. It is rendered offline from the site's own real-time 3D scene at true 4K (see *Intro film* below). It plays once per session and picks the landscape or portrait version to suit the screen. Visitors can skip it, replay it from the footer, or press Esc.
- **Two themes with an animated day/night switch** (the choice is remembered). Light: snow white, frosted pink, Christmas red and champagne gold. Dark: midnight blue, emerald, burgundy and metallic gold, with animated northern lights.
- **Animated winter landscape** behind every page: snowy mountains, dense forests, an illuminated village with twinkling lights, drifting clouds and fog in layered parallax, plus two layers of 3D snow (flakes and fine powder).
- Morphing liquid-glass navbar, interactive 3D gift box, a demo conversation clearly labelled as a sample, gallery of all 8 posters (marquee, masonry, lightbox with swipe, zoom and keyboard), Christmas Day countdown in IST, and a WhatsApp booking form with validation.
- Optional background music (an original melody synthesised in the browser). It is **off by default**.
- Performance safeguards: lazy-loaded 3D, capped DPR, quality tiers by device (software WebGL is treated as low-end), rendering pauses off-screen and in hidden tabs, static artwork when WebGL is missing, `prefers-reduced-motion` respected, and responsive AVIF/WebP posters.

## Updating content

Almost everything is in **`src/config/site.ts`**:

| What | Where |
|---|---|
| Phone, WhatsApp number, website | `CONTACT` |
| Booking form fields | `src/components/Booking.tsx`: full name, mobile, location and an optional message |
| Stock wording / sold-out state | `STOCK` (set `available: false` when sold out). Don't add invented quantities. |
| Demo video | Put an `.mp4` in `public/video/` and set `VIDEO.src = 'video/your-file.mp4'` |
| Posters | `POSTERS` list (see below) |

**Adding or replacing a poster**
1. Put the original in `assets-source/posters/<slug>.jpg`.
2. Make the web sizes (needs Python + Pillow):
   ```bash
   python3 -c "from PIL import Image; im=Image.open('assets-source/posters/<slug>.jpg').convert('RGB'); [im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(f'public/posters/<slug>-{w}.{e}',quality=(82 if e=='webp' else 60)) for w in (480,960,1600) for e in ('webp','avif')]"
   ```
3. Add an entry to `POSTERS` with the slug, title, alt text and original width/height.

## Development

```bash
npm ci
npm run dev        # http://localhost:5173/-talk-with-santa-website/
npm run lint
npm run build      # type-check + production build into dist/
npm test           # Playwright tests on desktop, tablet and mobile (run `npm run build` first)
```

Useful URL flags: `?nointro`, `?intro` (force the intro), `?nowebgl` (test the fallback), `?quality=high|mid|low`.

## Intro film

The film is rendered frame by frame from `film.html` / `src/film/` (the same Three.js Santa and scenery the site uses):

```bash
npx vite --port 5199 &                                   # serves film.html
node tools/render-intro.mjs 3840 2160 60 render/land     # 4K landscape frames
node tools/render-intro.mjs 2160 3840 60 render/port     # 4K portrait frames
tools/encode-intro.sh render/land render/port masters    # 4K masters + web versions in public/video/
```

The 4K masters are large and are **not** committed. Keep them outside the repo. The site plays the 1080p encodes in `public/video/`.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`: lint → type-check & build → Playwright tests. If all pass, it publishes `dist/` to the `gh-pages` branch, which GitHub Pages serves. In repo settings, **Settings → Pages** should show *Deploy from a branch: `gh-pages` / root*.

The Vite `base` is `/-talk-with-santa-website/`. For a custom domain, build with `BASE_PATH=/ npm run build` and update the canonical/OG URLs in `index.html`, `public/robots.txt` and `public/sitemap.xml`.

## Privacy & security

There's no backend, database, analytics, cookies or third-party scripts, and the site never asks for the camera or microphone. Fonts are self-hosted. A strict Content-Security-Policy is set. Form input is validated, stripped of control characters and URL-encoded before it goes into the WhatsApp link.

© 2026 TIERRA AUTOMATION
