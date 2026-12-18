import React, { useState } from 'react';
import { useOuedFood } from '../../context/OuedFoodContext';
import { 
  X, Trash2, Plus, Minus, ShoppingBag, 
  Tag, ArrowRight, ArrowLeft, CheckCircle2 
} from 'lucide-react';

interface CartDrawerProps {
  onClose: () => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onClose, onProceedToCheckout }) => {
  const { 
    cart, cartRestaurantId, restaurants, removeFromCart, 
    updateCartQuantity, clearCart, appliedCoupon, applyCoupon, 
    removeCoupon, language 
  } = useOuedFood();
  
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  const restaurant = restaurants.find(r => r.id === cartRestaurantId);
  const subtotal = cart.reduce((sum, i) => sum + i.totalPrice, 0);
  const deliveryFee = restaurant ? restaurant.deliveryFee : 200;
  
  let discount = 0;
  if (appliedCoupon) {
    discount = Math.round((subtotal * appliedCoupon.discountPercent) / 100);
  }
  const total = subtotal + deliveryFee - discount;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    const res = applyCoupon(couponInput);
    if (res.success) {
      setCouponSuccess(res.message);
      setCouponInput('');
    } else {
      setCouponError(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end animate-fadeIn">
      <div className="w-full max-w-md bg-white h-full overflow-y-auto shadow-2xl flex flex-col justify-between">
        
        {/* Header */}
        <div>
          <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10 shadow-sm">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#087F5B]" />
              <h2 className="text-lg font-black text-gray-900">
                {language === 'ar' ? 'سلة الطلبات' : 'Votre Panier'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Restaurant Name */}
          {restaurant && (
            <div className="bg-emerald-50 px-6 py-3 border-b border-emerald-100 flex items-center justify-between">
              <span className="text-xs font-bold text-[#087F5B]">
                {language === 'ar' ? `الطلب من: ${restaurant.nameAr}` : `Commande de: ${restaurant.nameFr}`}
              </span>
              <button
                onClick={clearCart}
                className="text-xs font-bold text-red-500 hover:underline"
              >
                {language === 'ar' ? 'إفريغ السلة' : 'Vider'}
              </button>
            </div>
          )}

          {/* Cart Items List */}
          <div className="p-6 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-20 h-20 rounded-full bg-emerald-50 text-[#087F5B] flex items-center justify-center mx-auto text-2xl font-bold">
                  🛒
                </div>
                <h3 className="font-black text-gray-800 text-base">
                  {language === 'ar' ? 'سلة التسوق فارغة' : 'Votre panier est vide'}
                </h3>
                <p className="text-xs text-gray-400">
                  {language === 'ar' ? 'اختر بعض الأطباق اللذيذة من المطاعم المتاحة' : 'Ajoutez des plats délicieux'}
                </p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.cartItemId} className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-black text-sm text-gray-900">
                        {language === 'ar' ? item.menuItem.nameAr : item.menuItem.nameFr}
                      </h4>
                      {item.selectedOptions && item.selectedOptions.length > 0 && (
                        <div className="text-[11px] text-gray-500 space-y-0.5 mt-1">
                          {item.selectedOptions.map((opt, idx) => (
                            <div key={idx}>• {opt.groupTitleAr}: {opt.optionNameAr}</div>
                          ))}
                        </div>
                      )}
                      {item.specialInstructions && (
                        <div className="text-[11px] text-amber-600 font-medium mt-1">
                          ملاحظة: {item.specialInstructions}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => removeFromCart(item.cartItemId)}
                      className="text-gray-400 hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                    <div className="text-sm font-black text-[#087F5B]">
                      {item.totalPrice} {language === 'ar' ? 'دج' : 'DZD'}
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                        className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center font-bold text-gray-700"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-black text-sm">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                        className="w-7 h-7 rounded-lg bg-[#087F5B] text-white flex items-center justify-center font-bold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Coupon Section */}
          {cart.length > 0 && (
            <div className="px-6 pb-6 space-y-3">
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute right-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder={language === 'ar' ? 'رمز القسيمة (مثال: OUED2026)' : 'Code promo'}
                    className="w-full pr-10 pl-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold uppercase focus:outline-none focus:border-[#087F5B]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-gray-900 text-white rounded-xl text-xs font-black hover:bg-black transition"
                >
                  {language === 'ar' ? 'تطبيق' : 'Appliquer'}
                </button>
              </form>

              {couponError && <p className="text-xs text-red-500 font-bold">{couponError}</p>}
              {couponSuccess && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold bg-emerald-50 p-2.5 rounded-xl">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{couponSuccess}</span>
                </div>
              )}

              {appliedCoupon && (
                <div className="flex items-center justify-between bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs font-bold text-amber-800">
                  <span>قسيمة مفعلة: {appliedCoupon.code} (-{appliedCoupon.discountPercent}%)</span>
                  <button onClick={removeCoupon} className="text-red-600 hover:underline">إزالة</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Totals & Checkout Trigger */}
        {cart.length > 0 && (
          <div className="p-6 bg-gray-50 border-t border-gray-100 space-y-4">
            <div className="space-y-2 text-xs font-bold text-gray-600">
              <div className="flex justify-between">
                <span>{language === 'ar' ? 'مجموع المنتجات' : 'Sous-total'}</span>
                <span>{subtotal} دج</span>
              </div>
              <div className="flex justify-between">
                <span>{language === 'ar' ? 'رسوم التوصيل' : 'Frais de livraison'}</span>
                <span>{deliveryFee} دج</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>{language === 'ar' ? 'الخصم' : 'Remise'}</span>
                  <span>-{discount} دج</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-gray-900 pt-2 border-t border-gray-200">
                <span>{language === 'ar' ? 'المجموع النهائي' : 'Total'}</span>
                <span className="text-[#087F5B]">{total} دج</span>
              </div>
            </div>

            <button
              onClick={onProceedToCheckout}
              className="w-full py-4 bg-[#087F5B] hover:bg-[#065F43] text-white rounded-2xl font-black shadow-lg shadow-emerald-700/20 transition flex items-center justify-center gap-2"
            >
              <span>{language === 'ar' ? 'إتمام الطلب والدفع' : 'Passer à la commande'}</span>
              {language === 'ar' ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
