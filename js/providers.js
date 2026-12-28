/* Modular music provider adapter (currently iTunes Search API; ready for licensed full-track providers). */
(() => {
  'use strict';

  const safeHttps = url => (/^https:\/\//i.test(url || '') ? url : '');

  const toWebpSize = (url, size) => {
    const clean = safeHttps(url);
    return clean ? clean.replace(/\/\d+x\d+bb\.(jpg|jpeg|png|webp)(\?.*)?$/i, `/${size}x${size}bb.webp`) : '';
  };

  const normalize = r => {
    const raw = r.artworkUrl100 || '';
    const art600 = toWebpSize(raw, 600);
    return {
      id: String(r.trackId || r.collectionId || ''),
      title: r.trackName || 'Untitled',
      artist: r.artistName || '',
      album: r.collectionName || '',
      year: (r.releaseDate || '').slice(0, 4),
      genre: r.primaryGenreName || '',
      language: '',
      region: '',
      storeUrl: safeHttps(r.trackViewUrl || r.collectionViewUrl || ''),
      previewUrl: safeHttps(r.previewUrl || ''),
      availability: safeHttps(r.previewUrl) ? '30-second preview' : 'Metadata only',
      artwork600: art600,
      artwork1200: toWebpSize(raw, 1200),
      artworkMax: 1200,
    };
  };

  const itunes = {
    id: 'itunes',
    label: 'iTunes / Apple Music',
    supportsFullPlayback: false,

    async search(term, { signal, country = 'IN', limit = 18 } = {}) {
      const url = `https://itunes.apple.com/search?media=music&entity=song&limit=${encodeURIComponent(String(limit))}&country=${encodeURIComponent(country)}&term=${encodeURIComponent(term)}`;
      const res = await fetch(url, { signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      return (data.results || []).filter(r => r.previewUrl && r.trackName).map(normalize);
    },

    artworkSrcset(item) {
      if (!item || !item.artwork600) return '';
      if (item.artworkMax && item.artworkMax < 1000) return `${item.artwork600} 600w`;
      const hi = item.artwork1200 || item.artwork600;
      return hi !== item.artwork600 ? `${item.artwork600} 600w, ${hi} 1200w` : `${item.artwork600} 600w`;
    },
  };

  const registry = new Map([[itunes.id, itunes]]);

  window.VeloxProviders = {
    activeId: 'itunes',
    register(provider) {
      if (provider && provider.id) registry.set(provider.id, provider);
    },
    get(id = this.activeId) {
      return registry.get(id) || itunes;
    },
    list: () => [...registry.values()],
    artworkSrcset: item => itunes.artworkSrcset(item),
  };
})();
