import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useCartStore } from '../../src/store/cartStore';
import { useProductStore } from '../../src/store/productStore';
import { formatCurrency } from '../../src/utils/formatCurrency';

const LUXE_FONT = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

const BULK_TABS = ['All', 'RO Purifier', 'Filter & Cartridge', 'Pump', 'Water Dispenser'];

export default function DealerBulkOrderScreen() {
  const router = useRouter();
  const { products } = useProductStore();
  const { addItem } = useCartStore();

  const [selectedTab, setSelectedTab] = useState('All');
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const bulkEligible = products.filter((p) => {
    if (selectedTab === 'All') return true;
    return p.category === selectedTab;
  });

  const handleSetQty = (productId: string, qty: number) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(0, qty),
    }));
  };

  const handleAddAllToCart = () => {
    let addedCount = 0;
    Object.entries(quantities).forEach(([pId, qty]) => {
      if (qty > 0) {
        const prod = products.find((p) => p.id === pId);
        if (prod) {
          addItem(prod, qty, true);
          addedCount += qty;
        }
      }
    });

    if (addedCount === 0) {
      Toast.show({
        type: 'error',
        text1: 'No Quantities Selected',
        text2: 'Select carton quantities using +5, +10, +25, or +50',
      });
      return;
    }

    Toast.show({
      type: 'success',
      text1: 'Bulk PO Added to Bag',
      text2: `${addedCount} units added at wholesale dealer rates.`,
    });

    router.push('/(customer)/checkout');
  };

  const bulkTotal = Object.entries(quantities).reduce((acc, [pId, qty]) => {
    if (qty <= 0) return acc;
    const prod = products.find((p) => p.id === pId);
    return acc + (prod ? prod.dealerPrice * qty : 0);
  }, 0);

  const totalUnits = Object.values(quantities).reduce((a, b) => a + b, 0);
  const freeFreightThreshold = 50000;
  const freightUnlocked = bulkTotal >= freeFreightThreshold;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF9F6" />

      <View style={styles.header}>
        <View style={styles.headerInner}>
          <View>
            <Text style={styles.headerTitle}>Bulk Wholesale Matrix</Text>
            <Text style={styles.headerSubtitle}>
              Factory-direct master cartons & pallet pricing
            </Text>
          </View>
          <View style={styles.b2bTag}>
            <Text style={styles.b2bTagText}>TIER-1 DISTRIBUTOR</Text>
          </View>
        </View>
      </View>

      <View style={styles.responsiveWrapper}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Freight Progress Banner */}
          <View style={styles.tipCard}>
            <Ionicons
              name={freightUnlocked ? 'checkmark-circle' : 'cube-outline'}
              size={22}
              color={freightUnlocked ? '#15803D' : '#0A192F'}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.tipTitle}>
                {freightUnlocked
                  ? 'Free Insured Freight Unlocked!'
                  : `Add ${formatCurrency(freeFreightThreshold - bulkTotal)} more for Free Freight`}
              </Text>
              <Text style={styles.tipText}>
                Minimum order for filters is 10 units; purifiers & dispensers start at 5 units per lot.
              </Text>
            </View>
          </View>

          {/* Category Filter Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabRow}
          >
            {BULK_TABS.map((tab) => {
              const active = selectedTab === tab;
              return (
                <TouchableOpacity
                  key={tab}
                  style={[styles.tabPill, active && styles.tabPillActive]}
                  onPress={() => setSelectedTab(tab)}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {tab}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {bulkEligible.map((p) => {
            const qty = quantities[p.id] || 0;
            const unitSavings = p.price - p.dealerPrice;
            const marginPct = Math.round((unitSavings / p.price) * 100);
            const lineTotal = p.dealerPrice * qty;

            return (
              <View key={p.id} style={styles.bulkRow}>
                <View style={styles.bulkImageFrame}>
                  <Image
                    source={{ uri: p.imageUrl || p.images[0] }}
                    style={styles.bulkImage}
                    resizeMode="contain"
                  />
                </View>

                <View style={styles.bulkInfo}>
                  <View style={styles.bulkTopMeta}>
                    <Text style={styles.bulkBrand}>{p.brand}</Text>
                    <Text style={styles.stockText}>{p.stock} in stock</Text>
                  </View>

                  <Text style={styles.bulkName} numberOfLines={2}>
                    {p.name}
                  </Text>

                  <View style={styles.priceRow}>
                    <Text style={styles.dealerPrice}>
                      {formatCurrency(p.dealerPrice)} / pc
                    </Text>
                    <Text style={styles.mrpText}>MRP {formatCurrency(p.price)}</Text>
                    <View style={styles.marginBadge}>
                      <Text style={styles.marginBadgeText}>{marginPct}% Margin</Text>
                    </View>
                  </View>

                  {/* Quick Add Qty Buttons */}
                  <View style={styles.qtyRow}>
                    {[5, 10, 25, 50].map((lot) => (
                      <TouchableOpacity
                        key={lot}
                        style={[
                          styles.quickQtyBtn,
                          qty === lot && styles.quickQtyBtnActive,
                        ]}
                        onPress={() => handleSetQty(p.id, lot)}
                      >
                        <Text
                          style={[
                            styles.quickQtyText,
                            qty === lot && styles.quickQtyTextActive,
                          ]}
                        >
                          +{lot} pcs
                        </Text>
                      </TouchableOpacity>
                    ))}

                    {qty > 0 && (
                      <TouchableOpacity
                        style={styles.clearBtn}
                        onPress={() => handleSetQty(p.id, 0)}
                      >
                        <Ionicons name="close-circle" size={20} color="#B91C1C" />
                      </TouchableOpacity>
                    )}
                  </View>

                  {qty > 0 && (
                    <Text style={styles.lineTotalText}>
                      Line Total ({qty} pcs): {formatCurrency(lineTotal)}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>

      {/* Floating Bottom PO Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomBarInner}>
          <View style={{ flex: 1, minWidth: 0, marginRight: 10 }}>
            <Text style={styles.bottomTotalLabel} numberOfLines={1}>
              Bulk PO · {totalUnits} units
            </Text>
            <Text style={styles.bottomTotalAmount} numberOfLines={1}>
              {formatCurrency(bulkTotal)}
            </Text>
          </View>
          <TouchableOpacity style={styles.poBtn} onPress={handleAddAllToCart}>
            <Text style={styles.poBtnText}>Proceed to Checkout</Text>
            <Ionicons name="arrow-forward" size={16} color="#FAF9F6" />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F4EF',
  },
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
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0A192F',
    fontFamily: LUXE_FONT,
  },
  headerSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 1,
  },
  b2bTag: {
    backgroundColor: '#0A192F',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 5,
    flexShrink: 0,
  },
  b2bTagText: {
    color: '#FAF9F6',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  responsiveWrapper: {
    flex: 1,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 120,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E6E2DA',
    marginBottom: 14,
  },
  tipTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0A192F',
  },
  tipText: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  tabRow: {
    gap: 8,
    marginBottom: 16,
  },
  tabPill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  tabPillActive: {
    backgroundColor: '#0A192F',
    borderColor: '#0A192F',
  },
  tabText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#0A192F',
  },
  tabTextActive: {
    color: '#FAF9F6',
    fontWeight: '700',
  },
  bulkRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  bulkImageFrame: {
    width: 90,
    height: 90,
    borderRadius: 12,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulkImage: {
    width: '100%',
    height: '100%',
  },
  bulkInfo: {
    flex: 1,
    marginLeft: 14,
  },
  bulkTopMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bulkBrand: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0A192F',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  stockText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#15803D',
  },
  bulkName: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#0A192F',
    marginTop: 3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  dealerPrice: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#0A192F',
  },
  mrpText: {
    fontSize: 13,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  marginBadge: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
  },
  marginBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#15803D',
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    flexWrap: 'wrap',
  },
  quickQtyBtn: {
    backgroundColor: '#FAF8F5',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  quickQtyBtnActive: {
    backgroundColor: '#0A192F',
    borderColor: '#0A192F',
  },
  quickQtyText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0A192F',
  },
  quickQtyTextActive: {
    color: '#FAF9F6',
  },
  clearBtn: {
    padding: 2,
    marginLeft: 2,
  },
  lineTotalText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#15803D',
    marginTop: 8,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FAF9F6',
    borderTopWidth: 1,
    borderTopColor: '#E6E2DA',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bottomBarInner: {
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomTotalLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  bottomTotalAmount: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0A192F',
  },
  poBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0A192F',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    flexShrink: 0,
  },
  poBtnText: {
    color: '#FAF9F6',
    fontSize: 12.5,
    fontWeight: '700',
  },
});
