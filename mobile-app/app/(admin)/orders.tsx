import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { doc, updateDoc } from 'firebase/firestore';
import Toast from 'react-native-toast-message';
import { db, isFirebaseConfigured } from '../../src/config/firebase';
import { useAdminStore, AdminOrder } from '../../src/store/adminStore';
import { formatCurrency } from '../../src/utils/formatCurrency';

const STATUS_FLOW: AdminOrder['status'][] = ['pending', 'confirmed', 'dispatched', 'delivered'];

export default function AdminOrdersScreen() {
  const { orders, updateOrderStatus } = useAdminStore();
  const [filter, setFilter] = useState<'all' | AdminOrder['status']>('all');

  const filtered = orders.filter((o) => (filter === 'all' ? true : o.status === filter));

  const handleAdvanceStatus = async (order: AdminOrder) => {
    const idx = STATUS_FLOW.indexOf(order.status);
    const nextStatus = STATUS_FLOW[(idx + 1) % STATUS_FLOW.length];
    updateOrderStatus(order.id, nextStatus);

    if (isFirebaseConfigured && !order.id.startsWith('ORD-')) {
      try {
        await updateDoc(doc(db, 'orders', order.id), { status: nextStatus });
      } catch {}
    }

    Toast.show({
      type: 'success',
      text1: 'Order Status Updated',
      text2: `${order.id} → ${nextStatus.toUpperCase()}`,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF9F6" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Order Management</Text>
        <Text style={styles.headerSub}>{orders.length} total orders</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8, alignItems: 'center' }}
      >
        {(['all', 'pending', 'confirmed', 'dispatched', 'delivered'] as const).map((tab) => {
          const active = filter === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.pill, active && styles.pillActive]}
              onPress={() => setFilter(tab)}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>
                {tab.toUpperCase()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {filtered.map((ord) => (
          <View key={ord.id} style={styles.card}>
            <View style={styles.topRow}>
              <Text style={styles.ordId}>{ord.id}</Text>
              <View style={styles.typePill}>
                <Text style={styles.typeText}>{ord.orderType.toUpperCase()}</Text>
              </View>
            </View>

            <Text style={styles.customerName}>{ord.customerName}</Text>
            <Text style={styles.summary}>{ord.summary}</Text>

            <View style={styles.bottomRow}>
              <View>
                <Text style={styles.amount}>{formatCurrency(ord.totalAmount)}</Text>
                <Text style={styles.dateText}>{ord.createdAt}</Text>
              </View>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => handleAdvanceStatus(ord)}
              >
                <Text style={styles.actionBtnText}>
                  Status: {ord.status.toUpperCase()} ↻
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F4EF' },
  header: {
    backgroundColor: '#FAF9F6',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E2DA',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#0A192F' },
  headerSub: { fontSize: 13, color: '#64748B', marginTop: 2 },
  filterBar: { maxHeight: 54, paddingVertical: 8 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  pillActive: { backgroundColor: '#0A192F', borderColor: '#0A192F' },
  pillText: { fontSize: 11.5, fontWeight: '700', color: '#0A192F' },
  pillTextActive: { color: '#FAF9F6' },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ordId: { fontSize: 12.5, fontWeight: '800', color: '#64748B' },
  typePill: { backgroundColor: '#FAF8F5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 5 },
  typeText: { fontSize: 10, fontWeight: '800', color: '#0A192F' },
  customerName: { fontSize: 16.5, fontWeight: '700', color: '#0A192F', marginTop: 6 },
  summary: { fontSize: 13.5, color: '#475569', marginTop: 3 },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1EFEA',
  },
  amount: { fontSize: 17, fontWeight: '800', color: '#0A192F' },
  dateText: { fontSize: 12, color: '#64748B', marginTop: 2 },
  actionBtn: {
    backgroundColor: '#0A192F',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  actionBtnText: { color: '#FAF9F6', fontSize: 12, fontWeight: '700' },
});
