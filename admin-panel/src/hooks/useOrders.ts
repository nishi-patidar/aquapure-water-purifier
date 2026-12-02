'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { Order, OrderStatus } from '@/types';

const INITIAL_DEMO_ORDERS: Order[] = [
  {
    id: 'ord_demo_1',
    orderId: 'ORD-98214',
    customerId: 'cust_1',
    customerName: 'Priya Verma',
    customerEmail: 'priya.v@gmail.com',
    customerPhone: '+91 98765 11223',
    items: [
      {
        productId: 'p1',
        productName: 'Kent Grand Star RO+UV+UF Purifier',
        quantity: 1,
        price: 19500,
        image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/BELE_Water_Purifier.jpg/960px-BELE_Water_Purifier.jpg',
      },
    ],
    totalAmount: 19500,
    status: 'pending',
    shippingAddress: {
      street: 'Flat 402, Green Acres, MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560100',
      country: 'India',
    },
    paymentMethod: 'Razorpay (Test Mode)',
    paymentStatus: 'paid',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'ord_demo_2',
    orderId: 'ORD-98215',
    customerId: 'cust_2',
    customerName: 'Amit Patel (Dealer)',
    customerEmail: 'amit.distributors@gmail.com',
    customerPhone: '+91 98222 33445',
    items: [
      {
        productId: 'p5',
        productName: 'Voltas Minimagic Pure Hot & Cold Dispenser',
        quantity: 2,
        price: 8064,
        image: 'https://images.unsplash.com/photo-1521999693042-4f2c9f6fceea?w=400',
      },
      {
        productId: 'p9',
        productName: 'Kent Genuine 100 GPD RO Membrane',
        quantity: 10,
        price: 1584,
        image: 'https://images.unsplash.com/photo-1574781330855-d0db8cc6a79c?w=400',
      },
    ],
    totalAmount: 31968,
    status: 'processing',
    shippingAddress: {
      street: 'Shop 14, Commercial Complex',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400069',
      country: 'India',
    },
    paymentMethod: 'Razorpay (Test Mode)',
    paymentStatus: 'paid',
    createdAt: new Date(Date.now() - 3600000 * 4),
    updatedAt: new Date(),
  },
  {
    id: 'ord_demo_3',
    orderId: 'ORD-98216',
    customerId: 'cust_3',
    customerName: 'Sunita Rao',
    customerEmail: 'sunita.rao@outlook.com',
    customerPhone: '+91 98333 44556',
    items: [
      {
        productId: 'p2',
        productName: 'Aquaguard Delight NXT RO+UV',
        quantity: 1,
        price: 14999,
        image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400',
      },
    ],
    totalAmount: 14999,
    status: 'delivered',
    shippingAddress: {
      street: 'B-201, Shanti Niketan',
      city: 'Delhi',
      state: 'Delhi',
      pincode: '110001',
      country: 'India',
    },
    paymentMethod: 'Razorpay (Test Mode)',
    paymentStatus: 'paid',
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(),
  },
];

interface UseOrdersReturn {
  orders: Order[];
  loading: boolean;
  error: string | null;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus) => Promise<void>;
}

export function useOrders(): UseOrdersReturn {
  const [orders, setOrders] = useState<Order[]>(INITIAL_DEMO_ORDERS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setOrders(INITIAL_DEMO_ORDERS);
      setLoading(false);
      return;
    }

    try {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (!snapshot.empty) {
            const ordersData: Order[] = snapshot.docs.map((docSnap) => ({
              id: docSnap.id,
              ...docSnap.data(),
            })) as Order[];
            setOrders(ordersData);
          } else {
            setOrders(INITIAL_DEMO_ORDERS);
          }
          setLoading(false);
          setError(null);
        },
        () => {
          // Fallback to demo orders if permission or network issue
          setOrders(INITIAL_DEMO_ORDERS);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch {
      setOrders(INITIAL_DEMO_ORDERS);
      setLoading(false);
    }
  }, []);

  const updateOrderStatus = useCallback(
    async (orderId: string, newStatus: OrderStatus) => {
      // Optimistic local update
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );

      if (isFirebaseConfigured) {
        try {
          const orderRef = doc(db, 'orders', orderId);
          await updateDoc(orderRef, {
            status: newStatus,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          console.log('Firebase order status sync (running in local mode):', err);
        }
      }
    },
    []
  );

  return { orders, loading, error, updateOrderStatus };
}
