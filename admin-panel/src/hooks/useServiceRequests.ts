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
import { ServiceRequest, ServiceStatus } from '@/types';

const INITIAL_DEMO_SERVICE: ServiceRequest[] = [
  {
    id: 'req_demo_1',
    customerId: 'cust_1',
    customerName: 'Priya Verma',
    customerPhone: '+91 98765 11223',
    customerEmail: 'priya.v@gmail.com',
    productCategory: 'RO Purifier',
    productModel: 'Kent Grand Star',
    issue: 'Filter replacement alarm beeping continuously and water flow is slow.',
    status: 'open',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'req_demo_2',
    customerId: 'cust_2',
    customerName: 'Karan Mehra',
    customerPhone: '+91 98444 55667',
    customerEmail: 'karan.m@gmail.com',
    productCategory: 'Water Dispenser',
    productModel: 'Voltas Minimagic',
    issue: 'Cold water tap temperature not cooling properly.',
    status: 'in-progress',
    createdAt: new Date(Date.now() - 3600000 * 5),
    updatedAt: new Date(),
  },
];

interface UseServiceRequestsReturn {
  requests: ServiceRequest[];
  loading: boolean;
  error: string | null;
  updateStatus: (id: string, newStatus: ServiceStatus) => Promise<void>;
}

export function useServiceRequests(): UseServiceRequestsReturn {
  const [requests, setRequests] = useState<ServiceRequest[]>(INITIAL_DEMO_SERVICE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setRequests(INITIAL_DEMO_SERVICE);
      setLoading(false);
      return;
    }

    try {
      const q = query(collection(db, 'serviceRequests'), orderBy('createdAt', 'desc'));

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (!snapshot.empty) {
            const data: ServiceRequest[] = snapshot.docs.map((docSnap) => ({
              id: docSnap.id,
              ...docSnap.data(),
            })) as ServiceRequest[];
            setRequests(data);
          } else {
            setRequests(INITIAL_DEMO_SERVICE);
          }
          setLoading(false);
          setError(null);
        },
        () => {
          setRequests(INITIAL_DEMO_SERVICE);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch {
      setRequests(INITIAL_DEMO_SERVICE);
      setLoading(false);
    }
  }, []);

  const updateStatus = useCallback(async (id: string, newStatus: ServiceStatus) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
    );

    if (isFirebaseConfigured) {
      try {
        const ref = doc(db, 'serviceRequests', id);
        await updateDoc(ref, {
          status: newStatus,
          updatedAt: serverTimestamp(),
          ...(newStatus === 'resolved' ? { resolvedAt: serverTimestamp() } : {}),
        });
      } catch (err) {
        console.log('Firebase service request update (local):', err);
      }
    }
  }, []);

  return { requests, loading, error, updateStatus };
}
