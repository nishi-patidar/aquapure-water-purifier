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
import { Dealer, DealerStatus } from '@/types';

const INITIAL_DEMO_DEALERS: Dealer[] = [
  {
    id: 'dealer_demo_1',
    uid: 'uid_dealer_1',
    businessName: 'Sharma Water Solutions',
    ownerName: 'Rajesh Sharma',
    email: 'rajesh@sharmawaters.com',
    phone: '+91 98765 43210',
    gstNumber: '07AAAAA0000A1Z5',
    address: {
      street: '12 Industrial Area',
      city: 'Delhi',
      state: 'Delhi',
      pincode: '110020',
      country: 'India',
    },
    status: 'pending',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'dealer_demo_2',
    uid: 'uid_dealer_2',
    businessName: 'Apex Aqua Distributors',
    ownerName: 'Vikas Gupta',
    email: 'vikas@apexaqua.com',
    phone: '+91 98111 22334',
    gstNumber: '27BBBBB1111B2Z6',
    address: {
      street: '45 Andheri East',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400069',
      country: 'India',
    },
    status: 'approved',
    approvedAt: new Date(),
    createdAt: new Date(Date.now() - 86400000 * 3),
    updatedAt: new Date(),
  },
];

interface UseDealersReturn {
  dealers: Dealer[];
  loading: boolean;
  error: string | null;
  approveDealer: (dealerId: string, uid: string) => Promise<void>;
  rejectDealer: (dealerId: string, reason?: string) => Promise<void>;
}

export function useDealers(): UseDealersReturn {
  const [dealers, setDealers] = useState<Dealer[]>(INITIAL_DEMO_DEALERS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setDealers(INITIAL_DEMO_DEALERS);
      setLoading(false);
      return;
    }

    try {
      const q = query(collection(db, 'dealers'), orderBy('createdAt', 'desc'));

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (!snapshot.empty) {
            const dealersData: Dealer[] = snapshot.docs.map((docSnap) => ({
              id: docSnap.id,
              ...docSnap.data(),
            })) as Dealer[];
            setDealers(dealersData);
          } else {
            setDealers(INITIAL_DEMO_DEALERS);
          }
          setLoading(false);
          setError(null);
        },
        () => {
          setDealers(INITIAL_DEMO_DEALERS);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch {
      setDealers(INITIAL_DEMO_DEALERS);
      setLoading(false);
    }
  }, []);

  const approveDealer = useCallback(async (dealerId: string, uid: string) => {
    setDealers((prev) =>
      prev.map((d) => (d.id === dealerId ? { ...d, status: 'approved' as DealerStatus } : d))
    );

    if (isFirebaseConfigured) {
      try {
        await updateDoc(doc(db, 'dealers', dealerId), {
          status: 'approved',
          approvedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'users', uid), {
          role: 'dealer',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.log('Firebase dealer approval update (local):', err);
      }
    }
  }, []);

  const rejectDealer = useCallback(async (dealerId: string, reason?: string) => {
    setDealers((prev) =>
      prev.map((d) => (d.id === dealerId ? { ...d, status: 'rejected' as DealerStatus } : d))
    );

    if (isFirebaseConfigured) {
      try {
        await updateDoc(doc(db, 'dealers', dealerId), {
          status: 'rejected',
          rejectionReason: reason || 'Information does not match verification criteria.',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.log('Firebase dealer rejection update (local):', err);
      }
    }
  }, []);

  return { dealers, loading, error, approveDealer, rejectDealer };
}
