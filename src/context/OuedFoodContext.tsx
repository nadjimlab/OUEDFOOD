import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  UserRole, User, Restaurant, MenuItem, CartItem, Order, OrderStatus, 
  Driver, Coupon, SupportTicket, AuditLog 
} from '../types';
import { 
  INITIAL_RESTAURANTS, INITIAL_MENU_ITEMS, INITIAL_DRIVERS, 
  INITIAL_COUPONS, INITIAL_ORDERS, INITIAL_SUPPORT_TICKETS 
} from '../mockData';

interface OuedFoodContextType {
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  currentUser: User;
  setCurrentUser: (user: User) => void;
  language: 'ar' | 'fr';
  setLanguage: (lang: 'ar' | 'fr') => void;
  
  // Data
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  orders: Order[];
  drivers: Driver[];
  coupons: Coupon[];
  supportTickets: SupportTicket[];
  auditLogs: AuditLog[];
  
  // Cart & Customer Actions
  cart: CartItem[];
  cartRestaurantId: string | null;
  addToCart: (item: MenuItem, quantity: number, selectedOptions: any[], specialInstructions?: string) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, qty: number) => void;
  clearCart: () => void;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  
  // Order Management
  createOrder: (deliveryAddress: string, coordinates: { lat: number; lng: number }, paymentMethod: 'COD' | 'BARIDIMOB' | 'CIB' | 'WALLET', notes?: string) => Order;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus, note?: string) => void;
  assignDriverToOrder: (orderId: string, driverId: string) => void;
  verifyOrderQr: (orderId: string, qrToken: string) => boolean;
  
  // Restaurant Actions
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (item: MenuItem) => void;
  deleteMenuItem: (itemId: string) => void;
  toggleRestaurantOpen: (restaurantId: string) => void;
  
  // Driver Actions
  toggleDriverOnline: (driverId: string) => void;
  updateDriverLocation: (driverId: string, location: { lat: number; lng: number }) => void;
  acceptOrderByDriver: (orderId: string, driverId: string) => void;
  declineOrderByDriver: (orderId: string, driverId: string, reason?: string) => void;
  cancelOrderByDriver: (orderId: string, driverId: string, reason?: string) => void;
  restoreDeclinedOrdersForDriver: (driverId: string) => void;
  
  // Admin Actions
  approveRestaurant: (restaurantId: string) => void;
  approveDriver: (driverId: string) => void;
  
  // Support & Logs
  createSupportTicket: (subject: string, message: string) => void;
  resolveSupportTicket: (ticketId: string) => void;
}

const OuedFoodContext = createContext<OuedFoodContextType | undefined>(undefined);

