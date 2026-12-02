import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useProductStore } from '../../src/store/productStore';
import { useCartStore } from '../../src/store/cartStore';
import { useAuthStore } from '../../src/store/authStore';
import { ProductCard } from '../../src/components/ProductCard';
import { SearchBar } from '../../src/components/SearchBar';
import { CategoryFilter } from '../../src/components/CategoryFilter';
import { EmptyState } from '../../src/components/EmptyState';

const LUXE_FONT = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

const BRAND_SHORTCUTS = [
  'All Brands',
  'Kent',
  'Aquaguard',
  'HUL Pureit',
  'AO Smith',
  'Livpure',
  'Havells',
  'Voltas',
];

export default function DealerHomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user } = useAuthStore();
  const { addItem, itemCount } = useCartStore();
  const {
    filteredProducts,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
  } = useProductStore();

  const [selectedBrand, setSelectedBrand] = useState('All Brands');

  const numColumns = width > 1100 ? 3 : width > 560 ? 2 : 1;
  const isCompact = width < 720;

  const displayedProducts = filteredProducts.filter((p) => {
    if (selectedBrand === 'All Brands') return true;
    return p.brand.toLowerCase().includes(selectedBrand.toLowerCase());
  });

  const handleAddToCart = (product: any) => {
    addItem(product, 1, true);
    Toast.show({
      type: 'success',
      text1: 'Added at Wholesale Rate',
      text2: `${product.name} · ₹${product.dealerPrice.toLocaleString('en-IN')}`,
    });
  };

  const renderNavbar = () => (
    <View style={styles.navbarWrapper}>
      <View style={styles.navbarInner}>
        <View style={styles.branding}>
          <View style={styles.logoMark}>
            <Ionicons name="business" size={21} color="#FAF9F6" />
          </View>
          <View>
            <View style={styles.titleRow}>
              <Text style={styles.appName}>AQUAPURE B2B</Text>
              <View style={styles.tierPill}>
                <Text style={styles.tierPillText}>TIER-1 PARTNER</Text>
              </View>
            </View>
            {!isCompact && (
              <Text style={styles.greeting}>
                {user?.name || 'Authorized Distributor'} · GST Verified
              </Text>
            )}
          </View>
        </View>

        <View style={styles.rightActions}>
          <TouchableOpacity
            style={styles.bulkShortcutBtn}
            onPress={() => router.push('/(dealer)/bulk-order')}
          >
            <Ionicons name="layers-outline" size={18} color="#0A192F" />
            {!isCompact && <Text style={styles.bulkShortcutText}>Bulk Matrix</Text>}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navBagBtn}
            onPress={() => router.push('/(customer)/cart')}
          >
            <Ionicons name="bag-outline" size={21} color="#FAF9F6" />
            {itemCount() > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{itemCount()}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.headerArea}>
      <View style={styles.searchSection}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search wholesale purifiers, RO membranes, and spares..."
        />
      </View>

      {/* Midnight Navy Wholesale KPI Banner */}
      <View style={[styles.wholesaleBanner, isCompact && styles.wholesaleBannerCompact]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerEyebrow}>B2B DISTRIBUTOR PORTAL</Text>
          <Text style={styles.wholesaleTitle}>
            Factory-Direct Wholesale Margin (20% – 30% Off)
          </Text>
          <Text style={styles.wholesaleSub}>
            All orders above ₹50,000 qualify for complimentary insured freight & priority dispatch.
          </Text>
        </View>

        <View style={styles.kpiStrip}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiVal}>28%</Text>
            <Text style={styles.kpiLbl}>Avg Margin</Text>
          </View>
          <View style={styles.kpiDivider} />
          <View style={styles.kpiBox}>
            <Text style={styles.kpiVal}>₹5.0L</Text>
            <Text style={styles.kpiLbl}>Credit Line</Text>
          </View>
          <View style={styles.kpiDivider} />
          <View style={styles.kpiBox}>
            <Text style={styles.kpiVal}>24 Hr</Text>
            <Text style={styles.kpiLbl}>Dispatch</Text>
          </View>
        </View>
      </View>

      <View style={styles.categorySection}>
        <View style={styles.categoryHeaderRow}>
          <Text style={styles.sectionTitle}>
            {selectedCategory === 'All' ? 'Wholesale Catalog' : selectedCategory}
          </Text>
          <Text style={styles.countTag}>{displayedProducts.length} SKUs</Text>
        </View>
        <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />
      </View>

      <View style={styles.brandShortcutSection}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={BRAND_SHORTCUTS}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.brandListContent}
          renderItem={({ item }) => {
            const isSelected = selectedBrand === item;
            return (
              <TouchableOpacity
                onPress={() => setSelectedBrand(item)}
                style={[styles.brandChip, isSelected && styles.brandChipSelected]}
              >
                <Text
                  style={[
                    styles.brandChipText,
                    isSelected && styles.brandChipTextSelected,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF9F6" />
      {renderNavbar()}

      <View style={styles.responsiveWrapper}>
        <FlatList
          key={`dealer-grid-${numColumns}`}
          data={displayedProducts}
          keyExtractor={(item) => item.id}
          numColumns={numColumns}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title="No Wholesale SKUs Found"
              subtitle={`No products matching "${searchQuery}".`}
            />
          }
          renderItem={({ item }) => (
            <View
              style={[
                styles.cardItemWrapper,
                { flex: 1 / numColumns, maxWidth: `${100 / numColumns}%` },
              ]}
            >
              <ProductCard
                product={item}
                isDealer={true}
                onPress={() => router.push(`/(customer)/product/${item.id}`)}
                onAddToCart={() => handleAddToCart(item)}
              />
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F4EF',
  },
  navbarWrapper: {
    backgroundColor: 'rgba(250, 249, 246, 0.94)',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E2DA',
    zIndex: 50,
  },
  navbarInner: {
    maxWidth: 1320,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 50,
  },
  branding: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  logoMark: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#0A192F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  appName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0A192F',
    letterSpacing: 1,
    fontFamily: LUXE_FONT,
  },
  tierPill: {
    backgroundColor: '#0A192F',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tierPillText: {
    color: '#FAF9F6',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  greeting: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  bulkShortcutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  bulkShortcutText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0A192F',
  },
  navBagBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0A192F',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#B91C1C',
    minWidth: 19,
    height: 19,
    borderRadius: 9.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#FAF9F6',
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },
  responsiveWrapper: {
    flex: 1,
    maxWidth: 1320,
    width: '100%',
    alignSelf: 'center',
  },
  listContent: {
    paddingBottom: 50,
    paddingHorizontal: 6,
  },
  cardItemWrapper: {
    padding: 6,
  },
  headerArea: {
    paddingTop: 12,
    paddingBottom: 10,
  },
  searchSection: {
    paddingHorizontal: 14,
  },
  wholesaleBanner: {
    marginHorizontal: 14,
    marginTop: 12,
    backgroundColor: '#0A192F',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  wholesaleBannerCompact: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    padding: 16,
    gap: 12,
  },
  bannerEyebrow: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#D6CEBF',
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  wholesaleTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FAF9F6',
    lineHeight: 23,
  },
  wholesaleSub: {
    fontSize: 12.5,
    color: '#CBD5E1',
    marginTop: 4,
    lineHeight: 18,
  },
  kpiStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8,
    backgroundColor: 'rgba(250, 249, 246, 0.08)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  kpiBox: {
    flex: 1,
    alignItems: 'flex-start',
    minWidth: 0,
  },
  kpiVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FAF9F6',
  },
  kpiLbl: {
    fontSize: 10.5,
    color: '#94A3B8',
    marginTop: 1,
  },
  kpiDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(250, 249, 246, 0.2)',
  },
  categorySection: {
    marginTop: 16,
  },
  categoryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: 14,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18.5,
    fontWeight: '800',
    color: '#0A192F',
  },
  countTag: {
    fontSize: 12.5,
    color: '#64748B',
    fontWeight: '600',
  },
  brandShortcutSection: {
    marginTop: 4,
  },
  brandListContent: {
    paddingHorizontal: 14,
    gap: 8,
  },
  brandChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  brandChipSelected: {
    backgroundColor: '#0A192F',
    borderColor: '#0A192F',
  },
  brandChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0A192F',
  },
  brandChipTextSelected: {
    color: '#FAF9F6',
    fontWeight: '700',
  },
});
