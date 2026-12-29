'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { TRACKS, getTracks } from '@/data/catalog';
import { VeloxProviders } from '@/lib/providers';
import type { AudioMode, Track } from '@/types/music';

interface AudioProfile {
  trim: number;
  hpf: number;
  low: number;
  lowFreq: number;
  mid: number;
  air: number;
  airFreq: number;
  limit: boolean;
}

const AUDIO_PROFILES: Record<AudioMode, AudioProfile> = {
  studio: {
    trim: 0.84,
    hpf: 26,
    low: 1.2,
    lowFreq: 75,
    mid: 0.6,
    air: 1.4,
    airFreq: 10500,
    limit: true,
  },
  warm: {
    trim: 0.82,
    hpf: 24,
    low: 2.2,
    lowFreq: 90,
    mid: -0.4,
    air: 0.4,
    airFreq: 10000,
    limit: true,
  },
  direct: {
    trim: 1.0,
    hpf: 10,
    low: 0,
    lowFreq: 75,
    mid: 0,
    air: 0,
    airFreq: 10500,
    limit: false,
  },
};

const INITIAL_QUEUE_IDS = [
  'rockstar',
  'afterhours',
  'gkmc',
  'ram',
  'goat',
  'sos',
  'interstellar',
  'coldmess',
];

const perceptualGain = (raw: number): number => {
  const v = Math.max(0, Math.min(1, raw));
  return v === 0 ? 0 : Math.pow(v, 1.6);
};

export const formatTime = (s: number): string =>
  Number.isFinite(s)
    ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
    : '0:00';

function buildLogBins(binCount: number, bars = 48): Array<[number, number]> {
  const maxBin = Math.min(210, binCount - 1);
  const arr: Array<[number, number]> = [];
  for (let i = 0; i < bars; i++) {
    const start = Math.floor(Math.pow(maxBin, i / bars));
    const end = Math.max(start + 1, Math.floor(Math.pow(maxBin, (i + 1) / bars)));
    arr.push([Math.max(1, start), Math.min(binCount - 1, end)]);
  }
  return arr;
}

interface SearchResult {
  items: Track[];
  message: string;
}

interface AudioEngineNodes {
  ac: AudioContext;
  sourceNode: MediaElementAudioSourceNode;
  trimGain: GainNode;
  subsonicHPF: BiquadFilterNode;
  lowShelf: BiquadFilterNode;
  midPresence: BiquadFilterNode;
  airShelf: BiquadFilterNode;
  limiter: DynamicsCompressorNode;
  fadeGain: GainNode;
  masterGain: GainNode;
  analyser: AnalyserNode;
  freqData: Uint8Array<ArrayBuffer>;
  logBins: Array<[number, number]>;
}

const INITIAL_TRACKS: Track[] = getTracks(INITIAL_QUEUE_IDS);