export const OuedFoodProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeRole, setActiveRole] = useState<UserRole>('customer');
  const [language, setLanguage] = useState<'ar' | 'fr'>('ar');
  
  const [currentUser, setCurrentUser] = useState<User>({
    id: 'cust-1',
    name: 'سفيان بوجمعة (عميل)',
    phone: '0660 11 22 33',
    email: 'soufian@ouedfood.dz',
    role: 'customer',
    wilaya: 'الوادي (39)'
  });

  // Persistent storage state or initial defaults
  const [restaurants, setRestaurants] = useState<Restaurant[]>(() => {
    const saved = localStorage.getItem('ouedfood_restaurants');
    return saved ? JSON.parse(saved) : INITIAL_RESTAURANTS;
  });

  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('ouedfood_menu_items');
    return saved ? JSON.parse(saved) : INITIAL_MENU_ITEMS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('ouedfood_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  const [drivers, setDrivers] = useState<Driver[]>(() => {
    const saved = localStorage.getItem('ouedfood_drivers');
    return saved ? JSON.parse(saved) : INITIAL_DRIVERS;
  });

  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    const saved = localStorage.getItem('ouedfood_coupons');
    return saved ? JSON.parse(saved) : INITIAL_COUPONS;
  });

  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() => {
    const saved = localStorage.getItem('ouedfood_support');
    return saved ? JSON.parse(saved) : INITIAL_SUPPORT_TICKETS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('ouedfood_logs');
    return saved ? JSON.parse(saved) : [
      { id: 'log-1', action: 'INIT_SYSTEM', performedBy: 'System', timestamp: new Date().toISOString(), details: 'نظام وادي فود جاهز للتشغيل في ولاية الوادي' }
    ];
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('ouedfood_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [cartRestaurantId, setCartRestaurantId] = useState<string | null>(() => {
    return localStorage.getItem('ouedfood_cart_rest') || null;
  });

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => {
    const saved = localStorage.getItem('ouedfood_coupon');
    return saved ? JSON.parse(saved) : null;
  });

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('ouedfood_restaurants', JSON.stringify(restaurants));
  }, [restaurants]);

  useEffect(() => {
    localStorage.setItem('ouedfood_menu_items', JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    localStorage.setItem('ouedfood_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('ouedfood_drivers', JSON.stringify(drivers));
  }, [drivers]);

  useEffect(() => {
    localStorage.setItem('ouedfood_coupons', JSON.stringify(coupons));
  }, [coupons]);

  useEffect(() => {
    localStorage.setItem('ouedfood_support', JSON.stringify(supportTickets));
  }, [supportTickets]);

  useEffect(() => {
    localStorage.setItem('ouedfood_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('ouedfood_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (cartRestaurantId) {
      localStorage.setItem('ouedfood_cart_rest', cartRestaurantId);
    } else {
      localStorage.removeItem('ouedfood_cart_rest');
    }
  }, [cartRestaurantId]);

  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem('ouedfood_coupon', JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem('ouedfood_coupon');
    }
  }, [appliedCoupon]);

  // Role switching user presets
  useEffect(() => {
    if (activeRole === 'customer') {
      setCurrentUser({
        id: 'cust-1',
        name: 'سفيان بوجمعة (عميل)',
        phone: '0660 11 22 33',
        email: 'soufian@ouedfood.dz',
        role: 'customer',
        wilaya: 'الوادي (39)'
      });
    } else if (activeRole === 'restaurant') {
      setCurrentUser({
        id: 'owner-1',
        name: 'مدير مطعم الواحة الذهبية',
        phone: '032 21 45 67',
        email: 'oasis@ouedfood.dz',
        role: 'restaurant',
        isApproved: true
      });
    } else if (activeRole === 'driver') {
      setCurrentUser({
        id: 'driver-1',
        name: 'عبد القادر بن عيسى (موصِّل)',
        phone: '0551 23 45 67',
        email: 'driver@ouedfood.dz',
        role: 'driver',
        isApproved: true,
        isOnline: true
      });
    } else if (activeRole === 'admin') {
      setCurrentUser({
        id: 'admin-1',
        name: 'مدير النظام العام (Super Admin)',
        phone: '0770 00 00 00',
        email: 'admin@ouedfood.dz',
        role: 'admin'
      });
    }
  }, [activeRole]);

  // Cart actions
  const addToCart = (item: MenuItem, quantity: number, selectedOptions: any[], specialInstructions?: string) => {
    if (cartRestaurantId && cartRestaurantId !== item.restaurantId && cart.length > 0) {
      if (!window.confirm(language === 'ar' ? 'سلة التسوق تحتوي على منتجات من مطعم آخر. هل تريد تفريغ السلة وإضافة هذا المنتج؟' : 'Cart contains items from another restaurant. Clear cart and add?')) {
        return;
      }
      setCart([]);
      setCartRestaurantId(item.restaurantId);
    } else if (!cartRestaurantId) {
      setCartRestaurantId(item.restaurantId);
    }

    // calculate unit price including options
    let optionsTotal = 0;
    selectedOptions.forEach(opt => {
      optionsTotal += opt.price || 0;
    });

    const unitPrice = item.price + optionsTotal;
    const totalPrice = unitPrice * quantity;
    const cartItemId = `${item.id}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

    setCart(prev => [
      ...prev,
      {
        cartItemId,
        menuItem: item,
        quantity,
        selectedOptions,
        specialInstructions,
        unitPrice,
        totalPrice
      }
    ]);
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prev => {
      const updated = prev.filter(i => i.cartItemId !== cartItemId);
      if (updated.length === 0) {
        setCartRestaurantId(null);
        setAppliedCoupon(null);
      }
      return updated;
    });
  };

  const updateCartQuantity = (cartItemId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart(prev => prev.map(item => {
      if (item.cartItemId === cartItemId) {
        return {
          ...item,
          quantity: qty,
          totalPrice: item.unitPrice * qty
        };
      }
      return item;
    }));
  };

  const clearCart = () => {
    setCart([]);
    setCartRestaurantId(null);
    setAppliedCoupon(null);
  };

  const applyCoupon = (code: string) => {
    const found = coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.isActive);
    if (!found) {
      return { success: false, message: language === 'ar' ? 'رمز القسيمة غير صالح أو منتهي الصلاحية' : 'Invalid or expired coupon code' };
    }
    const subtotal = cart.reduce((sum, i) => sum + i.totalPrice, 0);
    if (subtotal < found.minOrderAmount) {
      return { success: false, message: `${language === 'ar' ? 'الحد الأدنى للاستفادة من القسيمة هو' : 'Minimum order amount for this coupon is'} ${found.minOrderAmount} دج` };
    }
    setAppliedCoupon(found);
    return { success: true, message: language === 'ar' ? 'تم تطبيق القسيمة بنجاح!' : 'Coupon applied successfully!' };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // Order creation
  const createOrder = (
    deliveryAddress: string, 
    coordinates: { lat: number; lng: number }, 
    paymentMethod: 'COD' | 'BARIDIMOB' | 'CIB' | 'WALLET',
    notes?: string
  ): Order => {
    if (cart.length === 0 || !cartRestaurantId) {
      throw new Error('Cart is empty');
    }

    const rest = restaurants.find(r => r.id === cartRestaurantId);
    const restaurantName = rest ? (language === 'ar' ? rest.nameAr : rest.nameFr) : 'مطعم';
    const deliveryFee = rest ? rest.deliveryFee : 200;

    const subtotal = cart.reduce((sum, i) => sum + i.totalPrice, 0);
    let discount = 0;
    if (appliedCoupon) {
      discount = Math.round((subtotal * appliedCoupon.discountPercent) / 100);
    }
    const total = subtotal + deliveryFee - discount;

    const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const qrToken = `OUED-QR-${orderId}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const orderItems = cart.map(i => ({
      menuItemId: i.menuItem.id,
      nameAr: i.menuItem.nameAr,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      totalPrice: i.totalPrice,
      selectedOptions: i.selectedOptions.map(o => `${o.groupTitleAr}: ${o.optionNameAr}`),
      specialInstructions: i.specialInstructions
    }));

    const newOrder: Order = {
      id: orderId,
      customerName: currentUser.name,
      customerPhone: currentUser.phone,
      customerId: currentUser.id,
      restaurantId: cartRestaurantId,
      restaurantName,
      items: orderItems,
      subtotal,
      deliveryFee,
      discount,
      total,
      status: 'PENDING',
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PAID',
      deliveryAddress,
      coordinates,
      notes,
      qrToken,
      isQrVerified: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      statusHistory: [
        {
          status: 'PENDING',
          timestamp: new Date().toISOString(),
          note: language === 'ar' ? 'تم إنشاء الطلب بنجاح في انتظار القبول' : 'Order created, awaiting confirmation'
        }
      ]
    };

    setOrders(prev => [newOrder, ...prev]);
    clearCart();

    // Log action
    setAuditLogs(prev => [
      {
        id: `log-${Date.now()}`,
        action: 'CREATE_ORDER',
        performedBy: currentUser.name,
        timestamp: new Date().toISOString(),
        details: `إنشاء طلب جديد رقم ${orderId} بمبلغ ${total} دج`
      },
      ...prev
    ]);

    return newOrder;
  };

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus, note?: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          status: newStatus,
          updatedAt: new Date().toISOString(),
          statusHistory: [
            ...o.statusHistory,
            {
              status: newStatus,
              timestamp: new Date().toISOString(),
              note: note || `تحديث الحالة إلى ${newStatus}`
            }
          ]
        };
      }
      return o;
    }));
  };

  const assignDriverToOrder = (orderId: string, driverId: string) => {
    const drv = drivers.find(d => d.id === driverId);
    if (!drv) return;

    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        const nextStatus: OrderStatus = o.status === 'PENDING' ? 'ACCEPTED' : o.status;
        return {
          ...o,
          driverId: drv.id,
          driverName: drv.name,
          driverPhone: drv.phone,
          driverAccepted: false,
          declinedDriverIds: (o.declinedDriverIds || []).filter(id => id !== drv.id),
          status: nextStatus,
          updatedAt: new Date().toISOString(),
          statusHistory: [
            ...o.statusHistory,
            {
              status: nextStatus,
              timestamp: new Date().toISOString(),
              note: `تم تعيين الموصل ${drv.name} للطلب (في انتظار قبول السائق)`
            }
          ]
        };
      }
      return o;
    }));
  };

  const acceptOrderByDriver = (orderId: string, driverId: string) => {
    const drv = drivers.find(d => d.id === driverId);
    if (!drv) return;

    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        const nextStatus: OrderStatus = o.status === 'PENDING' ? 'ACCEPTED' : o.status;
        return {
          ...o,
          driverId: drv.id,
          driverName: drv.name,
          driverPhone: drv.phone,
          driverAccepted: true,
          declinedDriverIds: (o.declinedDriverIds || []).filter(id => id !== drv.id),
          status: nextStatus,
          updatedAt: new Date().toISOString(),
          statusHistory: [
            ...o.statusHistory,
            {
              status: nextStatus,
              timestamp: new Date().toISOString(),
              note: `تم قبول توصيل الطلب من طرف السائق ${drv.name}`
            }
          ]
        };
      }
      return o;
    }));

    setAuditLogs(prev => [
      {
        id: `log-${Date.now()}`,
        action: 'DRIVER_ACCEPT_ORDER',
        performedBy: drv.name,
        timestamp: new Date().toISOString(),
        details: `السائق ${drv.name} قبل توصيل الطلب ${orderId}`
      },
      ...prev
    ]);
  };

  const declineOrderByDriver = (orderId: string, driverId: string, reason?: string) => {
    const drv = drivers.find(d => d.id === driverId);
    if (!drv) return;

    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        const declined = Array.from(new Set([...(o.declinedDriverIds || []), drv.id]));
        const isAssignedToDriver = o.driverId === drv.id;
        return {
          ...o,
          driverId: isAssignedToDriver ? undefined : o.driverId,
          driverName: isAssignedToDriver ? undefined : o.driverName,
          driverPhone: isAssignedToDriver ? undefined : o.driverPhone,
          driverAccepted: isAssignedToDriver ? false : o.driverAccepted,
          declinedDriverIds: declined,
          updatedAt: new Date().toISOString(),
          statusHistory: [
            ...o.statusHistory,
            {
              status: o.status,
              timestamp: new Date().toISOString(),
              note: reason
                ? `رفض السائق ${drv.name} التوصيل: ${reason}`
                : `رفض السائق ${drv.name} استلام التوصيل وأعيد الطلب للقائمة`
            }
          ]
        };
      }
      return o;
    }));

    setAuditLogs(prev => [
      {
        id: `log-${Date.now()}`,
        action: 'DRIVER_DECLINE_ORDER',
        performedBy: drv.name,
        timestamp: new Date().toISOString(),
        details: `السائق ${drv.name} رفض التوصيل للطلب ${orderId}${reason ? ` (${reason})` : ''}`
      },
      ...prev
    ]);
  };

  const cancelOrderByDriver = (orderId: string, driverId: string, reason?: string) => {
    const drv = drivers.find(d => d.id === driverId);
    if (!drv) return;

    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          driverId: drv.id,
          driverName: drv.name,
          driverPhone: drv.phone,
          driverAccepted: false,
          status: 'CANCELLED',
          updatedAt: new Date().toISOString(),
          statusHistory: [
            ...o.statusHistory,
            {
              status: 'CANCELLED',
              timestamp: new Date().toISOString(),
              note: reason
                ? `تم إلغاء الطلب من طرف السائق ${drv.name}: ${reason}`
                : `تم إلغاء الطلب من طرف السائق ${drv.name}`
            }
          ]
        };
      }
      return o;
    }));

    setAuditLogs(prev => [
      {
        id: `log-${Date.now()}`,
        action: 'DRIVER_CANCEL_ORDER',
        performedBy: drv.name,
        timestamp: new Date().toISOString(),
        details: `السائق ${drv.name} ألغى الطلب ${orderId}${reason ? ` (${reason})` : ''}`
      },
      ...prev
    ]);
  };

  const restoreDeclinedOrdersForDriver = (driverId: string) => {
    setOrders(prev => prev.map(o => ({
      ...o,
      declinedDriverIds: (o.declinedDriverIds || []).filter(id => id !== driverId)
    })));
  };

  const verifyOrderQr = (orderId: string, qrToken: string): boolean => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return false;

    if (order.qrToken === qrToken || qrToken.includes(order.id)) {
      setOrders(prev => prev.map(o => {
        if (o.id === orderId) {
          return {
            ...o,
            isQrVerified: true,
            status: 'PICKED_UP',
            updatedAt: new Date().toISOString(),
            statusHistory: [
              ...o.statusHistory,
              {
                status: 'PICKED_UP',
                timestamp: new Date().toISOString(),
                note: 'تم التحقق من رمز الاستجابة السريعة (QR) بنجاح من المطعم واستلام الطلب'
              }
            ]
          };
        }
        return o;
      }));
      return true;
    }
    return false;
  };

  // Restaurant actions
  const addMenuItem = (itemData: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...itemData,
      id: `item-${Date.now()}`
    };
    setMenuItems(prev => [newItem, ...prev]);
  };

  const updateMenuItem = (updatedItem: MenuItem) => {
    setMenuItems(prev => prev.map(i => i.id === updatedItem.id ? updatedItem : i));
  };

  const deleteMenuItem = (itemId: string) => {
    setMenuItems(prev => prev.filter(i => i.id !== itemId));
  };

  const toggleRestaurantOpen = (restaurantId: string) => {
    setRestaurants(prev => prev.map(r => r.id === restaurantId ? { ...r, isOpen: !r.isOpen } : r));
  };

  // Driver actions
  const toggleDriverOnline = (driverId: string) => {
    setDrivers(prev => prev.map(d => d.id === driverId ? { ...d, isOnline: !d.isOnline } : d));
  };

  const updateDriverLocation = (driverId: string, location: { lat: number; lng: number }) => {
    setDrivers(prev => prev.map(d => d.id === driverId ? { ...d, currentLocation: location } : d));
  };

  // Admin actions
  const approveRestaurant = (restaurantId: string) => {
    setRestaurants(prev => prev.map(r => r.id === restaurantId ? { ...r, isOpen: true } : r));
  };

  const approveDriver = (driverId: string) => {
    setDrivers(prev => prev.map(d => d.id === driverId ? { ...d, isApproved: true, isOnline: true } : d));
  };

  const createSupportTicket = (subject: string, message: string) => {
    const newTicket: SupportTicket = {
      id: `TICK-${Math.floor(100 + Math.random() * 900)}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      subject,
      message,
      status: 'OPEN',
      createdAt: new Date().toISOString()
    };
    setSupportTickets(prev => [newTicket, ...prev]);
  };

  const resolveSupportTicket = (ticketId: string) => {
    setSupportTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: 'RESOLVED' } : t));
  };

  return (
    <OuedFoodContext.Provider value={{
      activeRole,
      setActiveRole,
      currentUser,
      setCurrentUser,
      language,
      setLanguage,
      restaurants,
      menuItems,
      orders,
      drivers,
      coupons,
      supportTickets,
      auditLogs,
      cart,
      cartRestaurantId,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      appliedCoupon,
      applyCoupon,
      removeCoupon,
      createOrder,
      updateOrderStatus,
      assignDriverToOrder,
      verifyOrderQr,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      toggleRestaurantOpen,
      toggleDriverOnline,
      updateDriverLocation,
      acceptOrderByDriver,
      declineOrderByDriver,
      cancelOrderByDriver,
      restoreDeclinedOrdersForDriver,
      approveRestaurant,
      approveDriver,
      createSupportTicket,
      resolveSupportTicket
    }}>
      {children}
    </OuedFoodContext.Provider>
  );
};

export const useOuedFood = () => {
  const context = useContext(OuedFoodContext);
  if (!context) {
    throw new Error('useOuedFood must be used within an OuedFoodProvider');
  }
  return context;
};
