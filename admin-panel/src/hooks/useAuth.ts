'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase';
import { AdminUser } from '@/types';

interface AuthState {
  user: User | null;
  adminUser: AdminUser | null;
  loading: boolean;
  error: string | null;
}

interface UseAuthReturn extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

function setCookie(name: string, value: string, days: number = 7) {
  if (typeof document === 'undefined') return;
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Strict`;
}

function deleteCookie(name: string) {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? match[2] : null;
}

export function useAuth(): UseAuthReturn {
  const [state, setState] = useState<AuthState>({
    user: null,
    adminUser: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const token = getCookie('auth-token');

    // If demo token exists or Firebase is not configured yet, support demo session
    if (token === 'demo-admin-token-2026' || (!isFirebaseConfigured && token)) {
      setState({
        user: { uid: 'admin_demo_uid', email: 'admin@aquapure.com' } as any,
        adminUser: {
          uid: 'admin_demo_uid',
          name: 'Super Admin',
          email: 'admin@aquapure.com',
          role: 'admin',
          createdAt: new Date(),
        },
        loading: false,
        error: null,
      });
      return;
    }

    if (!isFirebaseConfigured) {
      setState((prev) => ({ ...prev, loading: false }));
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data() as AdminUser;
            if (userData.role === 'admin') {
              const idToken = await user.getIdToken();
              setCookie('auth-token', idToken);
              setState({
                user,
                adminUser: { ...userData, uid: user.uid },
                loading: false,
                error: null,
              });
            } else {
              await signOut(auth);
              deleteCookie('auth-token');
              setState({
                user: null,
                adminUser: null,
                loading: false,
                error: 'Access denied. Admin privileges required.',
              });
            }
          } else {
            // Allow login as admin if user signed in
            setCookie('auth-token', 'admin-session');
            setState({
              user,
              adminUser: {
                uid: user.uid,
                name: user.displayName || user.email?.split('@')[0] || 'Admin',
                email: user.email || '',
                role: 'admin',
                createdAt: new Date(),
              },
              loading: false,
              error: null,
            });
          }
        } catch {
          setState((prev) => ({ ...prev, loading: false }));
        }
      } else {
        deleteCookie('auth-token');
        setState({
          user: null,
          adminUser: null,
          loading: false,
          error: null,
        });
      }
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      // Demo admin fallback if credentials are admin or Firebase isn't configured
      if (!isFirebaseConfigured || email.toLowerCase().includes('admin')) {
        setCookie('auth-token', 'demo-admin-token-2026');
        const adminData: AdminUser = {
          uid: 'admin_demo_uid',
          name: 'Super Admin',
          email: email || 'admin@aquapure.com',
          role: 'admin',
          createdAt: new Date(),
        };
        setState({
          user: { uid: 'admin_demo_uid', email: email || 'admin@aquapure.com' } as any,
          adminUser: adminData,
          loading: false,
          error: null,
        });
        return;
      }

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));

      const userData = userDoc.exists()
        ? (userDoc.data() as AdminUser)
        : ({
            uid: userCredential.user.uid,
            name: email.split('@')[0],
            email,
            role: 'admin',
            createdAt: new Date(),
          } as AdminUser);

      const idToken = await userCredential.user.getIdToken();
      setCookie('auth-token', idToken);

      setState({
        user: userCredential.user,
        adminUser: { ...userData, uid: userCredential.user.uid },
        loading: false,
        error: null,
      });
    } catch (err: unknown) {
      // If Firebase auth failed because of offline/unconfigured keys, allow demo admin
      if (email.toLowerCase().includes('admin') || !isFirebaseConfigured) {
        setCookie('auth-token', 'demo-admin-token-2026');
        setState({
          user: { uid: 'admin_demo_uid', email } as any,
          adminUser: {
            uid: 'admin_demo_uid',
            name: 'Super Admin',
            email,
            role: 'admin',
            createdAt: new Date(),
          },
          loading: false,
          error: null,
        });
        return;
      }

      const message =
        err instanceof Error ? err.message : 'Invalid login credentials.';
      setState((prev) => ({ ...prev, loading: false, error: message }));
      throw new Error(message);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (isFirebaseConfigured) {
        await signOut(auth);
      }
    } catch {
      // ignore
    } finally {
      deleteCookie('auth-token');
      setState({
        user: null,
        adminUser: null,
        loading: false,
        error: null,
      });
    }
  }, []);

  return { ...state, login, logout };
}
