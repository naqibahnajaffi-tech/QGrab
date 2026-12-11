export type Language = 'EN' | 'BM';

export type NavTab = 'explore' | 'track' | 'support' | 'profile';

export type ScreenMode =
  | { view: 'explore' }
  | { view: 'menu'; restaurantId: string }
  | { view: 'track' }
  | { view: 'support' }
  | { view: 'profile' };

export type HalalStatus = 'CERTIFIED' | 'NOT_CERTIFIED';

export type RestaurantStatus = 'OPEN' | 'CLOSED';

export type CuisineType = 'Malay' | 'Chinese' | 'Indian';

export type PaymentMethod = 'ONLINE_MOCK' | 'COD';

export type OrderStage = 0 | 1 | 2 | 3 | 4;
// 0: Placed, 1: Kitchen, 2: Ready, 3: Picked Up, 4: Delivered

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  priceSen: number;
  allergens: string;
  category: 'Mains' | 'Drinks';
  image: string;
  soldOut?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: CuisineType;
  halal: HalalStatus;
  halalCertNo?: string;
  halalCertExpiry?: string;
  sstRate: number; // e.g., 0 or 0.06
  rating: number;
  distanceKm: number;
  etaText: string;
  deliveryFeeSen: number;
  status: RestaurantStatus;
  opensAt?: string;
  image: string;
  shortAddress: string;
  items: MenuItem[];
}

export interface DeliveryAddress {
  id: string;
  label: string;
  shortArea: string;
  fullAddress: string;
  pinX: number; // 0-100 percentage on map
  pinY: number; // 0-100 percentage on map
}

export interface OrderItemSnapshot {
  itemId: string;
  name: string;
  qty: number;
  priceSen: number;
}

export interface OrderRecord {
  id: string;
  restaurantId: string;
  restaurantName: string;
  destinationArea: string;
  destinationFull: string;
  stage: OrderStage;
  etaTime: string;
  etaMinutes: number;
  distanceKm: number;
  handoverPin: string;
  riderName: string;
  riderVehicle: string;
  riderPlate: string;
  paymentMethod: PaymentMethod;
  items: OrderItemSnapshot[];
  subtotalSen: number;
  deliveryFeeSen: number;
  platformFeeSen: number;
  taxSen: number;
  discountSen: number;
  promoCode?: string;
  kitchenNote?: string;
  totalSen: number;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  orderId: string;
  category: string;
  message: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  defaultAddressId: string;
}

export interface AuthUser {
  id: number;
  uid: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

