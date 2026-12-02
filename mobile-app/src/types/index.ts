export type UserRole = 'customer' | 'dealer' | 'admin';

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type ServiceStatus =
  | 'open'
  | 'assigned'
  | 'in-progress'
  | 'resolved';

export type DealerStatus = 'pending' | 'approved' | 'rejected';

export type ProductCategory =
  | 'RO Purifier'
  | 'UV/UF Purifier'
  | 'Water Dispenser'
  | 'Pump'
  | 'Filter & Cartridge'
  | 'Accessory';

export interface Address {
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  lat?: number;
  lng?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  address?: Address;
  fcmToken?: string;
  referralCode?: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  description: string;
  price: number;
  dealerPrice: number;
  stock: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  images: string[];
  features: string[];
  specifications: Record<string, string>;
  warranty: string;
  isPopular: boolean;
  isFeatured: boolean;
}

export interface CartItem {
  productId: string;
  product: Product;
  qty: number;
  price: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  imageUrl: string;
  qty: number;
  price: number;
  dealerPrice: number;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: OrderStatus;
  address: Address;
  paymentId?: string;
  razorpayOrderId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceRequest {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  productName: string;
  category: ProductCategory;
  issue: string;
  preferredDate: string;
  status: ServiceStatus;
  createdAt: string;
}

export interface Dealer {
  uid: string;
  userId: string;
  businessName: string;
  gst: string;
  status: DealerStatus;
  createdAt: string;
}
