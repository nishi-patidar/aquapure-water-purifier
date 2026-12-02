import { create } from 'zustand';

export interface AdminOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  itemsCount: number;
  summary: string;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'dispatched' | 'delivered';
  orderType: 'customer' | 'dealer';
  createdAt: string;
}

export interface AdminDealerApp {
  id: string;
  firmName: string;
  ownerName: string;
  city: string;
  gstin: string;
  docsSubmitted: string[];
  status: 'pending' | 'approved' | 'rejected';
}

interface AdminState {
  orders: AdminOrder[];
  dealers: AdminDealerApp[];
  setOrders: (orders: AdminOrder[]) => void;
  updateOrderStatus: (orderId: string, status: AdminOrder['status']) => void;
  updateDealerStatus: (dealerId: string, status: AdminDealerApp['status']) => void;
}

export const useAdminStore = create<AdminState>((set) => ({
  orders: [
    {
      id: 'ORD-2612-8841',
      customerName: 'Aarav Sharma',
      customerPhone: '+91 98765 43210',
      itemsCount: 2,
      summary: 'Kent Grand Star RO + 10" PP Sediment Filter',
      totalAmount: 25148,
      status: 'pending',
      orderType: 'customer',
      createdAt: 'Today, 2:15 PM',
    },
    {
      id: 'ORD-2612-8839',
      customerName: 'AquaFlow Distributors',
      customerPhone: '+91 98200 11223',
      itemsCount: 25,
      summary: '25x Kent RO Membrane 75 GPD (Bulk PO)',
      totalAmount: 26975,
      status: 'confirmed',
      orderType: 'dealer',
      createdAt: 'Today, 11:40 AM',
    },
    {
      id: 'ORD-2612-8832',
      customerName: 'Meera Krishnan',
      customerPhone: '+91 98400 77889',
      itemsCount: 1,
      summary: 'HUL Pureit Copper+ RO Purifier',
      totalAmount: 21490,
      status: 'dispatched',
      orderType: 'customer',
      createdAt: 'Yesterday',
    },
  ],
  dealers: [
    {
      id: 'dlr-1',
      firmName: 'AquaFlow Distributors Pvt. Ltd.',
      ownerName: 'Rajeshwari Enterprises',
      city: 'Bengaluru',
      gstin: '29AABCU9603R1ZM',
      docsSubmitted: ['GST Certificate', 'Business PAN', 'Trade License'],
      status: 'approved',
    },
    {
      id: 'dlr-2',
      firmName: 'PureStream Hydro Systems',
      ownerName: 'Vikramaditya Rao',
      city: 'Hyderabad',
      gstin: '36AADCP4412K1Z8',
      docsSubmitted: ['GST Certificate', 'Business PAN', 'Cancelled Cheque'],
      status: 'pending',
    },
    {
      id: 'dlr-3',
      firmName: 'Kaveri Water Tech Agencies',
      ownerName: 'Suresh Menon',
      city: 'Chennai',
      gstin: '33AAACK9182M1Z2',
      docsSubmitted: ['GST Certificate', 'Trade License'],
      status: 'pending',
    },
  ],
  setOrders: (orders) => set({ orders }),
  updateOrderStatus: (orderId, status) =>
    set((state) => ({
      orders: state.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    })),
  updateDealerStatus: (dealerId, status) =>
    set((state) => ({
      dealers: state.dealers.map((d) => (d.id === dealerId ? { ...d, status } : d)),
    })),
}));
