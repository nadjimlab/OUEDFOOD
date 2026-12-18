import React, { useState } from 'react';
import { useOuedFood } from '../../context/OuedFoodContext';
import { 
  X, MapPin, Phone, User, CreditCard, 
  Banknote, ShieldCheck, CheckCircle2 
} from 'lucide-react';

interface CheckoutModalProps {
  onClose: () => void;
  onOrderSuccess: (orderId: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ onClose, onOrderSuccess }) => {
  const { currentUser, createOrder, language, cart, restaurants, cartRestaurantId } = useOuedFood();
  
  const [deliveryAddress, setDeliveryAddress] = useState('حي النخيل، بجوار جامعة الوادي، الوادي');
  const [phone, setPhone] = useState(currentUser.phone || '0660 11 22 33');
  const [name, setName] = useState(currentUser.name || 'سفيان بوجمعة');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'BARIDIMOB' | 'CIB' | 'WALLET'>('COD');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const restaurant = restaurants.find(r => r.id === cartRestaurantId);
  const subtotal = cart.reduce((sum, i) => sum + i.totalPrice, 0);
  const deliveryFee = restaurant ? restaurant.deliveryFee : 200;
  const total = subtotal + deliveryFee;

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryAddress.trim()) {
      alert(language === 'ar' ? 'الرجاء إدخال عنوان التوصيل' : 'Veuillez entrer l’adresse de livraison');
      return;
    }

    setIsSubmitting(true);
    try {
      // Coordinates around El Oued center (33.3561, 6.8437)
      const lat = 33.3500 + (Math.random() - 0.5) * 0.02;
      const lng = 6.8400 + (Math.random() - 0.5) * 0.02;

      const newOrder = createOrder(deliveryAddress, { lat, lng }, paymentMethod, notes);
      setIsSubmitting(false);
      onOrderSuccess(newOrder.id);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
      alert('حدث خطأ أثناء إتمام الطلب');
    }
  };

  return (
    <div className="fixed inset-0 z-65 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-scaleUp">
        
        <div className="bg-[#087F5B] p-6 text-white flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black">{language === 'ar' ? 'تأكيد طلب الطعام' : 'Confirmer la commande'}</h2>
            <p className="text-xs text-emerald-100 mt-0.5">{language === 'ar' ? 'وادي فود - الوادي، الجزائر' : 'OuedFood - El Oued'}</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmitOrder} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          
          {/* Customer Info */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase">
              {language === 'ar' ? 'معلومات المستلم' : 'Informations du client'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  {language === 'ar' ? 'الاسم الكامل' : 'Nom complet'}
                </label>
                <div className="relative">
                  <User className="absolute right-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full pr-10 pl-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold focus:outline-none focus:border-[#087F5B]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  {language === 'ar' ? 'رقم الهاتف (الجزائر)' : 'Téléphone'}
                </label>
                <div className="relative">
                  <Phone className="absolute right-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full pr-10 pl-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold focus:outline-none focus:border-[#087F5B]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Address in El Oued */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase">
              {language === 'ar' ? 'عنوان التوصيل في ولاية الوادي' : 'Adresse de livraison'}
            </h3>
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                {language === 'ar' ? 'العنوان بالتفصيل (الحي، الشارع، المعلم)' : 'Adresse détaillée'}
              </label>
              <div className="relative">
                <MapPin className="absolute right-3 top-3 w-4 h-4 text-[#087F5B]" />
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  required
                  placeholder="مثال: حي البياضة، بجوار المسجد الكبير، الوادي"
                  className="w-full pr-10 pl-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold focus:outline-none focus:border-[#087F5B]"
                />
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase">
              {language === 'ar' ? 'طريقة الدفع' : 'Méthode de paiement'}
            </h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div
                onClick={() => setPaymentMethod('COD')}
                className={`p-3 rounded-2xl border cursor-pointer transition flex items-center gap-3 ${
                  paymentMethod === 'COD' ? 'border-[#087F5B] bg-emerald-50 text-[#087F5B]' : 'border-gray-200 text-gray-700'
                }`}
              >
                <Banknote className="w-5 h-5" />
                <div>
                  <div className="font-black text-xs">{language === 'ar' ? 'الدفع عند الاستلام' : 'Paiement à la livraison'}</div>
                  <div className="text-[10px] text-gray-500">نقداً (COD)</div>
                </div>
              </div>

              <div
                onClick={() => setPaymentMethod('BARIDIMOB')}
                className={`p-3 rounded-2xl border cursor-pointer transition flex items-center gap-3 ${
                  paymentMethod === 'BARIDIMOB' ? 'border-[#087F5B] bg-emerald-50 text-[#087F5B]' : 'border-gray-200 text-gray-700'
                }`}
              >
                <CreditCard className="w-5 h-5" />
                <div>
                  <div className="font-black text-xs">BaridiMob</div>
                  <div className="text-[10px] text-gray-500">بريدي موب</div>
                </div>
              </div>
            </div>
          </div>

          {/* Order Notes */}
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              {language === 'ar' ? 'ملاحظات إضافية للموصل' : 'Notes pour le livreur'}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={language === 'ar' ? 'مثال: الرجاء الاتصال عند الوصول أمام الباب' : 'Notes...'}
              className="w-full p-3 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#087F5B]"
            />
          </div>

          {/* Summary Box */}
          <div className="bg-gray-50 p-4 rounded-2xl space-y-2 text-xs font-bold text-gray-700">
            <div className="flex justify-between">
              <span>{language === 'ar' ? 'المبلغ الإجمالي مع التوصيل' : 'Total'}</span>
              <span className="text-base font-black text-[#087F5B]">{total} دج</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-[#087F5B] hover:bg-[#065F43] text-white rounded-2xl font-black shadow-lg shadow-emerald-700/20 transition flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <span>{language === 'ar' ? 'جاري إرسال الطلب...' : 'Envoi en cours...'}</span>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>{language === 'ar' ? `تأكيد الطلب (${total} دج)` : 'Confirmer la commande'}</span>
              </>
            )}
          </button>

        </form>

      </div>
    </div>
  );
};
