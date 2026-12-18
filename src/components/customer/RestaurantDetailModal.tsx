import React, { useState } from 'react';
import { useOuedFood } from '../../context/OuedFoodContext';
import { Restaurant, MenuItem, MenuItemOptionGroup } from '../../types';
import { 
  X, Star, Clock, MapPin, Plus, Minus, 
  ShoppingBag, Check, Flame, ArrowRight, ArrowLeft 
} from 'lucide-react';

interface RestaurantDetailModalProps {
  restaurant: Restaurant;
  onClose: () => void;
  onOpenCart: () => void;
}

export const RestaurantDetailModal: React.FC<RestaurantDetailModalProps> = ({ restaurant, onClose, onOpenCart }) => {
  const { menuItems, addToCart, language, cart } = useOuedFood();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedItemForCustomization, setSelectedItemForCustomization] = useState<MenuItem | null>(null);
  
  // Customization state
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<{ groupTitleAr: string; optionNameAr: string; price: number }[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');

  const restaurantItems = menuItems.filter(i => i.restaurantId === restaurant.id);
  const categories = Array.from(new Set(restaurantItems.map(i => i.category)));

  const filteredItems = activeCategory === 'all' 
    ? restaurantItems 
    : restaurantItems.filter(i => i.category === activeCategory);

  const handleOpenCustomize = (item: MenuItem) => {
    setSelectedItemForCustomization(item);
    setQuantity(1);
    setSelectedOptions([]);
    setSpecialInstructions('');

    // Pre-select required options if any
    if (item.optionGroups) {
      const initial: { groupTitleAr: string; optionNameAr: string; price: number }[] = [];
      item.optionGroups.forEach(group => {
        if (group.required && group.options.length > 0) {
          initial.push({
            groupTitleAr: group.titleAr,
            optionNameAr: group.options[0].nameAr,
            price: group.options[0].price
          });
        }
      });
      setSelectedOptions(initial);
    }
  };

  const handleOptionToggle = (group: MenuItemOptionGroup, option: any) => {
    setSelectedOptions(prev => {
      // If group is single select (no maxSelect > 1), replace option from this group
      if (!group.maxSelect || group.maxSelect === 1) {
        const filtered = prev.filter(o => o.groupTitleAr !== group.titleAr);
        return [...filtered, { groupTitleAr: group.titleAr, optionNameAr: option.nameAr, price: option.price }];
      } else {
        // Multi select
        const exists = prev.some(o => o.groupTitleAr === group.titleAr && o.optionNameAr === option.nameAr);
        if (exists) {
          return prev.filter(o => !(o.groupTitleAr === group.titleAr && o.optionNameAr === option.nameAr));
        } else {
          return [...prev, { groupTitleAr: group.titleAr, optionNameAr: option.nameAr, price: option.price }];
        }
      }
    });
  };

  const calculateCustomizedPrice = () => {
    if (!selectedItemForCustomization) return 0;
    let base = selectedItemForCustomization.price;
    selectedOptions.forEach(opt => base += opt.price);
    return base * quantity;
  };

  const handleAddToCartSubmit = () => {
    if (!selectedItemForCustomization) return;
    addToCart(selectedItemForCustomization, quantity, selectedOptions, specialInstructions);
    setSelectedItemForCustomization(null);
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end animate-fadeIn">
      <div className="w-full max-w-4xl bg-white h-full overflow-y-auto shadow-2xl flex flex-col justify-between">
        
        <div>
          {/* Header Banner */}
          <div className="relative h-64 sm:h-72 bg-gray-900">
            <img 
              src={restaurant.image} 
              alt={restaurant.nameAr}
              className="w-full h-full object-cover opacity-80" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
            
            <button
              onClick={onClose}
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/95 text-gray-800 flex items-center justify-center shadow-lg hover:bg-white transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="absolute bottom-6 right-6 left-6 text-white flex items-end justify-between">
              <div>
                <span className="bg-[#087F5B] text-white text-xs px-3 py-1 rounded-full font-bold mb-2 inline-block">
                  {language === 'ar' ? restaurant.categoryAr : restaurant.categoryFr}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black">{language === 'ar' ? restaurant.nameAr : restaurant.nameFr}</h1>
                <p className="text-xs text-gray-200 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#FF9F43]" />
                  <span>{restaurant.address}</span>
                </p>
              </div>

              <div className="bg-white/90 backdrop-blur-md px-3 py-2 rounded-2xl text-gray-800 text-xs font-black flex items-center gap-1.5 shadow">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>{restaurant.rating}</span>
                <span className="text-gray-400">({restaurant.reviewCount})</span>
              </div>
            </div>
          </div>

          {/* Restaurant Quick Info Bar */}
          <div className="bg-emerald-50 border-b border-emerald-100 px-6 py-4 flex items-center justify-between text-xs sm:text-sm font-bold text-gray-700">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#087F5B]" />
                <span>{restaurant.estimatedDeliveryMinutes} {language === 'ar' ? 'دقيقة' : 'min'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[#087F5B]">💰</span>
                <span>{language === 'ar' ? `توصيل: ${restaurant.deliveryFee} دج` : `Livraison: ${restaurant.deliveryFee} DZD`}</span>
              </div>
            </div>
            <div className="text-gray-500">
              {language === 'ar' ? `الحد الأدنى: ${restaurant.minOrder} دج` : `Min: ${restaurant.minOrder} DZD`}
            </div>
          </div>

          {/* Menu Categories Tabs */}
          <div className="sticky top-0 bg-white z-20 border-b border-gray-100 px-6 py-3 flex items-center gap-3 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                activeCategory === 'all' ? 'bg-[#087F5B] text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {language === 'ar' ? 'الكل' : 'Tous'}
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  activeCategory === cat ? 'bg-[#087F5B] text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Menu Items List */}
          <div className="p-6 space-y-4">
            <h2 className="text-lg font-black text-[#17231D]">
              {language === 'ar' ? 'قائمة الطعام' : 'Menu'}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map(item => (
                <div
                  key={item.id}
                  onClick={() => handleOpenCustomize(item)}
                  className="bg-white rounded-2xl p-4 border border-gray-100 hover:border-emerald-300 hover:shadow-lg transition cursor-pointer flex gap-4 items-center justify-between group"
                >
                  <div className="space-y-1.5 flex-1">
                    <h3 className="font-black text-gray-900 group-hover:text-[#087F5B] transition">
                      {language === 'ar' ? item.nameAr : item.nameFr}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-2">
                      {language === 'ar' ? item.descriptionAr : item.descriptionFr}
                    </p>
                    <div className="text-sm font-black text-[#087F5B] pt-1">
                      {item.price} {language === 'ar' ? 'دج' : 'DZD'}
                    </div>
                  </div>

                  <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 shadow-sm">
                    <img
                      src={item.image}
                      alt={item.nameAr}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute bottom-1 right-1 bg-black/70 backdrop-blur-md text-white text-[10px] px-2 py-0.5 rounded-lg font-bold">
                      +
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Cart Trigger Footer if cart has items */}
        {cartCount > 0 && (
          <div className="sticky bottom-0 bg-white/95 backdrop-blur-md border-t border-gray-200 p-4 shadow-2xl flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-gray-500">
                {language === 'ar' ? `${cartCount} منتجات في السلة` : `${cartCount} articles dans le panier`}
              </div>
              <div className="text-sm font-black text-[#087F5B]">
                {language === 'ar' ? 'جاهز لإتمام الطلب' : 'Prêt pour la commande'}
              </div>
            </div>
            <button
              onClick={onOpenCart}
              className="flex items-center gap-2 px-6 py-3 bg-[#087F5B] hover:bg-[#065F43] text-white rounded-2xl font-black shadow-lg shadow-emerald-700/20 transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{language === 'ar' ? 'عرض السلة وإتمام الطلب' : 'Voir le panier'}</span>
            </button>
          </div>
        )}

      </div>

      {/* Advanced Meal Customization Modal */}
      {selectedItemForCustomization && (
        <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-scaleUp">
            
            <div className="relative h-48 bg-gray-900">
              <img
                src={selectedItemForCustomization.image}
                alt={selectedItemForCustomization.nameAr}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedItemForCustomization(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/9ointers text-gray-800 flex items-center justify-center shadow"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div>
                <h3 className="text-xl font-black text-gray-900">
                  {language === 'ar' ? selectedItemForCustomization.nameAr : selectedItemForCustomization.nameFr}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {language === 'ar' ? selectedItemForCustomization.descriptionAr : selectedItemForCustomization.descriptionFr}
                </p>
                <div className="text-lg font-black text-[#087F5B] mt-2">
                  {selectedItemForCustomization.price} {language === 'ar' ? 'دج' : 'DZD'}
                </div>
              </div>

              {/* Option Groups */}
              {selectedItemForCustomization.optionGroups && selectedItemForCustomization.optionGroups.map(group => (
                <div key={group.id} className="space-y-3 border-t border-gray-100 pt-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-gray-800">
                      {language === 'ar' ? group.titleAr : group.titleFr}
                    </h4>
                    {group.required && (
                      <span className="text-[10px] bg-emerald-100 text-[#087F5B] font-bold px-2 py-0.5 rounded-full">
                        {language === 'ar' ? 'إجباري' : 'Obligatoire'}
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    {group.options.map(option => {
                      const isSelected = selectedOptions.some(
                        o => o.groupTitleAr === group.titleAr && o.optionNameAr === option.nameAr
                      );
                      return (
                        <div
                          key={option.id}
                          onClick={() => handleOptionToggle(group, option)}
                          className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                            isSelected ? 'border-[#087F5B] bg-emerald-50/50 text-[#087F5B] font-bold' : 'border-gray-200 text-gray-700'
                          }`}
                        >
                          <span className="text-xs">{language === 'ar' ? option.nameAr : option.nameFr}</span>
                          <span className="text-xs font-black">
                            {option.price > 0 ? `+${option.price} دج` : (language === 'ar' ? 'مجاناً' : 'Gratuit')}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Special Instructions */}
              <div className="border-t border-gray-100 pt-4 space-y-2">
                <label className="text-xs font-bold text-gray-700">
                  {language === 'ar' ? 'تعليمات خاصة (مثال: بدون بصل، صوص إضافية)' : 'Instructions spéciales'}
                </label>
                <input
                  type="text"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder={language === 'ar' ? 'اكتب ملاحظاتك للمطعم...' : 'Écrire des notes...'}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#087F5B]"
                />
              </div>

              {/* Quantity Selector */}
              <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-700">
                  {language === 'ar' ? 'الكمية' : 'Quantité'}
                </span>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-700"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-black text-base">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-9 h-9 rounded-xl bg-[#087F5B] text-white flex items-center justify-center font-bold"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>

            {/* Submit Add to Cart */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-gray-500 font-bold">{language === 'ar' ? 'المجموع الإجمالي' : 'Total'}</div>
                <div className="text-lg font-black text-[#087F5B]">{calculateCustomizedPrice()} {language === 'ar' ? 'دج' : 'DZD'}</div>
              </div>
              <button
                onClick={handleAddToCartSubmit}
                className="px-6 py-3 bg-[#087F5B] hover:bg-[#065F43] text-white rounded-2xl font-black shadow-lg shadow-emerald-700/20 transition flex items-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{language === 'ar' ? 'إضافة إلى السلة' : 'Ajouter au panier'}</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
