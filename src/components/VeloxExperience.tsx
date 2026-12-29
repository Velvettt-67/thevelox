'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DiscArt } from '@/components/DiscArt';
import { COLLECTIONS, GENRES, HERO, WALL_ROWS, getTrack, getTracks } from '@/data/catalog';
import { useVeloxAudio, formatTime } from '@/hooks/useVeloxAudio';
import { artworkSrcset, formatTrackSub, formatTrackTags } from '@/lib/providers';
import type {
  AudioMode,
  CatalogModalState,
  DiscStyle,
  Genre,
  RegionFilter,
  Track,
} from '@/types/music';

const MARQUEE_ROW_1 = [
  'Bollywood',
  'Punjabi',
  'Hip-hop',
  'Electronic',
  'Pop',
  'R&B',
  'Tamil',
  'Indie',
  'Synthwave',
  'Ambient',
  'Jazz',
  'K-pop',
];

const MARQUEE_ROW_2 = [
  'After Hours',
  'Midnight Frequencies',
  'Deep Focus',
  'New Energy',
  'Slow Mornings',
  'Electronic Horizons',
  'Alternative Mood',
  'Weekend Sessions',
];

const BIG_STATEMENT_WORDS =
  'Music deserves a better room. Most players treat a record like a row in a list. Velox starts with the artwork, the mood and the moment, and wraps them in glass that clears when you don’t need it.'.split(
    /\s+/,
  );

const BARCODE_BARS = Array.from({ length: 46 }, (_, i) => ({
  id: i,
  height: `${30 + ((Math.sin(i * 1.7) + Math.sin(i * 0.63 + 1)) * 0.25 + 0.5) * 70}%`,
  delay: `${i * -0.09}s`,
}));

const NAV_CHAPTERS = [
  { href: '#listen', n: '1', label: 'About' },
  { href: '#shelf', n: '2', label: 'Discover' },
  { href: '#player', n: '3', label: 'Experience' },
  { href: '#features', n: '4', label: 'Features' },
  { href: '#launch', n: '5', label: 'Enter' },
];

const getGenreLead = (genre: Genre, region: RegionFilter): Track | null => {
  const id =
    region === 'India'
      ? genre.leadIndia
      : region === 'International'
        ? genre.leadIntl
        : genre.lead;
  return getTrack(id) ?? getTracks(genre.ids)[0] ?? null;
};

const getGenreItems = (genre: Genre, region: RegionFilter): Track[] => {
  const all = getTracks(genre.ids);
  if (region === 'all') return all;
  const filtered = all.filter((t) => t.region === region);
  return filtered.length ? filtered : all;
};

interface VeloxExperienceProps {
  showcaseSlot: React.ReactNode;
  featuresSlot: React.ReactNode;
  staticAfterSlot: React.ReactNode;
  footerSlot: React.ReactNode;
}

