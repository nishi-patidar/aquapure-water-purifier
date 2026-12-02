import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatCurrency } from '../utils/formatCurrency';

interface OrderCardProps {
  order: any;
  onPress: () => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, onPress }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return { bg: '#DCFCE7', text: '#15803D' };
      case 'shipped':
        return { bg: '#F3E8FF', text: '#7E22CE' };
      case 'processing':
        return { bg: '#E0F2FE', text: '#0369A1' };
      case 'cancelled':
        return { bg: '#FEE2E2', text: '#B91C1C' };
      default:
        return { bg: '#FEF3C7', text: '#B45309' };
    }
  };

  const statusColor = getStatusColor(order.status || 'pending');
  const itemsCount = order.items?.reduce((acc: number, item: any) => acc + (item.quantity || 1), 0) || 1;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <View>
          <Text style={styles.orderId}>{order.orderId || `#${order.id?.slice(0, 8)}`}</Text>
          <Text style={styles.date}>
            {order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString('en-IN') : 'Recent Order'}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
          <Text style={[styles.statusText, { color: statusColor.text }]}>
            {order.status || 'pending'}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.itemsSummary}>
        <Text style={styles.itemNames} numberOfLines={2}>
          {order.items?.map((it: any) => `${it.productName} (x${it.quantity})`).join(', ') || 'Water Purifier Equipment'}
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.itemCountText}>{itemsCount} {itemsCount === 1 ? 'item' : 'items'}</Text>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalAmount}>{formatCurrency(order.totalAmount)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  date: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  itemsSummary: {
    marginBottom: 10,
  },
  itemNames: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  itemCountText: {
    fontSize: 12,
    color: '#64748B',
  },
  totalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  totalLabel: {
    fontSize: 13,
    color: '#64748B',
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0077B6',
  },
});
