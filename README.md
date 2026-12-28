# Velox website (Next.js App Router)

Music player launch & discovery website built with **Next.js (App Router)**, **React**, **TypeScript**, and **GSAP ScrollTrigger**, featuring real official album artwork, optical silver CD & vinyl presentations, **Velox Audio** Web Audio mastering, and an isolated Liquid Glass interface showcase.

## Commands
```bash
npm install
npm run dev        # Start local dev server
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript check
npm run build      # Create production build
npm run start      # Serve production build
```

An internet connection is required at build time for Google Fonts (`next/font/google` self-hosts `Instrument Sans` and `Instrument Serif` into the build) and at runtime for official album artwork (`mzstatic.com`) and iTunes Search previews.

## Structure
- `src/app/layout.tsx`: Root layout loading self-hosted `Instrument Sans` & `Instrument Serif` fonts, metadata, and viewport configuration
- `src/app/page.tsx`: Server Component composing interactive islands with static SSR sections
- `src/app/icon.svg`: App favicon emblem
- `src/types/music.ts`: Shared TypeScript models for tracks, collections, genres, showcase items, and providers
- `src/lib/providers.ts`: Modular music provider adapter (currently iTunes Search API with HTTPS URL validation; ready for licensed full-track providers)
- `src/data/catalog.ts`: 68 verified real releases (35 India, 33 International) with `1200x1200` WebP artwork URLs and 30-second previews
- `src/data/showcase.ts`: Isolated 16-track collection for the `#interface` Liquid Glass showcase
- `src/hooks/useVeloxAudio.ts`: Modular playback hook with **Velox Audio** 32-bit float Web Audio chain (`Studio` / `Warm` / `Direct`), perceptual volume, fade de-clicking, log-spaced visualizer, and abortable search with local fallback
- `src/components/VeloxExperience.tsx`: Main interactive experience (Hero, Marquee, 68-album Scrolling Wall, Collections Shelf, Discover Bento Grid, Player, Launch & Pass, Mini Player, Modal, GSAP ScrollTrigger choreography)
- `src/components/VeloxShowcase.tsx` & `VeloxShowcase.css`: Isolated `.vx-sc` interactive showcase (`Home`, `Discover`, `Collections`, `Library`, search, `localStorage` favorites, Up Next queue management, song details modal, and strictly decorative bottom player bar)
- `src/components/FeaturesSection.tsx`: Exact compact Features section rendered on the server with verified artwork
- `src/components/StaticSections.tsx`: Server-rendered Why, FAQ, Maker, and Footer (`Velox.Official` + GitHub link)
- `src/components/DiscArt.tsx`: Shared optical CD & grooved vinyl disc component
- `src/styles/globals.css`: Liquid Glass styling, optical CD/vinyl visuals, responsive layouts, and cross-browser fallbacks
- `public/assets/showcase/`: Twilight mountain/lake backdrop (`twilight-bg.jpg`) and circular profile avatar (`profile.jpg`)
- `next.config.ts`: Security response headers (`CSP`, `HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), `poweredByHeader: false`, and `*.mzstatic.com` image pattern

## Before public launch
- Apple’s iTunes Search API terms require official store badges/links proximate to previews and visible attribution (`provided courtesy of iTunes`); previews may only be streamed to promote store items, never cached or used as independent entertainment.
- Full-song streaming requires a licensed catalogue or authorized provider (such as Apple MusicKit or Spotify).
- Replace `"App preview coming soon"` / feature placeholders and the early-access button with real launch assets and links.
- Note: When deploying behind a CDN/host that supports per-request nonces, tighten `script-src` in `next.config.ts` from `'unsafe-inline'` to nonce-based CSP if desired.
