'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  DEFAULT_QUEUE,
  FEATURED_IDS,
  SHOWCASE_BY_ID,
  SHOWCASE_FAV_KEY,
  SHOWCASE_TRACKS,
} from '@/data/showcase';
import type { ShowcaseTab, ShowcaseTrack } from '@/types/music';
import './VeloxShowcase.css';

/* Strictly isolated visual showcase — bottom player bar is decorative (zero audio APIs). */

const WAVE_BARS = Array.from({ length: 52 }, (_, i) => {
  const h = Math.round(
    18 +
      Math.abs(Math.sin(i * 0.62) * Math.cos(i * 0.23) + Math.sin(i * 1.35) * 0.35) *
        68,
  );
  return { id: i, on: i < 11, height: `${Math.min(96, h)}%` };
});

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1z" />
  </svg>
);
const DiscoverIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9" />
  </svg>
);
const CollectionsIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);
const LibraryIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 19V5M9 19V5M14 5l6 14" />
  </svg>
);
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);
const HeartIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 20.5s-7.5-4.6-9.5-9A5.4 5.4 0 0 1 12 6.8a5.4 5.4 0 0 1 9.5 4.7c-2 4.4-9.5 9-9.5 9z" />
  </svg>
);
const ExpandIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);
const PrevIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M15 18 9 12l6-6" />
  </svg>
);
const NextIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m9 18 6-6-6-6" />
  </svg>
);
const QueueIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 6h14M3 12h14M3 18h10M19 14v6M16 17h6" />
  </svg>
);
const DotsIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="6" cy="12" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="18" cy="12" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);
const ShuffleIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
  </svg>
);
const SkipPrevIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M19 20 9 12l10-8v16zM5 19V5" />
  </svg>
);
const SkipNextIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m5 4 10 8-10 8V4zM19 5v14" />
  </svg>
);
const PlayIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 5v14l11-7z" />
  </svg>
);
const RepeatIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m17 1 4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3" />
  </svg>
);
const VolIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M11 5 6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.8 5.5a9.5 9.5 0 0 1 0 13" />
  </svg>
);
const CloseIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const VinylLogo = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <radialGradient id="vxDisc" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#dfe5f2" />
        <stop offset="16%" stopColor="#b6bfd0" />
        <stop offset="22%" stopColor="#141923" />
        <stop offset="56%" stopColor="#232a3a" />
        <stop offset="100%" stopColor="#0b0f18" />
      </radialGradient>
    </defs>
    <circle cx="32" cy="32" r="29" fill="url(#vxDisc)" />
    <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="1" />
    <circle cx="32" cy="32" r="19" fill="none" stroke="rgba(255,255,255,.10)" strokeWidth="1" />
    <path
      d="M14 20 A22 22 0 0 1 28 11"
      fill="none"
      stroke="rgba(255,255,255,.35)"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M50 44 A22 22 0 0 1 36 53"
      fill="none"
      stroke="rgba(255,255,255,.26)"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <circle cx="32" cy="32" r="10.5" fill="#d4dbe8" />
    <circle cx="32" cy="32" r="3" fill="#121722" />
  </svg>
);

const NAV_ITEMS: { id: ShowcaseTab; label: string; Icon: () => React.JSX.Element }[] = [
  { id: 'home', label: 'Home', Icon: HomeIcon },
  { id: 'discover', label: 'Discover', Icon: DiscoverIcon },
  { id: 'collections', label: 'Collections', Icon: CollectionsIcon },
  { id: 'library', label: 'Library', Icon: LibraryIcon },
];

const favListeners = new Set<() => void>();
let favMemoryFallback = '[]';

const subscribeFavs = (cb: () => void) => {
  favListeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === SHOWCASE_FAV_KEY || e.key === null) cb();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    favListeners.delete(cb);
    window.removeEventListener('storage', onStorage);
  };
};

