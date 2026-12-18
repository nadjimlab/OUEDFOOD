import React, { useState } from 'react';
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
import { Restaurant, UserRole } from './types';
import { 
  Utensils, Search, ShoppingBag, Heart, User as UserIcon, 
  Store, Bike, ShieldCheck, Clock, MapPin, Star, Sparkles, Plus, Minus 
} from 'lucide-react';

function CustomerMainView({ onSelectRestaurant, onOpenCart, onOpenOrders }: { 
  onSelectRestaurant: (rest: Restaurant) => void;
  onOpenCart: () => void;
  onOpenOrders: () => void;
}) {
  const { restaurants, menuItems, language, cart, orders, currentUser, supportTickets, createSupportTicket } = useOuedFood();
  const [customerSubTab, setCustomerSubTab] = useState<'home' | 'search' | 'orders' | 'favorites' | 'profile'>('home');
  const [searchFilterQuery, setSearchFilterQuery] = useState('');
  const [activeFavorites, setActiveFavorites] = useState<string[]>(['rest-1', 'item-1']);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const toggleFavorite = (id: string) => {
    setActiveFavorites(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="pb-24">
      {customerSubTab === 'home' && (
        <CustomerHome onSelectRestaurant={onSelectRestaurant} />
      )}

      {customerSubTab === 'search' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
            <h2 className="text-xl font-black text-gray-900">
              {language === 'ar' ? 'بحث واستكشاف المطاعم والوجبات' : 'Recherche avancée'}
            </h2>
            <div className="relative">
              <Search className="absolute right-4 top-3.5 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchFilterQuery}
                onChange={(e) => setSearchFilterQuery(e.target.value)}
                placeholder={language === 'ar' ? 'ابحث باسم المطعم أو الأكلة...' : 'Rechercher...'}
                className="w-full pr-12 pl-4 py-3 bg-gray-50 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#087F5B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {restaurants
              .filter(r => r.nameAr.toLowerCase().includes(searchFilterQuery.toLowerCase()) || r.categoryAr.includes(searchFilterQuery))
              .map(restaurant => (
                <div
                  key={restaurant.id}
                  onClick={() => onSelectRestaurant(restaurant)}
                  className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-4 cursor-pointer hover:shadow-md transition"
                >
                  <img src={restaurant.logo} alt={restaurant.nameAr} className="w-16 h-16 rounded-xl object-cover" />
                  <div className="flex-1">
                    <h3 className="font-black text-base text-gray-900">{restaurant.nameAr}</h3>
                    <p className="text-xs text-gray-500">{restaurant.categoryAr}</p>
                    <div className="flex items-center gap-3 text-xs font-bold text-gray-600 mt-1">
                      <span className="flex items-center gap-1 text-amber-500"><Star className="w-3.5 h-3.5 fill-amber-500" /> {restaurant.rating}</span>
                      <span>•</span>
                      <span>{restaurant.estimatedDeliveryMinutes} دقيقة</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {customerSubTab === 'orders' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-black text-gray-900">
            {language === 'ar' ? 'طلباتي الحالية والسابقة' : 'Mes Commandes'}
          </h2>
          <div className="space-y-4">
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-3">
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <div>
                    <span className="font-black text-[#087F5B]">{order.id}</span>
                    <h4 className="font-black text-base">{order.restaurantName}</h4>
                  </div>
                  <span className="bg-emerald-50 text-[#087F5B] text-xs px-3 py-1 rounded-full font-bold">
                    {order.status}
                  </span>
                </div>
                <div className="text-xs text-gray-600 space-y-1">
                  {order.items.map((i, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{i.quantity}x {i.nameAr}</span>
                      <span className="font-bold">{i.totalPrice} دج</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-gray-100 flex justify-between font-black text-sm">
                  <span>المجموع:</span>
                  <span className="text-[#087F5B]">{order.total} دج</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {customerSubTab === 'favorites' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-black text-gray-900">
            {language === 'ar' ? 'المطاعم والوجبات المفضلة' : 'Favoris'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {restaurants.filter(r => activeFavorites.includes(r.id)).map(r => (
              <div
                key={r.id}
                onClick={() => onSelectRestaurant(r)}
                className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <img src={r.logo} alt={r.nameAr} className="w-14 h-14 rounded-xl object-cover" />
                  <div>
                    <h3 className="font-black text-sm text-gray-900">{r.nameAr}</h3>
                    <p className="text-xs text-gray-500">{r.categoryAr}</p>
                  </div>
                </div>
                <Heart className="w-5 h-5 text-red-500 fill-red-500" />
              </div>
            ))}
          </div>
        </div>
      )}

      {customerSubTab === 'profile' && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-[#087F5B] flex items-center justify-center font-black text-2xl">
              👤
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900">{currentUser.name}</h2>
              <p className="text-xs text-gray-500">{currentUser.phone} • {currentUser.email}</p>
            </div>
          </div>

          <div className="space-y-4 text-xs font-bold text-gray-700">
            <div className="p-4 bg-gray-50 rounded-2xl flex justify-between items-center">
              <span>{language === 'ar' ? 'العنوان الافتراضي' : 'Adresse'}</span>
              <span className="text-[#087F5B]">حي النخيل، الوادي</span>
            </div>
            <div className="p-4 bg-gray-50 rounded-2xl flex justify-between items-center">
              <span>{language === 'ar' ? 'حالة الحساب' : 'Statut'}</span>
              <span className="text-emerald-600">نشط ومعتمد</span>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Customer Bottom Navigation Bar */}
      <nav aria-label="Customer Navigation" className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-emerald-100 z-30 px-4 py-2 sm:hidden">
        <div className="flex items-center justify-around">
          <button
            onClick={() => setCustomerSubTab('home')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition ${
              customerSubTab === 'home' ? 'text-[#087F5B] font-black' : 'text-gray-400 font-medium'
            }`}
          >
            <Utensils className="w-5 h-5" />
            <span className="text-[10px]">{language === 'ar' ? 'الرئيسية' : 'Accueil'}</span>
          </button>

          <button
            onClick={() => setCustomerSubTab('search')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition ${
              customerSubTab === 'search' ? 'text-[#087F5B] font-black' : 'text-gray-400 font-medium'
            }`}
          >
            <Search className="w-5 h-5" />
            <span className="text-[10px]">{language === 'ar' ? 'بحث' : 'Recherche'}</span>
          </button>

          <button
            onClick={() => { setCustomerSubTab('orders'); onOpenOrders(); }}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition ${
              customerSubTab === 'orders' ? 'text-[#087F5B] font-black' : 'text-gray-400 font-medium'
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
            <span className="text-[10px]">{language === 'ar' ? 'الطلبات' : 'Commandes'}</span>
          </button>

          <button
            onClick={() => setCustomerSubTab('favorites')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition ${
              customerSubTab === 'favorites' ? 'text-[#087F5B] font-black' : 'text-gray-400 font-medium'
            }`}
          >
            <Heart className="w-5 h-5" />
            <span className="text-[10px]">{language === 'ar' ? 'المفضلة' : 'Favoris'}</span>
          </button>

          <button
            onClick={() => setCustomerSubTab('profile')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition ${
              customerSubTab === 'profile' ? 'text-[#087F5B] font-black' : 'text-gray-400 font-medium'
            }`}
          >
            <UserIcon className="w-5 h-5" />
            <span className="text-[10px]">{language === 'ar' ? 'حسابي' : 'Profil'}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

function MainApp() {
  const { activeRole, setActiveRole, language } = useOuedFood();
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F9F7] text-[#17231D] font-['Cairo',sans-serif] flex flex-col justify-between">
      
      <Header
        onOpenCart={() => setIsCartOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
        activeTab={activeRole}
        setActiveTab={(tab) => {
          if (tab === 'customer') setActiveRole('customer');
          if (tab === 'restaurant') setActiveRole('restaurant');
          if (tab === 'driver') setActiveRole('driver');
          if (tab === 'admin') setActiveRole('admin');
        }}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {activeRole === 'customer' && (
          <CustomerMainView
            onSelectRestaurant={(rest) => setSelectedRestaurant(rest)}
            onOpenCart={() => setIsCartOpen(true)}
            onOpenOrders={() => setIsOrdersOpen(true)}
          />
        )}

        {activeRole === 'restaurant' && <RestaurantDashboard />}
        {activeRole === 'driver' && <DriverApp />}
        {activeRole === 'admin' && <SuperAdminDashboard />}
      </main>

      {/* Restaurant Detail Modal */}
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

      {/* Cart Drawer */}
      {isCartOpen && (
        <CartDrawer
          onClose={() => setIsCartOpen(false)}
          onProceedToCheckout={() => {
            setIsCartOpen(false);
            setIsCheckoutOpen(true);
          }}
        />
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <CheckoutModal
          onClose={() => setIsCheckoutOpen(false)}
          onOrderSuccess={(orderId) => {
            setIsCheckoutOpen(false);
            setIsOrdersOpen(true);
          }}
        />
      )}

      {/* Customer Orders Modal */}
      {isOrdersOpen && (
        <CustomerOrdersModal
          onClose={() => setIsOrdersOpen(false)}
        />
      )}

      {/* Desktop Floating Role Switcher Footer Bar */}
      <footer className="bg-white/95 backdrop-blur-md border-t border-emerald-100 py-3 px-4 sticky bottom-0 z-30 shadow-lg hidden sm:block">
        <div className="max-w-3xl mx-auto flex items-center justify-around gap-2 text-xs font-black">
          <button
            onClick={() => setActiveRole('customer')}
            className={`flex items-center gap-1.5 px-5 py-2.5 rounded-2xl transition ${
              activeRole === 'customer' ? 'bg-[#087F5B] text-white shadow-lg' : 'bg-gray-100 text-gray-700 hover:bg-emerald-50'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>{language === 'ar' ? 'واجهة الزبون' : 'Client'}</span>
          </button>

          <button
            onClick={() => setActiveRole('restaurant')}
            className={`flex items-center gap-1.5 px-5 py-2.5 rounded-2xl transition ${
              activeRole === 'restaurant' ? 'bg-[#087F5B] text-white shadow-lg' : 'bg-gray-100 text-gray-700 hover:bg-emerald-50'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>{language === 'ar' ? 'لوحة المطعم' : 'Restaurant'}</span>
          </button>

          <button
            onClick={() => setActiveRole('driver')}
            className={`flex items-center gap-1.5 px-5 py-2.5 rounded-2xl transition ${
              activeRole === 'driver' ? 'bg-[#087F5B] text-white shadow-lg' : 'bg-gray-100 text-gray-700 hover:bg-emerald-50'
            }`}
          >
            <Bike className="w-4 h-4" />
            <span>{language === 'ar' ? 'تطبيق الموصل' : 'Livreur'}</span>
          </button>

          <button
            onClick={() => setActiveRole('admin')}
            className={`flex items-center gap-1.5 px-5 py-2.5 rounded-2xl transition ${
              activeRole === 'admin' ? 'bg-[#087F5B] text-white shadow-lg' : 'bg-gray-100 text-gray-700 hover:bg-emerald-50'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{language === 'ar' ? 'الإدارة الكبرى' : 'Admin'}</span>
          </button>
        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <OuedFoodProvider>
      <MainApp />
    </OuedFoodProvider>
  );
}
