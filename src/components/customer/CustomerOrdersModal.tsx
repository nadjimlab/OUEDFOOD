import React, { useState } from 'react';
import { useOuedFood } from '../../context/OuedFoodContext';
import { Order, OrderStatus } from '../../types';
import { LiveDeliveryMap } from '../maps/LiveDeliveryMap';
import {
  X, Bike, Phone, QrCode, MapPin, ChevronDown, ChevronUp, Navigation
} from 'lucide-react';

interface CustomerOrdersModalProps {
  onClose: () => void;
}

export const CustomerOrdersModal: React.FC<CustomerOrdersModalProps> = ({ onClose }) => {
  const { orders, language } = useOuedFood();
  const [selectedOrderForQr, setSelectedOrderForQr] = useState<Order | null>(null);

  // Auto-open live tracking map for the first active order
  const firstActiveOrder = orders.find(
    (o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
  );
  const [expandedMapOrderId, setExpandedMapOrderId] = useState<string | null>(
    firstActiveOrder?.id ?? null
  );

  const statusLabels: Record<OrderStatus, { ar: string; fr: string; color: string }> = {
    PENDING: { ar: 'في انتظار قبول المطعم', fr: 'En attente', color: 'bg-amber-100 text-amber-800' },
    ACCEPTED: { ar: 'تم قبول الطلب', fr: 'Acceptée', color: 'bg-blue-100 text-blue-800' },
    PREPARING: { ar: 'جاري تحضير الوجبة', fr: 'En préparation', color: 'bg-purple-100 text-purple-800' },
    READY_FOR_PICKUP: { ar: 'جاهز للاستلام', fr: 'Prêt pour ramassage', color: 'bg-indigo-100 text-indigo-800' },
    PICKED_UP: { ar: 'استلمه الموصل', fr: 'Ramassé', color: 'bg-cyan-100 text-cyan-800' },
    ON_THE_WAY: { ar: 'في طريقه إليك', fr: 'En route', color: 'bg-orange-100 text-orange-800' },
    DELIVERED: { ar: 'تم التوصيل بنجاح', fr: 'Livrée', color: 'bg-emerald-100 text-emerald-800' },
    CANCELLED: { ar: 'ملغي', fr: 'Annulée', color: 'bg-red-100 text-red-800' },
  };

  const timelineSteps: OrderStatus[] = [
    'PENDING',
    'ACCEPTED',
    'PREPARING',
    'READY_FOR_PICKUP',
    'PICKED_UP',
    'ON_THE_WAY',
    'DELIVERED',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl flex flex-col justify-between">
        <div>
          <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-20 shadow-sm">
            <h2 className="text-lg font-black text-gray-900">
              {language === 'ar' ? 'طلباتي وتتبع السائق على الخريطة' : 'Mes Commandes & Suivi Live'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition"
              aria-label={language === 'ar' ? 'إغلاق' : 'Fermer'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Orders List */}
          <div className="p-4 sm:p-6 space-y-6">
            {orders.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div className="text-4xl">📦</div>
                <h3 className="font-bold text-gray-700">
                  {language === 'ar' ? 'لا توجد طلبات سابقة' : 'Aucune commande'}
                </h3>
              </div>
            ) : (
              orders.map((order) => {
                const statusInfo = statusLabels[order.status] || statusLabels.PENDING;
                const isMapExpanded = expandedMapOrderId === order.id;
                const currentStepIdx = timelineSteps.indexOf(order.status);

                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl p-4 sm:p-5 border border-gray-100 shadow-sm space-y-4"
                  >
                    {/* Top Row */}
                    <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-3">
                      <div className="min-w-0">
                        <span className="text-xs font-black text-[#087F5B]">{order.id}</span>
                        <h4 className="font-black text-base text-gray-900 mt-0.5 truncate">
                          {order.restaurantName}
                        </h4>
                        <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-[#087F5B] shrink-0" />
                          <span className="truncate">{order.deliveryAddress}</span>
                        </p>
                      </div>
                      <span className={`shrink-0 text-xs font-bold px-3 py-1 rounded-full ${statusInfo.color}`}>
                        {language === 'ar' ? statusInfo.ar : statusInfo.fr}
                      </span>
                    </div>

                    {/* Progress Steps Timeline */}
                    {order.status !== 'CANCELLED' && (
                      <div className="flex items-center gap-1 overflow-x-auto pb-1">
                        {timelineSteps.map((step, idx) => {
                          const completed = currentStepIdx >= idx;
                          return (
                            <div key={step} className="flex-1 min-w-[28px] space-y-1">
                              <div
                                className={`h-1.5 rounded-full transition ${
                                  completed ? 'bg-[#087F5B]' : 'bg-gray-200'
                                }`}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Driver info if assigned */}
                    {order.driverName && (
                      <div className="bg-emerald-50 rounded-2xl p-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 shrink-0 rounded-xl bg-[#087F5B] text-white flex items-center justify-center">
                            <Bike className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-gray-500">
                              {language === 'ar' ? 'الموصل المكلف:' : 'Livreur:'}
                            </div>
                            <div className="font-black text-sm text-gray-900 truncate">
                              {order.driverName}
                            </div>
                          </div>
                        </div>
                        {order.driverPhone && (
                          <a
                            href={`tel:${order.driverPhone}`}
                            className="p-2.5 shrink-0 rounded-xl bg-white text-[#087F5B] hover:bg-emerald-100 shadow-sm transition"
                            aria-label={language === 'ar' ? 'اتصال بالموصّل' : 'Appeler le livreur'}
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    )}

                    {/* Expandable Live Tracking Map Button */}
                    {order.status !== 'CANCELLED' && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedMapOrderId(isMapExpanded ? null : order.id)
                        }
                        className={`w-full min-h-[44px] px-4 py-2.5 rounded-2xl text-xs font-black flex items-center justify-between transition border ${
                          isMapExpanded
                            ? 'bg-[#087F5B] text-white border-[#087F5B] shadow-md'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-[#087F5B] border-emerald-200'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Navigation className="w-4 h-4 shrink-0" />
                          <span>
                            {language === 'ar'
                              ? 'تتبع السائق على الخريطة (من المطعم إلى عنوانك)'
                              : 'Suivre le livreur sur la carte'}
                          </span>
                        </span>
                        {isMapExpanded ? (
                          <ChevronUp className="w-4 h-4 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 shrink-0" />
                        )}
                      </button>
                    )}

                    {/* Embedded Live Google Map Tracking */}
                    {isMapExpanded && order.status !== 'CANCELLED' && (
                      <LiveDeliveryMap order={order} />
                    )}

                    {/* Items */}
                    <div className="space-y-1.5 text-xs text-gray-600 pt-1">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between gap-2">
                          <span>
                            {item.quantity}x {item.nameAr}
                          </span>
                          <span className="font-bold text-gray-900 shrink-0">
                            {item.totalPrice} دج
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Timeline & Total */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <div className="text-xs text-gray-400">
                        {new Date(order.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                      <div className="text-base font-black text-[#087F5B]">
                        {order.total} دج ({order.paymentMethod})
                      </div>
                    </div>

                    {/* QR Code button for secure verification */}
                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setSelectedOrderForQr(order)}
                        className="flex items-center gap-1.5 px-4 py-2 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-black shadow transition"
                      >
                        <QrCode className="w-4 h-4 text-[#FF9F43]" />
                        <span>
                          {language === 'ar'
                            ? 'عرض رمز الاستجابة السريعة (QR)'
                            : 'Code QR de ramassage'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* QR Code Modal for Pickup Verification */}
      {selectedOrderForQr && (
        <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-6 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-lg text-gray-900">
                {language === 'ar' ? 'رمز الاستجابة السريعة (QR)' : 'Code QR Sécurisé'}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedOrderForQr(null)}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-emerald-50 p-6 rounded-3xl border-2 border-dashed border-[#087F5B] space-y-4">
              <div className="w-48 h-48 bg-white mx-auto rounded-2xl shadow-md p-4 flex flex-col items-center justify-center space-y-2 border border-gray-200">
                <QrCode className="w-24 h-24 text-[#087F5B]" />
                <span className="text-xs font-mono font-bold text-gray-800">
                  {selectedOrderForQr.id}
                </span>
              </div>
              <p className="text-xs text-gray-600 font-medium">
                {language === 'ar'
                  ? 'اعرض هذا الرمز لموصل التوصيل أو المطعم عند استلام الطلب للتحقق الأمني'
                  : 'Présentez ce code QR pour vérification'}
              </p>
            </div>

            <div className="text-xs text-gray-400 font-mono">
              Token: {selectedOrderForQr.qrToken}
            </div>

            <button
              type="button"
              onClick={() => setSelectedOrderForQr(null)}
              className="w-full py-3 bg-[#087F5B] text-white rounded-2xl font-black"
            >
              {language === 'ar' ? 'إغلاق' : 'Fermer'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