const getFavSnapshot = (): string => {
  try {
    return window.localStorage.getItem(SHOWCASE_FAV_KEY) ?? favMemoryFallback;
  } catch {
    return favMemoryFallback;
  }
};

const getServerFavSnapshot = (): string => '[]';

const writeFavs = (next: Set<string>) => {
  const serialized = JSON.stringify([...next]);
  favMemoryFallback = serialized;
  try {
    window.localStorage.setItem(SHOWCASE_FAV_KEY, serialized);
  } catch {
    // Ignore storage write errors in restricted/private contexts.
  }
  favListeners.forEach((cb) => cb());
};

export function VeloxShowcase() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('home');
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [activeCollection, setActiveCollection] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [queueIds, setQueueIds] = useState<string[]>([...DEFAULT_QUEUE]);
  const [openMenuIdx, setOpenMenuIdx] = useState(-1);
  const [dockTrackId, setDockTrackId] = useState('borntoshine');
  const [modalTrackId, setModalTrackId] = useState<string | null>(null);

  const favRaw = useSyncExternalStore(
    subscribeFavs,
    getFavSnapshot,
    getServerFavSnapshot,
  );

  const favs = useMemo(() => {
    try {
      const parsed: unknown = JSON.parse(favRaw);
      if (Array.isArray(parsed)) {
        return new Set(
          parsed.filter(
            (id): id is string => typeof id === 'string' && Boolean(SHOWCASE_BY_ID[id]),
          ),
        );
      }
    } catch {
      // Ignore malformed stored values.
    }
    return new Set<string>();
  }, [favRaw]);

  const shellRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  // Subtle reflective pointer depth sheen on glass shell.
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    let rafId = 0;
    let px = 0;
    let py = 0;

    const handleMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          const r = shell.getBoundingClientRect();
          if (r.width && r.height) {
            shell.style.setProperty('--scx', `${(((px - r.left) / r.width) * 100).toFixed(1)}%`);
            shell.style.setProperty('--scy', `${(((py - r.top) / r.height) * 100).toFixed(1)}%`);
          }
          rafId = 0;
        });
      }
    };

    shell.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      shell.removeEventListener('pointermove', handleMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Close queue menu on outside click; close modal/menu on Escape.
  useEffect(() => {
    const onDocClick = () => setOpenMenuIdx(-1);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (modalTrackId) {
        setModalTrackId(null);
        lastFocusRef.current?.focus();
        lastFocusRef.current = null;
      } else {
        setOpenMenuIdx(-1);
      }
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [modalTrackId]);

  useEffect(() => {
    if (modalTrackId) {
      closeBtnRef.current?.focus();
    }
  }, [modalTrackId]);

  const collections = useMemo(() => {
    const names = [...new Set(SHOWCASE_TRACKS.map((t) => t.collection))];
    return names.map((name) => ({
      name,
      items: SHOWCASE_TRACKS.filter((t) => t.collection === name),
    }));
  }, []);

  const searchHits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return SHOWCASE_TRACKS.filter((t) =>
      [t.title, t.artist, t.album, t.genre, t.language, t.collection]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [searchQuery]);

  const dockTrack = SHOWCASE_BY_ID[dockTrackId] ?? SHOWCASE_TRACKS[0];
  const modalTrack = modalTrackId ? SHOWCASE_BY_ID[modalTrackId] ?? null : null;

  const toggleFav = (id: string) => {
    const next = new Set(favs);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    writeFavs(next);
  };

  const openModal = (id: string) => {
    if (!modalTrackId && document.activeElement instanceof HTMLElement) {
      lastFocusRef.current = document.activeElement;
    }
    setModalTrackId(id);
  };

  const closeModal = () => {
    setModalTrackId(null);
    lastFocusRef.current?.focus();
    lastFocusRef.current = null;
  };

  const selectTab = (tab: ShowcaseTab) => {
    setActiveTab(tab);
    setActiveCollection(null);
    setSearchQuery('');
  };

  const toggleSearch = () => {
    setSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        window.requestAnimationFrame(() => searchInputRef.current?.focus());
      }
      return next;
    });
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchOpen(false);
  };

  const selectFeatured = (nextIdx: number) => {
    const wrapped = (nextIdx + FEATURED_IDS.length) % FEATURED_IDS.length;
    setActiveCardIdx(wrapped);
    setDockTrackId(FEATURED_IDS[wrapped]);
  };

  const moveQueueItem = (index: number, delta: number) => {
    setQueueIds((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
    setOpenMenuIdx(-1);
  };

  const removeQueueItem = (index: number) => {
    setQueueIds((prev) => prev.filter((_, i) => i !== index));
    setOpenMenuIdx(-1);
  };

  const renderTileGrid = (items: ShowcaseTrack[]) => {
    if (!items.length) {
      const isEmptyLibrary = activeTab === 'library' && !searchQuery.trim();
      return (
        <div className="vx-sc-view-scroll">
          <div className="vx-sc-empty">
            <p>
              {isEmptyLibrary
                ? 'No favorite songs saved yet. Tap the heart icon on any track to build your library.'
                : 'No songs matched your search.'}
            </p>
            <button
              type="button"
              className="vx-sc-cta"
              onClick={() => (isEmptyLibrary ? selectTab('discover') : setSearchQuery(''))}
            >
              {isEmptyLibrary ? 'Browse Discover' : 'Clear search'}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="vx-sc-view-scroll">
        <div className="vx-sc-catalog-grid">
          {items.map((t) => {
            const liked = favs.has(t.id);
            return (
              <div
                key={t.id}
                className="vx-sc-tile"
                role="button"
                tabIndex={0}
                aria-label={`Select ${t.title} by ${t.artist}`}
                onClick={() => {
                  setDockTrackId(t.id);
                  openModal(t.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setDockTrackId(t.id);
                    openModal(t.id);
                  }
                }}
              >
                <div className="vx-sc-tile-art">
                  <img
                    src={t.artwork600}
                    alt={`${t.album} by ${t.artist}`}
                    width={300}
                    height={300}
                    loading="lazy"
                    decoding="async"
                  />
                  <button
                    type="button"
                    className={`vx-sc-tile-fav${liked ? ' liked' : ''}`}
                    aria-label={liked ? 'Remove from favorites' : 'Save to favorites'}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFav(t.id);
                    }}
                  >
                    <HeartIcon />
                  </button>
                </div>
                <b>{t.title}</b>
                <small>
                  {t.artist} · {t.genre}
                </small>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderMainContent = () => {
    if (searchQuery.trim()) {
      return (
        <>
          <div className="vx-sc-head">
            <h3>Search results ({searchHits.length})</h3>
          </div>
          {renderTileGrid(searchHits)}
        </>
      );
    }

    if (activeTab === 'home') {
      return (
        <>
          <div className="vx-sc-head">
            <h3>Made for you</h3>
            <div className="vx-sc-arrows">
              <button
                type="button"
                className="vx-sc-arrow"
                aria-label="Previous featured track"
                onClick={() => selectFeatured(activeCardIdx - 1)}
              >
                <PrevIcon />
              </button>
              <button
                type="button"
                className="vx-sc-arrow"
                aria-label="Next featured track"
                onClick={() => selectFeatured(activeCardIdx + 1)}
              >
                <NextIcon />
              </button>
            </div>
          </div>
          <div className="vx-sc-cards">
            {FEATURED_IDS.map((id, i) => {
              const t = SHOWCASE_BY_ID[id];
              if (!t) return null;
              const isActive = i === activeCardIdx;
              const liked = favs.has(t.id);
              return (
                <div
                  key={t.id}
                  className={`vx-sc-card${isActive ? ' on' : ''}`}
                  style={{ '--pos': t.pos } as React.CSSProperties}
                  role="button"
                  tabIndex={0}
                  aria-label={`${t.title} by ${t.artist}`}
                  aria-expanded={isActive}
                  onClick={() => selectFeatured(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectFeatured(i);
                    }
                  }}
                >
                  <img
                    src={t.artwork600}
                    srcSet={`${t.artwork600} 600w, ${t.artwork1200} 1200w`}
                    sizes="(max-width: 720px) 92vw, 600px"
                    alt={`${t.album} by ${t.artist}`}
                    width={600}
                    height={600}
                    loading="lazy"
                    decoding="async"
                  />
                  <button
                    type="button"
                    className={`vx-sc-card-fav${liked ? ' liked' : ''}`}
                    aria-label={liked ? 'Remove from favorites' : 'Save to favorites'}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFav(t.id);
                    }}
                  >
                    <HeartIcon />
                  </button>
                  <span className="vx-sc-card-vert">{t.title}</span>
                  <div className="vx-sc-card-meta">
                    <strong>{t.title}</strong>
                    <span>{t.artist}</span>
                  </div>
                  <button
                    type="button"
                    className="vx-sc-card-exp"
                    aria-label={`View details for ${t.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setDockTrackId(t.id);
                      openModal(t.id);
                    }}
                  >
                    <ExpandIcon />
                  </button>
                </div>
              );
            })}
          </div>
        </>
      );
    }

    if (activeTab === 'discover') {
      return (
        <>
          <div className="vx-sc-head">
            <h3>Discover all {SHOWCASE_TRACKS.length} releases</h3>
          </div>
          {renderTileGrid(SHOWCASE_TRACKS)}
        </>
      );
    }

    if (activeTab === 'collections') {
      if (activeCollection) {
        const subset = SHOWCASE_TRACKS.filter((t) => t.collection === activeCollection);
        return (
          <>
            <div className="vx-sc-head">
              <h3>{activeCollection}</h3>
              <button
                type="button"
                className="vx-sc-cta"
                onClick={() => setActiveCollection(null)}
              >
                All collections
              </button>
            </div>
            {renderTileGrid(subset)}
          </>
        );
      }

      return (
        <>
          <div className="vx-sc-head">
            <h3>Collections</h3>
          </div>
          <div className="vx-sc-view-scroll">
            <div className="vx-sc-col-grid">
              {collections.map((col) => (
                <button
                  key={col.name}
                  type="button"
                  className="vx-sc-col-card"
                  onClick={() => setActiveCollection(col.name)}
                >
                  <div className="vx-sc-col-mosaic">
                    {col.items.slice(0, 4).map((t) => (
                      <img
                        key={t.id}
                        src={t.artwork600}
                        alt=""
                        width={200}
                        height={200}
                        loading="lazy"
                        decoding="async"
                      />
                    ))}
                  </div>
                  <b>{col.name}</b>
                  <span>
                    {col.items.length} song{col.items.length === 1 ? '' : 's'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </>
      );
    }

    const saved = SHOWCASE_TRACKS.filter((t) => favs.has(t.id));
    return (
      <>
        <div className="vx-sc-head">
          <h3>Your library ({saved.length})</h3>
        </div>
        {renderTileGrid(saved)}
      </>
    );
  };

  return (
    <div className="vx-sc" id="vx-showcase">
      <div className="vx-sc-frame">
        <div className="vx-sc-shell" ref={shellRef}>
          <header className="vx-sc-nav">
            <button
              type="button"
              className="vx-sc-brand"
              aria-label="Velox home"
              onClick={() => selectTab('home')}
            >
              <span className="vx-sc-logo">
                <VinylLogo />
              </span>
              <span className="vx-sc-word">Velox</span>
            </button>
            <nav className="vx-sc-tabs" aria-label="Velox interface navigation">
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const on = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`vx-sc-tab${on ? ' on' : ''}`}
                    aria-current={on ? 'page' : undefined}
                    onClick={() => selectTab(id)}
                  >
                    <Icon />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="vx-sc-actions">
              <button
                type="button"
                className={`vx-sc-iconbtn${searchOpen ? ' on' : ''}`}
                aria-label="Search songs"
                aria-expanded={searchOpen}
                onClick={toggleSearch}
              >
                <SearchIcon />
              </button>
              <img
                className="vx-sc-avatar"
                src="/assets/showcase/profile.jpg"
                alt="Profile"
                width={40}
                height={40}
                loading="lazy"
                decoding="async"
              />
            </div>
          </header>

          <div className="vx-sc-search" hidden={!searchOpen}>
            <SearchIcon />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by song, artist, or genre..."
              autoComplete="off"
              aria-label="Filter songs inside Velox preview"
            />
            <button type="button" className="vx-sc-clear" onClick={clearSearch}>
              Clear
            </button>
          </div>

          <div className="vx-sc-body">
            <div className="vx-sc-main">{renderMainContent()}</div>
            <aside className="vx-sc-queue" aria-label="Up next queue">
              <div className="vx-sc-qhead">
                <h4>Up next</h4>
                <button
                  type="button"
                  className="vx-sc-qreset"
                  title="Reset queue"
                  aria-label="Reset Up next queue"
                  onClick={() => {
                    setQueueIds([...DEFAULT_QUEUE]);
                    setOpenMenuIdx(-1);
                  }}
                >
                  <QueueIcon />
                </button>
              </div>
              <ul className="vx-sc-qlist">
                {queueIds.length === 0 ? (
                  <li className="vx-sc-empty" style={{ minHeight: 160 }}>
                    <p>Queue is empty.</p>
                    <button
                      type="button"
                      className="vx-sc-cta"
                      onClick={() => setQueueIds([...DEFAULT_QUEUE])}
                    >
                      Restore 5 tracks
                    </button>
                  </li>
                ) : (
                  queueIds.map((id, i) => {
                    const t = SHOWCASE_BY_ID[id];
                    if (!t) return null;
                    const isMenuOpen = openMenuIdx === i;
                    return (
                      <li
                        key={id}
                        className={`vx-sc-qitem${dockTrackId === id ? ' current' : ''}`}
                      >
                        <button
                          type="button"
                          className="vx-sc-qmain"
                          aria-label={`Show ${t.title} by ${t.artist} in player preview`}
                          onClick={() => setDockTrackId(id)}
                        >
                          <img
                            src={t.artwork600}
                            alt=""
                            width={48}
                            height={48}
                            loading="lazy"
                            decoding="async"
                          />
                          <span>
                            <b>{t.title}</b>
                            <small>{t.artist}</small>
                          </span>
                        </button>
                        <button
                          type="button"
                          className="vx-sc-qmore"
                          aria-label={`Options for ${t.title}`}
                          aria-expanded={isMenuOpen}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuIdx(isMenuOpen ? -1 : i);
                          }}
                        >
                          <DotsIcon />
                        </button>
                        {isMenuOpen ? (
                          <div
                            className="vx-sc-menu"
                            role="menu"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setDockTrackId(id);
                                setOpenMenuIdx(-1);
                              }}
                            >
                              Show in player
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDockTrackId(id);
                                openModal(id);
                                setOpenMenuIdx(-1);
                              }}
                            >
                              View details
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                toggleFav(id);
                                setOpenMenuIdx(-1);
                              }}
                            >
                              {favs.has(id) ? 'Remove favorite' : 'Save favorite'}
                            </button>
                            <button
                              type="button"
                              disabled={i === 0}
                              onClick={() => moveQueueItem(i, -1)}
                            >
                              Move up
                            </button>
                            <button
                              type="button"
                              disabled={i === queueIds.length - 1}
                              onClick={() => moveQueueItem(i, 1)}
                            >
                              Move down
                            </button>
                            <button
                              type="button"
                              className="danger"
                              onClick={() => removeQueueItem(i)}
                            >
                              Remove
                            </button>
                          </div>
                        ) : null}
                      </li>
                    );
                  })
                )}
              </ul>
            </aside>
          </div>

          {/* Strictly visual/decorative bottom player bar (inactive controls) */}
          <div
            className="vx-sc-dock"
            role="region"
            aria-label="Decorative Velox player bar preview (visual only)"
          >
            <div className="vx-sc-dock-info">
              <img
                src={dockTrack.artwork600}
                alt=""
                width={48}
                height={48}
                loading="lazy"
                decoding="async"
              />
              <div>
                <b>{dockTrack.title}</b>
                <small>{dockTrack.artist}</small>
              </div>
              <span
                className={`vx-sc-dock-heart${favs.has(dockTrack.id) ? ' liked' : ''}`}
                aria-hidden="true"
              >
                <HeartIcon />
              </span>
            </div>
            <div className="vx-sc-dock-ctrls" aria-hidden="true">
              <button type="button" className="vx-sc-dctl" tabIndex={-1} disabled>
                <ShuffleIcon />
              </button>
              <button type="button" className="vx-sc-dctl fill" tabIndex={-1} disabled>
                <SkipPrevIcon />
              </button>
              <button type="button" className="vx-sc-dctl play" tabIndex={-1} disabled>
                <PlayIcon />
              </button>
              <button type="button" className="vx-sc-dctl fill" tabIndex={-1} disabled>
                <SkipNextIcon />
              </button>
              <button type="button" className="vx-sc-dctl" tabIndex={-1} disabled>
                <RepeatIcon />
              </button>
            </div>
            <div className="vx-sc-wave-wrap" aria-hidden="true">
              <span className="vx-sc-time">1:12</span>
              <div className="vx-sc-wave">
                {WAVE_BARS.map((bar) => (
                  <i
                    key={bar.id}
                    className={bar.on ? 'on' : undefined}
                    style={{ '--wh': bar.height } as React.CSSProperties}
                  />
                ))}
              </div>
              <span className="vx-sc-time">{dockTrack.duration}</span>
            </div>
            <div className="vx-sc-vol" aria-hidden="true">
              <VolIcon />
              <div className="vx-sc-vbar" />
              <button type="button" className="vx-sc-dctl" tabIndex={-1} disabled>
                <ExpandIcon />
              </button>
            </div>
          </div>
        </div>
      </div>

      {modalTrack ? (
        <div
          className="vx-sc-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vx-sc-mtitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="vx-sc-mcard">
            <button
              ref={closeBtnRef}
              type="button"
              className="vx-sc-mclose"
              aria-label="Close details"
              onClick={closeModal}
            >
              <CloseIcon />
            </button>
            <img
              className="vx-sc-mart"
              src={modalTrack.artwork1200}
              alt={`${modalTrack.album} by ${modalTrack.artist}`}
              width={600}
              height={600}
              decoding="async"
            />
            <div className="vx-sc-minfo">
              <span className="vx-sc-mtag">{modalTrack.collection}</span>
              <h4 id="vx-sc-mtitle">{modalTrack.title}</h4>
              <p>{modalTrack.artist}</p>
              <div className="vx-sc-mmeta">
                <span>{modalTrack.album}</span>
                <span>{modalTrack.year}</span>
                <span>{modalTrack.genre}</span>
                <span>{modalTrack.language}</span>
                <span>{modalTrack.duration}</span>
              </div>
              <div className="vx-sc-mbtns">
                <button
                  type="button"
                  className="vx-sc-mbtn pri"
                  onClick={() => toggleFav(modalTrack.id)}
                >
                  {favs.has(modalTrack.id) ? 'Remove favorite' : 'Add to favorites'}
                </button>
                <button
                  type="button"
                  className="vx-sc-mbtn"
                  onClick={() => {
                    if (!queueIds.includes(modalTrack.id)) {
                      setQueueIds((prev) => [...prev, modalTrack.id]);
                    }
                  }}
                >
                  {queueIds.includes(modalTrack.id) ? 'In Up next' : 'Add to Up next'}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
