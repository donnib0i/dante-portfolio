# Dante Fernandez — Portfolio

**Live:** https://dante-fernandez-portfolio-production.up.railway.app/

Personal portfolio for Dante Fernandez: software, data, and research (Los Angeles). A single static page linked from the resume.

- `index.html` — the page (all content lives here; copy is sourced from the resume)
- `assets/css/styles.css` — styles (near-black / warm off-white / pewter palette; Instrument Serif + Instrument Sans + IBM Plex Mono)
- `assets/js/main.js` — animation layer (GSAP 3.13 + ScrollTrigger + SplitText, Lenis 1.3 smooth scroll)
- `assets/img/` — favicon and Open Graph image
- `server.js` — zero-dependency Node static server used in production on Railway (`npm start`)
- `vercel.json` — clean URLs and cache/security headers, for a Vercel deploy instead

No build step. No bundler. Libraries load from cdnjs / jsDelivr with pinned versions.

## Run locally

```bash
cd dante-portfolio
python3 -m http.server 8080
# open http://localhost:8080
```

Any static server works; opening `index.html` directly from the filesystem also works.

## Deploy

**Railway (current):** connect the repo; Railway runs `npm start`, which starts `server.js` on `$PORT`.

**Vercel (alternative):**

```bash
cd dante-portfolio
vercel --prod
```

First deploy: accept the defaults (framework preset "Other", no build command, output directory `.`). `vercel.json` already enables clean URLs and long-lived caching for `/assets`.

## Editing content

Everything is plain HTML in `index.html`:

- Hero copy: `section.hero`
- Profile + facts: `section#about`
- Projects: each `article.row` inside `#rows` (the hairline schematic for each project is the inline `<svg class="schem">`; on desktop it is cloned into the sticky viewer automatically)
- Experience / education: `section#experience`
- Skills: `section#skills`
- Contact links: `section#contact`

Motion respects `prefers-reduced-motion` (preloader, smooth scroll, cursor, parallax and draw-on animations are all disabled; content is shown statically).
