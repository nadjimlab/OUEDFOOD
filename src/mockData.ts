import { Restaurant, MenuItem, Driver, Coupon, Order, SupportTicket } from './types';

export const INITIAL_RESTAURANTS: Restaurant[] = [
  {
    id: 'rest-1',
    nameAr: 'مطعم الواحة الذهبية',
    nameFr: 'Golden Oasis Restaurant',
    categoryAr: 'أطباق تقليدية ومشاوي',
    categoryFr: 'Traditional & Grills',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
    logo: 'https://images.unsplash.com/photo-1543353071-10c8ba85a904?auto=format&fit=crop&w=200&q=80',
    rating: 4.8,
    reviewCount: 342,
    deliveryFee: 200, // DZD
    estimatedDeliveryMinutes: 30,
    distanceKm: 1.8,
    isOpen: true,
    address: 'شارع الاستقلال، وسط المدينة، الوادي',
    phone: '032 21 45 67',
    minOrder: 1000,
    commissionRate: 12,
    ownerId: 'owner-1',
    coordinates: { lat: 33.3561, lng: 6.8437 }
  },
  {
    id: 'rest-2',
    nameAr: 'بيتزا وفطائر الصحراء',
    nameFr: 'Desert Pizza & Pies',
    categoryAr: 'بيتزا وسريعة',
    categoryFr: 'Pizza & Fast Food',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    logo: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=200&q=80',
    rating: 4.6,
    reviewCount: 218,
    deliveryFee: 150,
    estimatedDeliveryMinutes: 25,
    distanceKm: 2.4,
    isOpen: true,
    address: 'حي النخيل، بجوار جامعة الوادي',
    phone: '032 25 89 10',
    minOrder: 800,
    commissionRate: 10,
    ownerId: 'owner-2',
    coordinates: { lat: 33.3622, lng: 6.8548 }
  },
  {
    id: 'rest-3',
    nameAr: 'مشويات سوف الملكية',
    nameFr: 'Souf Royal Grills',
    categoryAr: 'لحوم مشوية ومناسف',
    categoryFr: 'BBQ & Meats',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    logo: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=200&q=80',
    rating: 4.9,
    reviewCount: 450,
    deliveryFee: 250,
    estimatedDeliveryMinutes: 35,
    distanceKm: 3.1,
    isOpen: true,
    address: 'طريق المغير، الوادي',
    phone: '032 28 33 44',
    minOrder: 1500,
    commissionRate: 12,
    ownerId: 'owner-3',
    coordinates: { lat: 33.3485, lng: 6.8390 }
  },
  {
    id: 'rest-4',
    nameAr: 'حلويات ومعجنات النخيل',
    nameFr: 'Al Nakhil Pastries & Sweets',
    categoryAr: 'حلويات تقليدية وعصائر',
    categoryFr: 'Sweets & Juices',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    logo: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=200&q=80',
    rating: 4.7,
    reviewCount: 189,
    deliveryFee: 100,
    estimatedDeliveryMinutes: 20,
    distanceKm: 1.2,
    isOpen: true,
    address: 'ساحة الشهداء، الوادي',
    phone: '032 20 11 22',
    minOrder: 500,
    commissionRate: 10,
    ownerId: 'owner-4',
    coordinates: { lat: 33.3601, lng: 6.8412 }
  }
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  // Restaurant 1
  {
    id: 'item-1',
    restaurantId: 'rest-1',
    nameAr: 'كسكسي باللحم المحلي وخضار الواحة',
    nameFr: 'Couscous with Local Meat',
    descriptionAr: 'كسكسي أصلي مطبوخ بمرقة طماطم غنية، لحم غنم طازج من منطقة الوادي، وخضار موسمي.',
    descriptionFr: 'Authentic couscous with fresh local lamb meat and seasonal vegetables.',
    price: 1200,
    category: 'أطباق رئيسية',
    image: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=600&q=80',
    isAvailable: true,
    preparationTimeMinutes: 25,
    optionGroups: [
      {
        id: 'og-1',
        titleAr: 'حجم الوجبة',
        titleFr: 'Meal Size',
        required: true,
        options: [
          { id: 'opt-1', nameAr: 'عادي (شخص واحد)', nameFr: 'Regular', price: 0 },
          { id: 'opt-2', nameAr: 'عائلي (تكفي شخصين)', nameFr: 'Family', price: 900 }
        ]
      },
      {
        id: 'og-2',
        titleAr: 'إضافات',
        titleFr: 'Extras',
        required: false,
        maxSelect: 3,
        options: [
          { id: 'opt-3', nameAr: 'قطعة لحم إضافية', nameFr: 'Extra Meat', price: 400 },
          { id: 'opt-4', nameAr: 'لبن حامض تقليدي', nameFr: 'Lben', price: 150 },
          { id: 'opt-5', nameAr: 'قرن فلفل حار مشوي', nameFr: 'Spicy Pepper', price: 50 }
        ]
      }
    ]
  },
  {
    id: 'item-2',
    restaurantId: 'rest-1',
    nameAr: 'شخشوخة بكرة السوفية',
    nameFr: 'Chakhchoukha Soufia',
    descriptionAr: 'رغاق مطحون ومقطع بعناية، مرقة بصل وطماطم وحمص ولحم بلدي.',
    descriptionFr: 'Traditional Soufi chakhchoukha with rich sauce and tender meat.',
    price: 1100,
    category: 'أطباق رئيسية',
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80',
    isAvailable: true,
    preparationTimeMinutes: 20
  },
  {
    id: 'item-3',
    restaurantId: 'rest-1',
    nameAr: 'مشروب ليمون بالنعناع الطبيعي',
    nameFr: 'Fresh Mint Lemonade',
    descriptionAr: 'عصير ليمون طازج مع أوراق النناع البري والثلج المجروش.',
    descriptionFr: 'Fresh lemon juice with wild mint and crushed ice.',
    price: 300,
    category: 'مشروبات',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
    isAvailable: true,
    preparationTimeMinutes: 5
  },

  // Restaurant 2
  {
    id: 'item-4',
    restaurantId: 'rest-2',
    nameAr: 'بيتزا مارغريتا الصحراء الجبنية',
    nameFr: 'Desert Cheese Margherita Pizza',
    descriptionAr: 'صلصة طماطم طبيعية، جبن موزاريلا طازج، وأعشاب عطرية.',
    descriptionFr: 'Natural tomato sauce, fresh mozzarella cheese and aromatic herbs.',
    price: 800,
    category: 'بيتزا',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80',
    isAvailable: true,
    preparationTimeMinutes: 15,
    optionGroups: [
      {
        id: 'og-pizza-size',
        titleAr: 'حجم البيتزا',
        titleFr: 'Pizza Size',
        required: true,
        options: [
          { id: 'ps-1', nameAr: 'متوسطة (28 سم)', nameFr: 'Medium', price: 0 },
          { id: 'ps-2', nameAr: 'كبيرة (36 سم)', nameFr: 'Large', price: 350 }
        ]
      }
    ]
  },
  {
    id: 'item-5',
    restaurantId: 'rest-2',
    nameAr: 'بيتزا الدجاج الحار (سوبر سبايسي)',
    nameFr: 'Spicy Chicken Pizza',
    descriptionAr: 'دجاج متبل، هالبينو، فلفل رومي، بصل وموزاريلا.',
    descriptionFr: 'Spicy seasoned chicken, jalapenos, bell peppers, onions and mozzarella.',
    price: 1050,
    category: 'بيتزا',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80',
    isAvailable: true,
    preparationTimeMinutes: 18
  },

  // Restaurant 3
  {
    id: 'item-6',
    restaurantId: 'rest-3',
    nameAr: 'مشويات مشكلة ملكية (تكفي 3 أشخاص)',
    nameFr: 'Royal Mixed Grills Platter',
    descriptionAr: 'تشكيلة فاخرة من كباب الضأن، شيش طاووق، ريش غنم، وكفتة مع بطاطس وسلطة.',
    descriptionFr: 'Luxury assortment of lamb kebab, shish taouk, lamb chops and kofta.',
    price: 3200,
    category: 'مشويات',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80',
    isAvailable: true,
    preparationTimeMinutes: 30
  },
  {
    id: 'item-7',
    restaurantId: 'rest-3',
    nameAr: 'كباب لحم غنم بلدي بالعجين',
    nameFr: 'Local Lamb Kebab',
    descriptionAr: 'أسياخ كباب لحم غنم طازج متبل على الطريقة السوفية الأصلية.',
    descriptionFr: 'Fresh local lamb kebab skewers seasoned in authentic Soufi style.',
    price: 1400,
    category: 'مشويات',
    image: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=600&q=80',
    isAvailable: true,
    preparationTimeMinutes: 20
  },

  // Restaurant 4
  {
    id: 'item-8',
    restaurantId: 'rest-4',
    nameAr: 'مقروط اللوز السوفي الأصلي (علبة 12 قطعة)',
    nameFr: 'Traditional Makroudh (12 pcs)',
    descriptionAr: 'مقروط دقيق القمح الفاخر محشو بالتمر المعسل ومعطر بماء الزهر واللوز.',
    descriptionFr: 'Authentic semolina sweet filled with date paste and orange blossom water.',
    price: 900,
    category: 'حلويات',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
    isAvailable: true,
    preparationTimeMinutes: 10
  },
  {
    id: 'item-9',
    restaurantId: 'rest-4',
    nameAr: 'عصير تمور دقلة نور الطبيعي',
    nameFr: 'Deglet Nour Date Smoothie',
    descriptionAr: 'مشروب غني ومغذي من تمر دقلة نور الوادي الأصلي مع الحليب الطازج والمكسرات.',
    descriptionFr: 'Rich and nutritious drink made from authentic Deglet Nour dates and milk.',
    price: 450,
    category: 'عصائر',
    image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80',
    isAvailable: true,
    preparationTimeMinutes: 8
  }
];

