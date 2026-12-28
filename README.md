# Velox website (standalone prototype)

## Run
Serve this folder over HTTP (for example `npx serve .` or deploy to a static host such as Netlify, Vercel, or GitHub Pages). An internet connection is required for Google Fonts, GSAP, official album artwork (`mzstatic.com`), and iTunes Search previews.

## Structure
- `index.html`: Single-page layout (Hero, Marquee, Scrolling Album Wall, Collections, Discover, Player, Liquid Glass Showcase, Features, Why Velox, FAQ, Maker, Launch, Footer with GitHub link)
- `css/styles.css`: Main Liquid Glass styling, optical CD & vinyl disc system, responsive layouts, cross-browser fallbacks, and opt-in motion
- `css/showcase.css`: Isolated Liquid Glass styling scoped strictly to `.vx-sc` (`#interface`)
- `js/providers.js`: Modular music provider adapter (currently iTunes Search API with HTTPS URL validation; ready for licensed full-track providers)
- `js/catalog.js`: Curated database of 68 verified real releases (35 India, 33 International) with `1200x1200` WebP artwork URLs and 30-second previews
- `js/showcase.js`: Interactive 16-track Velox Liquid Glass UI showcase (`Home`, `Discover`, `Collections`, `Library`, search, `localStorage` favorites, Up Next queue management, song details modal, and decorative bottom player bar)
- `js/app.js`: Scroll choreography, CD/vinyl UI, modal playlists, and **Velox Audio** 32-bit float Web Audio mastering chain (`Studio` / `Warm` / `Direct`)
- `assets/showcase/`: Optimized twilight mountain/lake backdrop (`twilight-bg.jpg`) and circular profile avatar (`profile.jpg`)

## Before public launch
- Apple’s iTunes Search API terms require official store badges/links proximate to previews and visible attribution (`provided courtesy of iTunes`); previews may only be streamed to promote store items, never cached or used as independent entertainment.
- Full-song streaming requires a licensed catalogue or authorized provider (such as Apple MusicKit or Spotify).
- Configure HTTP-only security and caching headers (`HSTS`, `X-Content-Type-Options: nosniff`, `frame-ancestors`, `Permissions-Policy`, Brotli/Gzip) on your hosting platform.
- Replace `"App preview coming soon"`, feature placeholders, and the early-access button with real launch assets and links.
