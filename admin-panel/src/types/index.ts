import { Timestamp } from 'firebase/firestore';

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type DealerStatus = 'pending' | 'approved' | 'rejected';
export type ServiceStatus = 'open' | 'assigned' | 'in-progress' | 'resolved';
export type UserRole = 'admin' | 'dealer' | 'customer';

export interface Address {
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface Order {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  shippingAddress: Address;
  paymentMethod: string;
  paymentStatus: 'paid' | 'pending' | 'failed';
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
  notes?: string;
}

export interface Dealer {
  id: string;
  uid: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  gstNumber: string;
  address: Address;
  status: DealerStatus;
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
  approvedAt?: Timestamp | Date;
  approvedBy?: string;
  rejectionReason?: string;
  totalOrders?: number;
  totalRevenue?: number;
}

export interface ServiceRequest {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  productCategory: string;
  productModel?: string;
  issue: string;
  status: ServiceStatus;
  assignedTo?: string;
  resolvedAt?: Timestamp | Date;
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
  notes?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  retailPrice: number;
  dealerPrice: number;
  stock: number;
  featured: boolean;
  image: string;
  specifications?: Record<string, string>;
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
}

export interface AdminUser {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  createdAt: Timestamp | Date;
}

export interface Customer {
  id: string;
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  ordersCount: number;
  createdAt: Timestamp | Date;
}

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  pendingDealers: number;
  openServiceRequests: number;
  revenueChange: number;
  ordersChange: number;
}

export interface RevenueDataPoint {
  date: string;
  fullDate?: string;
  timestamp?: number;
  revenue: number;
  orders: number;
}

export interface ProductSalesPoint {
  name: string;
  revenue: number;
  units: number;
}
