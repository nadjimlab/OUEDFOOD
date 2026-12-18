import React, { useState } from 'react';
import { useOuedFood } from '../../context/OuedFoodContext';
import { 
  ShieldCheck, Store, Bike, Users, ShoppingBag, 
  DollarSign, CheckCircle2, XCircle, Tag, LifeBuoy, Activity 
} from 'lucide-react';

export const SuperAdminDashboard: React.FC = () => {
  const { 
    restaurants, drivers, orders, coupons, supportTickets, 
    auditLogs, approveRestaurant, approveDriver, resolveSupportTicket, language 
  } = useOuedFood();

  const [adminTab, setAdminTab] = useState<'overview' | 'restaurants' | 'drivers' | 'support' | 'logs'>('overview');

  const totalGrossSales = orders.reduce((sum, o) => sum + o.subtotal, 0);
  const totalCommissions = Math.round(totalGrossSales * 0.12); // ~12% platform commission

  return (
    <div className="space-y-8 pb-16">
      
      {/* Admin Header Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-emerald-950 to-[#087F5B] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-bold text-[#FF9F43] mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>{language === 'ar' ? 'لوحة تحكم المشرف العام (Super Admin)' : 'Panneau Super Admin'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            {language === 'ar' ? 'إدارة منصة وادي فود المركزية' : 'Administration Centrale OUEDFOOD'}
          </h1>
          <p className="text-xs text-gray-300 mt-1">
            {language === 'ar' ? 'ولاية الوادي والولايات المجاورة • نظام متكامل' : 'El Oued & Wilayas'}
          </p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-[#087F5B] flex items-center justify-center font-bold">
            <DollarSign className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-[#087F5B]">{totalGrossSales} دج</div>
          <div className="text-xs text-gray-500 font-bold">{language === 'ar' ? 'إجمالي مبيعات المنصة' : 'Ventes globales'}</div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-gray-900">{orders.length}</div>
          <div className="text-xs text-gray-500 font-bold">{language === 'ar' ? 'إجمالي الطلبات' : 'Commandes'}</div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Store className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-gray-900">{restaurants.length}</div>
          <div className="text-xs text-gray-500 font-bold">{language === 'ar' ? 'المطاعم المسجلة' : 'Restaurants'}</div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Bike className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-gray-900">{drivers.length}</div>
          <div className="text-xs text-gray-500 font-bold">{language === 'ar' ? 'سائقو التوصيل' : 'Livreurs'}</div>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex gap-3 border-b border-gray-200 pb-3 overflow-x-auto">
        <button
          onClick={() => setAdminTab('overview')}
          className={`px-5 py-2.5 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition ${
            adminTab === 'overview' ? 'bg-[#087F5B] text-white shadow' : 'bg-white text-gray-700 border border-gray-100'
          }`}
        >
          {language === 'ar' ? 'نظرة عامة والمالية' : 'Vue d’ensemble'}
        </button>

        <button
          onClick={() => setAdminTab('restaurants')}
          className={`px-5 py-2.5 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition ${
            adminTab === 'restaurants' ? 'bg-[#087F5B] text-white shadow' : 'bg-white text-gray-700 border border-gray-100'
          }`}
        >
          {language === 'ar' ? `المطاعم (${restaurants.length})` : 'Restaurants'}
        </button>

        <button
          onClick={() => setAdminTab('drivers')}
          className={`px-5 py-2.5 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition ${
            adminTab === 'drivers' ? 'bg-[#087F5B] text-white shadow' : 'bg-white text-gray-700 border border-gray-100'
          }`}
        >
          {language === 'ar' ? `السائقين (${drivers.length})` : 'Livreurs'}
        </button>

        <button
          onClick={() => setAdminTab('support')}
          className={`px-5 py-2.5 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition ${
            adminTab === 'support' ? 'bg-[#087F5B] text-white shadow' : 'bg-white text-gray-700 border border-gray-100'
          }`}
        >
          {language === 'ar' ? `الدعم الفني (${supportTickets.filter(t => t.status === 'OPEN').length})` : 'Support'}
        </button>

        <button
          onClick={() => setAdminTab('logs')}
          className={`px-5 py-2.5 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition ${
            adminTab === 'logs' ? 'bg-[#087F5B] text-white shadow' : 'bg-white text-gray-700 border border-gray-100'
          }`}
        >
          {language === 'ar' ? 'سجل التدقيق (Audit Logs)' : 'Journaux d’audit'}
        </button>
      </div>

      {/* Tab 1: Overview & Financials */}
      {adminTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-black text-base text-gray-900">
              {language === 'ar' ? 'الملخص المالي والعمولات' : 'Résumé financier'}
            </h3>
            <div className="space-y-3 text-xs font-bold text-gray-600">
              <div className="flex justify-between p-3 bg-gray-50 rounded-xl">
                <span>إجمالي المبيعات</span>
                <span className="text-gray-900 font-black">{totalGrossSales} دج</span>
              </div>
              <div className="flex justify-between p-3 bg-emerald-50 rounded-xl text-[#087F5B]">
                <span>عمولات المنصة (12%)</span>
                <span className="font-black">{totalCommissions} دج</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-black text-base text-gray-900">
              {language === 'ar' ? 'القسائم والعروض النشطة' : 'Coupons actifs'}
            </h3>
            <div className="space-y-2">
              {coupons.map(coupon => (
                <div key={coupon.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl text-xs font-bold">
                  <span className="font-mono text-[#087F5B]">{coupon.code}</span>
                  <span>خصم {coupon.discountPercent}%</span>
                  <span className="text-emerald-600">نشط</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Restaurants Management */}
      {adminTab === 'restaurants' && (
        <div className="space-y-4">
          <h2 className="text-lg font-black text-gray-900">
            {language === 'ar' ? 'إدارة واعتماد المطاعم' : 'Gestion des restaurants'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {restaurants.map(r => (
              <div key={r.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={r.logo} alt={r.nameAr} className="w-12 h-12 rounded-xl object-cover" />
                  <div>
                    <h3 className="font-black text-sm text-gray-900">{r.nameAr}</h3>
                    <p className="text-xs text-gray-400">{r.address}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    r.isOpen ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {r.isOpen ? 'نشط' : 'معلق'}
                  </span>
                  {!r.isOpen && (
                    <button
                      onClick={() => approveRestaurant(r.id)}
                      className="px-3 py-1.5 bg-[#087F5B] text-white text-xs font-bold rounded-xl"
                    >
                      اعتماد
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Drivers Management */}
      {adminTab === 'drivers' && (
        <div className="space-y-4">
          <h2 className="text-lg font-black text-gray-900">
            {language === 'ar' ? 'سائقي التوصيل المعتمدين' : 'Livreurs'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {drivers.map(d => (
              <div key={d.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <h3 className="font-black text-sm text-gray-900">{d.name}</h3>
                  <p className="text-xs text-gray-400">{d.phone} • {d.vehicle}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  {d.isOnline ? 'متصل الآن' : 'غير متصل'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Support Tickets */}
      {adminTab === 'support' && (
        <div className="space-y-4">
          <h2 className="text-lg font-black text-gray-900">
            {language === 'ar' ? 'تذاكر الدعم الفني والشكاوى' : 'Support'}
          </h2>
          <div className="space-y-3">
            {supportTickets.map(ticket => (
              <div key={ticket.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-xs text-[#087F5B]">{ticket.id}</span>
                    <span className="font-bold text-sm text-gray-900">{ticket.subject}</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{ticket.message} ({ticket.userName})</p>
                </div>
                {ticket.status === 'OPEN' ? (
                  <button
                    onClick={() => resolveSupportTicket(ticket.id)}
                    className="px-4 py-2 bg-[#087F5B] text-white text-xs font-black rounded-xl"
                  >
                    حل المشكلة
                  </button>
                ) : (
                  <span className="text-xs text-emerald-600 font-bold">تم الحل</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Audit Logs */}
      {adminTab === 'logs' && (
        <div className="space-y-4">
          <h2 className="text-lg font-black text-gray-900">
            {language === 'ar' ? 'سجل التدقيق والأمان' : 'Journaux d’audit'}
          </h2>
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-3">
            {auditLogs.map(log => (
              <div key={log.id} className="flex items-center justify-between py-2 border-b border-gray-100 text-xs font-mono">
                <div>
                  <span className="text-[#087F5B] font-bold">[{log.action}]</span> {log.details}
                </div>
                <div className="text-gray-400 text-[10px]">{new Date(log.timestamp).toLocaleTimeString()}</div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
