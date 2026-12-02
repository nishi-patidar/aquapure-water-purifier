import { StyleSheet as InteropStyleSheet } from 'react-native-css-interop';
try {
  InteropStyleSheet.setFlag('darkMode', 'class dark');
} catch (e) {}

import '../global.css';
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../src/config/firebase';
import { useAuthStore } from '../src/store/authStore';
import { notificationService } from '../src/services/notificationService';

export default function RootLayout() {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUser({
              id: firebaseUser.uid,
              name: data.name || '',
              email: data.email || firebaseUser.email || '',
              phone: data.phone || '',
              role: data.role || 'customer',
              referralCode: data.referralCode,
              createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
            });
          } else {
            setUser({
              id: firebaseUser.uid,
              name: firebaseUser.email?.split('@')[0] || 'User',
              email: firebaseUser.email || '',
              phone: '',
              role: 'customer',
              createdAt: new Date().toISOString(),
            });
          }
          // Register push token
          notificationService.registerForPushNotifications(firebaseUser.uid);
        } catch (err) {
          console.error('Error fetching user profile:', err);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(customer)" />
        <Stack.Screen name="(dealer)" />
        <Stack.Screen name="(admin)" />
      </Stack>
      <Toast />
    </SafeAreaProvider>
  );
}
