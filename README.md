# Talk with Santa — Christmas 2026

Advertising and booking website for **TALK WITH SANTA — AI BOT**, the AI-powered Talking & Gifting Santa by **[TIERRA AUTOMATION](https://tierraautomation.in/)**.

**Live site:** https://dhanush7921.github.io/talk-with-santa-website/

This is a product-selling website, not a chatbot. It does not connect to the Santa AI backend, and it collects no data. Enquiries go to WhatsApp, and the visitor sends them.

## Features

- **Real-time 3D Santa.** An original procedural model built from real geometry with a jointed rig (shoulders, elbows, hands, neck, eyes, brows, mouth and hat). It breathes, sways, waves, follows the cursor with its head, blinks and changes expression, and the camera moves as you scroll. Click Santa to make him wave and talk.
- **GPU 3D snowfall** across the whole site, drawn by a custom shader. It has background, middle and foreground layers, wind drift, rotating flakes, opacity that fades with depth and a soft-focus foreground. It never blocks clicks (`pointer-events: none`).
- **Cinematic intro** (about 6.5 s): forest flythrough → gift box opens with golden light → Santa waves → headline. It plays once per session. Visitors can skip it, replay it from the footer, or press Esc.
- Morphing liquid-glass navbar, interactive 3D gift box, a demo conversation clearly labelled as a sample, gallery of all 8 posters (marquee, masonry, lightbox with swipe, zoom and keyboard), Christmas Day countdown in IST, and a WhatsApp booking form with validation.
- Optional background music (an original melody synthesised in the browser). It is **off by default**.
- Performance safeguards: lazy-loaded 3D, capped DPR, quality tiers by device (software WebGL is treated as low-end), rendering pauses off-screen and in hidden tabs, static artwork when WebGL is missing, `prefers-reduced-motion` respected, and responsive AVIF/WebP posters.

## Updating content

Almost everything is in **`src/config/site.ts`**:

| What | Where |
|---|---|
| Phone, WhatsApp number, website | `CONTACT` |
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
npm run dev        # http://localhost:5173/talk-with-santa-website/
npm run lint
npm run build      # type-check + production build into dist/
npm test           # Playwright tests on desktop, tablet and mobile (run `npm run build` first)
```

Useful URL flags: `?nointro`, `?intro` (force the intro), `?nowebgl` (test the fallback), `?quality=high|mid|low`.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`: lint → type-check & build → Playwright tests → deploy to GitHub Pages.
In the repo settings, **Settings → Pages → Source** must be set to **GitHub Actions** (one-time).

The Vite `base` is `/talk-with-santa-website/`. For a custom domain, build with `BASE_PATH=/ npm run build` and update the canonical/OG URLs in `index.html`, `public/robots.txt` and `public/sitemap.xml`.

## Privacy & security

There's no backend, database, analytics, cookies or third-party scripts, and the site never asks for the camera or microphone. Fonts are self-hosted. A strict Content-Security-Policy is set. Form input is validated, stripped of control characters and URL-encoded before it goes into the WhatsApp link.

© 2026 TIERRA AUTOMATION
