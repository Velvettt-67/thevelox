(() => {
  'use strict';

  const C = window.VeloxCatalog;
  const P = window.VeloxProviders;
  if (!C || !P) return;

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  const el = (tag, txt, cls) => {
    const node = document.createElement(tag);
    if (txt != null) node.textContent = txt;
    if (cls) node.className = cls;
    return node;
  };

  const onActivate = (node, handler) => {
    node.addEventListener('click', handler);
    node.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handler();
      }
    });
  };

  const wireToggleGroup = (selector, onSelect) => {
    const buttons = $$(selector);
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => {
          const on = b === btn;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', String(on));
        });
        onSelect(btn);
      });
    });
  };

  const applyCover = (img, item, sizes) => {
    img.src = item.artwork600;
    const srcset = P.artworkSrcset(item);
    if (srcset) img.srcset = srcset;
    if (sizes) img.sizes = sizes;
    img.alt = `${item.album} by ${item.artist}`;
  };

  const makeCoverImg = (item, { sizes, priority = false, lazy = true, cls = 'art-img' } = {}) => {
    const img = el('img', null, cls);
    applyCover(img, item, sizes);
    img.width = 1200;
    img.height = 1200;
    img.decoding = 'async';
    if (priority) {
      img.loading = 'eager';
      img.fetchPriority = 'high';
    } else if (lazy) {
      img.loading = 'lazy';
    }
    return img;
  };

  const makeDisc = (type = 'cd') => {
    const d = el('div', null, `disc ${type === 'vinyl' ? 'disc-vinyl' : 'disc-cd'}`);
    d.setAttribute('aria-hidden', 'true');
    d.append(el('i', null, 'cd-hub'), el('i', null, 'lb'));
    return d;
  };

  const formatSub = item => [item.artist, item.album, item.year].filter(Boolean).join(' · ');
  const formatTags = item => [item.genre, item.language, item.region].filter(Boolean).join(' · ');

  /* 1. Hero section: 4 real overlapping album sleeves + gleaming silver optical CD */
  const heroFan = $('#hero-fan');
  const heroFrag = document.createDocumentFragment();
  const heroCards = [];

  C.HERO.forEach((h, i) => {
    const item = C.get(h.id);
    if (!item) return;
    const card = el('div', null, 'cv');
    card.dataset.r = String(h.r);
    card.style.left = h.left;
    card.style.top = h.top;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Preview ${item.title} by ${item.artist} from ${item.album}`);
    card.title = `${item.title} — ${item.artist} (${item.album}, ${item.year})`;

    card.appendChild(makeCoverImg(item, {
      sizes: '(max-width: 860px) 44vw, 340px',
      priority: i === 0,
      lazy: false,
    }));

    const cap = el('div', null, 'hero-cap');
    cap.append(el('b', item.album), el('small', `${item.artist} · ${item.region}`));
    card.appendChild(cap);

    onActivate(card, () => {
      list = C.list(C.HERO.map(x => x.id));
      load(i);
      $('#player').scrollIntoView({ behavior: rm ? 'auto' : 'smooth' });
    });

    heroFrag.appendChild(card);
    heroCards.push(card);
  });
  heroFan.appendChild(heroFrag);

  /* 2. Continuous scrolling album wall: all 68 unique genuine releases across 4 alternating rows */
  const wall = el('div', null, 'wall');
  wall.setAttribute('aria-hidden', 'true');
  C.WALL_ROWS.forEach(rowIds => {
    const rowTracks = C.list(rowIds);
    const row = el('div', null, 'r');
    for (let copy = 0; copy < 2; copy++) {
      for (const item of rowTracks) {
        const tile = el('div', null, 'wt');
        const img = el('img');
        img.src = item.artwork600;
        img.width = 600;
        img.height = 600;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.fetchPriority = 'low';
        tile.appendChild(img);
        row.appendChild(tile);
      }
    }
    wall.appendChild(row);
  });
  $('#wall-art').appendChild(wall);

  /* 3. Collections shelf: 8 mood collections with fanned companion sleeves & physical discs */
  const shelfTrack = $('#shelf-track');
  const shelfFrag = document.createDocumentFragment();
  const collectionCards = [];

  C.COLLECTIONS.forEach(col => {
    const items = C.list(col.ids);
    const lead = items[0];
    if (!lead) return;

    const wrap = el('div', null, 'col-card');
    wrap.dataset.tint = col.tint || 'cyan';
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'button');
    wrap.setAttribute('aria-label', `Open ${col.name} collection (${items.length} real releases)`);

    // Two genuine companion album sleeves peeking behind the lead sleeve
    if (items[1]) {
      const b1 = el('div', null, 'col-back b1');
      b1.appendChild(makeCoverImg(items[1], { sizes: '280px', lazy: true }));
      wrap.appendChild(b1);
    }
    if (items[2]) {
      const b2 = el('div', null, 'col-back b2');
      b2.appendChild(makeCoverImg(items[2], { sizes: '280px', lazy: true }));
      wrap.appendChild(b2);
    }

    // Physical CD or grooved vinyl peeking behind the front sleeve
    const disc = makeDisc(col.discType);
    if (col.discType === 'vinyl') {
      disc.querySelector('.lb').style.backgroundImage = `url("${lead.artwork600}")`;
    }
    wrap.appendChild(disc);

    // Lead front square sleeve
    const sleeve = el('div', null, 'cv');
    sleeve.appendChild(makeCoverImg(lead, {
      sizes: '(max-width: 860px) 68vw, 420px',
      lazy: true,
    }));
    sleeve.appendChild(el('div', null, 'col-scrim'));

    const meta = el('div', null, 'col-meta');
    const indiaCount = items.filter(t => t.region === 'India').length;
    const intlCount = items.length - indiaCount;
    const mixLabel = indiaCount && intlCount ? `${items.length} releases · India & Global` : `${items.length} curated releases`;
    meta.append(el('b', col.name), el('span', col.desc), el('small', mixLabel));
    sleeve.appendChild(meta);

    wrap.appendChild(sleeve);

    onActivate(wrap, () =>
      openCatalogModal({
        title: col.name,
        subtitle: `${col.desc} · ${mixLabel}`,
        coverItem: lead,
        discType: col.discType,
        tint: col.tint,
        items,
        searchTerm: col.searchTerm,
      })
    );

    shelfFrag.appendChild(wrap);
    collectionCards.push(wrap);
  });
  shelfTrack.appendChild(shelfFrag);

  /* 4. Discover bento grid with natural All / India / International filtering */
  const albGrid = $('#alb-grid');
  let activeRegion = 'all';
  const genreElements = [];

  const getGenreLead = (genre, region) => {
    const id = region === 'India' ? genre.leadIndia : region === 'International' ? genre.leadIntl : genre.lead;
    return C.get(id) || C.list(genre.ids)[0];
  };

  const getGenreItems = (genre, region) => {
    const all = C.list(genre.ids);
    if (region === 'all') return all;
    const filtered = all.filter(t => t.region === region);
    return filtered.length ? filtered : all;
  };

  const albFrag = document.createDocumentFragment();
  C.GENRES.forEach(genre => {
    const lead = getGenreLead(genre, activeRegion);
    if (!lead) return;

    const fig = el('figure', null, genre.xl ? 'al xl' : 'al');
    fig.dataset.tint = genre.tint || 'cyan';
    fig.tabIndex = 0;
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-label', `Open ${genre.name} releases`);

    const disc = makeDisc(genre.discType);
    const lb = disc.querySelector('.lb');
    if (genre.discType === 'vinyl') {
      lb.style.backgroundImage = `url("${lead.artwork600}")`;
    }
    fig.appendChild(disc);

    const sl = el('div', null, 'sl');
    const img = makeCoverImg(lead, {
      sizes: genre.xl ? '(max-width: 860px) 92vw, 560px' : '(max-width: 860px) 44vw, 280px',
      lazy: true,
    });
    sl.appendChild(img);
    fig.appendChild(sl);

    const cap = el('figcaption');
    const capSub = el('span', `${lead.artist} — ${lead.album}`);
    cap.append(el('b', genre.name), capSub);
    fig.appendChild(cap);

    onActivate(fig, () => {
      const items = getGenreItems(genre, activeRegion);
      const curLead = getGenreLead(genre, activeRegion) || items[0];
      const regionNote = activeRegion === 'all' ? 'India & International' : activeRegion;
      const searchTerm =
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
        searchTerm,
      });
    });

    albFrag.appendChild(fig);
    genreElements.push({ genre, fig, img, lb, capSub });
  });

  const moreCard = el('div', null, 'al tc glass');
  const moreInner = el('div');
  moreInner.append(
    el('h3', 'More ways in'),
    el('p', 'Filter India or International above, or search any artist, album, or film soundtrack in the player below.')
  );
  moreCard.appendChild(moreInner);
  albFrag.appendChild(moreCard);
  albGrid.appendChild(albFrag);

  wireToggleGroup('#region-filter button', btn => {
    activeRegion = btn.dataset.region;
    genreElements.forEach(({ genre, img, lb, capSub }) => {
      const lead = getGenreLead(genre, activeRegion);
      if (!lead) return;
      applyCover(img, lead);
      if (genre.discType === 'vinyl') {
        lb.style.backgroundImage = `url("${lead.artwork600}")`;
      }
      capSub.textContent = `${lead.artist} — ${lead.album}`;
      if (!rm && img.animate) {
        img.animate([{ opacity: 0.4, transform: 'scale(0.98)' }, { opacity: 1, transform: 'none' }], 360);
      }
    });
  });

  /* 5. Back feature cards with genuine verified 1200x1200 covers */
  $$('[data-fc-cover]').forEach(card => {
    const item = C.get(card.dataset.fcCover);
    if (!item) return;
    const img = card.querySelector('.fc-img');
    if (img) {
      img.src = item.artwork1200 || item.artwork600;
      const srcset = P.artworkSrcset(item);
      if (srcset) img.srcset = srcset;
      img.sizes = card.classList.contains('lead')
        ? '(max-width: 860px) 92vw, 720px'
        : '(max-width: 860px) 92vw, 450px';
      img.alt = `${item.album} by ${item.artist}`;
    }
  });

  /* Statement word reveal spans */
  const bp = $('#bigp');
  const words = bp.textContent.trim().split(/\s+/);
  const wordFrag = document.createDocumentFragment();
  words.forEach((w, i) => {
    wordFrag.appendChild(el('span', w, 'w'));
    if (i < words.length - 1) wordFrag.appendChild(document.createTextNode(' '));
  });
  bp.textContent = '';
  bp.appendChild(wordFrag);

  /* Marquee rows */
  $$('.mr').forEach(row => {
    const items = row.dataset.w.split(',');
    const frag = document.createDocumentFragment();
    for (let n = 0; n < 4; n++) {
      for (const label of items) frag.appendChild(el('span', label));
    }
    row.appendChild(frag);
  });

  /* Decorative pass barcode bars */
  const bars = $('.bars');
  const barFrag = document.createDocumentFragment();
  for (let i = 0; i < 46; i++) {
    const bar = el('i');
    bar.style.height = (30 + ((Math.sin(i * 1.7) + Math.sin(i * 0.63 + 1)) * 0.25 + 0.5) * 70) + '%';
    bar.style.setProperty('--d', (i * -0.09) + 's');
    barFrag.appendChild(bar);
  }
  bars.appendChild(barFrag);

  /* Scroll choreography (preserves original Velox motion identity) */
  const G = window.gsap;
  const ST = window.ScrollTrigger;

  if (!G || !ST || rm) {
    heroCards.forEach(c => {
      c.style.transform = `rotate(${c.dataset.r}deg)`;
    });
  }

  if (G && ST) {
    G.registerPlugin(ST);
    const links = $$('.ch a');
    const act = i => links.forEach((a, j) => a.classList.toggle('on', j === i));

    if (!rm) {
      const fan = $('#hero-fan');
      G.set(fan, { transformPerspective: 900 });

      heroCards.forEach((c, i) => {
        G.set(c, { rotation: +c.dataset.r });
        G.from(c, {
          y: 90,
          opacity: 0,
          duration: 1.2,
          ease: 'power3.out',
          delay: 0.15 + i * 0.12,
          onComplete: () => {
            G.to(c, {
              y: 14,
              duration: 3.2 + i * 0.6,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
            });
          },
        });
        G.to(c, {
          yPercent: -10 * (i + 1),
          ease: 'none',
          scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: true },
        });
      });

      G.from('.hero h1 .ln>span', { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.12 });

      G.timeline({
        scrollTrigger: { trigger: '#listen', start: 'top top', end: '+=140%', scrub: 0.6, pin: true, refreshPriority: 3 },
      })
        .fromTo(
          '#listen .art',
          { clipPath: 'inset(24% 34% 24% 34% round 30px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', duration: 1 }
        )
        .to('.w', { opacity: 1, stagger: 0.05, ease: 'none', duration: 0.5 }, 0.25);

      G.to('.wall', {
        yPercent: -6,
        ease: 'none',
        scrollTrigger: { trigger: '#listen', start: 'top bottom', end: '+=240%', scrub: true },
      });

      const getMaxX = () => Math.max(0, shelfTrack.scrollWidth - innerWidth);
      G.to(shelfTrack, {
        x: () => -getMaxX(),
        ease: 'none',
        scrollTrigger: {
          trigger: '#shelf',
          start: 'top top',
          end: () => '+=' + Math.max(1, getMaxX()),
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          refreshPriority: 2,
        },
      });

      const scFrame = $('#vx-showcase .vx-sc-frame');
      if (scFrame) {
        G.from(scFrame, {
          y: 36,
          scale: 0.96,
          opacity: 0,
          duration: 0.95,
          ease: 'power3.out',
          scrollTrigger: { trigger: '#interface', start: 'top 80%', once: true },
        });
        G.from('#vx-showcase .vx-sc-card', {
          y: 20,
          opacity: 0,
          stagger: 0.08,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: { trigger: '#interface', start: 'top 72%', once: true },
        });
      }

      $$('.sec h2').forEach(h =>
        G.from(h, {
          y: 36,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: h, start: 'top 85%', once: true },
        })
      );

      G.from('.al', {
        y: 60,
        opacity: 0,
        stagger: 0.06,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.alb', start: 'top 85%', once: true },
      });

      G.from('.wm', {
        yPercent: 25,
        opacity: 0,
        duration: 1.2,
        ease: 'power4.out',
        scrollTrigger: { trigger: '#launch', start: 'top 60%', once: true },
      });

      G.from('.pass', {
        y: 60,
        rotate: -4,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#launch', start: 'top 55%', once: true },
      });

      if (fine) {
        const lens = $('.lens');
        const hero = $('#top');
        const hx = G.quickTo(lens, 'x', { duration: 0.5, ease: 'power3' });
        const hy = G.quickTo(lens, 'y', { duration: 0.5, ease: 'power3' });
        const rx = G.quickTo(fan, 'rotationX', { duration: 0.8, ease: 'power3' });
        const ry = G.quickTo(fan, 'rotationY', { duration: 0.8, ease: 'power3' });

        hero.addEventListener('pointermove', e => {
          const r = hero.getBoundingClientRect();
          hx(e.clientX - r.left);
          hy(e.clientY - r.top);
          lens.style.opacity = '1';
          ry((e.clientX / innerWidth - 0.5) * 14);
          rx(-(e.clientY / innerHeight - 0.5) * 10);
        }, { passive: true });
        hero.addEventListener('pointerleave', () => {
          lens.style.opacity = '0';
          rx(0);
          ry(0);
        });

        $$('.btn').forEach(b => {
          if (b.disabled) return;
          const mx = G.quickTo(b, 'x', { duration: 0.5, ease: 'power3' });
          const my = G.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
          b.addEventListener('pointermove', e => {
            const r = b.getBoundingClientRect();
            mx((e.clientX - r.left - r.width / 2) * 0.25);
            my((e.clientY - r.top - r.height / 2) * 0.35);
          }, { passive: true });
          b.addEventListener('pointerleave', () => {
            mx(0);
            my(0);
          });
        });
      }
    }

    const chapters = [
      ['listen', 0], ['shelf', 1], ['discover', 1], ['player', 2],
      ['interface', 2], ['features', 3], ['launch', 4],
    ];
    chapters.forEach(([id, i], k, arr) =>
      ST.create({
        trigger: '#' + id,
        start: 'top 55%',
        end: 'max',
        onEnter: () => act(i),
        onEnterBack: () => act(i),
        onLeaveBack: () => act(k ? arr[k - 1][1] : -1),
      })
    );

    const progressBar = $('.bar i');
    ST.create({
      start: 0,
      end: 'max',
      onUpdate: s => { progressBar.style.transform = `scaleX(${s.progress})`; },
    });

    addEventListener('load', () => ST.refresh(), { once: true });
    $$('.faq details').forEach(d => d.addEventListener('toggle', () => ST.refresh()));
  }

  /* Pointer-tracking glass specular highlight & 3D tilt (rAF-throttled) */
  if (fine) {
    let specRaf = 0;
    let specEv = null;
    document.addEventListener('pointermove', e => {
      const g = e.target.closest?.('.glass,.btn');
      if (!g) return;
      specEv = { g, x: e.clientX, y: e.clientY };
      if (!specRaf) {
        specRaf = requestAnimationFrame(() => {
          const { g: node, x, y } = specEv;
          const r = node.getBoundingClientRect();
          node.style.setProperty('--mx', (x - r.left) + 'px');
          node.style.setProperty('--my', (y - r.top) + 'px');
          specRaf = 0;
        });
      }
    }, { passive: true });
  }

  const addTilt = (target, maxDeg) => {
    let rafId = 0;
    let pt = null;
    target.addEventListener('pointermove', e => {
      pt = { x: e.clientX, y: e.clientY };
      target.classList.add('tilting');
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          const r = target.getBoundingClientRect();
          const x = (pt.x - r.left) / r.width;
          const y = (pt.y - r.top) / r.height;
          target.style.transform = `perspective(700px) rotateY(${(x - 0.5) * maxDeg}deg) rotateX(${-(y - 0.5) * maxDeg}deg) scale(1.03)`;
          target.style.setProperty('--gx', x * 100 + '%');
          target.style.setProperty('--gy', y * 100 + '%');
          rafId = 0;
        });
      }
    }, { passive: true });
    target.addEventListener('pointerleave', () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      target.classList.remove('tilting');
      target.style.transform = '';
    });
  };

  if (!rm && fine) {
    collectionCards.forEach(cardEl => {
      const sleeve = cardEl.querySelector('.cv');
      sleeve.classList.add('tilt');
      addTilt(sleeve, 12);
    });
    addTilt($('#pass'), 14);
  }

  /* Pause off-screen CSS ambient animations */
  const ambientIO = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.target.classList.toggle('off', !entry.isIntersecting));
  });
  $$('#top,.mq,#listen,#launch').forEach(node => ambientIO.observe(node));

  /* Keep keyboard-focused shelf card aligned with ScrollTrigger pin */
  const shelf = $('#shelf');
  collectionCards.forEach(cardEl =>
    cardEl.addEventListener('focus', () => {
      const trigger = ST && ST.getAll().find(s => s.pin === shelf);
      if (trigger && cardEl.matches(':focus-visible')) {
        shelf.scrollLeft = 0;
        const targetY = trigger.start + Math.max(0, Math.min(trigger.end - trigger.start, cardEl.offsetLeft - innerWidth / 2 + cardEl.offsetWidth / 2));
        try {
          scrollTo({ top: targetY, behavior: 'instant' });
        } catch {
          scrollTo(0, targetY);
        }
      }
    })
  );

  /* Audio preview player (modular provider + curated real releases + Velox Audio mastering engine) */
  const au = new Audio();
  au.preload = 'none';
  au.setAttribute('playsinline', '');

  const cv = $('#vz');
  const cx = cv.getContext('2d');
  const AC = getComputedStyle(document.documentElement).getPropertyValue('--ac').trim() || '#a9c8ff';
  const card = $('#player .card');
  const mini = $('#mini');
  const dlg = $('#dlg');
  const seekEl = $('#seek');
  const volEl = $('#vol');
  const msgEl = $('#msg');
  const dmsgEl = $('#dm');
  const dmoreBtn = $('#dmore');
  const playerDisc = $('#player-disc');
  const playerLb = $('#player-lb');
  const artImg = $('#art-img');
  const dlgDisc = $('#dlg-disc');
  const dlgLb = $('#dlg-lb');
  const dartImg = $('#dart-img');

  const AUDIO_PROFILES = {
    studio: { trim: 0.84, hpf: 26, low: 1.2, lowFreq: 75, mid: 0.6, air: 1.4, airFreq: 10500, limit: true },
    warm: { trim: 0.82, hpf: 24, low: 2.2, lowFreq: 90, mid: -0.4, air: 0.4, airFreq: 10000, limit: true },
    direct: { trim: 1.0, hpf: 10, low: 0, lowFreq: 75, mid: 0, air: 0, airFreq: 10500, limit: false },
  };

  let ac;
  let sourceNode;
  let trimGain;
  let subsonicHPF;
  let lowShelf;
  let midPresence;
  let airShelf;
  let limiter;
  let fadeGain;
  let masterGain;
  let an;
  let freqData;
  let logBins = [];
  let pauseTimer = 0;
  let activeAudioMode = 'studio';
  let list = [];
  let idx = -1;
  let noViz = false;
  let raf = 0;
  let inView = false;
  let seeking = false;
  let hasPlayed = false;
  let activeDiscStyle = 'cd';
  let activeModalSearchTerm = '';

  const perceptualGain = raw => {
    const v = Math.max(0, Math.min(1, raw));
    return v === 0 ? 0 : Math.pow(v, 1.6);
  };
  au.volume = perceptualGain(Number(volEl.value) / 100);

  const fmt = s => (Number.isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00');
  const reportErr = text => {
    msgEl.textContent = text;
    if (dlg.open) dmsgEl.textContent = text;
  };

  function applyDiscStyle(discEl, type) {
    discEl.classList.toggle('disc-cd', type !== 'vinyl');
    discEl.classList.toggle('disc-vinyl', type === 'vinyl');
  }

  wireToggleGroup('#disc-mode .chip', btn => {
    activeDiscStyle = btn.dataset.disc;
    applyDiscStyle(playerDisc, activeDiscStyle);
  });

  function renderRows(ul, items) {
    const frag = document.createDocumentFragment();
    items.forEach((s, i) => {
      const li = el('li');
      const btn = el('button', null, 'row');
      btn.type = 'button';
      const meta = el('span');
      const thumb = el(s.artwork600 ? 'img' : 'i');
      if (s.artwork600) {
        thumb.src = s.artwork600;
        thumb.alt = '';
        thumb.loading = 'lazy';
        thumb.decoding = 'async';
        thumb.width = thumb.height = 50;
      }
      meta.append(el('b', s.title), el('small', formatSub(s)));
      const tagLine = formatTags(s);
      if (tagLine) meta.append(el('em', tagLine));
      btn.append(thumb, meta);
      const playItem = () => {
        list = items;
        load(i);
      };
      btn.addEventListener('click', playItem);
      li.appendChild(btn);
      const brandBtn = el('button', 'Velox Music', 'row-src');
      brandBtn.type = 'button';
      brandBtn.setAttribute('aria-label', `Play ${s.title} on Velox Music`);
      brandBtn.addEventListener('click', playItem);
      li.appendChild(brandBtn);
      frag.appendChild(li);
    });
    ul.textContent = '';
    ul.appendChild(frag);
  }

  async function search(term, ul, msg) {
    if (ul._ctrl) ul._ctrl.abort();
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    ul._ctrl = ctrl;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 8000) : 0;
    const provider = P.get();

    msg.textContent = 'Searching…';
    ul.textContent = '';
    ul.setAttribute('aria-busy', 'true');

    try {
      const results = await provider.search(term, ctrl ? { signal: ctrl.signal } : {});
      if (ul._ctrl !== ctrl) return;
      msg.textContent = results.length
        ? `${results.length} real releases with 30-second previews.`
        : 'No songs found. Try another title, artist or album.';
      renderRows(ul, results);
    } catch {
      if (ul._ctrl !== ctrl) return;
      const needle = term.toLowerCase();
      const local = C.TRACKS.filter(t =>
        [t.title, t.artist, t.album, t.genre, t.language, t.region].join(' ').toLowerCase().includes(needle)
      );
      if (local.length) {
        msg.textContent = `Live iTunes search is temporarily busy — showing ${local.length} matching curated release${local.length === 1 ? '' : 's'}.`;
        renderRows(ul, local);
      } else {
        msg.textContent = 'Couldn’t reach the music catalogue right now. Try again shortly, or explore the curated collections.';
      }
    } finally {
      clearTimeout(timer);
      if (ul._ctrl === ctrl) {
        ul._ctrl = null;
        ul.removeAttribute('aria-busy');
      }
    }
  }

  function openCatalogModal({ title, subtitle, coverItem, discType, tint, items, searchTerm }) {
    $('#dt').textContent = title;
    $('#dsub').textContent = subtitle || '';
    dmsgEl.textContent = `${items.length} curated releases · click any track to stream a 30-second preview.`;
    activeModalSearchTerm = searchTerm || title;
    dmoreBtn.hidden = !activeModalSearchTerm;

    $('#dlg-deck').dataset.tint = tint || 'cyan';
    applyDiscStyle(dlgDisc, discType || 'cd');
    if (coverItem && coverItem.artwork600) {
      dartImg.src = coverItem.artwork1200 || coverItem.artwork600;
      dartImg.srcset = P.artworkSrcset(coverItem);
      dartImg.sizes = '(max-width: 520px) 96px, 150px';
      dartImg.alt = `${coverItem.album} by ${coverItem.artist}`;
      dlgLb.style.backgroundImage = `url("${coverItem.artwork600}")`;
    }

    renderRows($('#dres'), items);
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  }

  dmoreBtn.addEventListener('click', () => {
    if (activeModalSearchTerm) {
      search(activeModalSearchTerm, $('#dres'), dmsgEl);
    }
  });

  function ensureAudioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!ac && AudioCtx) {
      try {
        ac = new AudioCtx({ latencyHint: 'playback' });
      } catch {
        ac = new AudioCtx();
      }
    }
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
  }

  function applyAudioProfile(mode) {
    activeAudioMode = AUDIO_PROFILES[mode] ? mode : 'studio';
    const p = AUDIO_PROFILES[activeAudioMode];
    if (!ac || !sourceNode || !fadeGain) return;

    const t = ac.currentTime;
    trimGain.gain.setTargetAtTime(p.trim, t, 0.02);
    subsonicHPF.frequency.setTargetAtTime(p.hpf, t, 0.02);
    lowShelf.frequency.setTargetAtTime(p.lowFreq, t, 0.02);
    lowShelf.gain.setTargetAtTime(p.low, t, 0.025);
    midPresence.gain.setTargetAtTime(p.mid, t, 0.025);
    airShelf.frequency.setTargetAtTime(p.airFreq, t, 0.02);
    airShelf.gain.setTargetAtTime(p.air, t, 0.025);

    try {
      sourceNode.disconnect();
      if (p.limit) {
        sourceNode.connect(trimGain);
      } else {
        sourceNode.connect(fadeGain);
      }
    } catch {}
  }

  function syncVolume(smooth = true) {
    const gain = perceptualGain(Number(volEl.value) / 100);
    if (masterGain && ac && !noViz) {
      au.volume = 1.0;
      if (smooth) {
        masterGain.gain.setTargetAtTime(gain, ac.currentTime, 0.018);
      } else {
        masterGain.gain.setValueAtTime(gain, ac.currentTime);
      }
    } else {
      au.volume = gain;
    }
  }

  function buildLogBins(binCount, bars = 48) {
    const maxBin = Math.min(210, binCount - 1);
    const arr = [];
    for (let i = 0; i < bars; i++) {
      const start = Math.floor(Math.pow(maxBin, i / bars));
      const end = Math.max(start + 1, Math.floor(Math.pow(maxBin, (i + 1) / bars)));
      arr.push([Math.max(1, start), Math.min(binCount - 1, end)]);
    }
    return arr;
  }

  function wireAnalyser() {
    if (an || noViz || !ac) return;
    try {
      sourceNode = ac.createMediaElementSource(au);
      trimGain = ac.createGain();
      subsonicHPF = ac.createBiquadFilter();
      subsonicHPF.type = 'highpass';
      subsonicHPF.Q.value = 0.707;
      lowShelf = ac.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      midPresence = ac.createBiquadFilter();
      midPresence.type = 'peaking';
      midPresence.frequency.value = 2400;
      midPresence.Q.value = 0.8;
      airShelf = ac.createBiquadFilter();
      airShelf.type = 'highshelf';

      limiter = ac.createDynamicsCompressor();
      limiter.threshold.value = -2.0;
      limiter.knee.value = 6;
      limiter.ratio.value = 4;
      limiter.attack.value = 0.008;
      limiter.release.value = 0.16;

      fadeGain = ac.createGain();
      fadeGain.gain.value = 1;
      masterGain = ac.createGain();

      an = ac.createAnalyser();
      an.fftSize = 512;
      an.smoothingTimeConstant = 0.82;
      freqData = new Uint8Array(an.frequencyBinCount);
      logBins = buildLogBins(freqData.length, 48);

      trimGain.connect(subsonicHPF);
      subsonicHPF.connect(lowShelf);
      lowShelf.connect(midPresence);
      midPresence.connect(airShelf);
      airShelf.connect(limiter);
      limiter.connect(fadeGain);
      fadeGain.connect(masterGain);
      masterGain.connect(an);
      an.connect(ac.destination);

      applyAudioProfile(activeAudioMode);
      syncVolume(false);
    } catch {
      an = null;
      sourceNode = null;
      masterGain = null;
      fadeGain = null;
      noViz = true;
      syncVolume(false);
    }
  }

  wireToggleGroup('#audio-mode .chip', btn => applyAudioProfile(btn.dataset.mode));

  const safePlay = () => {
    clearTimeout(pauseTimer);
    if (fadeGain && ac) {
      const t = ac.currentTime;
      fadeGain.gain.cancelScheduledValues(t);
      fadeGain.gain.setValueAtTime(Math.max(0.0001, fadeGain.gain.value), t);
      fadeGain.gain.exponentialRampToValueAtTime(1.0, t + 0.028);
    }
    const p = au.play();
    if (p) {
      p.catch(err => {
        if (err && err.name !== 'AbortError' && err.name !== 'NotAllowedError') {
          reportErr('That track couldn’t be played. Try another.');
        }
      });
    }
  };

  const smoothPause = () => {
    clearTimeout(pauseTimer);
    if (fadeGain && ac && !au.paused) {
      const t = ac.currentTime;
      fadeGain.gain.cancelScheduledValues(t);
      fadeGain.gain.setTargetAtTime(0.0001, t, 0.008);
      pauseTimer = setTimeout(() => {
        au.pause();
        if (fadeGain && ac) fadeGain.gain.setValueAtTime(1.0, ac.currentTime);
      }, 34);
    } else {
      au.pause();
    }
  };

  function setPlayerVisuals(track, animate = true) {
    if (track && track.artwork600) {
      artImg.src = track.artwork1200 || track.artwork600;
      artImg.srcset = P.artworkSrcset(track);
      artImg.sizes = '(max-width: 860px) 82vw, 440px';
      artImg.alt = `${track.album} by ${track.artist}`;
      playerLb.style.backgroundImage = `url("${track.artwork600}")`;
      $('#mi').src = track.artwork600;
      $('#mi').alt = `${track.album} by ${track.artist}`;
    } else {
      artImg.removeAttribute('src');
      artImg.removeAttribute('srcset');
      artImg.alt = '';
      playerLb.style.backgroundImage = '';
      $('#mi').removeAttribute('src');
    }
    if (animate && !rm && artImg.animate) {
      artImg.animate([{ opacity: 0.3, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], 420);
    }
  }

  function displayTrackMeta(s) {
    $('#tt').textContent = $('#mt').textContent = s.title;
    $('#ta').textContent = [s.artist, s.album].filter(Boolean).join(' — ');
    $('#ma').textContent = ['Velox Music', s.artist, s.year].filter(Boolean).join(' · ');
    const details = [s.year, s.genre, s.language, s.region, s.availability].filter(Boolean).join(' · ');
    const tmeta = $('#tmeta');
    tmeta.hidden = !details;
    tmeta.textContent = details;

    $('#kind').textContent = '30-second preview, not the full song';
  }

  function load(i, autoplay = true) {
    if (!list.length) return;
    idx = (i + list.length) % list.length;
    const s = list[idx];

    displayTrackMeta(s);
    setPlayerVisuals(s, autoplay);

    if (autoplay) {
      hasPlayed = true;
      ensureAudioContext();
      if (!noViz) au.crossOrigin = 'anonymous';
      else au.removeAttribute('crossorigin');
      au.src = s.previewUrl;
      safePlay();
    } else {
      au.pause();
      au.removeAttribute('src');
      au.load();
    }
    sync();
  }

  au.onerror = () => {
    const s = list[idx];
    if (!s) return;
    if (au.crossOrigin && !an) {
      noViz = true;
      au.removeAttribute('crossorigin');
      syncVolume(false);
      au.src = s.previewUrl;
      safePlay();
    } else {
      reportErr('That track couldn’t be played. Try another.');
    }
  };

  function draw() {
    const w = cv.width;
    const h = cv.height;
    if (!w || !h || !cx) return;

    const dpr = devicePixelRatio || 1;
    const n = 48;
    const bw = w / n;
    const gap = Math.min(4 * dpr, bw * 0.3);
    const active = !au.paused && Boolean(an) && inView && !document.hidden;

    cx.clearRect(0, 0, w, h);
    if (active) {
      an.getByteFrequencyData(freqData);
      let sum = 0;
      for (let i = 1; i <= 5; i++) sum += freqData[i];
      card.style.setProperty('--beat', (sum / 1275).toFixed(3));
    } else {
      card.style.setProperty('--beat', '0');
    }

    cx.fillStyle = AC;
    cx.globalAlpha = active ? 1 : 0.45;
    for (let i = 0; i < n; i++) {
      let v;
      if (active && logBins.length) {
        const [a, b] = logBins[i];
        let peak = 0;
        for (let k = a; k < b; k++) {
          if (freqData[k] > peak) peak = freqData[k];
        }
        v = peak / 255;
      } else {
        v = 0.07 + 0.04 * Math.sin(i / 2.5);
      }
      const bh = Math.max(4 * dpr, v * h);
      cx.fillRect(i * bw + gap / 2, h - bh, Math.max(1, bw - gap), bh);
    }

    raf = active && !rm ? requestAnimationFrame(draw) : 0;
  }

  function sync() {
    const playing = !au.paused;
    $('#pb').textContent = $('#mp').textContent = playing ? 'Pause' : 'Play';
    $$('#player .deck,#dlg .deck').forEach(d => d.classList.toggle('spin', playing));
    mini.hidden = !hasPlayed || idx < 0 || inView;
    document.body.classList.toggle('has-mini', !mini.hidden);
    cancelAnimationFrame(raf);
    draw();
  }

  au.onplay = au.onpause = sync;
  au.onplaying = () => {
    wireAnalyser();
    sync();
  };
  au.onended = () => (idx < list.length - 1 ? load(idx + 1) : sync());
  au.ontimeupdate = au.onloadedmetadata = () => {
    $('#cur').textContent = fmt(au.currentTime);
    $('#dur').textContent = fmt(au.duration);
    if (!seeking) seekEl.value = au.duration ? (au.currentTime / au.duration) * 1000 : 0;
  };

  seekEl.addEventListener('pointerdown', () => { seeking = true; });
  ['pointerup', 'pointercancel', 'blur'].forEach(ev => seekEl.addEventListener(ev, () => { seeking = false; }));
  seekEl.addEventListener('input', e => {
    if (au.duration) au.currentTime = (e.target.value / 1000) * au.duration;
  });
  volEl.addEventListener('input', () => syncVolume(true));

  const togglePlay = () => {
    if (idx < 0) {
      $('#q').focus();
      return;
    }
    if (!au.getAttribute('src')) {
      load(idx, true);
      return;
    }
    hasPlayed = true;
    ensureAudioContext();
    au.paused ? safePlay() : smoothPause();
  };
  $('#pb').addEventListener('click', togglePlay);
  $('#mp').addEventListener('click', togglePlay);
  $('#prev').addEventListener('click', () => { if (idx >= 0) load(idx - 1); });
  $('#next').addEventListener('click', () => { if (idx >= 0) load(idx + 1); });
  $('#mn').addEventListener('click', () => { if (idx >= 0) load(idx + 1); });

  $('#sform').addEventListener('submit', e => {
    e.preventDefault();
    const term = $('#q').value.trim();
    if (term) search(term, $('#res'), msgEl);
  });

  /* Track player visibility to toggle mini player & pause canvas */
  new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    sync();
  }).observe($('#player'));

  /* Seed initial real queue visually (no autoplay!) with balanced Indian & global showcase */
  const initialQueue = C.list(['rockstar', 'afterhours', 'gkmc', 'ram', 'goat', 'sos', 'interstellar', 'coldmess']);
  if (initialQueue.length) {
    list = initialQueue;
    renderRows($('#res'), initialQueue);
    msgEl.textContent = 'Featured mix loaded — press Play for a 30-second preview, or search any song.';
    load(0, false);
  }

  /* Modal close controls */
  $('#dx').addEventListener('click', () => dlg.close());
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dlg.addEventListener('click', event => {
      if (event.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      const inside =
        r.top <= event.clientY &&
        event.clientY <= r.top + r.height &&
        r.left <= event.clientX &&
        event.clientX <= r.left + r.width;
      if (!inside) dlg.close();
    });
  }

  /* Canvas sizing (skips redundant clears) */
  function sizeCanvas() {
    const dpr = devicePixelRatio || 1;
    const r = cv.getBoundingClientRect();
    const nextW = Math.round(r.width * dpr);
    const nextH = Math.round(r.height * dpr);
    if (nextW && nextH && (cv.width !== nextW || cv.height !== nextH)) {
      cv.width = nextW;
      cv.height = nextH;
    }
    draw();
  }

  addEventListener('resize', sizeCanvas, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      au.pause();
      cancelAnimationFrame(raf);
      raf = 0;
    } else {
      sync();
    }
  });

  sizeCanvas();
})();
