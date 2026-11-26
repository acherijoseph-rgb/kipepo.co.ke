export type ThemeId = 'emerald' | 'amber' | 'indigo' | 'obsidian';

export const THEME_OPTIONS: {
  id: ThemeId;
  label: string;
  swatch: string;
  isDark: boolean;
}[] = [
  { id: 'emerald', label: 'Nairobi Emerald', swatch: '#1B4D3E', isDark: false },
  { id: 'amber', label: 'Savannah Amber', swatch: '#9A4D12', isDark: false },
  { id: 'indigo', label: 'Rift Indigo', swatch: '#243B6B', isDark: false },
  { id: 'obsidian', label: 'Obsidian Night', swatch: '#D4A359', isDark: true },
];

export type CategoryName =
  | 'Fashion & Accessories'
  | 'Beauty & Skincare'
  | 'Electronics & Audio'
  | 'Home & Living'
  | 'Shoes & Bags';

export const PRODUCT_CATEGORIES: CategoryName[] = [
  'Fashion & Accessories',
  'Beauty & Skincare',
  'Electronics & Audio',
  'Home & Living',
  'Shoes & Bags',
];

export const KENYA_COUNTIES: string[] = [
  'Nairobi',
  'Kiambu',
  'Mombasa',
  'Kisumu',
  'Nakuru',
  'Uasin Gishu',
  'Machakos',
  'Kajiado',
  'Nyeri',
  'Kilifi',
  'Kisii',
  'Kakamega',
  'Meru',
  'Laikipia',
  'Nanyuki',
  'Kericho',
  'Naivasha',
  'Kwale',
  'Bungoma',
  'Embu',
];

export type ViewRoute =
  | 'home'
  | 'shop'
  | 'product'
  | 'checkout'
  | 'account'
  | 'track'
  | 'about'
  | 'contact'
  | 'admin';

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: CategoryName;
  priceKes: number;
  compareAtKes?: number;
  description: string;
  imageUrl: string;
  variants: string[];
  stock: number;
  featured: boolean;
  isActive: boolean;
  deliveryEstimate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  name: string;
  priceKes: number;
  quantity: number;
  variant?: string;
  imageUrl: string;
}

export type OrderStatus = 'placed' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';
export type PaymentMethod = 'mpesa' | 'card';
export type PaymentStatus = 'paid' | 'pending' | 'refunded';

export interface Order {
  id: string;
  trackingCode: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  county: string;
  deliveryAddress: string;
  items: CartItem[];
  subtotalKes: number;
  shippingKes: number;
  totalKes: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  status: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderTracking {
  trackingCode: string;
  orderId: string;
  userId: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  county: string;
  itemCount: number;
  totalKes: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  county: string;
  deliveryAddress: string;
  updatedAt?: unknown;
}

export interface Inquiry {
  id: string;
  userId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt?: unknown;
}
