import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import Toast from 'react-native-toast-message';
import { db, isFirebaseConfigured } from '../../src/config/firebase';
import { useAdminStore, AdminOrder } from '../../src/store/adminStore';
import { useProductStore } from '../../src/store/productStore';
import { formatCurrency } from '../../src/utils/formatCurrency';

const LUXE_FONT = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

const REVENUE_SERIES: Record<7 | 30 | 90, { label: string; amount: number }[]> = {
  7: [
    { label: 'Thu', amount: 42500 },
    { label: 'Fri', amount: 68900 },
    { label: 'Sat', amount: 94200 },
    { label: 'Sun', amount: 81400 },
    { label: 'Mon', amount: 55800 },
    { label: 'Tue', amount: 73400 },
    { label: 'Wed', amount: 112600 },
  ],
  30: [
    { label: 'Wk 1', amount: 312000 },
    { label: 'Wk 2', amount: 389000 },
    { label: 'Wk 3', amount: 445000 },
    { label: 'Wk 4', amount: 528800 },
  ],
  90: [
    { label: 'Sep', amount: 1140000 },
    { label: 'Oct', amount: 1420000 },
    { label: 'Nov', amount: 1674800 },
  ],
};

const CATEGORY_MIX = [
  { name: 'RO Purifier', pct: 48, amount: 803900, color: '#0A192F' },
  { name: 'Filter & Cartridge', pct: 24, amount: 401950, color: '#1D4ED8' },
  { name: 'Water Dispenser', pct: 14, amount: 234470, color: '#0F766E' },
  { name: 'Pump & Spares', pct: 9, amount: 150730, color: '#D97706' },
  { name: 'UV/UF Purifier', pct: 5, amount: 83750, color: '#64748B' },
];