export function VeloxExperience({
  showcaseSlot,
  featuresSlot,
  staticAfterSlot,
  footerSlot,
}: VeloxExperienceProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const shelfTrackRef = useRef<HTMLDivElement>(null);
  const shelfRef = useRef<HTMLElement>(null);
  const playerSectionRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const artImgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const [activeRegion, setActiveRegion] = useState<RegionFilter>('all');
  const [discStyle, setDiscStyle] = useState<DiscStyle>('cd');
  const [activeChapter, setActiveChapter] = useState(-1);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalState, setModalState] = useState<CatalogModalState | null>(null);
  const [modalMsg, setModalMsg] = useState('');
  const [modalBusy, setModalBusy] = useState(false);

  const audio = useVeloxAudio(canvasRef, cardRef);
  const { setPlayerInView } = audio;
  const miniVisible = audio.hasPlayed && Boolean(audio.currentTrack) && !audio.inView;

  const heroItems = useMemo(
    () =>
      HERO.map((slot) => ({ slot, item: getTrack(slot.id) })).filter(
        (entry): entry is { slot: (typeof HERO)[number]; item: Track } => Boolean(entry.item),
      ),
    [],
  );

  const wallRowTracks = useMemo(() => WALL_ROWS.map((ids) => getTracks(ids)), []);

  // Sync body class for mini-player footer clearance.
  useEffect(() => {
    document.body.classList.toggle('has-mini', miniVisible);
    return () => {
      document.body.classList.remove('has-mini');
    };
  }, [miniVisible]);

  // Animate album artwork swap inside the main player.
  useEffect(() => {
    if (audio.artPulse === 0) return;
    const img = artImgRef.current;
    if (!img || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !img.animate) {
      return;
    }
    img.animate(
      [
        { opacity: 0.3, transform: 'scale(.97)' },
        { opacity: 1, transform: 'none' },
      ],
      420,
    );
  }, [audio.artPulse]);

  // Observe player section visibility to control mini player & visualizer RAF.
  useEffect(() => {
    const el = playerSectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      setPlayerInView(Boolean(entries[0]?.isIntersecting));
    });
    io.observe(el);
    return () => io.disconnect();
  }, [setPlayerInView]);

  // Configure native <dialog> light-dismiss & fallback for older browsers.
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    dlg.setAttribute('closedby', 'any');

    const supportsClosedBy = 'closedBy' in HTMLDialogElement.prototype;
    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      const inside =
        r.top <= event.clientY &&
        event.clientY <= r.top + r.height &&
        r.left <= event.clientX &&
        event.clientX <= r.left + r.width;
      if (!inside) dlg.close();
    };
    const handleClose = () => setModalState(null);

    dlg.addEventListener('close', handleClose);
    if (!supportsClosedBy) {
      dlg.addEventListener('click', handleBackdropClick);
    }
    return () => {
      dlg.removeEventListener('close', handleClose);
      if (!supportsClosedBy) dlg.removeEventListener('click', handleBackdropClick);
    };
  }, []);

  // GSAP ScrollTrigger choreography, pointer specular, 3D tilt, ambient pause, and keyboard shelf focus.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const desktopMotion = window.matchMedia(
      '(min-width: 861px) and (hover: hover) and (pointer: fine)',
    ).matches;

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const heroCards = gsap.utils.toArray<HTMLElement>('#hero-fan .cv');

      if (rm) {
        heroCards.forEach((c) => {
          c.style.transform = `rotate(${c.dataset.r ?? 0}deg)`;
        });
      } else {
        // Desktop: full signature pinned choreography, parallax, and ambient idle float.
        mm.add('(min-width: 861px) and (hover: hover) and (pointer: fine)', () => {
          const fan = root.querySelector<HTMLElement>('#hero-fan');
          if (fan) gsap.set(fan, { transformPerspective: 900 });

          heroCards.forEach((c, i) => {
            gsap.set(c, { rotation: Number(c.dataset.r ?? 0) });
            gsap.from(c, {
              y: 60,
              opacity: 0,
              duration: 0.9,
              ease: 'power3.out',
              delay: 0.05 + i * 0.08,
              onComplete: () => {
                gsap.to(c, {
                  y: 14,
                  duration: 3.2 + i * 0.6,
                  ease: 'sine.inOut',
                  yoyo: true,
                  repeat: -1,
                });
              },
            });
            gsap.to(c, {
              yPercent: -10 * (i + 1),
              ease: 'none',
              scrollTrigger: {
                trigger: '#top',
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            });
          });

          gsap.from('.hero h1 .ln > span', {
            yPercent: 110,
            duration: 1.2,
            ease: 'expo.out',
            stagger: 0.12,
          });

          gsap
            .timeline({
              scrollTrigger: {
                trigger: '#listen',
                start: 'top top',
                end: '+=140%',
                scrub: 0.6,
                pin: true,
                refreshPriority: 3,
              },
            })
            .fromTo(
              '#listen .art',
              { clipPath: 'inset(24% 34% 24% 34% round 30px)' },
              { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', duration: 1 },
            )
            .to('.w', { opacity: 1, stagger: 0.05, ease: 'none', duration: 0.5 }, 0.25);

          gsap.to('.wall', {
            yPercent: -6,
            ease: 'none',
            scrollTrigger: {
              trigger: '#listen',
              start: 'top bottom',
              end: '+=240%',
              scrub: true,
            },
          });

          const shelfTrack = shelfTrackRef.current;
          if (shelfTrack) {
            const getMaxX = () => Math.max(0, shelfTrack.scrollWidth - window.innerWidth);
            gsap.to(shelfTrack, {
              x: () => -getMaxX(),
              ease: 'none',
              scrollTrigger: {
                trigger: '#shelf',
                start: 'top top',
                end: () => `+=${Math.max(1, getMaxX())}`,
                pin: true,
                scrub: 0.6,
                invalidateOnRefresh: true,
                refreshPriority: 2,
              },
            });
          }

          const scFrame = root.querySelector('#vx-showcase .vx-sc-frame');
          if (scFrame) {
            gsap.from(scFrame, {
              y: 36,
              scale: 0.96,
              opacity: 0,
              duration: 0.95,
              ease: 'power3.out',
              scrollTrigger: { trigger: '#interface', start: 'top 80%', once: true },
            });
            gsap.from('#vx-showcase .vx-sc-card', {
              y: 20,
              opacity: 0,
              stagger: 0.08,
              duration: 0.75,
              ease: 'power3.out',
              scrollTrigger: { trigger: '#interface', start: 'top 72%', once: true },
            });
          }

          gsap.utils.toArray<HTMLElement>('.sec h2').forEach((h) => {
            gsap.from(h, {
              y: 36,
              opacity: 0,
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: { trigger: h, start: 'top 85%', once: true },
            });
          });

          gsap.from('.al', {
            y: 60,
            opacity: 0,
            stagger: 0.06,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.alb', start: 'top 85%', once: true },
          });

          gsap.from('.wm', {
            yPercent: 25,
            opacity: 0,
            duration: 1.2,
            ease: 'power4.out',
            scrollTrigger: { trigger: '#launch', start: 'top 60%', once: true },
          });

          gsap.from('.pass', {
            y: 60,
            rotate: -4,
            opacity: 0,
            duration: 1.1,
            ease: 'power3.out',
            scrollTrigger: { trigger: '#launch', start: 'top 55%', once: true },
          });
        });

        // Mobile / Android / touch: no pin-jacking, no clip-path scrub, no opacity:0 hide-flash, no infinite float loops.
        mm.add('(max-width: 860px), (hover: none), (pointer: coarse)', () => {
          heroCards.forEach((c) => {
            gsap.set(c, { rotation: Number(c.dataset.r ?? 0) });
          });
          gsap.from(heroCards, {
            y: 16,
            duration: 0.55,
            ease: 'power2.out',
            stagger: 0.05,
            clearProps: 'y',
          });
          gsap.to('.w', {
            opacity: 1,
            duration: 0.55,
            stagger: 0.012,
            ease: 'power1.out',
            scrollTrigger: { trigger: '#listen', start: 'top 82%', once: true },
          });
          gsap.from('#vx-showcase .vx-sc-frame', {
            y: 18,
            duration: 0.55,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: '#interface', start: 'top 88%', once: true },
          });
          gsap.utils.toArray<HTMLElement>('.sec h2').forEach((h) => {
            gsap.from(h, {
              y: 14,
              duration: 0.45,
              ease: 'power2.out',
              clearProps: 'transform',
              scrollTrigger: { trigger: h, start: 'top 90%', once: true },
            });
          });
        });
      }

      const chapters: Array<[string, number]> = [
        ['listen', 0],
        ['shelf', 1],
        ['discover', 1],
        ['player', 2],
        ['interface', 2],
        ['features', 3],
        ['launch', 4],
      ];
      chapters.forEach(([id, i], k, arr) => {
        ScrollTrigger.create({
          trigger: `#${id}`,
          start: 'top 55%',
          end: 'max',
          onEnter: () => setActiveChapter(i),
          onEnterBack: () => setActiveChapter(i),
          onLeaveBack: () => setActiveChapter(k ? arr[k - 1][1] : -1),
        });
      });

      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (s) => {
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${s.progress})`;
          }
        },
      });
    }, root);

    const onRefresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', onRefresh, { once: true });
    const faqDetails = [...root.querySelectorAll<HTMLDetailsElement>('.faq details')];
    faqDetails.forEach((d) => d.addEventListener('toggle', onRefresh));

    // Pause off-screen CSS ambient animations.
    const ambientIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('off', !entry.isIntersecting));
    });
    root
      .querySelectorAll('#top, .mq, #listen, #launch')
      .forEach((node) => ambientIO.observe(node));

    // Pointer-tracking glass specular, hero lens, magnetic buttons, and 3D tilt.
    const cleanups: Array<() => void> = [];

    if (fine) {
      if (!rm && desktopMotion) {
        const lens = root.querySelector<HTMLElement>('.lens');
        const hero = root.querySelector<HTMLElement>('#top');
        const fan = root.querySelector<HTMLElement>('#hero-fan');

        if (lens && hero && fan) {
          const hx = gsap.quickTo(lens, 'x', { duration: 0.5, ease: 'power3' });
          const hy = gsap.quickTo(lens, 'y', { duration: 0.5, ease: 'power3' });
          const rx = gsap.quickTo(fan, 'rotationX', { duration: 0.8, ease: 'power3' });
          const ry = gsap.quickTo(fan, 'rotationY', { duration: 0.8, ease: 'power3' });

          const onHeroMove = (e: PointerEvent) => {
            const r = hero.getBoundingClientRect();
            hx(e.clientX - r.left);
            hy(e.clientY - r.top);
            lens.style.opacity = '1';
            ry((e.clientX / window.innerWidth - 0.5) * 14);
            rx(-(e.clientY / window.innerHeight - 0.5) * 10);
          };
          const onHeroLeave = () => {
            lens.style.opacity = '0';
            rx(0);
            ry(0);
          };
          hero.addEventListener('pointermove', onHeroMove, { passive: true });
          hero.addEventListener('pointerleave', onHeroLeave);
          cleanups.push(() => {
            hero.removeEventListener('pointermove', onHeroMove);
            hero.removeEventListener('pointerleave', onHeroLeave);
          });
        }

        root.querySelectorAll<HTMLButtonElement | HTMLAnchorElement>('.btn').forEach((b) => {
          if (b instanceof HTMLButtonElement && b.disabled) return;
          const mx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' });
          const my = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
          const onMove = (e: Event) => {
            const pe = e as PointerEvent;
            const r = b.getBoundingClientRect();
            mx((pe.clientX - r.left - r.width / 2) * 0.25);
            my((pe.clientY - r.top - r.height / 2) * 0.35);
          };
          const onLeave = () => {
            mx(0);
            my(0);
          };
          b.addEventListener('pointermove', onMove, { passive: true });
          b.addEventListener('pointerleave', onLeave);
          cleanups.push(() => {
            b.removeEventListener('pointermove', onMove);
            b.removeEventListener('pointerleave', onLeave);
          });
        });
      }

      let specRaf = 0;
      let specTarget: { node: HTMLElement; x: number; y: number } | null = null;
      const onDocMove = (e: PointerEvent) => {
        const node = (e.target as HTMLElement | null)?.closest?.('.glass, .btn') as
          | HTMLElement
          | null;
        if (!node) return;
        specTarget = { node, x: e.clientX, y: e.clientY };
        if (!specRaf) {
          specRaf = window.requestAnimationFrame(() => {
            if (specTarget) {
              const r = specTarget.node.getBoundingClientRect();
              specTarget.node.style.setProperty('--mx', `${specTarget.x - r.left}px`);
              specTarget.node.style.setProperty('--my', `${specTarget.y - r.top}px`);
            }
            specRaf = 0;
          });
        }
      };
      document.addEventListener('pointermove', onDocMove, { passive: true });
      cleanups.push(() => {
        document.removeEventListener('pointermove', onDocMove);
        window.cancelAnimationFrame(specRaf);
      });

      if (!rm && desktopMotion) {
        const addTilt = (target: HTMLElement, maxDeg: number) => {
          let rafId = 0;
          let pt: { x: number; y: number } | null = null;
          const onMove = (e: PointerEvent) => {
            pt = { x: e.clientX, y: e.clientY };
            target.classList.add('tilting');
            if (!rafId) {
              rafId = window.requestAnimationFrame(() => {
                if (pt) {
                  const r = target.getBoundingClientRect();
                  const x = (pt.x - r.left) / r.width;
                  const y = (pt.y - r.top) / r.height;
                  target.style.transform = `perspective(700px) rotateY(${(x - 0.5) * maxDeg}deg) rotateX(${-(y - 0.5) * maxDeg}deg) scale(1.03)`;
                  target.style.setProperty('--gx', `${x * 100}%`);
                  target.style.setProperty('--gy', `${y * 100}%`);
                }
                rafId = 0;
              });
            }
          };
          const onLeave = () => {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
            target.classList.remove('tilting');
            target.style.transform = '';
          };
          target.addEventListener('pointermove', onMove, { passive: true });
          target.addEventListener('pointerleave', onLeave);
          cleanups.push(() => {
            window.cancelAnimationFrame(rafId);
            target.removeEventListener('pointermove', onMove);
            target.removeEventListener('pointerleave', onLeave);
          });
        };

        root.querySelectorAll<HTMLElement>('.col-card .cv').forEach((sleeve) => {
          sleeve.classList.add('tilt');
          addTilt(sleeve, 12);
        });
        const pass = root.querySelector<HTMLElement>('#pass');
        if (pass) addTilt(pass, 14);
      }
    }

    // Keep keyboard-focused shelf card aligned with ScrollTrigger pin.
    const shelf = shelfRef.current;
    const shelfCards = [...root.querySelectorAll<HTMLElement>('.col-card')];
    const onCardFocus = (e: FocusEvent) => {
      const cardEl = e.currentTarget as HTMLElement;
      const trigger = ScrollTrigger.getAll().find((s) => s.pin === shelf);
      if (shelf && trigger && cardEl.matches(':focus-visible')) {
        shelf.scrollLeft = 0;
        const targetY =
          trigger.start +
          Math.max(
            0,
            Math.min(
              trigger.end - trigger.start,
              cardEl.offsetLeft - window.innerWidth / 2 + cardEl.offsetWidth / 2,
            ),
          );
        try {
          window.scrollTo({ top: targetY, behavior: 'instant' });
        } catch {
          window.scrollTo(0, targetY);
        }
      }
    };
    shelfCards.forEach((c) => c.addEventListener('focus', onCardFocus));

    return () => {
      window.removeEventListener('load', onRefresh);
      faqDetails.forEach((d) => d.removeEventListener('toggle', onRefresh));
      shelfCards.forEach((c) => c.removeEventListener('focus', onCardFocus));
      ambientIO.disconnect();
      cleanups.forEach((fn) => fn());
      mm.revert();
      ctx.revert();
    };
  }, []);

  const openCatalogModal = (next: CatalogModalState) => {
    setModalState(next);
    setModalMsg(`${next.items.length} curated releases · click any track to stream a 30-second preview.`);
    setModalBusy(false);
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
  };

  const handleHeroPlay = (index: number) => {
    const queue = heroItems.map((h) => h.item);
    audio.playQueue(queue, index);
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    playerSectionRef.current?.scrollIntoView({ behavior: rm ? 'auto' : 'smooth' });
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const term = searchTerm.trim();
    if (term) void audio.runSearch(term, 'player');
  };

  const handleModalMore = async () => {
    if (!modalState?.searchTerm) return;
    setModalBusy(true);
    setModalMsg('Searching…');
    const res = await audio.runSearch(modalState.searchTerm, 'modal');
    setModalBusy(false);
    if (!res) return;
    setModalMsg(res.message);
    setModalState((prev) => (prev ? { ...prev, items: res.items } : prev));
  };

  const handleTogglePlay = () => {
    if (!audio.togglePlay()) {
      searchInputRef.current?.focus();
    }
  };

  const renderTrackList = (items: Track[], busy = false) => (
    <ul className="res" aria-busy={busy ? 'true' : undefined}>
      {items.map((s, i) => {
        const tagLine = formatTrackTags(s);
        const onPlay = () => audio.playQueue(items, i);
        return (
          <li key={`${s.id}-${i}`}>
            <button type="button" className="row" onClick={onPlay}>
              {s.artwork600 ? (
                <img
                  src={s.artwork600}
                  alt=""
                  width={50}
                  height={50}
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <i />
              )}
              <span>
                <b>{s.title}</b>
                <small>{formatTrackSub(s)}</small>
                {tagLine ? <em>{tagLine}</em> : null}
              </span>
            </button>
            <button
              type="button"
              className="row-src"
              aria-label={`Play ${s.title} on Velox Music`}
              onClick={onPlay}
            >
              Velox Music
            </button>
          </li>
        );
      })}
    </ul>
  );

  const cur = audio.currentTrack;

  return (
    <div ref={rootRef}>
      <div className="nw">
        <header className="nav glass">
          <a className="logo" href="#top" aria-label="Velox, back to top">
            Velox
          </a>
          <nav className="ch" aria-label="Chapters">
            {NAV_CHAPTERS.map((ch, i) => (
              <a
                key={ch.href}
                href={ch.href}
                className={activeChapter === i ? 'on' : undefined}
              >
                <i>{ch.n}</i>
                <span>{ch.label}</span>
              </a>
            ))}
          </nav>
          <a className="btn pri sm" href="#launch">
            Early access
          </a>
          <div className="bar" aria-hidden="true">
            <i ref={progressBarRef} />
          </div>
        </header>
      </div>

      <main id="main">
        {/* Hero */}
        <section id="top" className="hero">
          <div className="fan" id="hero-fan">
            <DiscArt type="cd" className="hero-cd" />
            {heroItems.map(({ slot, item }, i) => (
              <div
                key={slot.id}
                className="cv"
                data-r={slot.r}
                style={{ left: slot.left, top: slot.top }}
                role="button"
                tabIndex={0}
                aria-label={`Preview ${item.title} by ${item.artist} from ${item.album}`}
                title={`${item.title} — ${item.artist} (${item.album}, ${item.year})`}
                onClick={() => handleHeroPlay(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleHeroPlay(i);
                  }
                }}
              >
                <img
                  className="art-img"
                  src={item.artwork600}
                  srcSet={artworkSrcset(item)}
                  sizes="(max-width: 860px) 44vw, 340px"
                  alt={`${item.album} by ${item.artist}`}
                  width={1200}
                  height={1200}
                  loading="eager"
                  decoding="async"
                  fetchPriority={i === 0 ? 'high' : undefined}
                />
                <div className="hero-cap">
                  <b>{item.album}</b>
                  <small>
                    {item.artist} · {item.region}
                  </small>
                </div>
              </div>
            ))}
          </div>
          <div className="lens glass" aria-hidden="true" />
          <div className="copy">
            <p className="lbl">Coming soon</p>
            <h1>
              <span className="ln">
                <span>Find your</span>
              </span>
              <span className="ln">
                <span>frequency.</span>
              </span>
            </h1>
            <p>
              Velox is a music player built around how listening actually feels. Liquid
              Glass surfaces, real artwork up front, and nothing between you and the song.
            </p>
            <div className="cta">
              <a className="btn pri" href="#launch">
                Get early access
              </a>
              <a className="btn" href="#interface">
                See how it looks
              </a>
            </div>
          </div>
        </section>

        {/* Marquee */}
        <div className="mq" aria-hidden="true">
          <div className="mr">
            {Array.from({ length: 4 }).flatMap((_, n) =>
              MARQUEE_ROW_1.map((label) => <span key={`r1-${n}-${label}`}>{label}</span>),
            )}
          </div>
          <div className="mr o">
            {Array.from({ length: 4 }).flatMap((_, n) =>
              MARQUEE_ROW_2.map((label) => <span key={`r2-${n}-${label}`}>{label}</span>),
            )}
          </div>
        </div>

        {/* Continuous 68-release scrolling album wall */}
        <section id="listen" className="listen">
          <div className="art" id="wall-art">
            <div className="wall" aria-hidden="true">
              {wallRowTracks.map((tracks, rowIdx) => (
                <div key={`row-${rowIdx}`} className="r">
                  {[0, 1].flatMap((copy) =>
                    tracks.map((item) => (
                      <div key={`w-${rowIdx}-${copy}-${item.id}`} className="wt">
                        <img
                          src={item.artwork600.replace('/600x600bb.webp', '/400x400bb.webp')}
                          width={400}
                          height={400}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          fetchPriority="low"
                        />
                      </div>
                    )),
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="wrap">
            <p className="lbl">The idea</p>
            <p className="big" id="bigp">
              {BIG_STATEMENT_WORDS.map((word, i) => (
                <span key={`${word}-${i}`}>
                  <span className="w">{word}</span>
                  {i < BIG_STATEMENT_WORDS.length - 1 ? ' ' : null}
                </span>
              ))}
            </p>
          </div>
        </section>

        {/* Horizontal mood collections shelf */}
        <section id="shelf" className="shelf" ref={shelfRef}>
          <div className="track" id="shelf-track" ref={shelfTrackRef}>
            <div className="sh">
              <p className="lbl">Collections</p>
              <h2>Start from a feeling.</h2>
              <p className="sub">
                Eight curated mood collections pairing genuine Indian and international
                releases. Select any sleeve to listen to 30-second previews courtesy of
                iTunes.
              </p>
            </div>
            {COLLECTIONS.map((col) => {
              const items = getTracks(col.ids);
              const lead = items[0];
              if (!lead) return null;
              const indiaCount = items.filter((t) => t.region === 'India').length;
              const intlCount = items.length - indiaCount;
              const mixLabel =
                indiaCount && intlCount
                  ? `${items.length} releases · India & Global`
                  : `${items.length} curated releases`;

              const openCol = () =>
                openCatalogModal({
                  title: col.name,
                  subtitle: `${col.desc} · ${mixLabel}`,
                  coverItem: lead,
                  discType: col.discType,
                  tint: col.tint,
                  items,
                  searchTerm: col.searchTerm,
                });

              return (
                <div
                  key={col.id}
                  className="col-card"
                  data-tint={col.tint}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${col.name} collection (${items.length} real releases)`}
                  onClick={openCol}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openCol();
                    }
                  }}
                >
                  {items[1] ? (
                    <div className="col-back b1">
                      <img
                        className="art-img"
                        src={items[1].artwork600}
                        srcSet={artworkSrcset(items[1])}
                        sizes="280px"
                        alt={`${items[1].album} by ${items[1].artist}`}
                        width={1200}
                        height={1200}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  ) : null}
                  {items[2] ? (
                    <div className="col-back b2">
                      <img
                        className="art-img"
                        src={items[2].artwork600}
                        srcSet={artworkSrcset(items[2])}
                        sizes="280px"
                        alt={`${items[2].album} by ${items[2].artist}`}
                        width={1200}
                        height={1200}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  ) : null}
                  <DiscArt type={col.discType} labelArt={lead.artwork600} />
                  <div className="cv">
                    <img
                      className="art-img"
                      src={lead.artwork600}
                      srcSet={artworkSrcset(lead)}
                      sizes="(max-width: 860px) 68vw, 420px"
                      alt={`${lead.album} by ${lead.artist}`}
                      width={1200}
                      height={1200}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="col-scrim" />
                    <div className="col-meta">
                      <b>{col.name}</b>
                      <span>{col.desc}</span>
                      <small>{mixLabel}</small>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Discover bento grid */}
        <section id="discover" className="sec">
          <div className="disc-head">
            <div>
              <p className="lbl">Discover</p>
              <h2>Find the next record by how it feels.</h2>
              <p className="sub">
                Real releases spanning India and around the world — Bollywood, Punjabi,
                Tamil, Telugu, Malayalam, Bengali, Marathi, pop, hip-hop, R&amp;B,
                electronic, ambient and jazz. Select any genre to listen.
              </p>
            </div>
            <div
              className="seg glass"
              id="region-filter"
              role="group"
              aria-label="Filter releases by region"
            >
              {(['all', 'India', 'International'] as RegionFilter[]).map((region) => (
                <button
                  key={region}
                  type="button"
                  className={activeRegion === region ? 'on' : undefined}
                  aria-pressed={activeRegion === region}
                  onClick={() => setActiveRegion(region)}
                >
                  {region === 'all' ? 'All' : region}
                </button>
              ))}
            </div>
          </div>
          <div className="alb" id="alb-grid">
            {GENRES.map((genre) => {
              const lead = getGenreLead(genre, activeRegion);
              if (!lead) return null;

              const openGenre = () => {
                const items = getGenreItems(genre, activeRegion);
                const curLead = getGenreLead(genre, activeRegion) ?? items[0] ?? null;
                const regionNote =
                  activeRegion === 'all' ? 'India & International' : activeRegion;
                const nextSearchTerm =
                  activeRegion === 'India'
                    ? genre.searchTermIndia
                    : activeRegion === 'International'
                      ? genre.searchTermIntl
                      : genre.searchTerm;

                openCatalogModal({
                  title: genre.name,
                  subtitle: `${regionNote} · ${items.length} curated releases`,
                  coverItem: curLead,
                  discType: genre.discType,
                  tint: genre.tint,
                  items,
                  searchTerm: nextSearchTerm,
                });
              };

              return (
                <figure
                  key={genre.id}
                  className={genre.xl ? 'al xl' : 'al'}
                  data-tint={genre.tint}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${genre.name} releases`}
                  onClick={openGenre}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openGenre();
                    }
                  }}
                >
                  <DiscArt type={genre.discType} labelArt={lead.artwork600} />
                  <div className="sl">
                    <img
                      className="art-img"
                      src={lead.artwork600}
                      srcSet={artworkSrcset(lead)}
                      sizes={
                        genre.xl
                          ? '(max-width: 860px) 92vw, 560px'
                          : '(max-width: 860px) 44vw, 280px'
                      }
                      alt={`${lead.album} by ${lead.artist}`}
                      width={1200}
                      height={1200}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <figcaption>
                    <b>{genre.name}</b>
                    <span>
                      {lead.artist} — {lead.album}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
            <div className="al tc glass">
              <div>
                <h3>More ways in</h3>
                <p>
                  Filter India or International above, or search any artist, album, or
                  film soundtrack in the player below.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Velox Audio player */}
        <section id="player" className="sec" ref={playerSectionRef}>
          <p className="lbl">The player</p>
          <h2>Press play. Everything else steps back.</h2>
          <div className="pl">
            <div className="deck-wrap">
              <div className={`deck${audio.isPlaying ? ' spin' : ''}`}>
                <DiscArt
                  id="player-disc"
                  labelId="player-lb"
                  type={discStyle}
                  labelArt={cur?.artwork600}
                />
                <div className="sl2" id="art">
                  {cur?.artwork600 ? (
                    <img
                      ref={artImgRef}
                      id="art-img"
                      src={cur.artwork1200 || cur.artwork600}
                      srcSet={artworkSrcset(cur)}
                      sizes="(max-width: 860px) 82vw, 440px"
                      alt={`${cur.album} by ${cur.artist}`}
                      width={1200}
                      height={1200}
                      decoding="async"
                    />
                  ) : null}
                </div>
              </div>
              <div
                className="disc-switch"
                id="disc-mode"
                role="group"
                aria-label="Physical disc style"
              >
                {(['cd', 'vinyl'] as DiscStyle[]).map((style) => (
                  <button
                    key={style}
                    type="button"
                    className={`chip${discStyle === style ? ' on' : ''}`}
                    aria-pressed={discStyle === style}
                    onClick={() => setDiscStyle(style)}
                  >
                    {style === 'cd' ? 'CD' : 'Vinyl'}
                  </button>
                ))}
              </div>
            </div>

            <div className="card glass" ref={cardRef}>
              <form id="sform" className="sbar" role="search" onSubmit={handleSearchSubmit}>
                <input
                  ref={searchInputRef}
                  id="q"
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Search songs, artists or albums"
                  placeholder="Song, artist or album"
                  autoComplete="off"
                  enterKeyHint="search"
                />
                <button type="submit" className="btn pri sm">
                  Search
                </button>
              </form>
              <p id="msg" role="status">
                {audio.statusMsg}
              </p>
              {renderTrackList(audio.results, audio.searching)}
              <div className="now-meta">
                <h3 id="tt">{cur ? cur.title : 'Nothing playing'}</h3>
                <p id="ta">
                  {cur
                    ? [cur.artist, cur.album].filter(Boolean).join(' — ')
                    : 'Pick a song from the results or collections.'}
                </p>
                {cur ? (
                  <p id="tmeta" className="meta-line">
                    {[cur.year, cur.genre, cur.language, cur.region, cur.availability]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                ) : null}
              </div>
              <canvas id="vz" ref={canvasRef} aria-hidden="true" />
              <input
                id="seek"
                type="range"
                min={0}
                max={1000}
                value={audio.seekValue}
                aria-label="Seek"
                onPointerDown={audio.startSeek}
                onPointerUp={audio.endSeek}
                onPointerCancel={audio.endSeek}
                onBlur={audio.endSeek}
                onChange={(e) => audio.scrubTo(Number(e.target.value))}
              />
              <div className="tm">
                <span id="cur">{formatTime(audio.currentTime)}</span>
                <span id="kind">30-second preview, not the full song</span>
                <span id="dur">{formatTime(audio.duration)}</span>
              </div>
              <div className="ctl">
                <button type="button" className="btn sm" id="prev" onClick={audio.playPrev}>
                  Previous
                </button>
                <button type="button" className="btn pri" id="pb" onClick={handleTogglePlay}>
                  {audio.isPlaying ? 'Pause' : 'Play'}
                </button>
                <button type="button" className="btn sm" id="next" onClick={audio.playNext}>
                  Next
                </button>
                <label>
                  Volume
                  <input
                    id="vol"
                    type="range"
                    min={0}
                    max={100}
                    value={audio.volume}
                    onChange={(e) => audio.setVolume(Number(e.target.value))}
                  />
                </label>
              </div>
              <div className="audio-bar">
                <span className="audio-lbl">Velox Audio</span>
                <div
                  className="disc-switch"
                  id="audio-mode"
                  role="group"
                  aria-label="Audio sound profile"
                >
                  {(['studio', 'warm', 'direct'] as AudioMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      className={`chip${audio.audioMode === mode ? ' on' : ''}`}
                      aria-pressed={audio.audioMode === mode}
                      onClick={() => audio.setAudioMode(mode)}
                    >
                      {mode[0].toUpperCase() + mode.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Liquid Glass Showcase (Server-composed slot containing isolated VeloxShowcase) */}
        <section id="interface" className="sec">
          <p className="lbl">The interface</p>
          <h2>Built in Liquid Glass.</h2>
          <p className="sub">
            The Velox app’s interface is built on translucent, layered glass.
          </p>
          {showcaseSlot}
        </section>

        {featuresSlot}
        {staticAfterSlot}

        {/* Launch & pass */}
        <section id="launch" className="launch">
          <div className="wm" aria-hidden="true">
            Velox
          </div>
          <p className="lbl">Launch</p>
          <h2>Launching soon.</h2>
          <p className="sub">
            Your world of music, beautifully reimagined. Early-access and download links
            will appear here once they’re available.
          </p>
          <div className="pass" id="pass" role="region" aria-label="Velox early access pass">
            <b>Velox</b>
            <span>Early access pass</span>
            <p>
              Admit one listener
              <br />
              Launch date: to be announced
              <br />
              Pass number: to be assigned
            </p>
            <div className="nt" />
            <div className="bars" aria-hidden="true">
              {BARCODE_BARS.map((bar) => (
                <i
                  key={bar.id}
                  style={
                    {
                      height: bar.height,
                      '--d': bar.delay,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          </div>
          <div className="cta">
            <button type="button" className="btn pri" disabled>
              Early access link to be added
            </button>
            <a className="btn" href="#top">
              Back to top
            </a>
          </div>
        </section>
      </main>

      {/* Mini floating player */}
      <div id="mini" className="mini glass" hidden={!miniVisible}>
        {cur?.artwork600 ? (
          <img
            id="mi"
            src={cur.artwork600}
            alt={`${cur.album} by ${cur.artist}`}
            width={44}
            height={44}
            decoding="async"
          />
        ) : null}
        <div>
          <b id="mt">{cur?.title ?? ''}</b>
          <span id="ma" className="mini-sub">
            {cur ? ['Velox Music', cur.artist, cur.year].filter(Boolean).join(' · ') : ''}
          </span>
        </div>
        <button type="button" className="btn pri sm" id="mp" onClick={handleTogglePlay}>
          {audio.isPlaying ? 'Pause' : 'Play'}
        </button>
        <button type="button" className="btn sm" id="mn" onClick={audio.playNext}>
          Next
        </button>
      </div>

      {/* Collection & genre preview dialog */}
      <dialog ref={dialogRef} id="dlg" aria-labelledby="dt">
        <button
          type="button"
          className="btn sm"
          id="dx"
          onClick={() => dialogRef.current?.close()}
        >
          Close
        </button>
        {modalState ? (
          <>
            <div className="dhead">
              <div
                className={`deck${audio.isPlaying ? ' spin' : ''}`}
                id="dlg-deck"
                data-tint={modalState.tint}
              >
                <DiscArt
                  id="dlg-disc"
                  labelId="dlg-lb"
                  type={modalState.discType}
                  labelArt={modalState.coverItem?.artwork600}
                />
                <div className="sl2" id="dart">
                  {modalState.coverItem?.artwork600 ? (
                    <img
                      id="dart-img"
                      src={
                        modalState.coverItem.artwork1200 ||
                        modalState.coverItem.artwork600
                      }
                      srcSet={artworkSrcset(modalState.coverItem)}
                      sizes="(max-width: 520px) 96px, 150px"
                      alt={`${modalState.coverItem.album} by ${modalState.coverItem.artist}`}
                      width={1200}
                      height={1200}
                      decoding="async"
                    />
                  ) : null}
                </div>
              </div>
              <div className="dmeta">
                <p id="dsub" className="meta-line">
                  {modalState.subtitle}
                </p>
                <h3 id="dt">{modalState.title}</h3>
                <p id="dm" role="status">
                  {modalMsg}
                </p>
                {modalState.searchTerm ? (
                  <button
                    type="button"
                    className="btn sm dmore"
                    id="dmore"
                    disabled={modalBusy}
                    onClick={() => void handleModalMore()}
                  >
                    Search more on iTunes
                  </button>
                ) : null}
              </div>
            </div>
            {renderTrackList(modalState.items, modalBusy)}
            <p className="fine">
              30-second previews and official artwork provided courtesy of iTunes. Not full
              songs.
            </p>
          </>
        ) : null}
      </dialog>

      {footerSlot}
    </div>
  );
}
