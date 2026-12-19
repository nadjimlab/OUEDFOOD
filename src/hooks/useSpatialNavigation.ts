import { useEffect } from 'react';
import { SurfaceType } from './useSurfaceProfile';
import { UserRole } from '../types';

interface SpatialNavOptions {
  surface: SurfaceType;
  isRtl: boolean;
  onSelectRole: (role: UserRole) => void;
  onFocusSearch?: () => void;
  onEscape?: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [data-spatial-focusable="true"], [tabindex="0"]';

function getVisibleFocusables(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(el => {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

function findNextSpatialTarget(
  current: HTMLElement,
  direction: 'up' | 'down' | 'left' | 'right',
  isRtl: boolean
): HTMLElement | null {
  const candidates = getVisibleFocusables().filter(el => el !== current);
  if (candidates.length === 0) return null;

  const rect = current.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  const effectiveDir =
    isRtl && (direction === 'left' || direction === 'right')
      ? direction === 'left'
        ? 'right'
        : 'left'
      : direction;

  let best: HTMLElement | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const el of candidates) {
    const r = el.getBoundingClientRect();
    const tx = r.left + r.width / 2;
    const ty = r.top + r.height / 2;
    const dx = tx - cx;
    const dy = ty - cy;

    let valid = false;
    let primaryDist = 0;
    let crossDist = 0;

    if (effectiveDir === 'right' && dx > 8) {
      valid = true;
      primaryDist = dx;
      crossDist = Math.abs(dy);
    } else if (effectiveDir === 'left' && dx < -8) {
      valid = true;
      primaryDist = Math.abs(dx);
      crossDist = Math.abs(dy);
    } else if (effectiveDir === 'down' && dy > 8) {
      valid = true;
      primaryDist = dy;
      crossDist = Math.abs(dx);
    } else if (effectiveDir === 'up' && dy < -8) {
      valid = true;
      primaryDist = Math.abs(dy);
      crossDist = Math.abs(dx);
    }

    if (!valid) continue;
    const score = primaryDist + crossDist * 2.2;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }

  return best;
}

export function useSpatialNavigation({
  surface,
  isRtl,
  onSelectRole,
  onFocusSearch,
  onEscape,
}: SpatialNavOptions) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape' && onEscape) {
        onEscape();
        return;
      }

      // Desktop/TV role shortcuts: Alt + 1..4
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        if (e.key === '1') {
          e.preventDefault();
          onSelectRole('customer');
          return;
        }
        if (e.key === '2') {
          e.preventDefault();
          onSelectRole('restaurant');
          return;
        }
        if (e.key === '3') {
          e.preventDefault();
          onSelectRole('driver');
          return;
        }
        if (e.key === '4') {
          e.preventDefault();
          onSelectRole('admin');
          return;
        }
      }

      // '/' focuses search when not already typing
      if (e.key === '/' && !isEditing && onFocusSearch) {
        e.preventDefault();
        onFocusSearch();
        return;
      }

      // Spatial D-pad / Arrow navigation active on TV or when holding non-input focus with arrows
      if (surface !== 'tv' && !e.altKey) {
        return;
      }

      if (isEditing && target?.tagName !== 'BUTTON') {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          // Allow exiting input vertically on TV
        } else {
          return;
        }
      }

      const dirMap: Record<string, 'up' | 'down' | 'left' | 'right'> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
      };

      const direction = dirMap[e.key];
      if (!direction) return;

      e.preventDefault();
      const activeEl = document.activeElement as HTMLElement | null;

      if (!activeEl || activeEl === document.body) {
        const first = getVisibleFocusables()[0];
        first?.focus();
        first?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        return;
      }

      // Visual left/right stays intuitive on TVs regardless of document direction
      const next = findNextSpatialTarget(activeEl, direction, false);
      if (next) {
        next.focus();
        next.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [surface, isRtl, onSelectRole, onFocusSearch, onEscape]);
}
