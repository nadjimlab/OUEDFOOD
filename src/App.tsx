import React, { useEffect, useRef, useState } from 'react';
import { OuedFoodProvider, useOuedFood } from './context/OuedFoodContext';
import { Header } from './components/Header';
import { CustomerHome } from './components/customer/CustomerHome';
import { RestaurantDetailModal } from './components/customer/RestaurantDetailModal';
import { CartDrawer } from './components/customer/CartDrawer';
import { CheckoutModal } from './components/customer/CheckoutModal';
import { CustomerOrdersModal } from './components/customer/CustomerOrdersModal';
import { RestaurantDashboard } from './components/restaurant/RestaurantDashboard';
import { DriverApp } from './components/driver/DriverApp';
import { SuperAdminDashboard } from './components/admin/SuperAdminDashboard';
import { AdaptiveShell, AdaptiveNavItem } from './components/layout/AdaptiveShell';
import { SurfaceInspector } from './components/layout/SurfaceInspector';
import { useSurfaceProfile } from './hooks/useSurfaceProfile';
import { useSpatialNavigation } from './hooks/useSpatialNavigation';
import { Restaurant } from './types';
import {
  Utensils, Search, ShoppingBag, Heart, User as UserIcon,
  Store, Bike, ShieldCheck, Star
} from 'lucide-react';