const BRAND_MIX = [
  { name: 'Kent', pct: 36, amount: 602920, color: '#0A192F' },
  { name: 'Aquaguard', pct: 26, amount: 435450, color: '#1D4ED8' },
  { name: 'HUL Pureit', pct: 16, amount: 267970, color: '#0F766E' },
  { name: 'Livpure', pct: 12, amount: 200980, color: '#D97706' },
  { name: 'AO Smith & Others', pct: 10, amount: 167480, color: '#64748B' },
];

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { orders, dealers, setOrders, updateDealerStatus } = useAdminStore();
  const { products } = useProductStore();

  const [revenueRange, setRevenueRange] = useState<7 | 30 | 90>(7);
  const [pieMode, setPieMode] = useState<'category' | 'brand'>('category');
  const [selectedBarIdx, setSelectedBarIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    try {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(20));
      const unsub = onSnapshot(
        q,
        (snap) => {
          if (!snap.empty) {
            const live: AdminOrder[] = snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                customerName: data.customerName || 'Customer',
                customerPhone: data.customerPhone || '',
                itemsCount: Array.isArray(data.items) ? data.items.length : 1,
                summary:
                  Array.isArray(data.items) && data.items[0]?.name
                    ? `${data.items[0].name}${data.items.length > 1 ? ` +${data.items.length - 1} more` : ''}`
                    : 'Water Purifier Order',
                totalAmount: Number(data.totalAmount || data.total || 0),
                status: (data.status || 'pending') as AdminOrder['status'],
                orderType: data.orderType === 'dealer' ? 'dealer' : 'customer',
                createdAt: 'Live Firestore',
              };
            });
            setOrders(live);
          }
        },
        () => {}
      );
      return () => unsub();
    } catch {
      // keep local orders
    }
  }, []);

  const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0) + 1601200;
  const pendingOrders = orders.filter((o) => o.status === 'pending').length;
  const pendingDealers = dealers.filter((d) => d.status === 'pending');

  const chartData = REVENUE_SERIES[revenueRange];
  const maxBar = Math.max(...chartData.map((d) => d.amount));
  const rangeTotal = chartData.reduce((acc, d) => acc + d.amount, 0);

  const pieData = pieMode === 'category' ? CATEGORY_MIX : BRAND_MIX;

  // Build CSS conic-gradient string for crisp web pie/donut chart
  let accum = 0;
  const conicStops = pieData
    .map((slice) => {
      const start = accum;
      accum += slice.pct;
      return `${slice.color} ${start}% ${accum}%`;
    })
    .join(', ');

  const handleDealerDecision = (id: string, name: string, status: 'approved' | 'rejected') => {
    updateDealerStatus(id, status);
    Toast.show({
      type: status === 'approved' ? 'success' : 'info',
      text1: status === 'approved' ? 'Dealer Approved' : 'Dealer Rejected',
      text2: `${name} updated.`,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF9F6" />

      <View style={styles.header}>
        <View style={styles.headerInner}>
          <View style={styles.brandRow}>
            <View style={styles.logoMark}>
              <Ionicons name="shield-checkmark" size={20} color="#FAF9F6" />
            </View>
            <View>
              <Text style={styles.headerTitle}>AQUAPURE ADMIN</Text>
              <Text style={styles.headerSub}>Executive Operations & Analytics</Text>
            </View>
          </View>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ================= 6-Card Stats Grid (Matching Web Dashboard) ================= */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCardPrimary}>
            <View style={styles.kpiTopRow}>
              <Text style={styles.kpiLabelLight}>TOTAL REVENUE</Text>
              <View style={styles.trendPillLight}>
                <Text style={styles.trendTextLight}>+18.4%</Text>
              </View>
            </View>
            <Text style={styles.kpiValueLight}>{formatCurrency(totalRevenue)}</Text>
            <Text style={styles.kpiSubLight}>Last 30 days combined</Text>
          </View>

          <TouchableOpacity
            style={styles.kpiCard}
            onPress={() => router.push('/(admin)/orders')}
          >
            <View style={styles.kpiTopRow}>
              <Text style={styles.kpiLabel}>TOTAL ORDERS</Text>
              <Ionicons name="cart-outline" size={16} color="#0A192F" />
            </View>
            <Text style={styles.kpiValue}>{orders.length + 142}</Text>
            <Text style={styles.kpiSub}>+12% vs last week</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.kpiCard}
            onPress={() => router.push('/(admin)/orders')}
          >
            <View style={styles.kpiTopRow}>
              <Text style={styles.kpiLabel}>PENDING ORDERS</Text>
              <Ionicons name="time-outline" size={16} color="#D97706" />
            </View>
            <Text style={styles.kpiValue}>{pendingOrders}</Text>
            <Text style={styles.kpiSub}>Need processing →</Text>
          </TouchableOpacity>

          <View style={styles.kpiCard}>
            <View style={styles.kpiTopRow}>
              <Text style={styles.kpiLabel}>TOTAL CUSTOMERS</Text>
              <Ionicons name="people-outline" size={16} color="#1D4ED8" />
            </View>
            <Text style={styles.kpiValue}>1,284</Text>
            <Text style={styles.kpiSub}>Active registered homes</Text>
          </View>

          <TouchableOpacity
            style={styles.kpiCard}
            onPress={() => router.push('/(admin)/dealers')}
          >
            <View style={styles.kpiTopRow}>
              <Text style={styles.kpiLabel}>PENDING DEALERS</Text>
              <Ionicons name="business-outline" size={16} color="#EA580C" />
            </View>
            <Text style={styles.kpiValue}>{pendingDealers.length}</Text>
            <Text style={styles.kpiSub}>Awaiting KYC approval →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.kpiCard}
            onPress={() => router.push('/(admin)/products')}
          >
            <View style={styles.kpiTopRow}>
              <Text style={styles.kpiLabel}>SERVICE & SKUS</Text>
              <Ionicons name="construct-outline" size={16} color="#0F766E" />
            </View>
            <Text style={styles.kpiValue}>{products.length} / 14</Text>
            <Text style={styles.kpiSub}>55 SKUs · 14 open tickets</Text>
          </TouchableOpacity>
        </View>

        {/* ================= Revenue Overview Bar Graph ================= */}
        <View style={styles.sectionCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.sectionTitle}>Revenue Overview</Text>
              <Text style={styles.chartSub}>
                {formatCurrency(rangeTotal)} total in last {revenueRange} days
              </Text>
            </View>
            <View style={styles.rangeSwitch}>
              {([7, 30, 90] as const).map((r) => {
                const active = revenueRange === r;
                return (
                  <TouchableOpacity
                    key={r}
                    style={[styles.rangeBtn, active && styles.rangeBtnActive]}
                    onPress={() => {
                      setRevenueRange(r);
                      setSelectedBarIdx(null);
                    }}
                  >
                    <Text style={[styles.rangeText, active && styles.rangeTextActive]}>
                      {r}D
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {selectedBarIdx !== null && chartData[selectedBarIdx] && (
            <View style={styles.barTooltip}>
              <Text style={styles.barTooltipText}>
                {chartData[selectedBarIdx].label}: {formatCurrency(chartData[selectedBarIdx].amount)}
              </Text>
            </View>
          )}

          <View style={styles.barChartArea}>
            {chartData.map((bar, idx) => {
              const heightPct = Math.max(12, Math.round((bar.amount / maxBar) * 100));
              const isSelected = selectedBarIdx === idx;
              return (
                <TouchableOpacity
                  key={bar.label}
                  style={styles.barCol}
                  activeOpacity={0.8}
                  onPress={() => setSelectedBarIdx(isSelected ? null : idx)}
                >
                  <Text style={styles.barAmountLbl}>
                    {bar.amount >= 100000
                      ? `₹${(bar.amount / 100000).toFixed(1)}L`
                      : `₹${Math.round(bar.amount / 1000)}k`}
                  </Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { height: `${heightPct}%` },
                        isSelected && styles.barFillActive,
                      ]}
                    />
                  </View>
                  <Text style={styles.barDayLbl}>{bar.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ================= Product Sales Mix Pie / Donut Chart ================= */}
        <View style={styles.sectionCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.sectionTitle}>Product Sales Mix</Text>
              <Text style={styles.chartSub}>Revenue share breakdown</Text>
            </View>
            <View style={styles.rangeSwitch}>
              <TouchableOpacity
                style={[styles.rangeBtn, pieMode === 'category' && styles.rangeBtnActive]}
                onPress={() => setPieMode('category')}
              >
                <Text style={[styles.rangeText, pieMode === 'category' && styles.rangeTextActive]}>
                  Category
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.rangeBtn, pieMode === 'brand' && styles.rangeBtnActive]}
                onPress={() => setPieMode('brand')}
              >
                <Text style={[styles.rangeText, pieMode === 'brand' && styles.rangeTextActive]}>
                  Brand
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.pieWrapper}>
            {/* Donut Visual */}
            {Platform.OS === 'web' ? (
              <View
                style={[
                  styles.pieCircle,
                  { background: `conic-gradient(${conicStops})` } as any,
                ]}
              >
                <View style={styles.pieHole}>
                  <Text style={styles.pieHoleVal}>100%</Text>
                  <Text style={styles.pieHoleLbl}>
                    {pieMode === 'category' ? 'Categories' : 'Brands'}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.nativeStackedBar}>
                {pieData.map((s) => (
                  <View
                    key={s.name}
                    style={{ flex: s.pct, backgroundColor: s.color, height: 18 }}
                  />
                ))}
              </View>
            )}

            {/* Pie Legend */}
            <View style={styles.pieLegend}>
              {pieData.map((slice) => (
                <View key={slice.name} style={styles.legendRow}>
                  <View style={styles.legendLeft}>
                    <View style={[styles.legendDot, { backgroundColor: slice.color }]} />
                    <Text style={styles.legendName} numberOfLines={1}>
                      {slice.name}
                    </Text>
                  </View>
                  <Text style={styles.legendPct}>{slice.pct}%</Text>
                  <Text style={styles.legendAmt}>{formatCurrency(slice.amount)}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* ================= Recent Orders ================= */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Orders</Text>
            <TouchableOpacity onPress={() => router.push('/(admin)/orders')}>
              <Text style={styles.linkText}>View All →</Text>
            </TouchableOpacity>
          </View>

          {orders.slice(0, 5).map((ord) => (
            <View key={ord.id} style={styles.orderRow}>
              <View style={{ flex: 1 }}>
                <View style={styles.orderTopRow}>
                  <Text style={styles.orderId}>{ord.id}</Text>
                  <View style={styles.statusPill}>
                    <Text style={styles.statusText}>{ord.status.toUpperCase()}</Text>
                  </View>
                </View>
                <Text style={styles.orderCustomer}>{ord.customerName}</Text>
                <Text style={styles.orderSummary} numberOfLines={1}>
                  {ord.summary}
                </Text>
              </View>
              <Text style={styles.orderAmount}>{formatCurrency(ord.totalAmount)}</Text>
            </View>
          ))}
        </View>

        {/* ================= Pending Dealer Approvals ================= */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Dealer Approvals</Text>
            <TouchableOpacity onPress={() => router.push('/(admin)/dealers')}>
              <Text style={styles.linkText}>View All →</Text>
            </TouchableOpacity>
          </View>

          {pendingDealers.length === 0 ? (
            <Text style={styles.emptyDealersText}>All dealer applications reviewed.</Text>
          ) : (
            pendingDealers.map((d) => (
              <View key={d.id} style={styles.dealerBox}>
                <Text style={styles.dealerFirm}>{d.firmName}</Text>
                <Text style={styles.dealerMeta}>
                  {d.ownerName} · {d.city} · GST: {d.gstin}
                </Text>
                <View style={styles.dealerActions}>
                  <TouchableOpacity
                    style={styles.approveBtn}
                    onPress={() => handleDealerDecision(d.id, d.firmName, 'approved')}
                  >
                    <Text style={styles.approveBtnText}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.rejectBtn}
                    onPress={() => handleDealerDecision(d.id, d.firmName, 'rejected')}
                  >
                    <Text style={styles.rejectBtnText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F4EF' },
  header: {
    backgroundColor: '#FAF9F6',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E2DA',
  },
  headerInner: {
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#0A192F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0A192F',
    letterSpacing: 1.2,
    fontFamily: LUXE_FONT,
  },
  headerSub: { fontSize: 11.5, color: '#64748B' },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  liveDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#15803D' },
  liveText: { fontSize: 11, fontWeight: '800', color: '#0A192F' },
  scrollContent: {
    padding: 14,
    paddingBottom: 40,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  kpiCardPrimary: {
    width: '48.5%',
    flexGrow: 1,
    backgroundColor: '#0A192F',
    borderRadius: 16,
    padding: 14,
  },
  kpiTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kpiLabelLight: { fontSize: 10.5, fontWeight: '700', color: '#CBD5E1', letterSpacing: 0.7 },
  trendPillLight: {
    backgroundColor: 'rgba(21, 128, 61, 0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  trendTextLight: { fontSize: 10, fontWeight: '700', color: '#86EFAC' },
  kpiValueLight: { fontSize: 20, fontWeight: '800', color: '#FAF9F6', marginTop: 6 },
  kpiSubLight: { fontSize: 11.5, color: '#94A3B8', marginTop: 3 },
  kpiCard: {
    width: '48.5%',
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  kpiLabel: { fontSize: 10.5, fontWeight: '700', color: '#64748B', letterSpacing: 0.7 },
  kpiValue: { fontSize: 21, fontWeight: '800', color: '#0A192F', marginTop: 6 },
  kpiSub: { fontSize: 11.5, color: '#475569', fontWeight: '600', marginTop: 3 },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  sectionTitle: { fontSize: 16.5, fontWeight: '800', color: '#0A192F' },
  chartSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  rangeSwitch: {
    flexDirection: 'row',
    backgroundColor: '#FAF8F5',
    borderRadius: 8,
    padding: 3,
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  rangeBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  rangeBtnActive: { backgroundColor: '#0A192F' },
  rangeText: { fontSize: 11.5, fontWeight: '700', color: '#64748B' },
  rangeTextActive: { color: '#FAF9F6' },
  barTooltip: {
    backgroundColor: '#0A192F',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
  },
  barTooltipText: { color: '#FAF9F6', fontSize: 12, fontWeight: '700' },
  barChartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 150,
    gap: 8,
    paddingTop: 10,
  },
  barCol: { flex: 1, alignItems: 'center', height: '100%' },
  barAmountLbl: { fontSize: 10, fontWeight: '700', color: '#64748B', marginBottom: 4 },
  barTrack: {
    flex: 1,
    width: '72%',
    maxWidth: 34,
    backgroundColor: '#FAF8F5',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: '#0A192F',
    borderRadius: 6,
  },
  barFillActive: { backgroundColor: '#1D4ED8' },
  barDayLbl: { fontSize: 11, fontWeight: '700', color: '#0A192F', marginTop: 6 },
  pieWrapper: {
    gap: 16,
    alignItems: 'center',
  },
  pieCircle: {
    width: 156,
    height: 156,
    borderRadius: 78,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieHole: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieHoleVal: { fontSize: 17, fontWeight: '800', color: '#0A192F' },
  pieHoleLbl: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  nativeStackedBar: {
    flexDirection: 'row',
    width: '100%',
    borderRadius: 9,
    overflow: 'hidden',
  },
  pieLegend: { width: '100%', gap: 8 },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F6F4EF',
  },
  legendLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendName: { fontSize: 13, fontWeight: '600', color: '#0A192F' },
  legendPct: { fontSize: 12.5, fontWeight: '700', color: '#64748B', width: 42, textAlign: 'right' },
  legendAmt: { fontSize: 13, fontWeight: '700', color: '#0A192F', width: 88, textAlign: 'right' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  linkText: { fontSize: 13, fontWeight: '700', color: '#0A192F' },
  orderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: '#F1EFEA',
    gap: 10,
  },
  orderTopRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  orderId: { fontSize: 11.5, fontWeight: '800', color: '#64748B' },
  statusPill: {
    backgroundColor: '#FAF8F5',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  statusText: { fontSize: 9.5, fontWeight: '800', color: '#0A192F' },
  orderCustomer: { fontSize: 14.5, fontWeight: '700', color: '#0A192F', marginTop: 2 },
  orderSummary: { fontSize: 12.5, color: '#64748B', marginTop: 1 },
  orderAmount: { fontSize: 14.5, fontWeight: '800', color: '#0A192F' },
  emptyDealersText: { fontSize: 13.5, color: '#64748B', paddingVertical: 8 },
  dealerBox: {
    backgroundColor: '#FAF8F5',
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  dealerFirm: { fontSize: 14.5, fontWeight: '700', color: '#0A192F' },
  dealerMeta: { fontSize: 12, color: '#64748B', marginTop: 2 },
  dealerActions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  approveBtn: {
    flex: 1,
    backgroundColor: '#15803D',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  approveBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  rejectBtn: {
    flex: 1,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  rejectBtnText: { color: '#B91C1C', fontSize: 12.5, fontWeight: '700' },
});
