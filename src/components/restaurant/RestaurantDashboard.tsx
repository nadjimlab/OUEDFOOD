import React, { useState } from 'react';
import { useOuedFood } from '../../context/OuedFoodContext';
import { Order, MenuItem, OrderStatus } from '../../types';
import { 
  Store, Utensils, DollarSign, ShoppingBag, CheckCircle2, 
  XCircle, Clock, QrCode, Plus, Edit, Trash2, Power, AlertCircle 
} from 'lucide-react';

export const RestaurantDashboard: React.FC = () => {
  const { 
    restaurants, menuItems, orders, updateOrderStatus, assignDriverToOrder, 
    drivers, addMenuItem, deleteMenuItem, toggleRestaurantOpen, verifyOrderQr, language 
  } = useOuedFood();

  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'menu' | 'settings'>('orders');
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [activeQrScanOrder, setActiveQrScanOrder] = useState<Order | null>(null);
  const [scanInputToken, setScanInputToken] = useState('');

  // Default to first restaurant (مطعم الواحة الذهبية)
  const currentRestaurant = restaurants[0];
  const restaurantOrders = orders.filter(o => o.restaurantId === currentRestaurant.id);
  const restaurantMenuItems = menuItems.filter(i => i.restaurantId === currentRestaurant.id);

  const totalRevenue = restaurantOrders
    .filter(o => o.status === 'DELIVERED')
    .reduce((sum, o) => sum + o.subtotal, 0);

  const newOrdersCount = restaurantOrders.filter(o => o.status === 'PENDING').length;
  const activeOrdersCount = restaurantOrders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length;

  // New menu item form state
  const [newItemNameAr, setNewItemNameAr] = useState('');
  const [newItemNameFr, setNewItemNameFr] = useState('');
  const [newItemDescAr, setNewItemDescAr] = useState('');
  const [newItemPrice, setNewItemPrice] = useState(1000);
  const [newItemCategory, setNewItemCategory] = useState('أطباق رئيسية');
  const [newItemImage, setNewItemImage] = useState('https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=600&q=80');

  const handleCreateMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    addMenuItem({
      restaurantId: currentRestaurant.id,
      nameAr: newItemNameAr,
      nameFr: newItemNameFr || newItemNameAr,
      descriptionAr: newItemDescAr,
      descriptionFr: newItemDescAr,
      price: Number(newItemPrice),
      category: newItemCategory,
      image: newItemImage,
      isAvailable: true,
      preparationTimeMinutes: 20
    });
    setIsAddingItem(false);
    setNewItemNameAr('');
    setNewItemDescAr('');
  };

  const handleVerifyScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQrScanOrder) return;
    const success = verifyOrderQr(activeQrScanOrder.id, scanInputToken);
    if (success) {
      alert(language === 'ar' ? 'تم التحقق من الرمز واستلام الطلب بنجاح!' : 'QR vérifié avec succès!');
      setActiveQrScanOrder(null);
      setScanInputToken('');
    } else {
      alert(language === 'ar' ? 'رمز الاستجابة السريعة (QR) غير صالح' : 'Code QR invalide');
    }
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Restaurant Header Banner */}
      <div className="bg-gradient-to-r from-gray-900 to-[#087F5B] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={currentRestaurant.logo}
            alt={currentRestaurant.nameAr}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white/20 shadow-lg"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black">{language === 'ar' ? currentRestaurant.nameAr : currentRestaurant.nameFr}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                currentRestaurant.isOpen ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
              }`}>
                {currentRestaurant.isOpen ? (language === 'ar' ? 'مفتوح' : 'Ouvert') : (language === 'ar' ? 'مغلق' : 'Fermé')}
              </span>
            </div>
            <p className="text-xs text-emerald-100 mt-1">{currentRestaurant.address} • {currentRestaurant.phone}</p>
          </div>
        </div>

        <button
          onClick={() => toggleRestaurantOpen(currentRestaurant.id)}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-xs transition shadow-lg ${
            currentRestaurant.isOpen ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-emerald-500 hover:bg-emerald-600 text-white'
          }`}
        >
          <Power className="w-4 h-4" />
          <span>{currentRestaurant.isOpen ? (language === 'ar' ? 'إغلاق المطعم مؤقتاً' : 'Fermer') : (language === 'ar' ? 'فتح المطعم للاستقبال' : 'Ouvrir')}</span>
        </button>
      </div>

      {/* Metrics Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-gray-900">{newOrdersCount}</div>
          <div className="text-xs text-gray-500 font-bold">{language === 'ar' ? 'طلبات جديدة قيد الانتظار' : 'Nouvelles commandes'}</div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-gray-900">{activeOrdersCount}</div>
          <div className="text-xs text-gray-500 font-bold">{language === 'ar' ? 'طلبات قيد التحضير والتوصيل' : 'En cours'}</div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-[#087F5B] flex items-center justify-center font-bold">
            <DollarSign className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-[#087F5B]">{totalRevenue} دج</div>
          <div className="text-xs text-gray-500 font-bold">{language === 'ar' ? 'إجمالي المبيعات المحققة' : 'Chiffre d’affaires'}</div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Utensils className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-gray-900">{restaurantMenuItems.length}</div>
          <div className="text-xs text-gray-500 font-bold">{language === 'ar' ? 'أطباق قائمة الطعام' : 'Plats au menu'}</div>
        </div>
      </div>

      {/* Navigation SubTabs */}
      <div className="flex gap-3 border-b border-gray-200 pb-3">
        <button
          onClick={() => setActiveSubTab('orders')}
          className={`px-6 py-3 rounded-2xl font-black text-xs sm:text-sm transition ${
            activeSubTab === 'orders' ? 'bg-[#087F5B] text-white shadow-lg shadow-emerald-700/20' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-100'
          }`}
        >
          {language === 'ar' ? `إدارة الطلبات (${restaurantOrders.length})` : 'Gestion des commandes'}
        </button>

        <button
          onClick={() => setActiveSubTab('menu')}
          className={`px-6 py-3 rounded-2xl font-black text-xs sm:text-sm transition ${
            activeSubTab === 'menu' ? 'bg-[#087F5B] text-white shadow-lg shadow-emerald-700/20' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-100'
          }`}
        >
          {language === 'ar' ? `إدارة قائمة الطعام (${restaurantMenuItems.length})` : 'Gestion du Menu'}
        </button>
      </div>

      {/* Tab 1: Orders Management */}
      {activeSubTab === 'orders' && (
        <div className="space-y-4">
          <h2 className="text-lg font-black text-gray-900">
            {language === 'ar' ? 'سجل الطلبات الحالية والواردة' : 'Commandes entrantes'}
          </h2>

          <div className="grid grid-cols-1 gap-4">
            {restaurantOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center text-gray-400 font-bold">
                {language === 'ar' ? 'لا توجد طلبات جديدة حالياً في المطعم' : 'Aucune commande'}
              </div>
            ) : (
              restaurantOrders.map(order => (
                <div key={order.id} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-black text-base text-[#087F5B]">{order.id}</span>
                        <span className="text-xs bg-gray-100 px-3 py-1 rounded-full font-bold text-gray-700">
                          {order.customerName} ({order.customerPhone})
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">العنوان: {order.deliveryAddress}</p>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-black text-gray-900">{order.total} دج</div>
                      <div className="text-xs font-bold text-amber-600">{order.paymentMethod}</div>
                    </div>
                  </div>

                  {/* Items list */}
                  <div className="space-y-1 text-xs text-gray-700 font-medium">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{item.quantity}x {item.nameAr}</span>
                        <span>{item.totalPrice} دج</span>
                      </div>
                    ))}
                    {order.notes && (
                      <div className="text-amber-700 font-bold mt-1">ملاحظة الزبون: {order.notes}</div>
                    )}
                  </div>

                  {/* Order Workflow Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-500">الحالة الحالية:</span>
                      <span className="text-xs font-black bg-emerald-50 text-[#087F5B] px-3 py-1 rounded-full">
                        {order.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {order.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'ACCEPTED', 'تم قبول الطلب من المطعم')}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow"
                          >
                            قبول الطلب
                          </button>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'CANCELLED', 'تم رفض الطلب')}
                            className="px-4 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-xl text-xs font-black"
                          >
                            رفض
                          </button>
                        </>
                      )}

                      {order.status === 'ACCEPTED' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'PREPARING', 'جاري تحضير الوجبة بالمطعم')}
                          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black shadow"
                        >
                          بدء التحضير 🍳
                        </button>
                      )}

                      {order.status === 'PREPARING' && (
                        <button
                          onClick={() => {
                            updateOrderStatus(order.id, 'READY_FOR_PICKUP', 'الوجبة جاهزة للاستلام في المطعم');
                            // Auto assign first driver for demo smoothness
                            if (drivers.length > 0) {
                              assignDriverToOrder(order.id, drivers[0].id);
                            }
                          }}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow"
                        >
                          جاهز للاستلام وتعيين موصل ✨
                        </button>
                      )}

                      {order.status === 'READY_FOR_PICKUP' && !order.isQrVerified && (
                        <button
                          onClick={() => setActiveQrScanOrder(order)}
                          className="flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white rounded-xl text-xs font-black shadow"
                        >
                          <QrCode className="w-4 h-4 text-[#FF9F43]" />
                          <span>مسح QR الاستلام</span>
                        </button>
                      )}

                      {order.isQrVerified && (
                        <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl">
                          <CheckCircle2 className="w-4 h-4" /> تم التحقق والاستلام
                        </span>
                      )}
                    </div>
                  </div>

                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Menu Management */}
      {activeSubTab === 'menu' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-gray-900">
              {language === 'ar' ? 'إدارة وجبات ومأكولات المطعم' : 'Gestion du Menu'}
            </h2>
            <button
              onClick={() => setIsAddingItem(true)}
              className="flex items-center gap-2 px-5 py-3 bg-[#087F5B] hover:bg-[#065F43] text-white rounded-2xl text-xs font-black shadow-lg shadow-emerald-700/20"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'ar' ? 'إضافة طبق جديد' : 'Ajouter un plat'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {restaurantMenuItems.map(item => (
              <div key={item.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img src={item.image} alt={item.nameAr} className="w-16 h-16 rounded-xl object-cover" />
                  <div>
                    <h3 className="font-black text-sm text-gray-900">{item.nameAr}</h3>
                    <p className="text-xs text-gray-400">{item.category}</p>
                    <div className="text-xs font-black text-[#087F5B] mt-1">{item.price} دج</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => deleteMenuItem(item.id)}
                    className="p-2 text-gray-400 hover:text-red-500 rounded-xl bg-gray-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Menu Item Modal */}
      {isAddingItem && (
        <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl animate-scaleUp">
            <h3 className="font-black text-lg text-gray-900">
              {language === 'ar' ? 'إضافة طبق جديد للقائمة' : 'Ajouter un nouveau plat'}
            </h3>

            <form onSubmit={handleCreateMenuItem} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">اسم الطبق بالعربية</label>
                <input
                  type="text"
                  value={newItemNameAr}
                  onChange={(e) => setNewItemNameAr(e.target.value)}
                  required
                  placeholder="مثال: شخشوخة باللحم البلدي"
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">وصف الطبق والمكونات</label>
                <input
                  type="text"
                  value={newItemDescAr}
                  onChange={(e) => setNewItemDescAr(e.target.value)}
                  required
                  placeholder="وصف مكونات الوجبة..."
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">السعر (دج)</label>
                  <input
                    type="number"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(Number(e.target.value))}
                    required
                    className="w-full p-3 rounded-xl border border-gray-200 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">التصنيف</label>
                  <select
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 text-xs font-bold bg-white"
                  >
                    <option value="أطباق رئيسية">أطباق رئيسية</option>
                    <option value="بيتزا">بيتزا وسريعة</option>
                    <option value="مشويات">مشويات</option>
                    <option value="حلويات">حلويات</option>
                    <option value="مشروبات">مشروبات</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">رابط صورة الطبق (URL)</label>
                <input
                  type="text"
                  value={newItemImage}
                  onChange={(e) => setNewItemImage(e.target.value)}
                  required
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs font-mono text-gray-600"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddingItem(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-2xl font-bold text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#087F5B] text-white rounded-2xl font-black text-xs shadow"
                >
                  حفظ وإضافة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Verification Modal */}
      {activeQrScanOrder && (
        <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-6 shadow-2xl animate-scaleUp text-center">
            <h3 className="font-black text-lg text-gray-900">
              {language === 'ar' ? 'التحقق الأمني من الاستلام عبر QR' : 'Vérification QR'}
            </h3>
            <p className="text-xs text-gray-500">
              {language === 'ar' ? `مسح أو إدخال رمز الاستجابة السريعة للطلب ${activeQrScanOrder.id}` : 'Entrer le code QR'}
            </p>

            <form onSubmit={handleVerifyScanSubmit} className="space-y-4">
              <input
                type="text"
                value={scanInputToken}
                onChange={(e) => setScanInputToken(e.target.value)}
                required
                placeholder={activeQrScanOrder.qrToken}
                className="w-full p-3 rounded-xl border border-gray-300 text-xs font-mono font-bold text-center"
              />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setActiveQrScanOrder(null)}
                  className="flex-1 py-3 bg-gray-100 rounded-2xl font-bold text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#087F5B] text-white rounded-2xl font-black text-xs shadow"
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
