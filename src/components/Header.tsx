import React, { useState } from 'react';
import { useOuedFood } from '../context/OuedFoodContext';
import { UserRole } from '../types';
import { 
  Utensils, ShoppingBag, Store, Bike, ShieldCheck, 
  Globe, Bell, Menu, X, ChevronDown, CheckCircle2 
} from 'lucide-react';

interface HeaderProps {
  onOpenCart: () => void;
  onOpenOrders: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenCart, onOpenOrders, activeTab, setActiveTab }) => {
  const { activeRole, setActiveRole, currentUser, language, setLanguage, cart, orders } = useOuedFood();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const activeOrdersCount = orders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length;

  const roleLabels: Record<UserRole, { ar: string; fr: string; icon: any }> = {
    customer: { ar: 'واجهة الزبون', fr: 'Client App', icon: Utensils },
    restaurant: { ar: 'لوحة المطعم', fr: 'Restaurant Dashboard', icon: Store },
    driver: { ar: 'تطبيق الموصل', fr: 'Driver App', icon: Bike },
    admin: { ar: 'لوحة الإدارة الكبرى', fr: 'Super Admin', icon: ShieldCheck }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-sm border-b border-emerald-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Logo & Tagline */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#087F5B] to-[#20A36B] flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
            <Utensils className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-[#087F5B]">OUEDFOOD</span>
              <span className="bg-orange-100 text-[#FF9F43] text-xs px-2 py-0.5 rounded-full font-bold hidden sm:inline-block">
                وادي فود
              </span>
            </div>
            <p className="text-xs text-gray-500 font-medium hidden sm:block">
              {language === 'ar' ? 'طلبك يوصل حتى لباب دارك' : 'Livraison rapide à El Oued'}
            </p>
          </div>
        </div>

        {/* Role Switcher (Multi-role ecosystem switcher) */}
        <div className="relative hidden md:block">
          <button 
            onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-[#087F5B] rounded-xl font-bold transition border border-emerald-200"
          >
            {React.createElement(roleLabels[activeRole].icon, { className: 'w-4 h-4' })}
            <span>{language === 'ar' ? roleLabels[activeRole].ar : roleLabels[activeRole].fr}</span>
            <ChevronDown className="w-4 h-4" />
          </button>

          {roleDropdownOpen && (
            <div className="absolute top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-50">
              <div className="text-xs font-semibold text-gray-400 px-3 py-1.5 uppercase">
                {language === 'ar' ? 'اختر واجهة الاستخدام' : 'Sélectionner l’interface'}
              </div>
              {(['customer', 'restaurant', 'driver', 'admin'] as UserRole[]).map(role => {
                const IconComponent = roleLabels[role].icon;
                const isSelected = activeRole === role;
                return (
                  <button
                    key={role}
                    onClick={() => {
                      setActiveRole(role);
                      setRoleDropdownOpen(false);
                      if (role === 'customer') setActiveTab('home');
                      if (role === 'restaurant') setActiveTab('restaurant-dash');
                      if (role === 'driver') setActiveTab('driver-dash');
                      if (role === 'admin') setActiveTab('admin-dash');
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                      isSelected ? 'bg-[#087F5B] text-white' : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <IconComponent className="w-4 h-4" />
                      <span>{language === 'ar' ? roleLabels[role].ar : roleLabels[role].fr}</span>
                    </div>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Actions: Language, Orders, Cart */}
        <div className="flex items-center gap-3">
          
          {/* Language Toggle */}
          <button
            onClick={() => setLanguage(language === 'ar' ? 'fr' : 'ar')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
            title="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-[#087F5B]" />
            <span>{language === 'ar' ? 'Français' : 'العربية'}</span>
          </button>

          {/* Customer Orders status button */}
          {activeRole === 'customer' && (
            <button
              onClick={onOpenOrders}
              className="relative p-2.5 rounded-xl bg-gray-100 hover:bg-emerald-50 text-gray-700 hover:text-[#087F5B] transition flex items-center gap-1.5 font-bold text-xs"
              title="My Orders"
            >
              <Bell className="w-4 h-4" />
              <span className="hidden sm:inline">{language === 'ar' ? 'طلباتي' : 'Commandes'}</span>
              {activeOrdersCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#FF9F43] text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-black animate-pulse">
                  {activeOrdersCount}
                </span>
              )}
            </button>
          )}

          {/* Cart Button (Customer only) */}
          {activeRole === 'customer' && (
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-2 px-4 py-2.5 bg-[#087F5B] hover:bg-[#065F43] text-white rounded-xl font-bold shadow-md shadow-emerald-700/20 transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">{language === 'ar' ? 'السلة' : 'Panier'}</span>
              {cartCount > 0 && (
                <span className="bg-[#FF9F43] text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-black">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2.5 rounded-xl bg-gray-100 text-gray-700"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 px-4 py-4 space-y-3">
          <div className="text-xs font-bold text-gray-400 uppercase">
            {language === 'ar' ? 'اختر واجهة الاستخدام' : 'Sélectionner l’interface'}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['customer', 'restaurant', 'driver', 'admin'] as UserRole[]).map(role => {
              const IconComponent = roleLabels[role].icon;
              const isSelected = activeRole === role;
              return (
                <button
                  key={role}
                  onClick={() => {
                    setActiveRole(role);
                    setMobileMenuOpen(false);
                    if (role === 'customer') setActiveTab('home');
                    if (role === 'restaurant') setActiveTab('restaurant-dash');
                    if (role === 'driver') setActiveTab('driver-dash');
                    if (role === 'admin') setActiveTab('admin-dash');
                  }}
                  className={`flex items-center gap-2 p-3 rounded-xl text-xs font-bold transition ${
                    isSelected ? 'bg-[#087F5B] text-white' : 'bg-gray-50 text-gray-700'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  <span>{language === 'ar' ? roleLabels[role].ar : roleLabels[role].fr}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
