export type UserRole = 'customer' | 'restaurant' | 'driver' | 'admin';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  avatar?: string;
  wilaya?: string;
  rating?: number;
  isApproved?: boolean;
  isOnline?: boolean;
}

export interface MenuItemOption {
  id: string;
  nameAr: string;
  nameFr: string;
  price: number;
}

export interface MenuItemOptionGroup {
  id: string;
  titleAr: string;
  titleFr: string;
  required: boolean;
  maxSelect?: number;
  options: MenuItemOption[];
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  nameAr: string;
  nameFr: string;
  descriptionAr: string;
  descriptionFr: string;
  price: number;
  category: string;
  image: string;
  isAvailable: boolean;
  preparationTimeMinutes: number;
  optionGroups?: MenuItemOptionGroup[];
}

export interface Restaurant {
  id: string;
  nameAr: string;
  nameFr: string;
  categoryAr: string;
  categoryFr: string;
  image: string;
  logo: string;
  rating: number;
  reviewCount: number;
  deliveryFee: number;
  estimatedDeliveryMinutes: number;
  distanceKm: number;
  isOpen: boolean;
  address: string;
  phone: string;
  minOrder: number;
  commissionRate: number; // percentage e.g. 10%
  ownerId: string;
  coordinates?: { lat: number; lng: number };
}

export interface CartItem {
  cartItemId: string;
  menuItem: MenuItem;
  quantity: number;
  selectedOptions: {
    groupTitleAr: string;
    optionNameAr: string;
    price: number;
  }[];
  specialInstructions?: string;
  unitPrice: number;
  totalPrice: number;
}

export type OrderStatus = 
  | 'PENDING' 
  | 'ACCEPTED' 
  | 'PREPARING' 
  | 'READY_FOR_PICKUP' 
  | 'PICKED_UP' 
  | 'ON_THE_WAY' 
  | 'DELIVERED' 
  | 'CANCELLED';

export interface OrderItem {
  menuItemId: string;
  nameAr: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  selectedOptions?: string[];
  specialInstructions?: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerId: string;
  restaurantId: string;
  restaurantName: string;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  driverAccepted?: boolean;
  declinedDriverIds?: string[];
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentMethod: 'COD' | 'BARIDIMOB' | 'CIB' | 'WALLET';
  paymentStatus: 'PENDING' | 'PAID';
  deliveryAddress: string;
  coordinates: { lat: number; lng: number };
  notes?: string;
  qrToken: string;
  isQrVerified: boolean;
  createdAt: string;
  updatedAt: string;
  statusHistory: {
    status: OrderStatus;
    timestamp: string;
    note?: string;
  }[];
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  plateNumber: string;
  rating: number;
  totalDeliveries: number;
  isOnline: boolean;
  isApproved: boolean;
  currentLocation: { lat: number; lng: number };
}

export interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  minOrderAmount: number;
  expiryDate: string;
  isActive: boolean;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  subject: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  performedBy: string;
  timestamp: string;
  details: string;
}
