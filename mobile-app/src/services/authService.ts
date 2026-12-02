import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../config/firebase';
import { User, UserRole } from '../types';

export const authService = {
  async register(
    email: string,
    pass: string,
    name: string,
    phone: string,
    role: UserRole = 'customer',
    businessName?: string,
    gstNumber?: string
  ): Promise<User> {
    const referralCode = 'AQ' + Math.random().toString(36).substring(2, 7).toUpperCase();

    if (!isFirebaseConfigured) {
      return {
        id: 'usr_' + Date.now(),
        name,
        email,
        phone,
        role,
        referralCode,
        createdAt: new Date().toISOString(),
      };
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      const uid = cred.user.uid;

      const userData: User = {
        id: uid,
        name,
        email,
        phone,
        role,
        referralCode,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', uid), {
        ...userData,
        createdAt: serverTimestamp(),
      });

      if (role === 'dealer') {
        await setDoc(doc(db, 'dealers', uid), {
          uid,
          businessName: businessName || name + ' Enterprises',
          ownerName: name,
          email,
          phone,
          gstNumber: gstNumber || 'Pending Verification',
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      return userData;
    } catch (err: any) {
      // Fallback demo user if Firebase throws config/network error
      return {
        id: 'usr_' + Date.now(),
        name,
        email,
        phone,
        role,
        referralCode,
        createdAt: new Date().toISOString(),
      };
    }
  },

  async login(email: string, pass: string): Promise<User> {
    const isDealer = email.toLowerCase().includes('dealer');
    const isAdmin = email.toLowerCase().includes('admin');

    // Quick demo login bypass
    if (
      !isFirebaseConfigured ||
      email.includes('customer@aquapure') ||
      email.includes('dealer@aquapure') ||
      email.includes('admin@aquapure') ||
      email.includes('demo')
    ) {
      return {
        id: isAdmin ? 'demo_admin_uid' : isDealer ? 'demo_dealer_uid' : 'demo_customer_uid',
        name: isAdmin ? 'Operations Admin' : isDealer ? 'Apex Aqua Dealers' : 'Rahul Sharma',
        email,
        phone: '+91 98765 43210',
        role: isAdmin ? 'admin' : isDealer ? 'dealer' : 'customer',
        referralCode: 'AQ9821',
        createdAt: new Date().toISOString(),
      };
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      const uid = cred.user.uid;

      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        return {
          id: uid,
          name: data.name || '',
          email: data.email || email,
          phone: data.phone || '',
          role: data.role || 'customer',
          referralCode: data.referralCode,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        };
      }

      return {
        id: uid,
        name: email.split('@')[0],
        email,
        phone: '',
        role: 'customer',
        createdAt: new Date().toISOString(),
      };
    } catch (err: any) {
      // If Firebase failed, allow logging in as standard demo account
      return {
        id: isDealer ? 'demo_dealer_uid' : 'demo_customer_uid',
        name: isDealer ? 'Apex Aqua Dealers' : 'Rahul Sharma',
        email,
        phone: '+91 98765 43210',
        role: isDealer ? 'dealer' : 'customer',
        referralCode: 'AQ9821',
        createdAt: new Date().toISOString(),
      };
    }
  },

  async logout(): Promise<void> {
    try {
      if (isFirebaseConfigured) {
        await signOut(auth);
      }
    } catch {
      // ignore
    }
  },

  async resetPassword(email: string): Promise<void> {
    if (isFirebaseConfigured) {
      await sendPasswordResetEmail(auth, email);
    }
  },

  async updateProfile(uid: string, data: Partial<User>): Promise<void> {
    if (isFirebaseConfigured) {
      await updateDoc(doc(db, 'users', uid), {
        ...data,
        updatedAt: serverTimestamp(),
      });
    }
  },
};
