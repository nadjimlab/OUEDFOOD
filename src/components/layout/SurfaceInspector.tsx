import React, { useEffect, useState } from 'react';
import { SurfaceProfile } from '../../hooks/useSurfaceProfile';
import { Activity, Monitor, Smartphone, Tablet, Tv, LayoutPanelLeft, X } from 'lucide-react';

interface SurfaceInspectorProps {
  profile: SurfaceProfile;
  language: 'ar' | 'fr';
}

export const SurfaceInspector: React.FC<SurfaceInspectorProps> = ({ profile, language }) => {
  const isDev = Boolean(import.meta.env.DEV);
  const queryEnabled =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).has('surface-inspector');

  const [visible, setVisible] = useState(isDev || queryEnabled);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        setVisible(prev => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!visible) return null;

  const iconMap = {
    mobile: Smartphone,
    tablet: Tablet,
    desktop: Monitor,
    tv: Tv,
    kiosk: LayoutPanelLeft,
  };
  const SurfaceIcon = iconMap[profile.surface];

  return (
    <div
      dir="ltr"
      className="surface-inspector fixed z-50 bottom-20 sm:bottom-4 inset-inline-start-3 select-none"
      aria-live="polite"
    >
      {expanded ? (
        <div className="bg-gray-900/92 backdrop-blur-md text-white rounded-2xl p-3 shadow-2xl border border-white/15 text-[11px] font-mono space-y-1.5 min-w-[210px]">
          <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
            <span className="flex items-center gap-1.5 font-bold text-emerald-400">
              <Activity className="w-3.5 h-3.5" />
              Surface Inspector
            </span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="p-0.5 rounded hover:bg-white/10 text-gray-300"
              aria-label="Collapse Surface Inspector"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-400">surface:</span>
            <span className="font-bold text-white uppercase">{profile.surface}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-400">breakpoint:</span>
            <span className="text-emerald-300">{profile.breakpointLabel}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-400">viewport:</span>
            <span>
              {profile.width}×{profile.height} ({profile.aspectRatio})
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-400">input:</span>
            <span className="text-amber-300 uppercase">{profile.input}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-400">orient:</span>
            <span>{profile.orientation}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-400">motion:</span>
            <span>{profile.reducedMotion ? 'reduced' : 'full'}</span>
          </div>
          <div className="pt-1 border-t border-white/10 text-[10px] text-gray-400">
            {language === 'ar' ? 'Ctrl+Shift+I للإخفاء' : 'Ctrl+Shift+I to toggle'}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-gray-900/80 hover:bg-gray-900 text-white/90 text-[10px] font-mono backdrop-blur-md border border-white/15 shadow-lg transition"
          title="Surface Inspector (Ctrl+Shift+I)"
        >
          <SurfaceIcon className="w-3 h-3 text-emerald-400" />
          <span className="uppercase font-bold">{profile.surface}</span>
          <span className="text-white/50">•</span>
          <span>{profile.aspectRatio}</span>
          <span className="text-white/50">•</span>
          <span className="text-amber-300">{profile.input}</span>
        </button>
      )}
    </div>
  );
};