export const INITIAL_DRIVERS: Driver[] = [
  {
    id: 'driver-1',
    name: 'عبد القادر بن عيسى',
    phone: '0551 23 45 67',
    vehicle: 'سكوتر نينجا كهربائي',
    plateNumber: '39-012-19',
    rating: 4.9,
    totalDeliveries: 1240,
    isOnline: true,
    isApproved: true,
    currentLocation: { lat: 33.3561, lng: 6.8437 }
  },
  {
    id: 'driver-2',
    name: 'خالد مسعودي',
    phone: '0662 98 76 54',
    vehicle: 'دراجة نارية واي سيم',
    plateNumber: '39-045-22',
    rating: 4.7,
    totalDeliveries: 820,
    isOnline: true,
    isApproved: true,
    currentLocation: { lat: 33.3501, lng: 6.8510 }
  }
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'coupon-1',
    code: 'OUED2026',
    discountPercent: 15,
    minOrderAmount: 1000,
    expiryDate: '2026-12-31',
    isActive: true
  },
  {
    id: 'coupon-2',
    code: 'WELCOME',
    discountPercent: 20,
    minOrderAmount: 800,
    expiryDate: '2026-12-31',
    isActive: true
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-8821',
    customerName: 'سفيان بوجمعة',
    customerPhone: '0660 11 22 33',
    customerId: 'cust-1',
    restaurantId: 'rest-1',
    restaurantName: 'مطعم الواحة الذهبية',
    driverId: 'driver-1',
    driverName: 'عبد القادر بن عيسى',
    driverPhone: '0551 23 45 67',
    items: [
      {
        menuItemId: 'item-1',
        nameAr: 'كسكسي باللحم المحلي وخضار الواحة',
        quantity: 2,
        unitPrice: 1200,
        totalPrice: 2400,
        selectedOptions: ['حجم الوجبة: عادي (شخص واحد)']
      }
    ],
    subtotal: 2400,
    deliveryFee: 200,
    discount: 0,
    total: 2600,
    status: 'PREPARING',
    paymentMethod: 'COD',
    paymentStatus: 'PENDING',
    deliveryAddress: 'حي البياضة، شارع الجمهورية، الوادي',
    coordinates: { lat: 33.3540, lng: 6.8480 },
    notes: 'الرجاء إحضار فك (صرف) ورقة 2000 دج',
    qrToken: 'OUED-QR-8821-SECURE',
    isQrVerified: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    statusHistory: [
      { status: 'PENDING', timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), note: 'تم استلام الطلب' },
      { status: 'ACCEPTED', timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(), note: 'تم قبول الطلب من المطعم' },
      { status: 'PREPARING', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), note: 'جاري تحضير الوجبة' }
    ]
  }
];

export const INITIAL_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'TICK-101',
    userId: 'cust-1',
    userName: 'سفيان بوجمعة',
    userRole: 'customer',
    subject: 'استفسار عن وقت التوصيل',
    message: 'كم يستغرق وصول الطلب رقم ORD-8821 إلى حي البياضة؟',
    status: 'OPEN',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString()
  }
];
