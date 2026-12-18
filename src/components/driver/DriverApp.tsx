import React, { useState } from 'react';
import { useOuedFood } from '../../context/OuedFoodContext';
import { Order, OrderStatus } from '../../types';
import { 
  Bike, MapPin, Phone, CheckCircle2, QrCode, 
  Navigation, DollarSign, Power, Clock, ChevronRight 
} from 'lucide-react';

export const DriverApp: React.FC = () => {
  const { 
    orders, drivers, toggleDriverOnline, updateOrderStatus, 
    assignDriverToOrder, verifyOrderQr, language 
  } = useOuedFood();

  // Current driver preset (driver-1)
  const currentDriver = drivers[0];
  
  // Driver sees all active orders or orders assigned to them
  const driverOrders = orders.filter(o => 
    o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
  );

  const [activeTab, setActiveTab] = useState<'available' | 'active' | 'history'>('active');
  const [activeQrScanOrder, setActiveQrScanOrder] = useState<Order | null>(null);
  const [scanToken, setScanToken] = useState('');

  const completedCount = orders.filter(o => o.driverId === currentDriver.id && o.status === 'DELIVERED').length;
  const totalEarnings = completedCount * 250; // 250 DZD per delivery fee

  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQrScanOrder) return;
    const success = verifyOrderQr(activeQrScanOrder.id, scanToken);
    if (success) {
      alert(language === 'ar' ? 'تم استلام الطلب من المطعم بنجاح، متوجه للزبون!' : 'Ramassage confirmé !');
      setActiveQrScanOrder(null);
      setScanToken('');
    } else {
      alert('رمز QR غير صالح. حاول مرة أخرى (مثال: ' + activeQrScanOrder.qrToken + ')');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-[#F7F9F7] min-h-[85vh] rounded-none sm:rounded-3xl border-0 sm:border-8 sm:border-gray-900 shadow-2xl overflow-hidden flex flex-col justify-between">
      
      {/* Phone Header / Status Bar */}
      <div className="bg-gray-900 text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#FF9F43] flex items-center justify-center font-black text-gray-900 text-xs">
            🚴
          </div>
          <div>
            <div className="font-black text-xs">{currentDriver.name}</div>
            <div className="text-[10px] text-emerald-400 font-mono">
              {currentDriver.isOnline ? '🟢 متصل وجاهز للطلبات' : '🔴 غير متصل'}
            </div>
          </div>
        </div>

        <button
          onClick={() => toggleDriverOnline(currentDriver.id)}
          className={`px-3 py-1.5 rounded-xl text-xs font-black transition ${
            currentDriver.isOnline ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'
          }`}
        >
          {currentDriver.isOnline ? 'إيقاف' : 'اتصال'}
        </button>
      </div>

      {/* Driver Daily Earnings Summary */}
      <div className="bg-[#087F5B] text-white p-4 flex items-center justify-between shadow-inner">
        <div>
          <div className="text-[10px] text-emerald-100 uppercase font-bold">{language === 'ar' ? 'أرباح اليوم' : 'Gains du jour'}</div>
          <div className="text-xl font-black">{totalEarnings} دج</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-emerald-100 uppercase font-bold">{language === 'ar' ? 'الطلبات المكتملة' : 'Livraisons'}</div>
          <div className="text-xl font-black">{completedCount}</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white px-4 py-2 border-b border-gray-100 flex gap-2">
        <button
          onClick={() => setActiveTab('active')}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition ${
            activeTab === 'active' ? 'bg-[#087F5B] text-white shadow' : 'bg-gray-100 text-gray-700'
          }`}
        >
          {language === 'ar' ? `الطلبات المتاحة (${driverOrders.length})` : 'Actives'}
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition ${
            activeTab === 'history' ? 'bg-[#087F5B] text-white shadow' : 'bg-gray-100 text-gray-700'
          }`}
        >
          {language === 'ar' ? 'السجل والأرباح' : 'Historique'}
        </button>
      </div>

      {/* Orders Stream */}
      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        {activeTab === 'active' && (
          driverOrders.length === 0 ? (
            <div className="text-center py-20 text-gray-400 text-xs font-bold space-y-2">
              <div className="text-3xl">🛵</div>
              <p>{language === 'ar' ? 'لا توجد طلبات توصيل حالياً في الولاية...' : 'Aucune course active'}</p>
            </div>
          ) : (
            driverOrders.map(order => {
              const isMyOrder = order.driverId === currentDriver.id;
              return (
                <div key={order.id} className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <span className="font-black text-xs text-[#087F5B]">{order.id} - {order.restaurantName}</span>
                    <span className="text-[10px] bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full font-bold">
                      {order.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-gray-600">
                    <div className="font-bold text-gray-900">الزبون: {order.customerName} ({order.customerPhone})</div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#087F5B]" />
                      <span>{order.deliveryAddress}</span>
                    </div>
                    <div className="text-[#087F5B] font-black">المبلغ المطلوب: {order.total} دج ({order.paymentMethod})</div>
                  </div>

                  {/* Workflow Actions */}
                  <div className="pt-2 border-t border-gray-100 flex flex-col gap-2">
                    {!isMyOrder && (
                      <button
                        onClick={() => assignDriverToOrder(order.id, currentDriver.id)}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow"
                      >
                        قبول وتكليف التوصيل 🚀
                      </button>
                    )}

                    {isMyOrder && (order.status === 'ACCEPTED' || order.status === 'PREPARING') && (
                      <div className="p-2.5 bg-amber-50 rounded-xl text-xs font-bold text-amber-800 text-center">
                        ⏳ المطعم يقوم بتحضير الطلب الآن...
                      </div>
                    )}

                    {isMyOrder && (order.status === 'READY_FOR_PICKUP' || order.status === 'PREPARING') && !order.isQrVerified && (
                      <button
                        onClick={() => setActiveQrScanOrder(order)}
                        className="w-full py-2.5 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow"
                      >
                        <QrCode className="w-4 h-4 text-[#FF9F43]" />
                        <span>مسح QR استلام الوجبة من المطعم</span>
                      </button>
                    )}

                    {isMyOrder && (order.isQrVerified || order.status === 'PICKED_UP') && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'ON_THE_WAY', 'الموصل في طريقه إلى عنوان الزبون')}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black shadow"
                      >
                        متوجه إلى عنوان الزبون 🛵
                      </button>
                    )}

                    {isMyOrder && order.status === 'ON_THE_WAY' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'DELIVERED', 'تم توصيل الطلب بنجاح للزبون')}
                        className="w-full py-2.5 bg-[#087F5B] hover:bg-[#065F43] text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>تأكيد تسليم الطلب للزبون</span>
                      </button>
                    )}
                  </div>

                </div>
              );
            })
          )
        )}

        {activeTab === 'history' && (
          <div className="space-y-3">
            {orders.filter(o => o.driverId === currentDriver.id && o.status === 'DELIVERED').map(order => (
              <div key={order.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center justify-between text-xs">
                <div>
                  <div className="font-black text-gray-900">{order.id} - {order.restaurantName}</div>
                  <div className="text-gray-400 text-[10px]">{order.deliveryAddress}</div>
                </div>
                <div className="text-right">
                  <div className="font-black text-[#087F5B]">+250 دج</div>
                  <div className="text-[10px] text-emerald-600">مكتملة</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QR Scan Modal */}
      {activeQrScanOrder && (
        <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 text-center shadow-2xl">
            <h3 className="font-black text-sm text-gray-900">مسح رمز استلام الطلب من المطعم</h3>
            <p className="text-xs text-gray-500 font-mono">الرمز المطلوب: {activeQrScanOrder.qrToken}</p>
            <form onSubmit={handleScanSubmit} className="space-y-3">
              <input
                type="text"
                value={scanToken}
                onChange={(e) => setScanToken(e.target.value)}
                required
                placeholder="أدخل رمز QR هنا"
                className="w-full p-3 rounded-xl border border-gray-200 text-xs font-mono text-center font-bold"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveQrScanOrder(null)}
                  className="flex-1 py-2.5 bg-gray-100 text-xs font-bold rounded-xl"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#087F5B] text-white text-xs font-black rounded-xl shadow"
                >
                  تأكيد واستلام
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
