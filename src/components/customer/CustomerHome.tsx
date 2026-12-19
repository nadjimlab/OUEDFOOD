import React, { useState } from 'react';
import { useOuedFood } from '../../context/OuedFoodContext';
import { Restaurant } from '../../types';
import { Search, Star, Clock, MapPin, Sparkles, Flame } from 'lucide-react';

interface CustomerHomeProps {
  onSelectRestaurant: (restaurant: Restaurant) => void;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
  readOnly?: boolean;
}

export const CustomerHome: React.FC<CustomerHomeProps> = ({
  onSelectRestaurant,
  searchInputRef,
  readOnly = false,
}) => {
  const { restaurants, language } = useOuedFood();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', nameAr: 'الكل', nameFr: 'Tous' },
    { id: 'traditional', nameAr: 'أطباق تقليدية', nameFr: 'Traditionnel' },
    { id: 'pizza', nameAr: 'بيتزا وسريعة', nameFr: 'Pizza & Fast' },
    { id: 'bbq', nameAr: 'مشويات', nameFr: 'Grills & BBQ' },
    { id: 'sweets', nameAr: 'حلويات', nameFr: 'Sweets' },
  ];

  const filteredRestaurants = restaurants.filter(r => {
    const matchesSearch =
      r.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.nameFr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.categoryAr.toLowerCase().includes(searchQuery.toLowerCase());

    if (selectedCategory === 'all') return matchesSearch;
    if (selectedCategory === 'traditional' && !r.categoryAr.includes('تقليدية')) return false;
    if (selectedCategory === 'pizza' && !r.categoryAr.includes('بيتزا')) return false;
    if (selectedCategory === 'bbq' && !r.categoryAr.includes('مشوية')) return false;
    if (selectedCategory === 'sweets' && !r.categoryAr.includes('حلويات')) return false;

    return matchesSearch;
  });

  return (
    <div className="space-y-6 sm:space-y-8 pb-8">
      {/* Location Bar & Hero Banner */}
      <section className="bg-gradient-to-r from-[#087F5B] to-[#20A36B] rounded-3xl p-5 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -left-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold text-white">
            <MapPin className="w-3.5 h-3.5 text-[#FF9F43] shrink-0" />
            <span>
              {language === 'ar'
                ? 'التوصيل إلى: حي النخيل، الوادي (39)'
                : 'Livraison à: El Oued Centre'}
            </span>
          </div>

          <h1 className="fluid-display font-black tracking-tight">
            {language === 'ar'
              ? 'طلبك يوصل حتى لباب دارك في الوادي'
              : 'Vos plats préférés livrés chez vous'}
          </h1>

          <p className="text-emerald-100 text-sm sm:text-base font-medium">
            {language === 'ar'
              ? 'اطلب أشهى الأطباق التقليدية، البيتزا والمشويات من أفضل مطاعم ولاية الوادي'
              : 'Commandez des meilleurs restaurants traditionnels et rapides d’El Oued'}
          </p>

          {/* Search Input Bar using logical properties for seamless RTL/LTR */}
          <div className="relative pt-1">
            <div className="absolute inset-y-0 start-4 flex items-center pointer-events-none text-gray-400 pt-1">
              <Search className="w-5 h-5" />
            </div>
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-spatial-focusable="true"
              placeholder={
                language === 'ar'
                  ? 'ابحث عن مطعم، وجبة، أو أكلة مفضلة...'
                  : 'Rechercher un restaurant, un plat...'
              }
              className="w-full min-h-[48px] ps-12 pe-4 py-3.5 bg-white text-gray-800 placeholder-gray-400 rounded-2xl shadow-lg text-sm sm:text-base font-bold"
            />
          </div>
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="bg-gradient-to-r from-amber-500 to-[#FF9F43] rounded-2xl p-4 sm:p-5 text-white flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-white/20 flex items-center justify-center font-black text-lg">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-black text-sm sm:text-base">
              {language === 'ar'
                ? 'عرض خاص لولاية الوادي: خصم 15% على أول طلب!'
                : 'Offre spéciale: 15% de réduction!'}
            </div>
            <div className="text-xs text-amber-100">
              {language === 'ar'
                ? 'استخدم رمز القسيمة: OUED2026 عند الدفع'
                : 'Utilisez le code promo: OUED2026'}
            </div>
          </div>
        </div>
        <div
          dir="ltr"
          className="bg-white text-amber-800 font-black px-4 py-2 rounded-xl text-xs sm:text-sm shadow shrink-0"
        >
          OUED2026
        </div>
      </section>

      {/* Categories Filter */}
      <section className="space-y-3">
        <h2 className="fluid-h2 font-black text-[#17231D] flex items-center gap-2">
          <Flame className="w-5 h-5 text-[#FF9F43] shrink-0" />
          <span>{language === 'ar' ? 'تصنيفات الطعام' : 'Catégories'}</span>
        </h2>

        <div className="flex items-center gap-2.5 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat.id}
              type="button"
              data-spatial-focusable="true"
              onClick={() => setSelectedCategory(cat.id)}
              className={`min-h-[44px] px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition shadow-sm shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-[#087F5B] text-white shadow-lg shadow-emerald-700/20'
                  : 'bg-white hover:bg-emerald-50 text-gray-700 border border-gray-100'
              }`}
            >
              {language === 'ar' ? cat.nameAr : cat.nameFr}
            </button>
          ))}
        </div>
      </section>

      {/* Adaptive Multi-Surface Restaurant Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="fluid-h2 font-black text-[#17231D]">
            {language === 'ar' ? 'المطاعم المتاحة في الوادي' : 'Restaurants à El Oued'} (
            {filteredRestaurants.length})
          </h2>
        </div>

        <div className="adaptive-restaurant-grid">
          {filteredRestaurants.map(restaurant => (
            <button
              key={restaurant.id}
              type="button"
              data-spatial-focusable="true"
              disabled={readOnly}
              onClick={() => {
                if (!readOnly) onSelectRestaurant(restaurant);
              }}
              className="text-start bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 cursor-pointer disabled:cursor-default group flex flex-col justify-between w-full"
            >
              <div className="relative h-48 sm:h-56 w-full overflow-hidden">
                <img
                  src={restaurant.image}
                  alt={language === 'ar' ? restaurant.nameAr : restaurant.nameFr}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

                {/* Status Badge */}
                <div className="absolute top-3 start-3 flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold shadow ${
                      restaurant.isOpen ? 'bg-[#087F5B] text-white' : 'bg-red-500 text-white'
                    }`}
                  >
                    {restaurant.isOpen
                      ? language === 'ar'
                        ? 'مفتوح الآن'
                        : 'Ouvert'
                      : language === 'ar'
                      ? 'مغلق'
                      : 'Fermé'}
                  </span>
                </div>

                {/* Rating Badge */}
                <div className="absolute top-3 end-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-xl flex items-center gap-1 text-xs font-bold text-gray-800 shadow">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
                  <span>{restaurant.rating}</span>
                  <span className="text-gray-400">({restaurant.reviewCount})</span>
                </div>

                <div className="absolute bottom-4 inset-x-4 text-white">
                  <h3 className="text-lg sm:text-xl font-black leading-snug">
                    {language === 'ar' ? restaurant.nameAr : restaurant.nameFr}
                  </h3>
                  <p className="text-xs text-emerald-100 font-medium">
                    {language === 'ar' ? restaurant.categoryAr : restaurant.categoryFr}
                  </p>
                </div>
              </div>

              <div className="w-full p-4 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 font-semibold bg-gray-50/50 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4 text-[#087F5B] shrink-0" />
                    <span>
                      {restaurant.estimatedDeliveryMinutes}{' '}
                      {language === 'ar' ? 'دقيقة' : 'min'}
                    </span>
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
                    <span>{restaurant.distanceKm} كم</span>
                  </span>
                </div>

                <span className="text-[#087F5B] font-bold">
                  {language === 'ar'
                    ? `توصيل: ${restaurant.deliveryFee} دج`
                    : `Livraison: ${restaurant.deliveryFee} DZD`}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
