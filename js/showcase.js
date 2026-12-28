/* Isolated interactive Velox Liquid Glass interface showcase (#interface).
 * NOTE: The bottom music player bar is purely decorative — zero audio playback APIs are used here.
 */
(() => {
  'use strict';

  const root = document.getElementById('vx-showcase');
  if (!root) return;

  const TRACKS = [
    {"id":"sos","title":"Snooze","artist":"SZA","album":"SOS","year":"2022","genre":"R&B","language":"English","region":"International","collection":"Late Night R&B","duration":"3:22","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/62/93/13/6293132e-20ff-67ab-3d1f-96bb6797a6ba/196589564955.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/62/93/13/6293132e-20ff-67ab-3d1f-96bb6797a6ba/196589564955.jpg/1200x1200bb.webp","featured":true,"pos":"50% 50%"},
    {"id":"afterhours","title":"Blinding Lights","artist":"The Weeknd","album":"After Hours (Deluxe)","year":"2019","genre":"Pop / Synth","language":"English","region":"International","collection":"Global Pop","duration":"3:20","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/9a/a1/6b/9aa16bf2-4518-6760-88d3-5e6b6d3d2bc1/20UMGIM21166.rgb.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/9a/a1/6b/9aa16bf2-4518-6760-88d3-5e6b6d3d2bc1/20UMGIM21166.rgb.jpg/1200x1200bb.webp","featured":true,"pos":"50% 35%"},
    {"id":"kesariya","title":"Kesariya","artist":"Arijit Singh","album":"Kesariya (From \"Brahmastra\") - Single","year":"2022","genre":"Bollywood","language":"Hindi","region":"India","collection":"Bollywood Romance","duration":"4:28","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/9f/13/ca/9f13ca3b-e533-03e0-f19a-f0aaa774581d/196589311191.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/9f/13/ca/9f13ca3b-e533-03e0-f19a-f0aaa774581d/196589311191.jpg/1200x1200bb.webp","featured":true,"pos":"50% 42%"},
    {"id":"husn","title":"Husn","artist":"Anuv Jain","album":"Husn - Single","year":"2023","genre":"Indian Indie","language":"Hindi","region":"India","collection":"Indian Indie","duration":"3:38","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/b6/3d/12/b63d1218-7bc1-f4f2-5fdd-5d1909abda1c/23UM1IM56437.rgb.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/b6/3d/12/b63d1218-7bc1-f4f2-5fdd-5d1909abda1c/23UM1IM56437.rgb.jpg/1200x1200bb.webp","featured":true,"pos":"50% 42%"},
    {"id":"tamasha","title":"Agar Tum Saath Ho","artist":"Alka Yagnik & Arijit Singh","album":"Tamasha (Original Motion Picture Soundtrack)","year":"2015","genre":"Bollywood","language":"Hindi","region":"India","collection":"Bollywood Romance","duration":"5:41","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/cb/ac/67/cbac673a-9213-7118-bb4e-2440273afb03/8902894357470_cover.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/cb/ac/67/cbac673a-9213-7118-bb4e-2440273afb03/8902894357470_cover.jpg/1200x1200bb.webp","featured":false,"pos":"50% 50%"},
    {"id":"interstellar","title":"Cornfield Chase","artist":"Hans Zimmer","album":"Interstellar (Original Motion Picture Soundtrack) [Expanded Edition]","year":"2014","genre":"Soundtrack","language":"Instrumental","region":"International","collection":"Film Scores","duration":"2:07","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/f4/5b/73/f45b735a-8d7a-9713-b217-0f8e1593c28b/794043201943.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/f4/5b/73/f45b735a-8d7a-9713-b217-0f8e1593c28b/794043201943.jpg/1200x1200bb.webp","featured":false,"pos":"50% 50%"},
    {"id":"chuttamalle","title":"Chuttamalle","artist":"Shilpa Rao","album":"Chuttamalle (From \"Devara Part 1\") - Single","year":"2024","genre":"Tollywood","language":"Telugu","region":"India","collection":"South Hits","duration":"3:42","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/86/7c/53/867c53cc-4efe-faef-a20e-8d9c896053db/8903431011411_cover.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/86/7c/53/867c53cc-4efe-faef-a20e-8d9c896053db/8903431011411_cover.jpg/1200x1200bb.webp","featured":false,"pos":"50% 50%"},
    {"id":"diewithasmile","title":"Die With a Smile","artist":"Lady Gaga & Bruno Mars","album":"Die With A Smile - Single","year":"2024","genre":"Pop","language":"English","region":"International","collection":"Global Pop","duration":"4:12","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/11/ae/f2/11aef294-f57c-bab9-c9fc-529162984e62/24UMGIM85348.rgb.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/11/ae/f2/11aef294-f57c-bab9-c9fc-529162984e62/24UMGIM85348.rgb.jpg/1200x1200bb.webp","featured":false,"pos":"50% 50%"},
    {"id":"rrr","title":"Naatu Naatu","artist":"Rahul Sipligunj & Kaala Bhairava","album":"Naatu Naatu (From \"RRR\") - Single","year":"2021","genre":"Tollywood","language":"Telugu","region":"India","collection":"South Hits","duration":"3:34","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/dd/39/14/dd3914e5-a2f3-b355-51f3-9a1f0e3ca246/8903431853592_cover.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/dd/39/14/dd3914e5-a2f3-b355-51f3-9a1f0e3ca246/8903431853592_cover.jpg/1200x1200bb.webp","featured":false,"pos":"50% 50%"},
    {"id":"borntoshine","title":"Born to Shine","artist":"Diljit Dosanjh","album":"G.O.A.T.","year":"2020","genre":"Punjabi","language":"Punjabi","region":"India","collection":"Punjabi Energy","duration":"3:33","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/d2/89/ac/d289ac98-749e-3822-6b6e-b06aa4815715/859740651597_cover.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/d2/89/ac/d289ac98-749e-3822-6b6e-b06aa4815715/859740651597_cover.jpg/1200x1200bb.webp","featured":false,"pos":"50% 50%"},
    {"id":"hmhas","title":"Birds of a Feather","artist":"Billie Eilish","album":"HIT ME HARD AND SOFT","year":"2024","genre":"Pop","language":"English","region":"International","collection":"Global Pop","duration":"3:30","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/92/9f/69/929f69f1-9977-3a44-d674-11f70c852d1b/24UMGIM36186.rgb.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/92/9f/69/929f69f1-9977-3a44-d674-11f70c852d1b/24UMGIM36186.rgb.jpg/1200x1200bb.webp","featured":false,"pos":"50% 50%"},
    {"id":"shallow","title":"Shallow","artist":"Lady Gaga & Bradley Cooper","album":"A Star Is Born Soundtrack","year":"2018","genre":"Soundtrack","language":"English","region":"International","collection":"Film Scores","duration":"3:36","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/b1/9f/ef/b19fef51-79de-a940-e8ab-9e4e07b04d96/18UMGIM53752.rgb.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/b1/9f/ef/b19fef51-79de-a940-e8ab-9e4e07b04d96/18UMGIM53752.rgb.jpg/1200x1200bb.webp","featured":false,"pos":"50% 50%"},
    {"id":"ala","title":"Buttabomma","artist":"Armaan Malik","album":"Buttabomma (From \"Ala Vaikunthapurramuloo\") - Single","year":"2019","genre":"Tollywood","language":"Telugu","region":"India","collection":"South Hits","duration":"3:18","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/19/58/9e/19589e6d-bec0-b613-326c-dc7b72cb8f64/cover.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/19/58/9e/19589e6d-bec0-b613-326c-dc7b72cb8f64/cover.jpg/1200x1200bb.webp","featured":false,"pos":"50% 50%"},
    {"id":"aashiqui2","title":"Tum Hi Ho","artist":"Arijit Singh","album":"Aashiqui 2 (Original Motion Picture Soundtrack)","year":"2013","genre":"Bollywood","language":"Hindi","region":"India","collection":"Bollywood Romance","duration":"4:22","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/bb/23/ee/bb23eeed-0c35-4f1d-2b11-485622777ae4/8902894353007_cover.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/bb/23/ee/bb23eeed-0c35-4f1d-2b11-485622777ae4/8902894353007_cover.jpg/1200x1200bb.webp","featured":false,"pos":"50% 50%"},
    {"id":"jhol","title":"Jhol","artist":"Maanu & Annural Khalid","album":"Jhol - Single","year":"2024","genre":"Indie","language":"Urdu / Punjabi","region":"South Asia","collection":"Indian Indie","duration":"4:26","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/69/03/bc/6903bc23-ed74-eed5-e6e1-b472cd26a4c8/085365403741.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/69/03/bc/6903bc23-ed74-eed5-e6e1-b472cd26a4c8/085365403741.jpg/1200x1200bb.webp","featured":false,"pos":"50% 50%"},
    {"id":"apt","title":"APT.","artist":"ROSÉ & Bruno Mars","album":"APT. - Single","year":"2024","genre":"Pop","language":"English / Korean","region":"International","collection":"Global Pop","duration":"2:50","artwork600":"https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/2d/1a/7d/2d1a7d91-587e-0ceb-d434-327bd66d9e86/075679628312.jpg/600x600bb.webp","artwork1200":"https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/2d/1a/7d/2d1a7d91-587e-0ceb-d434-327bd66d9e86/075679628312.jpg/1200x1200bb.webp","featured":false,"pos":"50% 50%"}
  ];

  const BY_ID = Object.fromEntries(TRACKS.map(t => [t.id, t]));
  const FEATURED_IDS = ['sos', 'afterhours', 'kesariya', 'husn'];
  const DEFAULT_QUEUE = ['tamasha', 'interstellar', 'chuttamalle', 'diewithasmile', 'rrr'];
  const FAV_KEY = 'velox_sc_favs_v1';

  const ICONS = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1z"/></svg>',
    discover: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9"/></svg>',
    collections: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    library: '<svg viewBox="0 0 24 24"><path d="M4 19V5M9 19V5M14 5l6 14"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.5-9A5.4 5.4 0 0 1 12 6.8a5.4 5.4 0 0 1 9.5 4.7c-2 4.4-9.5 9-9.5 9z"/></svg>',
    expand: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M15 18 9 12l6-6"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
    queue: '<svg viewBox="0 0 24 24"><path d="M3 6h14M3 12h14M3 18h10M19 14v6M16 17h6"/></svg>',
    dots: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.4" fill="currentColor" stroke="none"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>',
    skipPrev: '<svg viewBox="0 0 24 24"><path d="M19 20 9 12l10-8v16zM5 19V5"/></svg>',
    skipNext: '<svg viewBox="0 0 24 24"><path d="m5 4 10 8-10 8V4zM19 5v14"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    repeat: '<svg viewBox="0 0 24 24"><path d="m17 1 4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    vol: '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.8 5.5a9.5 9.5 0 0 1 0 13"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  };

  const VINYL_LOGO = `<svg viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <radialGradient id="vxDisc" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#dfe5f2"/><stop offset="16%" stop-color="#b6bfd0"/>
        <stop offset="22%" stop-color="#141923"/><stop offset="56%" stop-color="#232a3a"/>
        <stop offset="100%" stop-color="#0b0f18"/>
      </radialGradient>
    </defs>
    <circle cx="32" cy="32" r="29" fill="url(#vxDisc)"/>
    <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="1"/>
    <circle cx="32" cy="32" r="19" fill="none" stroke="rgba(255,255,255,.10)" stroke-width="1"/>
    <path d="M14 20 A22 22 0 0 1 28 11" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3" stroke-linecap="round"/>
    <path d="M50 44 A22 22 0 0 1 36 53" fill="none" stroke="rgba(255,255,255,.26)" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="32" cy="32" r="10.5" fill="#d4dbe8"/>
    <circle cx="32" cy="32" r="3" fill="#121722"/>
  </svg>`;

  const loadFavs = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
      return new Set(Array.isArray(saved) ? saved.filter(id => BY_ID[id]) : []);
    } catch {
      return new Set();
    }
  };
  const saveFavs = set => {
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...set])); } catch {}
  };

  let activeTab = 'home';
  let activeCardIdx = 0;
  let activeCollection = null;
  let searchOpen = false;
  let searchQuery = '';
  let queueIds = [...DEFAULT_QUEUE];
  let openMenuIdx = -1;
  let dockTrackId = 'borntoshine';
  let modalTrackId = null;
  let lastFocus = null;
  const favs = loadFavs();

  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = s => String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  const waveBars = Array.from({ length: 52 }, (_, i) => {
    const h = Math.round(18 + Math.abs(Math.sin(i * 0.62) * Math.cos(i * 0.23) + Math.sin(i * 1.35) * 0.35) * 68);
    return `<i class="${i < 11 ? 'on' : ''}" style="--wh:${Math.min(96, h)}%"></i>`;
  }).join('');

  /* Build static shell once; update dynamic regions cleanly */
  root.innerHTML = `
    <div class="vx-sc-frame">
      <div class="vx-sc-shell" id="vx-sc-shell">
        <header class="vx-sc-nav">
          <button type="button" class="vx-sc-brand" data-tab="home" aria-label="Velox home">
            <span class="vx-sc-logo">${VINYL_LOGO}</span>
            <span class="vx-sc-word">Velox</span>
          </button>
          <nav class="vx-sc-tabs" aria-label="Velox interface navigation">
            <button type="button" class="vx-sc-tab on" data-tab="home" aria-current="page">${ICONS.home}<span>Home</span></button>
            <button type="button" class="vx-sc-tab" data-tab="discover">${ICONS.discover}<span>Discover</span></button>
            <button type="button" class="vx-sc-tab" data-tab="collections">${ICONS.collections}<span>Collections</span></button>
            <button type="button" class="vx-sc-tab" data-tab="library">${ICONS.library}<span>Library</span></button>
          </nav>
          <div class="vx-sc-actions">
            <button type="button" class="vx-sc-iconbtn" id="vx-sc-sbtn" aria-label="Search songs" aria-expanded="false">${ICONS.search}</button>
            <img class="vx-sc-avatar" src="assets/showcase/profile.jpg" alt="Profile" width="40" height="40" loading="lazy" decoding="async">
          </div>
        </header>

        <div class="vx-sc-search" id="vx-sc-search" hidden>
          ${ICONS.search}
          <input id="vx-sc-q" type="search" placeholder="Search by song, artist, or genre..." autocomplete="off" aria-label="Filter songs inside Velox preview">
          <button type="button" class="vx-sc-clear" id="vx-sc-clear">Clear</button>
        </div>

        <div class="vx-sc-body">
          <div class="vx-sc-main" id="vx-sc-main"></div>
          <aside class="vx-sc-queue" aria-label="Up next queue">
            <div class="vx-sc-qhead">
              <h4>Up next</h4>
              <button type="button" class="vx-sc-qreset" id="vx-sc-qreset" title="Reset queue" aria-label="Reset Up next queue">${ICONS.queue}</button>
            </div>
            <ul class="vx-sc-qlist" id="vx-sc-qlist"></ul>
          </aside>
        </div>

        <!-- Strictly visual/decorative bottom player bar (inactive controls) -->
        <div class="vx-sc-dock" role="region" aria-label="Decorative Velox player bar preview (visual only)">
          <div class="vx-sc-dock-info">
            <img id="vx-sc-dart" src="${BY_ID[dockTrackId].artwork600}" alt="" width="48" height="48" loading="lazy" decoding="async">
            <div><b id="vx-sc-dtitle">${esc(BY_ID[dockTrackId].title)}</b><small id="vx-sc-dartist">${esc(BY_ID[dockTrackId].artist)}</small></div>
            <span class="vx-sc-dock-heart" id="vx-sc-dheart" aria-hidden="true">${ICONS.heart}</span>
          </div>
          <div class="vx-sc-dock-ctrls" aria-hidden="true">
            <button type="button" class="vx-sc-dctl" tabindex="-1" disabled>${ICONS.shuffle}</button>
            <button type="button" class="vx-sc-dctl fill" tabindex="-1" disabled>${ICONS.skipPrev}</button>
            <button type="button" class="vx-sc-dctl play" tabindex="-1" disabled>${ICONS.play}</button>
            <button type="button" class="vx-sc-dctl fill" tabindex="-1" disabled>${ICONS.skipNext}</button>
            <button type="button" class="vx-sc-dctl" tabindex="-1" disabled>${ICONS.repeat}</button>
          </div>
          <div class="vx-sc-wave-wrap" aria-hidden="true">
            <span class="vx-sc-time">1:12</span>
            <div class="vx-sc-wave">${waveBars}</div>
            <span class="vx-sc-time" id="vx-sc-ddur">${BY_ID[dockTrackId].duration}</span>
          </div>
          <div class="vx-sc-vol" aria-hidden="true">
            ${ICONS.vol}
            <div class="vx-sc-vbar"></div>
            <button type="button" class="vx-sc-dctl" tabindex="-1" disabled>${ICONS.expand}</button>
          </div>
        </div>
      </div>
    </div>

    <div class="vx-sc-modal" id="vx-sc-modal" role="dialog" aria-modal="true" aria-labelledby="vx-sc-mtitle" hidden>
      <div class="vx-sc-mcard" id="vx-sc-mcard"></div>
    </div>
  `;

  const shell = root.querySelector('#vx-sc-shell');
  const mainEl = root.querySelector('#vx-sc-main');
  const qlistEl = root.querySelector('#vx-sc-qlist');
  const searchBar = root.querySelector('#vx-sc-search');
  const searchInput = root.querySelector('#vx-sc-q');
  const searchBtn = root.querySelector('#vx-sc-sbtn');
  const modal = root.querySelector('#vx-sc-modal');
  const modalCard = root.querySelector('#vx-sc-mcard');

  const updateDock = id => {
    const t = BY_ID[id];
    if (!t) return;
    dockTrackId = t.id;
    root.querySelector('#vx-sc-dart').src = t.artwork600;
    root.querySelector('#vx-sc-dtitle').textContent = t.title;
    root.querySelector('#vx-sc-dartist').textContent = t.artist;
    root.querySelector('#vx-sc-ddur').textContent = t.duration;
    root.querySelector('#vx-sc-dheart').classList.toggle('liked', favs.has(t.id));
  };

  const toggleFav = id => {
    if (favs.has(id)) favs.delete(id);
    else favs.add(id);
    saveFavs(favs);
    updateDock(dockTrackId);
    renderMain();
    renderQueue();
    if (modalTrackId === id && !modal.hidden) openModal(id);
  };

  const openModal = id => {
    const t = BY_ID[id];
    if (!t) return;
    if (modal.hidden) lastFocus = document.activeElement;
    modalTrackId = id;
    const isFav = favs.has(id);
    const inQ = queueIds.includes(id);
    modalCard.innerHTML = `
      <button type="button" class="vx-sc-mclose" id="vx-sc-mclose" aria-label="Close details">${ICONS.close}</button>
      <img class="vx-sc-mart" src="${esc(t.artwork1200)}" alt="${esc(t.album)} by ${esc(t.artist)}" width="600" height="600" decoding="async">
      <div class="vx-sc-minfo">
        <span class="vx-sc-mtag">${esc(t.collection)}</span>
        <h4 id="vx-sc-mtitle">${esc(t.title)}</h4>
        <p>${esc(t.artist)}</p>
        <div class="vx-sc-mmeta">
          <span>${esc(t.album)}</span>
          <span>${esc(t.year)}</span>
          <span>${esc(t.genre)}</span>
          <span>${esc(t.language)}</span>
          <span>${esc(t.duration)}</span>
        </div>
        <div class="vx-sc-mbtns">
          <button type="button" class="vx-sc-mbtn pri" id="vx-sc-mfav">${isFav ? 'Remove favorite' : 'Add to favorites'}</button>
          <button type="button" class="vx-sc-mbtn" id="vx-sc-mqueue">${inQ ? 'In Up next' : 'Add to Up next'}</button>
        </div>
      </div>
    `;
    const closeBtn = modalCard.querySelector('#vx-sc-mclose');
    closeBtn.addEventListener('click', closeModal);
    modalCard.querySelector('#vx-sc-mfav').addEventListener('click', () => toggleFav(id));
    modalCard.querySelector('#vx-sc-mqueue').addEventListener('click', () => {
      if (!queueIds.includes(id)) {
        queueIds.push(id);
        renderQueue();
      }
      openModal(id);
    });
    modal.hidden = false;
    closeBtn.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    modalTrackId = null;
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
      lastFocus = null;
    }
  };

  const renderTileGrid = items => {
    const sc = el('div', 'vx-sc-view-scroll');
    if (!items.length) {
      const emp = el('div', 'vx-sc-empty', `<p>${activeTab === 'library' && !searchQuery ? 'No favorite songs saved yet. Tap the heart icon on any track to build your library.' : 'No songs matched your search.'}</p>`);
      const cta = el('button', 'vx-sc-cta', activeTab === 'library' ? 'Browse Discover' : 'Clear search');
      cta.type = 'button';
      cta.addEventListener('click', () => {
        if (activeTab === 'library' && !searchQuery) setTab('discover');
        else {
          searchQuery = '';
          searchInput.value = '';
          renderMain();
        }
      });
      emp.appendChild(cta);
      sc.appendChild(emp);
      return sc;
    }

    const grid = el('div', 'vx-sc-catalog-grid');
    items.forEach(t => {
      const tile = el('div', 'vx-sc-tile');
      tile.tabIndex = 0;
      tile.setAttribute('role', 'button');
      tile.setAttribute('aria-label', `Select ${t.title} by ${t.artist}`);
      tile.innerHTML = `
        <div class="vx-sc-tile-art">
          <img src="${esc(t.artwork600)}" alt="${esc(t.album)} by ${esc(t.artist)}" width="300" height="300" loading="lazy" decoding="async">
          <button type="button" class="vx-sc-tile-fav${favs.has(t.id) ? ' liked' : ''}" aria-label="${favs.has(t.id) ? 'Remove from favorites' : 'Save to favorites'}">${ICONS.heart}</button>
        </div>
        <b>${esc(t.title)}</b>
        <small>${esc(t.artist)} · ${esc(t.genre)}</small>
      `;
      tile.querySelector('.vx-sc-tile-fav').addEventListener('click', e => {
        e.stopPropagation();
        toggleFav(t.id);
      });
      tile.addEventListener('click', () => {
        updateDock(t.id);
        openModal(t.id);
      });
      tile.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          tile.click();
        }
      });
      grid.appendChild(tile);
    });
    sc.appendChild(grid);
    return sc;
  };

  const renderMain = () => {
    mainEl.textContent = '';

    // Active search overrides tab body cleanly inside the section
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const hits = TRACKS.filter(t => [t.title, t.artist, t.album, t.genre, t.language, t.collection].join(' ').toLowerCase().includes(q));
      const head = el('div', 'vx-sc-head', `<h3>Search results (${hits.length})</h3>`);
      mainEl.append(head, renderTileGrid(hits));
      return;
    }

    if (activeTab === 'home') {
      const head = el('div', 'vx-sc-head', `<h3>Made for you</h3><div class="vx-sc-arrows"><button type="button" class="vx-sc-arrow" id="vx-sc-prev" aria-label="Previous featured track">${ICONS.prev}</button><button type="button" class="vx-sc-arrow" id="vx-sc-next" aria-label="Next featured track">${ICONS.next}</button></div>`);
      mainEl.appendChild(head);

      const cardsWrap = el('div', 'vx-sc-cards');
      const selectFeatured = nextIdx => {
        activeCardIdx = (nextIdx + FEATURED_IDS.length) % FEATURED_IDS.length;
        updateDock(FEATURED_IDS[activeCardIdx]);
        cardsWrap.querySelectorAll('.vx-sc-card').forEach((c, j) => {
          const on = j === activeCardIdx;
          c.classList.toggle('on', on);
          c.setAttribute('aria-expanded', String(on));
        });
      };

      FEATURED_IDS.forEach((id, i) => {
        const t = BY_ID[id];
        const isActive = i === activeCardIdx;
        const card = el('div', 'vx-sc-card' + (isActive ? ' on' : ''));
        card.style.setProperty('--pos', t.pos);
        card.tabIndex = 0;
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `${t.title} by ${t.artist}`);
        card.setAttribute('aria-expanded', String(isActive));
        card.innerHTML = `
          <img src="${esc(t.artwork1200)}" alt="${esc(t.album)} by ${esc(t.artist)}" width="600" height="600" loading="lazy" decoding="async">
          <button type="button" class="vx-sc-card-fav${favs.has(t.id) ? ' liked' : ''}" aria-label="${favs.has(t.id) ? 'Remove from favorites' : 'Save to favorites'}">${ICONS.heart}</button>
          <span class="vx-sc-card-vert">${esc(t.title)}</span>
          <div class="vx-sc-card-meta"><strong>${esc(t.title)}</strong><span>${esc(t.artist)}</span></div>
          <button type="button" class="vx-sc-card-exp" aria-label="View details for ${esc(t.title)}">${ICONS.expand}</button>
        `;

        card.addEventListener('click', () => selectFeatured(i));
        card.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            card.click();
          }
        });
        card.querySelector('.vx-sc-card-fav').addEventListener('click', e => {
          e.stopPropagation();
          toggleFav(t.id);
        });
        card.querySelector('.vx-sc-card-exp').addEventListener('click', e => {
          e.stopPropagation();
          updateDock(t.id);
          openModal(t.id);
        });
        cardsWrap.appendChild(card);
      });

      mainEl.appendChild(cardsWrap);
      head.querySelector('#vx-sc-prev').addEventListener('click', () => selectFeatured(activeCardIdx - 1));
      head.querySelector('#vx-sc-next').addEventListener('click', () => selectFeatured(activeCardIdx + 1));
      return;
    }

    if (activeTab === 'discover') {
      mainEl.append(el('div', 'vx-sc-head', '<h3>Discover all 16 releases</h3>'), renderTileGrid(TRACKS));
      return;
    }

    if (activeTab === 'collections') {
      if (activeCollection) {
        const subset = TRACKS.filter(t => t.collection === activeCollection);
        const head = el('div', 'vx-sc-head', `<h3>${esc(activeCollection)}</h3><button type="button" class="vx-sc-cta" id="vx-sc-cback">All collections</button>`);
        head.querySelector('#vx-sc-cback').addEventListener('click', () => {
          activeCollection = null;
          renderMain();
        });
        mainEl.append(head, renderTileGrid(subset));
        return;
      }
      const names = [...new Set(TRACKS.map(t => t.collection))];
      const sc = el('div', 'vx-sc-view-scroll');
      const grid = el('div', 'vx-sc-col-grid');
      names.forEach(name => {
        const items = TRACKS.filter(t => t.collection === name);
        const imgs = items.slice(0, 4).map(t => `<img src="${esc(t.artwork600)}" alt="" width="200" height="200" loading="lazy" decoding="async">`).join('');
        const btn = el('button', 'vx-sc-col-card', `<div class="vx-sc-col-mosaic">${imgs}</div><b>${esc(name)}</b><span>${items.length} song${items.length === 1 ? '' : 's'}</span>`);
        btn.type = 'button';
        btn.addEventListener('click', () => {
          activeCollection = name;
          renderMain();
        });
        grid.appendChild(btn);
      });
      sc.appendChild(grid);
      mainEl.append(el('div', 'vx-sc-head', '<h3>Collections</h3>'), sc);
      return;
    }

    if (activeTab === 'library') {
      const saved = TRACKS.filter(t => favs.has(t.id));
      mainEl.append(el('div', 'vx-sc-head', `<h3>Your library (${saved.length})</h3>`), renderTileGrid(saved));
    }
  };

  const renderQueue = () => {
    qlistEl.textContent = '';
    if (!queueIds.length) {
      qlistEl.innerHTML = '<li class="vx-sc-empty" style="min-height:160px"><p>Queue is empty.</p><button type="button" class="vx-sc-cta" id="vx-sc-qrefill">Restore 5 tracks</button></li>';
      qlistEl.querySelector('#vx-sc-qrefill').addEventListener('click', () => {
        queueIds = [...DEFAULT_QUEUE];
        renderQueue();
      });
      return;
    }

    queueIds.forEach((id, i) => {
      const t = BY_ID[id];
      if (!t) return;
      const li = el('li', 'vx-sc-qitem' + (dockTrackId === id ? ' current' : ''));
      li.innerHTML = `
        <button type="button" class="vx-sc-qmain" aria-label="Show ${esc(t.title)} by ${esc(t.artist)} in player preview">
          <img src="${esc(t.artwork600)}" alt="" width="48" height="48" loading="lazy" decoding="async">
          <span><b>${esc(t.title)}</b><small>${esc(t.artist)}</small></span>
        </button>
        <button type="button" class="vx-sc-qmore" aria-label="Options for ${esc(t.title)}" aria-expanded="${openMenuIdx === i}">${ICONS.dots}</button>
      `;
      li.querySelector('.vx-sc-qmain').addEventListener('click', () => {
        updateDock(id);
        renderQueue();
      });
      li.querySelector('.vx-sc-qmore').addEventListener('click', e => {
        e.stopPropagation();
        openMenuIdx = openMenuIdx === i ? -1 : i;
        renderQueue();
      });

      if (openMenuIdx === i) {
        const menu = el('div', 'vx-sc-menu');
        menu.setAttribute('role', 'menu');
        const addItem = (label, fn, opts = {}) => {
          const b = el('button', opts.cls || '', label);
          b.type = 'button';
          if (opts.disabled) b.disabled = true;
          b.addEventListener('click', e => {
            e.stopPropagation();
            openMenuIdx = -1;
            fn();
          });
          menu.appendChild(b);
        };
        addItem('Show in player', () => { updateDock(id); renderQueue(); });
        addItem('View details', () => { updateDock(id); openModal(id); });
        addItem(favs.has(id) ? 'Remove favorite' : 'Save favorite', () => toggleFav(id));
        addItem('Move up', () => { [queueIds[i - 1], queueIds[i]] = [queueIds[i], queueIds[i - 1]]; renderQueue(); }, { disabled: i === 0 });
        addItem('Move down', () => { [queueIds[i + 1], queueIds[i]] = [queueIds[i], queueIds[i + 1]]; renderQueue(); }, { disabled: i === queueIds.length - 1 });
        addItem('Remove', () => { queueIds.splice(i, 1); renderQueue(); }, { cls: 'danger' });
        li.appendChild(menu);
      }
      qlistEl.appendChild(li);
    });
  };

  const setTab = tab => {
    activeTab = tab;
    activeCollection = null;
    if (searchQuery) {
      searchQuery = '';
      searchInput.value = '';
    }
    root.querySelectorAll('.vx-sc-tab').forEach(b => {
      const on = b.dataset.tab === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-current', on ? 'page' : 'false');
    });
    renderMain();
  };

  root.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab));
  });

  searchBtn.addEventListener('click', () => {
    searchOpen = !searchOpen;
    searchBar.hidden = !searchOpen;
    searchBtn.classList.toggle('on', searchOpen);
    searchBtn.setAttribute('aria-expanded', String(searchOpen));
    if (searchOpen) searchInput.focus();
  });

  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    renderMain();
  });

  root.querySelector('#vx-sc-clear').addEventListener('click', () => {
    searchQuery = '';
    searchInput.value = '';
    searchOpen = false;
    searchBar.hidden = true;
    searchBtn.classList.remove('on');
    searchBtn.setAttribute('aria-expanded', 'false');
    renderMain();
  });

  root.querySelector('#vx-sc-qreset').addEventListener('click', () => {
    queueIds = [...DEFAULT_QUEUE];
    openMenuIdx = -1;
    renderQueue();
  });

  modal.addEventListener('click', e => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('click', () => {
    if (openMenuIdx !== -1) {
      openMenuIdx = -1;
      renderQueue();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!modal.hidden) closeModal();
      else if (openMenuIdx !== -1) { openMenuIdx = -1; renderQueue(); }
    }
  });

  /* Subtle reflective pointer depth sheen on glass shell */
  if (matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let rId = 0, px = 0, py = 0;
    shell.addEventListener('pointermove', e => {
      px = e.clientX;
      py = e.clientY;
      if (!rId) {
        rId = requestAnimationFrame(() => {
          const r = shell.getBoundingClientRect();
          shell.style.setProperty('--scx', (((px - r.left) / r.width) * 100).toFixed(1) + '%');
          shell.style.setProperty('--scy', (((py - r.top) / r.height) * 100).toFixed(1) + '%');
          rId = 0;
        });
      }
    }, { passive: true });
  }

  /* Initial render */
  renderMain();
  renderQueue();
  updateDock(dockTrackId);
})();
