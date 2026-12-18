import React, { useState } from 'react';
import { useOuedFood } from '../../context/OuedFoodContext';
import { Restaurant } from '../../types';
import { 
  Search, Star, Clock, MapPin, Sparkles, 
  Flame, ChevronRight, ShieldCheck, Tag 
} from 'lucide-react';

interface CustomerHomeProps {
  onSelectRestaurant: (restaurant: Restaurant) => void;
}

export const CustomerHome: React.FC<CustomerHomeProps> = ({ onSelectRestaurant }) => {
  const { restaurants, language, coupons } = useOuedFood();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', nameAr: 'الكل', nameFr: 'Tous' },
    { id: 'traditional', nameAr: 'أطباق تقليدية', nameFr: 'Traditionnel' },
    { id: 'pizza', nameAr: 'بيتزا وسريعة', nameFr: 'Pizza & Fast' },
    { id: 'bbq', nameAr: 'مشويات', nameFr: 'Grills & BBQ' },
    { id: 'sweets', nameAr: 'حلويات', nameFr: 'Sweets' }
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
    <div className="space-y-8 pb-16">
      
      {/* Location Bar & Hero Banner */}
      <div className="bg-gradient-to-r from-[#087F5B] to-[#20A36B] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -left-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold text-white">
            <MapPin className="w-3.5 h-3.5 text-[#FF9F43]" />
            <span>{language === 'ar' ? 'التوصيل إلى: حي النخيل، الوادي (39)' : 'Livraison à: El Oued Centre'}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            {language === 'ar' ? 'طلبك يوصل حتى لباب دارك في الوادي' : 'Vos plats préférés livrés chez vous'}
          </h1>
          
          <p className="text-emerald-100 text-sm sm:text-base font-medium">
            {language === 'ar' ? 'اطلب أشهى الأطباق التقليدية، البيتزا والمشويات من أفضل مطاعم ولاية الوادي' : 'Commandez des meilleurs restaurants traditionnels et rapides d’El Oued'}
          </p>

          {/* Search Input Bar */}
          <div className="relative pt-2">
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-400 pt-2">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'ar' ? 'ابحث عن مطعم، وجبة، أو أكلة مفضلة...' : 'Rechercher un restaurant, un plat...'}
              className="w-full pr-12 pl-4 py-4 bg-white text-gray-800 placeholder-gray-400 rounded-2xl shadow-lg focus:outline-none focus:ring-4 focus:ring-emerald-300 text-sm sm:text-base font-bold"
            />
          </div>
        </div>
      </div>

      {/* Promotional Banner */}
      <div className="bg-gradient-to-r from-amber-500 to-[#FF9F43] rounded-2xl p-4 sm:p-5 text-white flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-black text-lg">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="font-black text-sm sm:text-base">
              {language === 'ar' ? 'عرض خاص لولاية الوادي: خصم 15% على أول طلب!' : 'Offre spéciale: 15% de réduction!'}
            </div>
            <div className="text-xs text-amber-100">
              {language === 'ar' ? 'استخدم رمز القسيمة: OUED2026 عند الدفع' : 'Utilisez le code promo: OUED2026'}
            </div>
          </div>
        </div>
        <div className="bg-white text-amber-800 font-black px-4 py-2 rounded-xl text-xs sm:text-sm shadow">
          OUED2026
        </div>
      </div>

      {/* Categories Filter */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-[#17231D] flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#FF9F43]" />
            <span>{language === 'ar' ? 'تصنيفات الطعام' : 'Catégories'}</span>
          </h2>
        </div>

        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition shadow-sm ${
                selectedCategory === cat.id
                  ? 'bg-[#087F5B] text-white shadow-lg shadow-emerald-700/20'
                  : 'bg-white hover:bg-emerald-50 text-gray-700 border border-gray-100'
              }`}
            >
              {language === 'ar' ? cat.nameAr : cat.nameFr}
            </button>
          ))}
        </div>
      </div>

      {/* Restaurants List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-[#17231D]">
            {language === 'ar' ? 'المطاعم المتاحة في الوادي' : 'Restaurants à El Oued'} ({filteredRestaurants.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredRestaurants.map(restaurant => (
            <div
              key={restaurant.id}
              onClick={() => onSelectRestaurant(restaurant)}
              className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 cursor-pointer group flex flex-col justify-between"
            >
              <div className="relative h-48 sm:h-56 overflow-hidden">
                <img
                  src={restaurant.image}
                  alt={restaurant.nameAr}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                
                {/* Status Badge */}
                <div className="absolute top-4 right-4 flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold shadow ${
                    restaurant.isOpen ? 'bg-[#087F5B] text-white' : 'bg-red-500 text-white'
                  }`}>
                    {restaurant.isOpen ? (language === 'ar' ? 'مفتوح الآن' : 'Ouvert') : (language === 'ar' ? 'مغلق' : 'Fermé')}
                  </span>
                </div>

                {/* Rating Badge */}
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-xl flex items-center gap-1 text-xs font-bold text-gray-800 shadow">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>{restaurant.rating}</span>
                  <span className="text-gray-400">({restaurant.reviewCount})</span>
                </div>

                <div className="absolute bottom-4 right-4 left-4 flex items-end justify-between text-white">
                  <div>
                    <h3 className="text-lg sm:text-xl font-black">{language === 'ar' ? restaurant.nameAr : restaurant.nameFr}</h3>
                    <p className="text-xs text-emerald-100 font-medium">{language === 'ar' ? restaurant.categoryAr : restaurant.categoryFr}</p>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-5 flex items-center justify-between text-xs text-gray-600 font-semibold bg-gray-50/50 border-t border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4 text-[#087F5B]" />
                    <span>{restaurant.estimatedDeliveryMinutes} {language === 'ar' ? 'دقيقة' : 'min'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{restaurant.distanceKm} كم</span>
                  </div>
                </div>

                <div className="text-[#087F5B] font-bold">
                  {language === 'ar' ? `توصيل: ${restaurant.deliveryFee} دج` : `Livraison: ${restaurant.deliveryFee} DZD`}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
