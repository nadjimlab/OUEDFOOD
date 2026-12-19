import React, { useEffect, useRef, useState } from 'react';
import { useOuedFood } from '../../context/OuedFoodContext';
import { Order, OrderStatus } from '../../types';
import { LiveDeliveryMap } from '../maps/LiveDeliveryMap';
import {
  MapPin, Phone, CheckCircle2, QrCode, XCircle,
  RotateCcw, AlertTriangle, Check, X, Navigation, LocateFixed
} from 'lucide-react';

export const DriverApp: React.FC = () => {
  const {
    orders, drivers, toggleDriverOnline, updateDriverLocation, updateOrderStatus,
    acceptOrderByDriver, declineOrderByDriver, cancelOrderByDriver,
    restoreDeclinedOrdersForDriver, verifyOrderQr, language
  } = useOuedFood();

  // Current driver preset (driver-1)
  const currentDriver = drivers[0];

  const activeDriverOrders = orders.filter(
    o =>
      o.status !== 'DELIVERED' &&
      o.status !== 'CANCELLED' &&
      !(o.declinedDriverIds || []).includes(currentDriver.id)
  );

  const declinedCount = orders.filter(
    o =>
      o.status !== 'DELIVERED' &&
      o.status !== 'CANCELLED' &&
      (o.declinedDriverIds || []).includes(currentDriver.id)
  ).length;

  const historyOrders = orders.filter(
    o =>
      o.driverId === currentDriver.id &&
      (o.status === 'DELIVERED' || o.status === 'CANCELLED')
  );

  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
  const [activeQrScanOrder, setActiveQrScanOrder] = useState<Order | null>(null);
  const [scanToken, setScanToken] = useState('');
  const [cancelTargetOrder, setCancelTargetOrder] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [mapPreviewOrder, setMapPreviewOrder] = useState<Order | null>(null);
  const [gpsSharing, setGpsSharing] = useState(false);
  const gpsWatchIdRef = useRef<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  useEffect(() => {
    if (!gpsSharing || !('geolocation' in navigator)) {
      if (gpsWatchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(gpsWatchIdRef.current);
        gpsWatchIdRef.current = null;
      }
      return;
    }

    gpsWatchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        updateDriverLocation(currentDriver.id, {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        setGpsSharing(false);
        showFeedback(
          'error',
          language === 'ar'
            ? 'تعذّر الحصول على موقع GPS. يرجى التحقق من أذونات الموقع.'
            : 'Impossible d’accéder à la position GPS.'
        );
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => {
      if (gpsWatchIdRef.current !== null) {
        navigator.geolocation.clearWatch(gpsWatchIdRef.current);
        gpsWatchIdRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gpsSharing, currentDriver.id]);

  const completedCount = orders.filter(
    o => o.driverId === currentDriver.id && o.status === 'DELIVERED'
  ).length;
  const totalEarnings = completedCount * 250; // 250 DZD per delivery fee

  const showFeedback = (type: 'success' | 'error' | 'info', message: string) => {
    setFeedback({ type, message });
    window.setTimeout(() => {
      setFeedback(prev => (prev?.message === message ? null : prev));
    }, 3500);
  };

  const statusLabels: Record<OrderStatus, { ar: string; fr: string; badge: string }> = {
    PENDING: { ar: 'بانتظار قبول المطعم', fr: 'En attente', badge: 'bg-amber-100 text-amber-800' },
    ACCEPTED: { ar: 'مقبول من المطعم', fr: 'Acceptée', badge: 'bg-blue-100 text-blue-800' },
    PREPARING: { ar: 'قيد التحضير', fr: 'En préparation', badge: 'bg-purple-100 text-purple-800' },
    READY_FOR_PICKUP: { ar: 'جاهز للاستلام', fr: 'Prêt à récupérer', badge: 'bg-indigo-100 text-indigo-800' },
    PICKED_UP: { ar: 'تم الاستلام', fr: 'Récupérée', badge: 'bg-cyan-100 text-cyan-800' },
    ON_THE_WAY: { ar: 'في الطريق للزبون', fr: 'En route', badge: 'bg-orange-100 text-orange-800' },
    DELIVERED: { ar: 'تم التسليم', fr: 'Livrée', badge: 'bg-emerald-100 text-emerald-800' },
    CANCELLED: { ar: 'ملغي', fr: 'Annulée', badge: 'bg-red-100 text-red-700' }
  };

  const handleAcceptOrder = (order: Order) => {
    if (!currentDriver.isOnline) {
      showFeedback(
        'info',
        language === 'ar'
          ? 'يرجى تفعيل حالة الاتصال أولاً لقبول الطلبات.'
          : 'Veuillez passer en ligne pour accepter une commande.'
      );
      return;
    }
    acceptOrderByDriver(order.id, currentDriver.id);
    showFeedback(
      'success',
      language === 'ar'
        ? `تم قبول الطلب ${order.id} بنجاح`
        : `Commande ${order.id} acceptée`
    );
  };

  const handleOpenCancelModal = (order: Order) => {
    setCancelTargetOrder(order);
    setCancelReason('');
  };

  const handleDeclineRelease = () => {
    if (!cancelTargetOrder) return;
    declineOrderByDriver(cancelTargetOrder.id, currentDriver.id, cancelReason.trim() || undefined);
    showFeedback(
      'info',
      language === 'ar'
        ? `تم رفض توصيل الطلب ${cancelTargetOrder.id} وإعادته للقائمة`
        : `Livraison ${cancelTargetOrder.id} refusée`
    );
    setCancelTargetOrder(null);
    setCancelReason('');
  };

  const handleCancelOrderCompletely = () => {
    if (!cancelTargetOrder) return;
    cancelOrderByDriver(cancelTargetOrder.id, currentDriver.id, cancelReason.trim() || undefined);
    showFeedback(
      'error',
      language === 'ar'
        ? `تم إلغاء الطلب ${cancelTargetOrder.id}`
        : `Commande ${cancelTargetOrder.id} annulée`
    );
    setCancelTargetOrder(null);
    setCancelReason('');
  };

  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQrScanOrder) return;
    const success = verifyOrderQr(activeQrScanOrder.id, scanToken);
    if (success) {
      showFeedback(
        'success',
        language === 'ar'
          ? 'تم استلام الطلب من المطعم بنجاح، متوجه للزبون!'
          : 'Ramassage confirmé !'
      );
      setActiveQrScanOrder(null);
      setScanToken('');
    } else {
      showFeedback(
        'error',
        language === 'ar'
          ? `رمز QR غير صالح (الرمز المطلوب: ${activeQrScanOrder.qrToken})`
          : `Code QR invalide (${activeQrScanOrder.qrToken})`
      );
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-[#F7F9F7] min-h-[85vh] rounded-none sm:rounded-3xl border-0 sm:border-8 sm:border-gray-900 shadow-2xl overflow-hidden flex flex-col justify-between">

      {/* Phone Header / Status Bar */}
      <div className="bg-gray-900 text-white p-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 shrink-0 rounded-full bg-[#FF9F43] flex items-center justify-center font-black text-gray-900 text-xs">
            🚴
          </div>
          <div className="min-w-0">
            <div className="font-black text-xs truncate">{currentDriver.name}</div>
            <div className="text-[10px] text-emerald-400 font-mono">
              {currentDriver.isOnline
                ? (language === 'ar' ? '🟢 متصل وجاهز للطلبات' : '🟢 En ligne')
                : (language === 'ar' ? '🔴 غير متصل' : '🔴 Hors ligne')}
            </div>
          </div>
        </div>

        <button
          onClick={() => toggleDriverOnline(currentDriver.id)}
          className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-black transition ${
            currentDriver.isOnline ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'
          }`}
        >
          {currentDriver.isOnline
            ? (language === 'ar' ? 'إيقاف' : 'Arrêter')
            : (language === 'ar' ? 'اتصال' : 'En ligne')}
        </button>
      </div>

      {/* Driver Daily Earnings Summary + Explicit GPS Sharing Toggle */}
      <div className="bg-[#087F5B] text-white p-4 space-y-2.5 shadow-inner">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] text-emerald-100 uppercase font-bold">
              {language === 'ar' ? 'أرباح اليوم' : 'Gains du jour'}
            </div>
            <div className="text-xl font-black">{totalEarnings} دج</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-emerald-100 uppercase font-bold">
              {language === 'ar' ? 'الطلبات المكتملة' : 'Livraisons'}
            </div>
            <div className="text-xl font-black">{completedCount}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setGpsSharing((prev) => !prev)}
          className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 transition ${
            gpsSharing
              ? 'bg-[#FF9F43] text-gray-950 shadow'
              : 'bg-white/15 hover:bg-white/25 text-white'
          }`}
        >
          <LocateFixed className="w-3.5 h-3.5" />
          <span>
            {gpsSharing
              ? language === 'ar'
                ? 'بث موقعي المباشر مفعّل (اضغط للإيقاف)'
                : 'Partage GPS actif (arrêter)'
              : language === 'ar'
              ? 'تفعيل بث موقعي المباشر للزبون (GPS)'
              : 'Activer le partage GPS en direct'}
          </span>
        </button>
      </div>

      {/* Inline Toast Feedback */}
      {feedback && (
        <div
          className={`mx-4 mt-3 px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : feedback.type === 'error'
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-amber-50 text-amber-800 border border-amber-200'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="shrink-0 opacity-70 hover:opacity-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white px-4 py-2 border-b border-gray-100 flex gap-2 mt-2">
        <button
          onClick={() => setActiveTab('active')}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition ${
            activeTab === 'active' ? 'bg-[#087F5B] text-white shadow' : 'bg-gray-100 text-gray-700'
          }`}
        >
          {language === 'ar'
            ? `الطلبات المتاحة (${activeDriverOrders.length})`
            : `Actives (${activeDriverOrders.length})`}
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition ${
            activeTab === 'history' ? 'bg-[#087F5B] text-white shadow' : 'bg-gray-100 text-gray-700'
          }`}
        >
          {language === 'ar'
            ? `السجل (${historyOrders.length})`
            : `Historique (${historyOrders.length})`}
        </button>
      </div>

      {/* Orders Stream */}
      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        {activeTab === 'active' && (
          <>
            {declinedCount > 0 && (
              <div className="bg-white rounded-xl p-2.5 border border-gray-200 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-gray-500 font-bold">
                  {language === 'ar'
                    ? `تم رفض ${declinedCount} طلب`
                    : `${declinedCount} commande(s) refusée(s)`}
                </span>
                <button
                  type="button"
                  onClick={() => restoreDeclinedOrdersForDriver(currentDriver.id)}
                  className="text-[#087F5B] font-black flex items-center gap-1 hover:underline"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'إعادة عرضها' : 'Afficher'}</span>
                </button>
              </div>
            )}

            {activeDriverOrders.length === 0 ? (
              <div className="text-center py-20 text-gray-400 text-xs font-bold space-y-2">
                <div className="text-3xl">🛵</div>
                <p>
                  {language === 'ar'
                    ? 'لا توجد طلبات توصيل حالياً في الولاية...'
                    : 'Aucune course active'}
                </p>
              </div>
            ) : (
              activeDriverOrders.map(order => {
                const isAssignedToMe = order.driverId === currentDriver.id;
                const isAcceptedByMe = isAssignedToMe && Boolean(order.driverAccepted);
                const statusInfo = statusLabels[order.status] || statusLabels.PENDING;

                return (
                  <div
                    key={order.id}
                    className={`bg-white rounded-2xl p-4 border shadow-sm space-y-3 ${
                      isAcceptedByMe ? 'border-emerald-300' : 'border-emerald-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-2">
                      <div className="min-w-0">
                        <div className="font-black text-xs text-[#087F5B] break-words">
                          {order.id} - {order.restaurantName}
                        </div>
                        {isAssignedToMe && !isAcceptedByMe && (
                          <div className="text-[10px] text-amber-600 font-bold mt-0.5">
                            {language === 'ar'
                              ? '🔔 معروض عليك — يرجى القبول أو الرفض'
                              : '🔔 Proposée — accepter ou refuser'}
                          </div>
                        )}
                        {isAcceptedByMe && (
                          <div className="text-[10px] text-emerald-700 font-bold mt-0.5">
                            {language === 'ar'
                              ? '✓ تم قبول التوصيل من طرفك'
                              : '✓ Course acceptée'}
                          </div>
                        )}
                      </div>
                      <span className={`shrink-0 text-[10px] px-2 py-0.5 rounded-full font-bold ${statusInfo.badge}`}>
                        {language === 'ar' ? statusInfo.ar : statusInfo.fr}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-gray-600">
                      <div className="font-bold text-gray-900">
                        {language === 'ar' ? 'الزبون:' : 'Client:'} {order.customerName}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span dir="ltr" className="font-mono">{order.customerPhone}</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#087F5B] shrink-0 mt-0.5" />
                        <span>{order.deliveryAddress}</span>
                      </div>
                      <div className="text-[#087F5B] font-black pt-0.5">
                        {language === 'ar' ? 'المبلغ المطلوب:' : 'Total:'} {order.total} دج ({order.paymentMethod})
                      </div>
                    </div>

                    {/* Workflow Actions */}
                    <div className="pt-2 border-t border-gray-100 flex flex-col gap-2">
                      {!isAcceptedByMe && (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleAcceptOrder(order)}
                            className="py-2.5 px-2 bg-[#087F5B] hover:bg-[#065F43] text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow transition"
                          >
                            <Check className="w-4 h-4 shrink-0" />
                            <span>{language === 'ar' ? 'قبول الطلب' : 'Accepter'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenCancelModal(order)}
                            className="py-2.5 px-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition"
                          >
                            <XCircle className="w-4 h-4 shrink-0" />
                            <span>{language === 'ar' ? 'إلغاء / رفض' : 'Refuser'}</span>
                          </button>
                        </div>
                      )}

                      {isAcceptedByMe && (order.status === 'ACCEPTED' || order.status === 'PREPARING') && (
                        <div className="p-2.5 bg-amber-50 rounded-xl text-xs font-bold text-amber-800 text-center">
                          ⏳ {language === 'ar' ? 'المطعم يقوم بتحضير الطلب الآن...' : 'Préparation en cours...'}
                        </div>
                      )}

                      {isAcceptedByMe && (order.status === 'READY_FOR_PICKUP' || order.status === 'PREPARING') && !order.isQrVerified && (
                        <button
                          type="button"
                          onClick={() => setActiveQrScanOrder(order)}
                          className="w-full py-2.5 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow transition"
                        >
                          <QrCode className="w-4 h-4 text-[#FF9F43]" />
                          <span>{language === 'ar' ? 'مسح QR استلام الوجبة من المطعم' : 'Scanner le QR'}</span>
                        </button>
                      )}

                      {isAcceptedByMe && (order.isQrVerified || order.status === 'PICKED_UP') && order.status !== 'ON_THE_WAY' && (
                        <button
                          type="button"
                          onClick={() => {
                            updateOrderStatus(order.id, 'ON_THE_WAY', 'الموصل في طريقه إلى عنوان الزبون');
                            showFeedback('info', language === 'ar' ? 'أنت الآن في الطريق إلى الزبون' : 'En route vers le client');
                          }}
                          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black shadow transition"
                        >
                          {language === 'ar' ? 'متوجه إلى عنوان الزبون 🛵' : 'En route 🛵'}
                        </button>
                      )}

                      {isAcceptedByMe && order.status === 'ON_THE_WAY' && (
                        <button
                          type="button"
                          onClick={() => {
                            updateOrderStatus(order.id, 'DELIVERED', 'تم توصيل الطلب بنجاح للزبون');
                            showFeedback('success', language === 'ar' ? 'تم تسليم الطلب بنجاح (+250 دج)' : 'Commande livrée (+250 DZD)');
                          }}
                          className="w-full py-2.5 bg-[#087F5B] hover:bg-[#065F43] text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow transition"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{language === 'ar' ? 'تأكيد تسليم الطلب للزبون' : 'Confirmer la livraison'}</span>
                        </button>
                      )}

                      {isAcceptedByMe && (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setMapPreviewOrder(order)}
                            className="py-2 bg-emerald-50 hover:bg-emerald-100 text-[#087F5B] border border-emerald-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
                          >
                            <Navigation className="w-3.5 h-3.5" />
                            <span>{language === 'ar' ? 'خريطة المسار' : 'Itinéraire'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenCancelModal(order)}
                            className="py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{language === 'ar' ? 'إلغاء' : 'Annuler'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}

        {activeTab === 'history' && (
          <div className="space-y-3">
            {historyOrders.length === 0 ? (
              <div className="text-center py-20 text-gray-400 text-xs font-bold space-y-2">
                <div className="text-3xl">📋</div>
                <p>{language === 'ar' ? 'لا يوجد سجل طلبات بعد' : 'Aucun historique'}</p>
              </div>
            ) : (
              historyOrders.map(order => {
                const isCancelled = order.status === 'CANCELLED';
                return (
                  <div key={order.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-black text-gray-900 truncate">{order.id} - {order.restaurantName}</div>
                      <div className="text-gray-400 text-[10px] truncate">{order.deliveryAddress}</div>
                    </div>
                    <div className="text-right shrink-0">
                      {isCancelled ? (
                        <>
                          <div className="font-black text-red-600">0 دج</div>
                          <div className="text-[10px] text-red-500 font-bold">
                            {language === 'ar' ? 'ملغي' : 'Annulée'}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="font-black text-[#087F5B]">+250 دج</div>
                          <div className="text-[10px] text-emerald-600 font-bold">
                            {language === 'ar' ? 'مكتملة' : 'Livrée'}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Cancel / Decline Order Confirmation Modal */}
      {cancelTargetOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 shrink-0 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm text-gray-900">
                  {language === 'ar'
                    ? `رفض أو إلغاء الطلب ${cancelTargetOrder.id}`
                    : `Refuser / Annuler ${cancelTargetOrder.id}`}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {language === 'ar'
                    ? 'اختر إعادة الطلب لسائق آخر أو إلغاء الطلب نهائياً.'
                    : 'Remettre en attente ou annuler définitivement.'}
                </p>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                {language === 'ar' ? 'سبب الرفض أو الإلغاء (اختياري)' : 'Motif (optionnel)'}
              </label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder={language === 'ar' ? 'مثال: المسافة بعيدة / عطل بالدراجة' : 'Ex: Distance trop longue'}
                className="w-full p-3 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#087F5B]"
              />
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleDeclineRelease}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black rounded-xl shadow transition"
              >
                {language === 'ar' ? 'رفض التوصيل (إتاحة لسائق آخر)' : 'Refuser (libérer la course)'}
              </button>
              <button
                type="button"
                onClick={handleCancelOrderCompletely}
                className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-xl shadow transition"
              >
                {language === 'ar' ? 'إلغاء الطلب نهائياً' : 'Annuler la commande'}
              </button>
              <button
                type="button"
                onClick={() => setCancelTargetOrder(null)}
                className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition"
              >
                {language === 'ar' ? 'تراجع' : 'Retour'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Driver Route Map Preview Modal */}
      {mapPreviewOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm text-gray-900">
                {language === 'ar'
                  ? `خريطة مسار التوصيل — ${mapPreviewOrder.id}`
                  : `Itinéraire — ${mapPreviewOrder.id}`}
              </h3>
              <button
                type="button"
                onClick={() => setMapPreviewOrder(null)}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <LiveDeliveryMap order={mapPreviewOrder} compact />
          </div>
        </div>
      )}

      {/* QR Scan Modal */}
      {activeQrScanOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 text-center shadow-2xl">
            <h3 className="font-black text-sm text-gray-900">
              {language === 'ar' ? 'مسح رمز استلام الطلب من المطعم' : 'Scanner le code QR'}
            </h3>
            <p className="text-xs text-gray-500 font-mono">
              {language === 'ar' ? 'الرمز المطلوب:' : 'Code requis:'} {activeQrScanOrder.qrToken}
            </p>
            <form onSubmit={handleScanSubmit} className="space-y-3">
              <input
                type="text"
                value={scanToken}
                onChange={(e) => setScanToken(e.target.value)}
                required
                placeholder={language === 'ar' ? 'أدخل رمز QR هنا' : 'Saisir le code QR'}
                className="w-full p-3 rounded-xl border border-gray-200 text-xs font-mono text-center font-bold"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveQrScanOrder(null)}
                  className="flex-1 py-2.5 bg-gray-100 text-xs font-bold rounded-xl"
                >
                  {language === 'ar' ? 'إلغاء' : 'Annuler'}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#087F5B] text-white text-xs font-black rounded-xl shadow"
                >
                  {language === 'ar' ? 'تأكيد واستلام' : 'Confirmer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