export function useVeloxAudio(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  cardRef: RefObject<HTMLDivElement | null>,
) {
  const [results, setResults] = useState<Track[]>(INITIAL_TRACKS);
  const [statusMsg, setStatusMsg] = useState(
    'Featured mix loaded — press Play for a 30-second preview, or search any song.',
  );
  const [searching, setSearching] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(INITIAL_TRACKS[0] ?? null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [seekValue, setSeekValue] = useState(0);
  const [volume, setVolumeState] = useState(80);
  const [audioMode, setAudioModeState] = useState<AudioMode>('studio');
  const [inView, setInView] = useState(false);
  const [artPulse, setArtPulse] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const acRef = useRef<AudioContext | null>(null);
  const engineRef = useRef<AudioEngineNodes | null>(null);
  const listRef = useRef<Track[]>(INITIAL_TRACKS);
  const idxRef = useRef<number>(INITIAL_TRACKS.length ? 0 : -1);
  const noVizRef = useRef(false);
  const rafRef = useRef(0);
  const pauseTimerRef = useRef<number>(0);
  const seekingRef = useRef(false);
  const inViewRef = useRef(false);
  const volumeRef = useRef(80);
  const modeRef = useRef<AudioMode>('studio');
  const rmRef = useRef(false);
  const accentRef = useRef('#a9c8ff');
  const searchCtrlsRef = useRef<Record<string, AbortController | null>>({});

  const applyProfileToNodes = useCallback((mode: AudioMode) => {
    const nodes = engineRef.current;
    if (!nodes) return;
    const p = AUDIO_PROFILES[mode];
    const t = nodes.ac.currentTime;
    nodes.trimGain.gain.setTargetAtTime(p.trim, t, 0.02);
    nodes.subsonicHPF.frequency.setTargetAtTime(p.hpf, t, 0.02);
    nodes.lowShelf.frequency.setTargetAtTime(p.lowFreq, t, 0.02);
    nodes.lowShelf.gain.setTargetAtTime(p.low, t, 0.025);
    nodes.midPresence.gain.setTargetAtTime(p.mid, t, 0.025);
    nodes.airShelf.frequency.setTargetAtTime(p.airFreq, t, 0.02);
    nodes.airShelf.gain.setTargetAtTime(p.air, t, 0.025);
    try {
      nodes.sourceNode.disconnect();
      if (p.limit) nodes.sourceNode.connect(nodes.trimGain);
      else nodes.sourceNode.connect(nodes.fadeGain);
    } catch {
      // Ignore disconnect races during teardown.
    }
  }, []);

  const syncVolumeInternal = useCallback((smooth = true) => {
    const au = audioRef.current;
    if (!au) return;
    const gain = perceptualGain(volumeRef.current / 100);
    const nodes = engineRef.current;
    if (nodes && !noVizRef.current) {
      au.volume = 1.0;
      if (smooth) nodes.masterGain.gain.setTargetAtTime(gain, nodes.ac.currentTime, 0.018);
      else nodes.masterGain.gain.setValueAtTime(gain, nodes.ac.currentTime);
    } else {
      au.volume = gain;
    }
  }, []);

  const ensureAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    // Create and resume synchronously inside the user gesture so iOS Safari & Android Chrome don't leave audio silent.
    if (!acRef.current || acRef.current.state === 'closed') {
      try {
        acRef.current = new AudioCtx({ latencyHint: 'playback' });
      } catch {
        acRef.current = new AudioCtx();
      }
    }
    if (acRef.current.state === 'suspended') {
      acRef.current.resume().catch(() => {});
    }
  }, []);

  const drawFrame = useCallback(() => {
    const tick = () => {
      const cv = canvasRef.current;
      const au = audioRef.current;
      if (!cv || !au) return;
      const cx = cv.getContext('2d');
      const w = cv.width;
      const h = cv.height;
      if (!cx || !w || !h) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const n = 48;
      const bw = w / n;
      const gap = Math.min(4 * dpr, bw * 0.3);
      const nodes = engineRef.current;
      const active = !au.paused && Boolean(nodes) && inViewRef.current && !document.hidden;

      cx.clearRect(0, 0, w, h);
      if (active && nodes) {
        nodes.analyser.getByteFrequencyData(nodes.freqData);
        let sum = 0;
        for (let i = 1; i <= 5; i++) sum += nodes.freqData[i];
        cardRef.current?.style.setProperty('--beat', (sum / 1275).toFixed(3));
      } else {
        cardRef.current?.style.setProperty('--beat', '0');
      }

      cx.fillStyle = accentRef.current;
      cx.globalAlpha = active ? 1 : 0.45;

      for (let i = 0; i < n; i++) {
        let v: number;
        if (active && nodes && nodes.logBins.length) {
          const [a, b] = nodes.logBins[i];
          let peak = 0;
          for (let k = a; k < b; k++) {
            if (nodes.freqData[k] > peak) peak = nodes.freqData[k];
          }
          v = peak / 255;
        } else {
          v = 0.07 + 0.04 * Math.sin(i / 2.5);
        }
        const bh = Math.max(4 * dpr, v * h);
        cx.fillRect(i * bw + gap / 2, h - bh, Math.max(1, bw - gap), bh);
      }

      rafRef.current = active && !rmRef.current ? window.requestAnimationFrame(tick) : 0;
    };

    tick();
  }, [canvasRef, cardRef]);

  const wireAnalyser = useCallback(() => {
    const au = audioRef.current;
    if (!au || engineRef.current || noVizRef.current) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      noVizRef.current = true;
      return;
    }

    try {
      let ac = acRef.current;
      if (!ac || ac.state === 'closed') {
        try {
          ac = new AudioCtx({ latencyHint: 'playback' });
        } catch {
          ac = new AudioCtx();
        }
        acRef.current = ac;
      }
      if (ac.state === 'suspended') ac.resume().catch(() => {});

      const sourceNode = ac.createMediaElementSource(au);
      const trimGain = ac.createGain();
      const subsonicHPF = ac.createBiquadFilter();
      subsonicHPF.type = 'highpass';
      subsonicHPF.Q.value = 0.707;
      const lowShelf = ac.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      const midPresence = ac.createBiquadFilter();
      midPresence.type = 'peaking';
      midPresence.frequency.value = 2400;
      midPresence.Q.value = 0.8;
      const airShelf = ac.createBiquadFilter();
      airShelf.type = 'highshelf';

      const limiter = ac.createDynamicsCompressor();
      limiter.threshold.value = -2.0;
      limiter.knee.value = 6;
      limiter.ratio.value = 4;
      limiter.attack.value = 0.008;
      limiter.release.value = 0.16;

      const fadeGain = ac.createGain();
      fadeGain.gain.value = 1;
      const masterGain = ac.createGain();

      const analyser = ac.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.82;
      const freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      const logBins = buildLogBins(freqData.length, 48);

      trimGain.connect(subsonicHPF);
      subsonicHPF.connect(lowShelf);
      lowShelf.connect(midPresence);
      midPresence.connect(airShelf);
      airShelf.connect(limiter);
      limiter.connect(fadeGain);
      fadeGain.connect(masterGain);
      masterGain.connect(analyser);
      analyser.connect(ac.destination);

      engineRef.current = {
        ac,
        sourceNode,
        trimGain,
        subsonicHPF,
        lowShelf,
        midPresence,
        airShelf,
        limiter,
        fadeGain,
        masterGain,
        analyser,
        freqData,
        logBins,
      };
      applyProfileToNodes(modeRef.current);
      syncVolumeInternal(false);
    } catch {
      engineRef.current = null;
      noVizRef.current = true;
      syncVolumeInternal(false);
    }
  }, [applyProfileToNodes, syncVolumeInternal]);

  const safePlay = useCallback(() => {
    const au = audioRef.current;
    if (!au) return;
    window.clearTimeout(pauseTimerRef.current);
    const nodes = engineRef.current;
    if (nodes) {
      const t = nodes.ac.currentTime;
      nodes.fadeGain.gain.cancelScheduledValues(t);
      nodes.fadeGain.gain.setValueAtTime(Math.max(0.0001, nodes.fadeGain.gain.value), t);
      nodes.fadeGain.gain.exponentialRampToValueAtTime(1.0, t + 0.028);
    }
    const p = au.play();
    if (p) {
      p.catch((err: unknown) => {
        const name = (err as { name?: string } | null)?.name;
        if (name !== 'AbortError' && name !== 'NotAllowedError') {
          setStatusMsg('That track couldn’t be played. Try another.');
        }
      });
    }
  }, []);

  const smoothPause = useCallback(() => {
    const au = audioRef.current;
    if (!au) return;
    window.clearTimeout(pauseTimerRef.current);
    const nodes = engineRef.current;
    if (nodes && !au.paused) {
      const t = nodes.ac.currentTime;
      nodes.fadeGain.gain.cancelScheduledValues(t);
      nodes.fadeGain.gain.setTargetAtTime(0.0001, t, 0.008);
      pauseTimerRef.current = window.setTimeout(() => {
        au.pause();
        if (engineRef.current) {
          engineRef.current.fadeGain.gain.setValueAtTime(1.0, engineRef.current.ac.currentTime);
        }
      }, 34);
    } else {
      au.pause();
    }
  }, []);

  const loadTrack = useCallback(
    (queue: Track[], index: number, autoplay = true) => {
      const au = audioRef.current;
      if (!queue.length) return;
      listRef.current = queue;
      const wrapped = (index + queue.length) % queue.length;
      idxRef.current = wrapped;
      const track = queue[wrapped];
      setCurrentTrack(track);
      if (autoplay) {
        setArtPulse((p) => p + 1);
        setHasPlayed(true);
        ensureAudioContext();
        if (au) {
          if (!noVizRef.current) au.crossOrigin = 'anonymous';
          else au.removeAttribute('crossorigin');
          au.src = track.previewUrl;
          safePlay();
        }
      } else if (au) {
        au.pause();
        au.removeAttribute('src');
        au.load();
      }
      window.cancelAnimationFrame(rafRef.current);
      drawFrame();
    },
    [drawFrame, ensureAudioContext, safePlay],
  );

  const playQueue = useCallback(
    (queue: Track[], index: number) => {
      loadTrack(queue, index, true);
    },
    [loadTrack],
  );

  const togglePlay = useCallback(() => {
    const au = audioRef.current;
    if (!au || idxRef.current < 0 || !listRef.current.length) return false;
    if (!au.getAttribute('src')) {
      loadTrack(listRef.current, idxRef.current, true);
      return true;
    }
    setHasPlayed(true);
    ensureAudioContext();
    if (au.paused) safePlay();
    else smoothPause();
    return true;
  }, [ensureAudioContext, loadTrack, safePlay, smoothPause]);

  const playPrev = useCallback(() => {
    if (idxRef.current >= 0 && listRef.current.length) {
      loadTrack(listRef.current, idxRef.current - 1, true);
    }
  }, [loadTrack]);

  const playNext = useCallback(() => {
    if (idxRef.current >= 0 && listRef.current.length) {
      loadTrack(listRef.current, idxRef.current + 1, true);
    }
  }, [loadTrack]);

  const setVolume = useCallback(
    (value: number) => {
      volumeRef.current = value;
      setVolumeState(value);
      syncVolumeInternal(true);
    },
    [syncVolumeInternal],
  );

  const setAudioMode = useCallback(
    (mode: AudioMode) => {
      modeRef.current = mode;
      setAudioModeState(mode);
      applyProfileToNodes(mode);
    },
    [applyProfileToNodes],
  );

  const startSeek = useCallback(() => {
    seekingRef.current = true;
  }, []);

  const endSeek = useCallback(() => {
    seekingRef.current = false;
  }, []);

  const scrubTo = useCallback((sliderVal: number) => {
    setSeekValue(sliderVal);
    const au = audioRef.current;
    if (au && au.duration) {
      au.currentTime = (sliderVal / 1000) * au.duration;
    }
  }, []);

  const setPlayerInView = useCallback(
    (visible: boolean) => {
      inViewRef.current = visible;
      setInView(visible);
      window.cancelAnimationFrame(rafRef.current);
      drawFrame();
    },
    [drawFrame],
  );

  const runSearch = useCallback(
    async (term: string, channel: 'player' | 'modal'): Promise<SearchResult | null> => {
      const prev = searchCtrlsRef.current[channel];
      if (prev) prev.abort();

      const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      searchCtrlsRef.current[channel] = ctrl;
      const timer = ctrl ? window.setTimeout(() => ctrl.abort(), 8000) : 0;
      const provider = VeloxProviders.get();

      if (channel === 'player') {
        setSearching(true);
        setStatusMsg('Searching…');
        setResults([]);
      }

      try {
        const hits = await provider.search(term, ctrl ? { signal: ctrl.signal } : {});
        if (searchCtrlsRef.current[channel] !== ctrl) return null;
        const message = hits.length
          ? `${hits.length} real releases with 30-second previews.`
          : 'No songs found. Try another title, artist or album.';
        if (channel === 'player') {
          setResults(hits);
          setStatusMsg(message);
        }
        return { items: hits, message };
      } catch {
        if (searchCtrlsRef.current[channel] !== ctrl) return null;
        const needle = term.toLowerCase();
        const local = TRACKS.filter((t) =>
          [t.title, t.artist, t.album, t.genre, t.language, t.region]
            .join(' ')
            .toLowerCase()
            .includes(needle),
        );
        const message = local.length
          ? `Live iTunes search is temporarily busy — showing ${local.length} matching curated release${local.length === 1 ? '' : 's'}.`
          : 'Couldn’t reach the music catalogue right now. Try again shortly, or explore the curated collections.';
        if (channel === 'player') {
          setResults(local);
          setStatusMsg(message);
        }
        return { items: local, message };
      } finally {
        window.clearTimeout(timer);
        if (searchCtrlsRef.current[channel] === ctrl) {
          searchCtrlsRef.current[channel] = null;
          if (channel === 'player') setSearching(false);
        }
      }
    },
    [],
  );

  // Initialize HTMLAudioElement, canvas sizing, and visibility handling once on mount.
  useEffect(() => {
    rmRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    accentRef.current =
      getComputedStyle(document.documentElement).getPropertyValue('--ac').trim() || '#a9c8ff';

    const au = new Audio();
    au.preload = 'none';
    au.setAttribute('playsinline', '');
    au.volume = perceptualGain(volumeRef.current / 100);
    audioRef.current = au;

    const syncPlayState = () => {
      setIsPlaying(!au.paused);
      window.cancelAnimationFrame(rafRef.current);
      drawFrame();
    };

    au.onplay = syncPlayState;
    au.onpause = syncPlayState;
    au.onplaying = () => {
      wireAnalyser();
      syncPlayState();
    };
    au.onended = () => {
      if (idxRef.current < listRef.current.length - 1) {
        loadTrack(listRef.current, idxRef.current + 1, true);
      } else {
        syncPlayState();
      }
    };
    au.ontimeupdate = () => {
      setCurrentTime(au.currentTime);
      setDuration(au.duration || 0);
      if (!seekingRef.current) {
        setSeekValue(au.duration ? (au.currentTime / au.duration) * 1000 : 0);
      }
    };
    au.onloadedmetadata = () => {
      setDuration(au.duration || 0);
    };
    au.onerror = () => {
      const s = listRef.current[idxRef.current];
      if (!s) return;
      if (au.crossOrigin && !engineRef.current) {
        noVizRef.current = true;
        au.removeAttribute('crossorigin');
        syncVolumeInternal(false);
        au.src = s.previewUrl;
        safePlay();
      } else {
        setStatusMsg('That track couldn’t be played. Try another.');
      }
    };

    const sizeCanvas = () => {
      const cv = canvasRef.current;
      if (!cv) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = cv.getBoundingClientRect();
      const nextW = Math.round(r.width * dpr);
      const nextH = Math.round(r.height * dpr);
      if (nextW && nextH && (cv.width !== nextW || cv.height !== nextH)) {
        cv.width = nextW;
        cv.height = nextH;
      }
      drawFrame();
    };

    const onVisibility = () => {
      if (document.hidden) {
        au.pause();
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      } else {
        syncPlayState();
      }
    };

    sizeCanvas();
    window.addEventListener('resize', sizeCanvas, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    const ctrlsSnapshot = searchCtrlsRef.current;

    return () => {
      window.removeEventListener('resize', sizeCanvas);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearTimeout(pauseTimerRef.current);
      window.cancelAnimationFrame(rafRef.current);
      Object.values(ctrlsSnapshot).forEach((c) => c?.abort());
      au.pause();
      au.removeAttribute('src');
      au.load();
      if (engineRef.current) {
        engineRef.current = null;
      }
      if (acRef.current) {
        acRef.current.close().catch(() => {});
        acRef.current = null;
      }
      audioRef.current = null;
    };
  }, [canvasRef, drawFrame, loadTrack, safePlay, syncVolumeInternal, wireAnalyser]);

  return {
    results,
    statusMsg,
    searching,
    currentTrack,
    isPlaying,
    hasPlayed,
    currentTime,
    duration,
    seekValue,
    volume,
    audioMode,
    inView,
    artPulse,
    playQueue,
    togglePlay,
    playPrev,
    playNext,
    setVolume,
    setAudioMode,
    startSeek,
    endSeek,
    scrubTo,
    setPlayerInView,
    runSearch,
  };
}