function CustomerMainView({
  onSelectRestaurant,
  onOpenOrders,
  searchInputRef,
  isMobile,
  readOnly,
}: {
  onSelectRestaurant: (rest: Restaurant) => void;
  onOpenOrders: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  isMobile: boolean;
  readOnly: boolean;
}) {
  const { restaurants, language, orders, currentUser } = useOuedFood();
  const [customerSubTab, setCustomerSubTab] = useState<'home' | 'search' | 'orders' | 'favorites' | 'profile'>('home');
  const [searchFilterQuery, setSearchFilterQuery] = useState('');
  const [activeFavorites] = useState<string[]>(['rest-1', 'item-1']);

  return (
    <div className={isMobile ? 'pb-16' : ''}>
      {customerSubTab === 'home' && (
        <CustomerHome
          onSelectRestaurant={onSelectRestaurant}
          searchInputRef={searchInputRef}
          readOnly={readOnly}
        />
      )}

      {customerSubTab === 'search' && (
        <div className="space-y-6">
          <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
            <h2 className="fluid-h2 font-black text-gray-900">
              {language === 'ar' ? 'بحث واستكشاف المطاعم والوجبات' : 'Recherche avancée'}
            </h2>
            <div className="relative">
              <Search className="absolute start-4 top-3.5 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchFilterQuery}
                onChange={(e) => setSearchFilterQuery(e.target.value)}
                placeholder={language === 'ar' ? 'ابحث باسم المطعم أو الأكلة...' : 'Rechercher...'}
                className="w-full min-h-[48px] ps-12 pe-4 py-3 bg-gray-50 rounded-2xl text-sm font-bold"
              />
            </div>
          </div>

          <div className="adaptive-restaurant-grid">
            {restaurants
              .filter(
                r =>
                  r.nameAr.toLowerCase().includes(searchFilterQuery.toLowerCase()) ||
                  r.nameFr.toLowerCase().includes(searchFilterQuery.toLowerCase()) ||
                  r.categoryAr.includes(searchFilterQuery)
              )
              .map(restaurant => (
                <button
                  key={restaurant.id}
                  type="button"
                  data-spatial-focusable="true"
                  onClick={() => !readOnly && onSelectRestaurant(restaurant)}
                  className="text-start bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-4 cursor-pointer hover:shadow-md transition w-full"
                >
                  <img
                    src={restaurant.logo}
                    alt={restaurant.nameAr}
                    loading="lazy"
                    className="w-16 h-16 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-black text-base text-gray-900 truncate">
                      {language === 'ar' ? restaurant.nameAr : restaurant.nameFr}
                    </h3>
                    <p className="text-xs text-gray-500 truncate">
                      {language === 'ar' ? restaurant.categoryAr : restaurant.categoryFr}
                    </p>
                    <div className="flex items-center gap-3 text-xs font-bold text-gray-600 mt-1">
                      <span className="flex items-center gap-1 text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-amber-500" /> {restaurant.rating}
                      </span>
                      <span>•</span>
                      <span>{restaurant.estimatedDeliveryMinutes} {language === 'ar' ? 'دقيقة' : 'min'}</span>
                    </div>
                  </div>
                </button>
              ))}
          </div>
        </div>
      )}

      {customerSubTab === 'orders' && (
        <div className="space-y-6">
          <h2 className="fluid-h2 font-black text-gray-900">
            {language === 'ar' ? 'طلباتي الحالية والسابقة' : 'Mes Commandes'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-sm space-y-3">
                <div className="flex justify-between items-center gap-2 border-b border-gray-100 pb-3">
                  <div className="min-w-0">
                    <span className="font-black text-[#087F5B]">{order.id}</span>
                    <h4 className="font-black text-base truncate">{order.restaurantName}</h4>
                  </div>
                  <span className="bg-emerald-50 text-[#087F5B] text-xs px-3 py-1 rounded-full font-bold shrink-0">
                    {order.status}
                  </span>
                </div>
                <div className="text-xs text-gray-600 space-y-1">
                  {order.items.map((i, idx) => (
                    <div key={idx} className="flex justify-between gap-2">
                      <span>{i.quantity}x {i.nameAr}</span>
                      <span className="font-bold shrink-0">{i.totalPrice} دج</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-gray-100 flex justify-between font-black text-sm">
                  <span>{language === 'ar' ? 'المجموع:' : 'Total:'}</span>
                  <span className="text-[#087F5B]">{order.total} دج</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {customerSubTab === 'favorites' && (
        <div className="space-y-6">
          <h2 className="fluid-h2 font-black text-gray-900">
            {language === 'ar' ? 'المطاعم والوجبات المفضلة' : 'Favoris'}
          </h2>
          <div className="adaptive-restaurant-grid">
            {restaurants
              .filter(r => activeFavorites.includes(r.id))
              .map(r => (
                <button
                  key={r.id}
                  type="button"
                  data-spatial-focusable="true"
                  onClick={() => !readOnly && onSelectRestaurant(r)}
                  className="text-start bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center justify-between gap-3 cursor-pointer w-full"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={r.logo} alt={r.nameAr} className="w-14 h-14 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <h3 className="font-black text-sm text-gray-900 truncate">
                        {language === 'ar' ? r.nameAr : r.nameFr}
                      </h3>
                      <p className="text-xs text-gray-500 truncate">
                        {language === 'ar' ? r.categoryAr : r.categoryFr}
                      </p>
                    </div>
                  </div>
                  <Heart className="w-5 h-5 text-red-500 fill-red-500 shrink-0" />
                </button>
              ))}
          </div>
        </div>
      )}

      {customerSubTab === 'profile' && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
            <div className="w-16 h-16 shrink-0 rounded-2xl bg-emerald-50 text-[#087F5B] flex items-center justify-center font-black text-2xl">
              👤
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-black text-gray-900 truncate">{currentUser.name}</h2>
              <p className="text-xs text-gray-500 truncate">
                {currentUser.phone} • {currentUser.email}
              </p>
            </div>
          </div>

          <div className="space-y-4 text-xs font-bold text-gray-700">
            <div className="p-4 bg-gray-50 rounded-2xl flex justify-between items-center gap-2">
              <span>{language === 'ar' ? 'العنوان الافتراضي' : 'Adresse'}</span>
              <span className="text-[#087F5B]">{language === 'ar' ? 'حي النخيل، الوادي' : 'El Oued'}</span>
            </div>
            <div className="p-4 bg-gray-50 rounded-2xl flex justify-between items-center gap-2">
              <span>{language === 'ar' ? 'حالة الحساب' : 'Statut'}</span>
              <span className="text-emerald-600">{language === 'ar' ? 'نشط ومعتمد' : 'Actif'}</span>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Customer Bottom Navigation Bar */}
      {isMobile && (
        <nav
          aria-label="Customer Navigation"
          className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-emerald-100 z-30 px-2 py-1.5 shadow-lg"
        >
          <div className="flex items-center justify-around">
            <button
              type="button"
              onClick={() => setCustomerSubTab('home')}
              className={`min-h-[44px] min-w-[56px] flex flex-col items-center justify-center gap-0.5 p-1.5 rounded-xl transition ${
                customerSubTab === 'home' ? 'text-[#087F5B] font-black' : 'text-gray-400 font-medium'
              }`}
            >
              <Utensils className="w-5 h-5" />
              <span className="text-[10px]">{language === 'ar' ? 'الرئيسية' : 'Accueil'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCustomerSubTab('search')}
              className={`min-h-[44px] min-w-[56px] flex flex-col items-center justify-center gap-0.5 p-1.5 rounded-xl transition ${
                customerSubTab === 'search' ? 'text-[#087F5B] font-black' : 'text-gray-400 font-medium'
              }`}
            >
              <Search className="w-5 h-5" />
              <span className="text-[10px]">{language === 'ar' ? 'بحث' : 'Recherche'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCustomerSubTab('orders');
                onOpenOrders();
              }}
              className={`min-h-[44px] min-w-[56px] flex flex-col items-center justify-center gap-0.5 p-1.5 rounded-xl transition ${
                customerSubTab === 'orders' ? 'text-[#087F5B] font-black' : 'text-gray-400 font-medium'
              }`}
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="text-[10px]">{language === 'ar' ? 'الطلبات' : 'Commandes'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCustomerSubTab('favorites')}
              className={`min-h-[44px] min-w-[56px] flex flex-col items-center justify-center gap-0.5 p-1.5 rounded-xl transition ${
                customerSubTab === 'favorites' ? 'text-[#087F5B] font-black' : 'text-gray-400 font-medium'
              }`}
            >
              <Heart className="w-5 h-5" />
              <span className="text-[10px]">{language === 'ar' ? 'المفضلة' : 'Favoris'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCustomerSubTab('profile')}
              className={`min-h-[44px] min-w-[56px] flex flex-col items-center justify-center gap-0.5 p-1.5 rounded-xl transition ${
                customerSubTab === 'profile' ? 'text-[#087F5B] font-black' : 'text-gray-400 font-medium'
              }`}
            >
              <UserIcon className="w-5 h-5" />
              <span className="text-[10px]">{language === 'ar' ? 'حسابي' : 'Profil'}</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}

const NAV_ITEMS: AdaptiveNavItem[] = [
  { id: 'customer', labelAr: 'واجهة الزبون', labelFr: 'Client', shortcut: 'Alt+1', icon: Utensils },
  { id: 'restaurant', labelAr: 'لوحة المطعم', labelFr: 'Restaurant', shortcut: 'Alt+2', icon: Store },
  { id: 'driver', labelAr: 'تطبيق الموصل', labelFr: 'Livreur', shortcut: 'Alt+3', icon: Bike },
  { id: 'admin', labelAr: 'الإدارة الكبرى', labelFr: 'Admin', shortcut: 'Alt+4', icon: ShieldCheck },
];

function MainApp() {
  const { activeRole, setActiveRole, language, setLanguage, cart, orders } = useOuedFood();
  const profile = useSurfaceProfile();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  // Listen for Google Maps Platform quota/auth events
  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Sync RTL/LTR direction and lang attribute on <html>
  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  // Spatial D-pad navigation for TV + Keyboard shortcuts for Desktop
  useSpatialNavigation({
    surface: profile.surface,
    isRtl: language === 'ar',
    onSelectRole: setActiveRole,
    onFocusSearch: () => searchInputRef.current?.focus(),
    onEscape: () => {
      if (isCheckoutOpen) setIsCheckoutOpen(false);
      else if (isCartOpen) setIsCartOpen(false);
      else if (isOrdersOpen) setIsOrdersOpen(false);
      else if (selectedRestaurant) setSelectedRestaurant(null);
    },
  });

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const activeOrdersCount = orders.filter(
    o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
  ).length;

  return (
    <>
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <AdaptiveShell
        profile={profile}
        navItems={NAV_ITEMS}
        activeRole={activeRole}
        onSelectRole={setActiveRole}
        language={language}
        onToggleLanguage={() => setLanguage(language === 'ar' ? 'fr' : 'ar')}
        cartCount={cartCount}
        activeOrdersCount={activeOrdersCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
        headerContent={
          <Header
            onOpenCart={() => setIsCartOpen(true)}
            onOpenOrders={() => setIsOrdersOpen(true)}
            activeTab={activeRole}
            setActiveTab={(tab) => {
              if (tab === 'customer' || tab === 'restaurant' || tab === 'driver' || tab === 'admin') {
                setActiveRole(tab);
              }
            }}
          />
        }
      >
        {activeRole === 'customer' && (
          <CustomerMainView
            onSelectRestaurant={(rest) => setSelectedRestaurant(rest)}
            onOpenOrders={() => setIsOrdersOpen(true)}
            searchInputRef={searchInputRef}
            isMobile={profile.surface === 'mobile'}
            readOnly={profile.surface === 'kiosk' && profile.kioskReadOnly}
          />
        )}

        {activeRole === 'restaurant' && <RestaurantDashboard />}
        {activeRole === 'driver' && <DriverApp />}
        {activeRole === 'admin' && <SuperAdminDashboard />}
      </AdaptiveShell>

      {/* Modals & Drawers */}
      {selectedRestaurant && (
        <RestaurantDetailModal
          restaurant={selectedRestaurant}
          onClose={() => setSelectedRestaurant(null)}
          onOpenCart={() => {
            setSelectedRestaurant(null);
            setIsCartOpen(true);
          }}
        />
      )}

      {isCartOpen && (
        <CartDrawer
          onClose={() => setIsCartOpen(false)}
          onProceedToCheckout={() => {
            setIsCartOpen(false);
            setIsCheckoutOpen(true);
          }}
        />
      )}

      {isCheckoutOpen && (
        <CheckoutModal
          onClose={() => setIsCheckoutOpen(false)}
          onOrderSuccess={() => {
            setIsCheckoutOpen(false);
            setIsOrdersOpen(true);
          }}
        />
      )}

      {isOrdersOpen && (
        <CustomerOrdersModal onClose={() => setIsOrdersOpen(false)} />
      )}

      {/* Subtle dev-only / Ctrl+Shift+I toggleable Surface Inspector */}
      <SurfaceInspector profile={profile} language={language} />
    </>
  );
}

export default function App() {
  return (
    <OuedFoodProvider>
      <MainApp />
    </OuedFoodProvider>
  );
}
