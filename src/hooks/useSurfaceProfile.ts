import { useEffect, useState } from 'react';

export type SurfaceType = 'mobile' | 'tablet' | 'desktop' | 'tv' | 'kiosk';
export type InputModality = 'touch' | 'pointer' | 'remote';
export type OrientationType = 'portrait' | 'landscape';

export interface SurfaceProfile {
  surface: SurfaceType;
  input: InputModality;
  orientation: OrientationType;
  width: number;
  height: number;
  aspectRatio: string;
  reducedMotion: boolean;
  hasHover: boolean;
  isCoarsePointer: boolean;
  is4K: boolean;
  breakpointLabel: string;
  kioskReadOnly: boolean;
}

function formatAspectRatio(w: number, h: number): string {
  if (!w || !h) return '16:9';
  const ratio = w / h;
  if (Math.abs(ratio - 16 / 9) < 0.08) return '16:9';
  if (Math.abs(ratio - 9 / 16) < 0.08) return '9:16';
  if (Math.abs(ratio - 16 / 10) < 0.08) return '16:10';
  if (Math.abs(ratio - 4 / 3) < 0.08) return '4:3';
  if (Math.abs(ratio - 3 / 4) < 0.08) return '3:4';
  if (Math.abs(ratio - 21 / 9) < 0.12) return '21:9';
  return `${ratio.toFixed(2)}:1`;
}

function readSurfaceProfile(lastInput: InputModality | null): SurfaceProfile {
  if (typeof window === 'undefined') {
    return {
      surface: 'desktop',
      input: 'pointer',
      orientation: 'landscape',
      width: 1280,
      height: 800,
      aspectRatio: '16:10',
      reducedMotion: false,
      hasHover: true,
      isCoarsePointer: false,
      is4K: false,
      breakpointLabel: '1025–1440px',
      kioskReadOnly: false,
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const params = new URLSearchParams(window.location.search);

  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const hasHover = window.matchMedia('(hover: hover)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const orientation: OrientationType = height > width ? 'portrait' : 'landscape';
  const aspectRatioNum = width / Math.max(height, 1);

  const surfaceHint = (params.get('surface') || '').toLowerCase();
  const tvHint =
    params.has('tv-mode') ||
    params.get('tv-mode') === '1' ||
    surfaceHint === 'tv' ||
    /smart-?tv|tizen|webos|bravia|hbbtv|googletv|androidtv/i.test(navigator.userAgent);
  const kioskHint =
    params.has('kiosk-mode') ||
    params.get('kiosk-mode') === '1' ||
    surfaceHint === 'kiosk';
  const kioskReadOnly = params.get('readonly') === '1' || params.get('kiosk-lock') === '1';

  // Detect extreme signage / digital board aspect ratios when large
  const isSignageRatio =
    (orientation === 'landscape' && aspectRatioNum >= 2.2 && width >= 1280) ||
    (orientation === 'portrait' && width >= 900 && height >= 1400);

  let surface: SurfaceType;
  let breakpointLabel: string;

  if (kioskHint || isSignageRatio) {
    surface = 'kiosk';
    breakpointLabel = orientation === 'portrait' ? 'Kiosk Portrait' : 'Kiosk Signage';
  } else if (tvHint || width >= 1441) {
    surface = 'tv';
    breakpointLabel = width >= 3000 ? '4K / ≥3840px' : 'TV / ≥1441px';
  } else if (width <= 640) {
    surface = 'mobile';
    breakpointLabel = '≤640px';
  } else if (width <= 1024) {
    surface = 'tablet';
    breakpointLabel = '641–1024px';
  } else {
    surface = 'desktop';
    breakpointLabel = '1025–1440px';
  }

  let input: InputModality;
  if (lastInput === 'remote' || (surface === 'tv' && !isCoarsePointer)) {
    input = 'remote';
  } else if (isCoarsePointer || (!hasHover && surface !== 'tv')) {
    input = 'touch';
  } else {
    input = lastInput || 'pointer';
  }

  return {
    surface,
    input,
    orientation,
    width,
    height,
    aspectRatio: formatAspectRatio(width, height),
    reducedMotion,
    hasHover,
    isCoarsePointer,
    is4K: width >= 3000 || height >= 1800,
    breakpointLabel,
    kioskReadOnly,
  };
}

export function useSurfaceProfile(): SurfaceProfile {
  const [lastInput, setLastInput] = useState<InputModality | null>(null);
  const [profile, setProfile] = useState<SurfaceProfile>(() => readSurfaceProfile(null));

  useEffect(() => {
    const update = (nextInput: InputModality | null = lastInput) => {
      setProfile(readSurfaceProfile(nextInput));
    };

    const mediaQueries = [
      window.matchMedia('(max-width: 640px)'),
      window.matchMedia('(min-width: 641px) and (max-width: 1024px)'),
      window.matchMedia('(min-width: 1025px) and (max-width: 1440px)'),
      window.matchMedia('(min-width: 1441px)'),
      window.matchMedia('(orientation: portrait)'),
      window.matchMedia('(pointer: coarse)'),
      window.matchMedia('(hover: hover)'),
      window.matchMedia('(prefers-reduced-motion: reduce)'),
    ];

    const onResizeOrMedia = () => update();
    const onPointerDown = (e: PointerEvent) => {
      const next: InputModality = e.pointerType === 'touch' ? 'touch' : 'pointer';
      setLastInput(prev => (prev === next ? prev : next));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        setLastInput(prev => (prev === 'remote' ? prev : 'remote'));
      }
    };

    window.addEventListener('resize', onResizeOrMedia, { passive: true });
    window.addEventListener('orientationchange', onResizeOrMedia, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    mediaQueries.forEach(mq => mq.addEventListener('change', onResizeOrMedia));

    update();

    return () => {
      window.removeEventListener('resize', onResizeOrMedia);
      window.removeEventListener('orientationchange', onResizeOrMedia);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      mediaQueries.forEach(mq => mq.removeEventListener('change', onResizeOrMedia));
    };
  }, [lastInput]);

  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('data-surface', profile.surface);
    html.setAttribute('data-input', profile.input);
    html.setAttribute('data-orientation', profile.orientation);
    html.setAttribute('data-reduced-motion', String(profile.reducedMotion));
    html.setAttribute('data-kiosk-lock', String(profile.kioskReadOnly));
  }, [profile]);

  return profile;
}
