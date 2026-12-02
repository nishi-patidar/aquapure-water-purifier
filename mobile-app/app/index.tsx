import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../src/store/authStore';

export default function IndexScreen() {
  const router = useRouter();
  const { user, loading } = useAuthStore();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace('/(auth)/login');
    } else if (user.role === 'admin') {
      router.replace('/(admin)/dashboard');
    } else if (user.role === 'dealer') {
      router.replace('/(dealer)/home');
    } else {
      router.replace('/(customer)/home');
    }
  }, [user, loading]);

  return (
    <View style={styles.container}>
      <View style={styles.logoBadge}>
        <Ionicons name="water" size={44} color="#FAF9F6" />
      </View>
      <Text style={styles.title}>AQUAPURE</Text>
      <Text style={styles.subtitle}>Pure Water. Perfected.</Text>
      <ActivityIndicator size="small" color="#0A192F" style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F4EF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  logoBadge: {
    width: 84,
    height: 84,
    borderRadius: 24,
    backgroundColor: '#0A192F',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0A192F',
    letterSpacing: 2.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 6,
  },
  spinner: {
    marginTop: 28,
  },
});
