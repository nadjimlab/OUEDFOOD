import React, { useEffect, useState } from 'react';
import { SurfaceProfile } from '../../hooks/useSurfaceProfile';
import { UserRole } from '../../types';
import {
  ChevronLeft, ChevronRight, Lock, Sparkles, Utensils,
  ShoppingBag, Bell, Globe, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';

export interface AdaptiveNavItem {
  id: UserRole;
  labelAr: string;
  labelFr: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface AdaptiveShellProps {
  profile: SurfaceProfile;
  navItems: AdaptiveNavItem[];
  activeRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  language: 'ar' | 'fr';
  onToggleLanguage: () => void;
  cartCount: number;
  activeOrdersCount: number;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  headerContent: React.ReactNode;
  children: React.ReactNode;
}

export const AdaptiveShell: React.FC<AdaptiveShellProps> = ({
  profile,
  navItems,
  activeRole,
  onSelectRole,
  language,
  onToggleLanguage,
  cartCount,
  activeOrdersCount,
  onOpenCart,
  onOpenOrders,
  headerContent,
  children,
}) => {
  const [railExpanded, setRailExpanded] = useState(false);
  const [kioskIdle, setKioskIdle] = useState(false);

  // Kiosk attract / idle overlay after 90s of inactivity
  useEffect(() => {
    if (profile.surface !== 'kiosk') {
      setKioskIdle(false);
      return;
    }

    let timer: number | undefined;
    const resetTimer = () => {
      setKioskIdle(false);
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => setKioskIdle(true), 90_000);
    };

    resetTimer();
    const events = ['pointerdown', 'keydown', 'touchstart', 'mousemove'];
    events.forEach(evt => window.addEventListener(evt, resetTimer, { passive: true }));

    return () => {
      if (timer) window.clearTimeout(timer);
      events.forEach(evt => window.removeEventListener(evt, resetTimer));
    };
  }, [profile.surface]);

  const isDesktop = profile.surface === 'desktop';
  const isTablet = profile.surface === 'tablet';
  const isTv = profile.surface === 'tv';
  const isKiosk = profile.surface === 'kiosk';
  const isMobile = profile.surface === 'mobile';
  const isRtl = language === 'ar';

  return (
    <div
      data-surface={profile.surface}
      data-input={profile.input}
      data-orientation={profile.orientation}
      className="adaptive-root bg-[#F7F9F7] text-[#17231D] flex flex-col"
    >
      {/* KIOSK: Clean high-legibility header + fullscreen canvas */}
      {isKiosk && (
        <header className="sticky top-0 z-40 bg-[#087F5B] text-white shadow-xl border-b-4 border-[#FF9F43]">
          <div className="adaptive-overscan flex items-center justify-between gap-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-white text-[#087F5B] flex items-center justify-center shrink-0 shadow-lg">
                <Utensils className="w-7 h-7" />
              </div>
              <div className="min-w-0">
                <h1 className="fluid-h2 font-black tracking-tight truncate">
                  OUEDFOOD <span className="text-[#FF9F43]">| وادي فود</span>
                </h1>
                <p className="text-xs text-emerald-100 font-bold truncate">
                  {language === 'ar'
                    ? 'شاشة العرض والطلب الذكي — الوادي (39)'
                    : 'Borne Interactive — El Oued (39)'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {profile.kioskReadOnly && (
                <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 text-xs font-black">
                  <Lock className="w-4 h-4 text-[#FF9F43]" />
                  {language === 'ar' ? 'وضع العرض فقط' : 'Lecture seule'}
                </span>
              )}
              <button
                type="button"
                onClick={onToggleLanguage}
                className="min-h-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/25 font-black text-sm flex items-center gap-2 transition"
              >
                <Globe className="w-4 h-4" />
                <span>{language === 'ar' ? 'FR' : 'AR'}</span>
              </button>
              {activeRole === 'customer' && !profile.kioskReadOnly && (
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="min-h-[44px] px-5 rounded-xl bg-[#FF9F43] hover:bg-amber-500 text-gray-950 font-black text-sm flex items-center gap-2 shadow-lg transition"
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span>{cartCount}</span>
                </button>
              )}
            </div>
          </div>
        </header>
      )}

      {/* TV (10-foot UI): Oversized focusable top navigation + safe overscan margins */}
      {isTv && (
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-emerald-100 shadow-sm">
          <div className="adaptive-overscan py-4 flex items-center justify-between gap-6">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#087F5B] to-[#20A36B] flex items-center justify-center text-white shadow-lg shrink-0">
                <Utensils className="w-8 h-8" />
              </div>
              <div className="min-w-0">
                <div className="fluid-h2 font-black text-[#087F5B] leading-tight">OUEDFOOD</div>
                <div className="text-sm text-gray-500 font-bold">
                  {language === 'ar' ? 'واجهة الشاشة الكبيرة • استخدم الأسهم و Enter' : '10-Foot TV UI • Arrows + Enter'}
                </div>
              </div>
            </div>

            <nav aria-label="TV Role Navigation" className="flex items-center gap-3 flex-wrap">
              {navItems.map(item => {
                const Icon = item.icon;
                const active = activeRole === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-spatial-focusable="true"
                    onClick={() => onSelectRole(item.id)}
                    className={`min-h-[52px] px-6 py-3 rounded-2xl font-black text-base flex items-center gap-2.5 transition ${
                      active
                        ? 'bg-[#087F5B] text-white shadow-lg shadow-emerald-700/25'
                        : 'bg-gray-100 text-gray-800 hover:bg-emerald-50'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{isRtl ? item.labelAr : item.labelFr}</span>
                  </button>
                );
              })}

              <button
                type="button"
                data-spatial-focusable="true"
                onClick={onToggleLanguage}
                className="min-h-[52px] px-5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-black text-base flex items-center gap-2"
              >
                <Globe className="w-5 h-5 text-[#087F5B]" />
                <span>{isRtl ? 'FR' : 'AR'}</span>
              </button>

              {activeRole === 'customer' && (
                <>
                  <button
                    type="button"
                    data-spatial-focusable="true"
                    onClick={onOpenOrders}
                    className="relative min-h-[52px] px-5 rounded-2xl bg-gray-100 hover:bg-emerald-50 text-gray-800 font-black text-base flex items-center gap-2"
                  >
                    <Bell className="w-5 h-5 text-[#087F5B]" />
                    {activeOrdersCount > 0 && (
                      <span className="bg-[#FF9F43] text-white text-xs px-2 py-0.5 rounded-full font-black">
                        {activeOrdersCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    data-spatial-focusable="true"
                    onClick={onOpenCart}
                    className="min-h-[52px] px-6 rounded-2xl bg-[#FF9F43] text-gray-950 font-black text-base flex items-center gap-2 shadow-md"
                  >
                    <ShoppingBag className="w-5 h-5" />
                    <span>{cartCount}</span>
                  </button>
                </>
              )}
            </nav>
          </div>
        </header>
      )}

      {/* Standard Header for Mobile / Tablet / Desktop */}
      {!isTv && !isKiosk && headerContent}

      {/* Main Layout Container: Rail/Sidebar on Tablet & Desktop, Full flow otherwise */}
      <div className="flex-1 flex min-w-0 w-full">
        {/* DESKTOP Persistent Sidebar (1025–1440px) */}
        {isDesktop && (
          <aside
            aria-label="Desktop Navigation"
            className="w-60 shrink-0 bg-white border-inline-end border-emerald-100 sticky top-20 self-start h-[calc(100dvh-5rem)] p-4 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="px-3 py-1.5 text-[11px] font-black text-gray-400 uppercase tracking-wide">
                {isRtl ? 'منظومة وادي فود' : 'OUEDFOOD Workspace'}
              </div>
              {navItems.map(item => {
                const Icon = item.icon;
                const active = activeRole === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectRole(item.id)}
                    className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-sm font-black transition ${
                      active
                        ? 'bg-[#087F5B] text-white shadow-md shadow-emerald-700/20'
                        : 'text-gray-700 hover:bg-emerald-50 hover:text-[#087F5B]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-5 h-5 shrink-0" />
                      <span className="truncate">{isRtl ? item.labelAr : item.labelFr}</span>
                    </span>
                    <kbd
                      dir="ltr"
                      className={`text-[10px] px-1.5 py-0.5 rounded font-mono shrink-0 ${
                        active ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {item.shortcut}
                    </kbd>
                  </button>
                );
              })}
            </div>

            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3.5 text-xs space-y-1">
              <div className="font-black text-[#087F5B]">
                {isRtl ? 'اختصارات لوحة المفاتيح' : 'Keyboard Shortcuts'}
              </div>
              <div className="text-gray-600 flex justify-between" dir="ltr">
                <span>Alt + 1..4</span>
                <span>{isRtl ? 'تبديل الواجهة' : 'Switch role'}</span>
              </div>
              <div className="text-gray-600 flex justify-between" dir="ltr">
                <span>/</span>
                <span>{isRtl ? 'البحث' : 'Search'}</span>
              </div>
            </div>
          </aside>
        )}

        {/* TABLET Collapsible Rail (641–1024px) */}
        {isTablet && (
          <aside
            aria-label="Tablet Navigation Rail"
            className={`${
              railExpanded ? 'w-52' : 'w-[72px]'
            } shrink-0 bg-white border-inline-end border-emerald-100 sticky top-20 self-start h-[calc(100dvh-5rem)] p-2.5 flex flex-col gap-2 transition-all duration-200`}
          >
            <button
              type="button"
              onClick={() => setRailExpanded(prev => !prev)}
              className="min-h-[44px] w-full rounded-xl bg-gray-100 hover:bg-emerald-50 text-gray-700 hover:text-[#087F5B] flex items-center justify-center gap-2 text-xs font-bold transition"
              aria-label={railExpanded ? 'Collapse rail' : 'Expand rail'}
            >
              {railExpanded ? (
                <>
                  {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                  <span>{isRtl ? 'تصغير' : 'Réduire'}</span>
                  <PanelLeftClose className="w-4 h-4 hidden" />
                </>
              ) : (
                <PanelLeftOpen className="w-5 h-5" />
              )}
            </button>

            <div className="space-y-2 pt-1">
              {navItems.map(item => {
                const Icon = item.icon;
                const active = activeRole === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectRole(item.id)}
                    title={isRtl ? item.labelAr : item.labelFr}
                    className={`min-h-[48px] w-full rounded-2xl flex items-center ${
                      railExpanded ? 'px-3 justify-start gap-2.5' : 'justify-center'
                    } font-black text-xs transition ${
                      active
                        ? 'bg-[#087F5B] text-white shadow-md'
                        : 'text-gray-600 hover:bg-emerald-50 hover:text-[#087F5B]'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    {railExpanded && (
                      <span className="truncate">{isRtl ? item.labelAr : item.labelFr}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        {/* Primary Fluid Content Canvas */}
        <main
          className={`flex-1 min-w-0 w-full ${
            isTv || isKiosk
              ? 'adaptive-overscan py-6'
              : 'max-w-[1600px] mx-auto px-inline-fluid py-block-fluid'
          } ${isMobile ? 'pb-24' : ''}`}
        >
          {children}
        </main>
      </div>

      {/* MOBILE Bottom Role Navigation Bar (only when not on customer view which has its own 5-item bar, or unified) */}
      {isMobile && activeRole !== 'customer' && (
        <nav
          aria-label="Mobile Role Navigation"
          className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-emerald-100 z-30 px-2 py-1.5 shadow-lg"
        >
          <div className="grid grid-cols-4 gap-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const active = activeRole === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectRole(item.id)}
                  className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-black transition ${
                    active ? 'bg-[#087F5B] text-white' : 'text-gray-500 hover:bg-emerald-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="truncate max-w-full px-1">{isRtl ? item.labelAr.split(' ').pop() : item.labelFr.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Kiosk Idle / Attract Overlay */}
      {isKiosk && kioskIdle && (
        <div
          onClick={() => setKioskIdle(false)}
          className="fixed inset-0 z-50 bg-gradient-to-br from-[#087F5B] via-[#065F43] to-[#17231D] text-white flex flex-col items-center justify-center p-10 text-center cursor-pointer"
        >
          <div className="w-24 h-24 rounded-3xl bg-[#FF9F43] text-gray-950 flex items-center justify-center shadow-2xl mb-6">
            <Sparkles className="w-12 h-12" />
          </div>
          <h2 className="fluid-display font-black tracking-tight">OUEDFOOD | وادي فود</h2>
          <p className="fluid-h2 text-emerald-100 font-bold mt-4 max-w-2xl">
            {isRtl
              ? 'طلبك يوصل حتى لباب دارك — المس الشاشة للبدء'
              : 'Touchez l’écran pour découvrir les meilleurs restaurants d’El Oued'}
          </p>
        </div>
      )}
    </div>
  );
};
