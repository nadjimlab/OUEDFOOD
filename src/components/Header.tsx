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

export const Header: React.FC<HeaderProps> = ({
  onOpenCart,
  onOpenOrders,
  setActiveTab,
}) => {
  const { activeRole, setActiveRole, language, setLanguage, cart, orders } = useOuedFood();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const activeOrdersCount = orders.filter(
    o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
  ).length;

  const roleLabels: Record<UserRole, { ar: string; fr: string; icon: React.ComponentType<{ className?: string }> }> = {
    customer: { ar: 'واجهة الزبون', fr: 'Client App', icon: Utensils },
    restaurant: { ar: 'لوحة المطعم', fr: 'Restaurant Dashboard', icon: Store },
    driver: { ar: 'تطبيق الموصل', fr: 'Driver App', icon: Bike },
    admin: { ar: 'لوحة الإدارة الكبرى', fr: 'Super Admin', icon: ShieldCheck },
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-sm border-b border-emerald-100">
      <div className="max-w-[1600px] mx-auto px-inline-fluid h-20 flex items-center justify-between gap-2">
        {/* Logo & Tagline */}
        <button
          type="button"
          className="flex items-center gap-2.5 sm:gap-3 cursor-pointer text-start min-w-0 min-h-[44px]"
          onClick={() => {
            setActiveRole('customer');
            setActiveTab('customer');
          }}
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-2xl bg-gradient-to-tr from-[#087F5B] to-[#20A36B] flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
            <Utensils className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-lg sm:text-2xl font-black tracking-tight text-[#087F5B]">
                OUEDFOOD
              </span>
              <span className="bg-orange-100 text-[#FF9F43] text-xs px-2 py-0.5 rounded-full font-bold hidden sm:inline-block shrink-0">
                وادي فود
              </span>
            </div>
            <p className="text-xs text-gray-500 font-medium hidden sm:block truncate">
              {language === 'ar' ? 'طلبك يوصل حتى لباب دارك' : 'Livraison rapide à El Oued'}
            </p>
          </div>
        </button>

        {/* Compact Role Dropdown (tablet/desktop secondary quick switcher) */}
        <div className="relative hidden md:block lg:hidden">
          <button
            type="button"
            onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
            className="min-h-[44px] flex items-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-[#087F5B] rounded-xl font-bold transition border border-emerald-200 text-sm"
          >
            {React.createElement(roleLabels[activeRole].icon, { className: 'w-4 h-4 shrink-0' })}
            <span>{language === 'ar' ? roleLabels[activeRole].ar : roleLabels[activeRole].fr}</span>
            <ChevronDown className="w-4 h-4 shrink-0" />
          </button>

          {roleDropdownOpen && (
            <div className="absolute top-full mt-2 end-0 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-50">
              <div className="text-xs font-semibold text-gray-400 px-3 py-1.5 uppercase">
                {language === 'ar' ? 'اختر واجهة الاستخدام' : 'Sélectionner l’interface'}
              </div>
              {(['customer', 'restaurant', 'driver', 'admin'] as UserRole[]).map(role => {
                const IconComponent = roleLabels[role].icon;
                const isSelected = activeRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      setActiveRole(role);
                      setRoleDropdownOpen(false);
                      setActiveTab(role);
                    }}
                    className={`w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition ${
                      isSelected ? 'bg-[#087F5B] text-white' : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <IconComponent className="w-4 h-4" />
                      <span>{language === 'ar' ? roleLabels[role].ar : roleLabels[role].fr}</span>
                    </span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Actions: Language, Orders, Cart */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setLanguage(language === 'ar' ? 'fr' : 'ar')}
            className="min-h-[44px] flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
            title="Switch Language"
          >
            <Globe className="w-4 h-4 text-[#087F5B] shrink-0" />
            <span>{language === 'ar' ? 'Français' : 'العربية'}</span>
          </button>

          {activeRole === 'customer' && (
            <button
              type="button"
              onClick={onOpenOrders}
              className="relative min-h-[44px] min-w-[44px] p-2.5 rounded-xl bg-gray-100 hover:bg-emerald-50 text-gray-700 hover:text-[#087F5B] transition flex items-center justify-center gap-1.5 font-bold text-xs"
              title="My Orders"
              aria-label={language === 'ar' ? 'طلباتي' : 'Mes commandes'}
            >
              <Bell className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{language === 'ar' ? 'طلباتي' : 'Commandes'}</span>
              {activeOrdersCount > 0 && (
                <span className="absolute -top-1 -end-1 bg-[#FF9F43] text-white text-[10px] min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center font-black">
                  {activeOrdersCount}
                </span>
              )}
            </button>
          )}

          {activeRole === 'customer' && (
            <button
              type="button"
              onClick={onOpenCart}
              className="relative min-h-[44px] flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-[#087F5B] hover:bg-[#065F43] text-white rounded-xl font-bold shadow-md shadow-emerald-700/20 transition text-xs sm:text-sm"
              aria-label={language === 'ar' ? 'السلة' : 'Panier'}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{language === 'ar' ? 'السلة' : 'Panier'}</span>
              {cartCount > 0 && (
                <span className="bg-[#FF9F43] text-white text-xs min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center font-black">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden min-h-[44px] min-w-[44px] p-2.5 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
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
                  type="button"
                  onClick={() => {
                    setActiveRole(role);
                    setMobileMenuOpen(false);
                    setActiveTab(role);
                  }}
                  className={`min-h-[44px] flex items-center gap-2 p-3 rounded-xl text-xs font-bold transition ${
                    isSelected ? 'bg-[#087F5B] text-white' : 'bg-gray-50 text-gray-700'
                  }`}
                >
                  <IconComponent className="w-4 h-4 shrink-0" />
                  <span className="truncate">{language === 'ar' ? roleLabels[role].ar : roleLabels[role].fr}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
