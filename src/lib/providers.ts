import type { MusicProvider, SearchOptions, Track } from '@/types/music';

interface ItunesResult {
  trackId?: number;
  collectionId?: number;
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  releaseDate?: string;
  primaryGenreName?: string;
  trackViewUrl?: string;
  collectionViewUrl?: string;
  previewUrl?: string;
  artworkUrl100?: string;
}

interface ItunesResponse {
  results?: ItunesResult[];
}

export const safeHttps = (url?: string): string =>
  /^https:\/\//i.test(url ?? '') ? (url ?? '') : '';

export const toWebpSize = (url: string | undefined, size: number): string => {
  const clean = safeHttps(url);
  return clean
    ? clean.replace(/\/\d+x\d+bb\.(jpg|jpeg|png|webp)(\?.*)?$/i, `/${size}x${size}bb.webp`)
    : '';
};

const normalize = (r: ItunesResult): Track => {
  const raw = r.artworkUrl100 ?? '';
  const art600 = toWebpSize(raw, 600);
  const previewUrl = safeHttps(r.previewUrl);

  return {
    id: String(r.trackId ?? r.collectionId ?? ''),
    title: r.trackName ?? 'Untitled',
    artist: r.artistName ?? '',
    album: r.collectionName ?? '',
    year: (r.releaseDate ?? '').slice(0, 4),
    genre: r.primaryGenreName ?? '',
    language: '',
    region: '',
    storeUrl: safeHttps(r.trackViewUrl ?? r.collectionViewUrl),
    previewUrl,
    availability: previewUrl ? '30-second preview' : 'Metadata only',
    artwork600: art600,
    artwork1200: toWebpSize(raw, 1200),
    artworkMax: 1200,
  };
};

export function artworkSrcset(item?: Pick<Track, 'artwork600' | 'artwork1200' | 'artworkMax'> | null): string {
  if (!item || !item.artwork600) return '';
  if (item.artworkMax && item.artworkMax < 1000) return `${item.artwork600} 600w`;
  const hi = item.artwork1200 || item.artwork600;
  return hi !== item.artwork600
    ? `${item.artwork600} 600w, ${hi} 1200w`
    : `${item.artwork600} 600w`;
}

const itunesProvider: MusicProvider = {
  id: 'itunes',
  label: 'iTunes / Apple Music',
  supportsFullPlayback: false,

  async search(term: string, { signal, country = 'IN', limit = 18 }: SearchOptions = {}): Promise<Track[]> {
    const url = `https://itunes.apple.com/search?media=music&entity=song&limit=${encodeURIComponent(String(limit))}&country=${encodeURIComponent(country)}&term=${encodeURIComponent(term)}`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as ItunesResponse;
    return (data.results ?? []).filter((r) => Boolean(r.previewUrl && r.trackName)).map(normalize);
  },

  artworkSrcset,
};

const registry = new Map<string, MusicProvider>([[itunesProvider.id, itunesProvider]]);

export interface ProviderRegistry {
  activeId: string;
  register: (provider: MusicProvider) => void;
  get: (id?: string) => MusicProvider;
  list: () => MusicProvider[];
  artworkSrcset: typeof artworkSrcset;
}

export const VeloxProviders: ProviderRegistry = {
  activeId: 'itunes',
  register(provider: MusicProvider) {
    if (provider?.id) registry.set(provider.id, provider);
  },
  get(id?: string): MusicProvider {
    return registry.get(id ?? VeloxProviders.activeId) ?? itunesProvider;
  },
  list(): MusicProvider[] {
    return [...registry.values()];
  },
  artworkSrcset,
};

export const formatTrackSub = (item: Pick<Track, 'artist' | 'album' | 'year'>): string =>
  [item.artist, item.album, item.year].filter(Boolean).join(' · ');

export const formatTrackTags = (item: Pick<Track, 'genre' | 'language' | 'region'>): string =>
  [item.genre, item.language, item.region].filter(Boolean).join(' · ');
