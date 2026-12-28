export type DiscStyle = 'cd' | 'vinyl';
export type AudioMode = 'studio' | 'warm' | 'direct';
export type RegionFilter = 'all' | 'India' | 'International';
export type AccentTint = 'rose' | 'cyan' | 'violet' | 'gold' | 'mint' | 'ice';
export type ShowcaseTab = 'home' | 'discover' | 'collections' | 'library';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  year: string;
  genre: string;
  language: string;
  region: string;
  storeUrl: string;
  previewUrl: string;
  artwork600: string;
  artwork1200: string;
  artworkMax: number;
  availability: string;
}

export interface HeroSlot {
  id: string;
  r: number;
  left: string;
  top: string;
  discType: DiscStyle;
}

export interface Collection {
  id: string;
  name: string;
  desc: string;
  discType: DiscStyle;
  tint: AccentTint;
  searchTerm: string;
  ids: string[];
}

export interface Genre {
  id: string;
  name: string;
  discType: DiscStyle;
  tint: AccentTint;
  xl: boolean;
  lead: string;
  leadIndia: string;
  leadIntl: string;
  searchTerm: string;
  searchTermIndia: string;
  searchTermIntl: string;
  ids: string[];
}

export interface ShowcaseTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  year: string;
  genre: string;
  language: string;
  region: string;
  collection: string;
  duration: string;
  artwork600: string;
  artwork1200: string;
  featured: boolean;
  pos: string;
}

export interface CatalogModalState {
  title: string;
  subtitle: string;
  coverItem: Track | null;
  discType: DiscStyle;
  tint: AccentTint;
  items: Track[];
  searchTerm: string;
}

export interface SearchOptions {
  signal?: AbortSignal;
  country?: string;
  limit?: number;
}

export interface MusicProvider {
  id: string;
  label: string;
  supportsFullPlayback: boolean;
  search: (term: string, options?: SearchOptions) => Promise<Track[]>;
  artworkSrcset: (item?: Track | null) => string;
}
