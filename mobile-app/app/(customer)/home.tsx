// AquaPure Customer Home - Midnight Navy & Off-White Luxury Atelier
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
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
import { notificationService } from '../../src/services/notificationService';
import { PRODUCT_IMAGE_DATA } from '../../src/data/productImages';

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

export default function CustomerHomeScreen() {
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

  const [notificationBellPressed, setNotificationBellPressed] = useState(false);
  const [selectedBrandFilter, setSelectedBrandFilter] = useState('All Brands');

  // 3 columns on desktop for generous, high-end editorial proportions; 2 on tablet/phone
  const numColumns = width > 1100 ? 3 : width > 560 ? 2 : 1;
  const isCompact = width < 720;

  const handleAddToCart = (product: any) => {
    addItem(product, 1, false);
    Toast.show({
      type: 'success',
      text1: 'Added to Bag',
      text2: `${product.name} is ready in your bag`,
      visibilityTime: 2200,
    });
  };

  const handleTestNotification = async () => {
    setNotificationBellPressed(true);
    await notificationService.triggerLocalAlert(
      'AquaPure Water Alert',
      'Sector TDS is 42 PPM. Active Copper & RO filtration is operating normally.'
    );
    Toast.show({
      type: 'info',
      text1: 'Water Quality Optimal',
      text2: 'Real-time TDS monitoring & filter alerts active.',
    });
    setTimeout(() => setNotificationBellPressed(false), 1200);
  };

  const displayedProducts = filteredProducts.filter((p) => {
    if (selectedBrandFilter === 'All Brands') return true;
    return p.brand.toLowerCase().includes(selectedBrandFilter.toLowerCase());
  });

  const renderNavbar = () => (
    <View style={styles.navbarWrapper}>
      <View style={styles.navbarInner}>
        {/* Left: Authoritative Deep Navy Brand Wordmark */}
        <View style={styles.branding}>
          <View style={styles.logoMark}>
            <Ionicons name="water" size={22} color="#FAF9F6" />
          </View>
          <View>
            <Text style={styles.appName}>AQUAPURE</Text>
            {!isCompact && (
              <Text style={styles.greeting}>
                Welcome, {user?.name?.split(' ')[0] || 'Patron'}
              </Text>
            )}
          </View>
        </View>

        {/* Right: Clean Off-White & Deep Navy Actions */}
        <View style={styles.rightActions}>
          <View style={styles.purityCapsule}>
            <View style={styles.greenLiveDot} />
            <Text style={styles.purityText}>42 PPM · PURE</Text>
          </View>

          <TouchableOpacity
            style={styles.navIconBtn}
            onPress={handleTestNotification}
            activeOpacity={0.7}
          >
            <Ionicons
              name={notificationBellPressed ? 'notifications' : 'notifications-outline'}
              size={22}
              color="#0A192F"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navBagBtn}
            onPress={() => router.push('/(customer)/cart')}
            activeOpacity={0.75}
          >
            <Ionicons name="bag-outline" size={22} color="#FAF9F6" />
            {itemCount() > 0 && (
              <View style={styles.cartCountBadge}>
                <Text style={styles.cartCountText}>{itemCount()}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.headerArea}>
      {/* ================= Luxury Search Bar ================= */}
      <View style={styles.searchSection}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search purifiers, RO membranes, and certified spares..."
        />
      </View>

      {/* ================= Midnight Navy & Off-White Editorial Hero ================= */}
      {selectedCategory === 'All' && !searchQuery && (
        <View style={[styles.heroBanner, isCompact && styles.heroBannerCompact]}>
          <View style={[styles.heroContent, isCompact && styles.heroContentCompact]}>
            <Text style={styles.heroEyebrow}>2026 ATELIER COLLECTION</Text>
            <Text style={[styles.heroTitle, isCompact && styles.heroTitleCompact]}>
              Pure Water.{'\n'}Perfected.
            </Text>
            <Text style={styles.heroSub}>
              Precision multi-stage Mineral RO engineered with Active Copper and intelligent TDS balance for discerning homes.
            </Text>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Text style={styles.metricVal}>99.9%</Text>
                <Text style={styles.metricLbl}>TDS Reject</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricItem}>
                <Text style={styles.metricVal} numberOfLines={1}>Copper RO</Text>
                <Text style={styles.metricLbl} numberOfLines={1}>Minerals</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricItem}>
                <Text style={styles.metricVal}>5-Year</Text>
                <Text style={styles.metricLbl}>Care Plan</Text>
              </View>
            </View>

            <View style={styles.heroActions}>
              <TouchableOpacity
                style={styles.heroCtaBtn}
                onPress={() => setSelectedCategory('RO Purifier')}
                activeOpacity={0.85}
              >
                <Text style={styles.heroCtaText}>Explore Purifiers</Text>
                <Ionicons name="arrow-forward" size={17} color="#0A192F" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.heroSecondaryBtn}
                onPress={() => setSelectedCategory('Filter & Cartridge')}
                activeOpacity={0.75}
              >
                <Text style={styles.heroSecondaryText}>Browse Spares</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.heroVisualFrame, isCompact && styles.heroVisualFrameCompact]}>
            <Image
              source={{ uri: PRODUCT_IMAGE_DATA['kent-grand-star'] }}
              style={styles.heroImage}
              resizeMode="contain"
            />
          </View>
        </View>
      )}

      {/* ================= Clean Mobile-Friendly Value Grid ================= */}
      <View style={styles.perksBar}>
        <View style={styles.perkItem}>
          <Ionicons name="shield-checkmark-outline" size={16} color="#0A192F" />
          <Text style={styles.perkText}>Genuine Sealed</Text>
        </View>
        <View style={styles.perkItem}>
          <Ionicons name="construct-outline" size={16} color="#0A192F" />
          <Text style={styles.perkText}>Free Setup</Text>
        </View>
        <View style={styles.perkItem}>
          <Ionicons name="cube-outline" size={16} color="#0A192F" />
          <Text style={styles.perkText}>Fast Dispatch</Text>
        </View>
        <View style={styles.perkItem}>
          <Ionicons name="card-outline" size={16} color="#0A192F" />
          <Text style={styles.perkText}>No-Cost EMI</Text>
        </View>
      </View>

      {/* ================= Clean Category Filter (No Emojis) ================= */}
      <View style={styles.categorySection}>
        <View style={styles.categoryHeaderRow}>
          <Text style={styles.sectionTitle}>
            {selectedCategory === 'All' ? 'Curated Collection' : selectedCategory}
          </Text>
          <Text style={styles.countTag}>{displayedProducts.length} Models</Text>
        </View>
        <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />
      </View>

      {/* ================= Brand Quick Filters ================= */}
      <View style={styles.brandShortcutSection}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={BRAND_SHORTCUTS}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.brandListContent}
          renderItem={({ item }) => {
            const isBrandSelected = selectedBrandFilter === item;
            return (
              <TouchableOpacity
                onPress={() => setSelectedBrandFilter(item)}
                style={[
                  styles.brandChip,
                  isBrandSelected && styles.brandChipSelected,
                ]}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.brandChipText,
                    isBrandSelected && styles.brandChipTextSelected,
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
          key={`grid-${numColumns}`}
          data={displayedProducts}
          keyExtractor={(item) => item.id}
          numColumns={numColumns}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title="No Models Found"
              subtitle={`No products matching "${searchQuery}". Try another category or brand.`}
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
                isDealer={false}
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
    backgroundColor: 'rgba(250, 249, 246, 0.92)',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E2DA',
    zIndex: 50,
    ...Platform.select({
      web: {
        position: 'sticky' as any,
        top: 0,
        backdropFilter: 'saturate(180%) blur(20px)',
        WebkitBackdropFilter: 'saturate(180%) blur(20px)',
      } as any,
      default: {},
    }),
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
  },
  logoMark: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#0A192F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#0A192F',
    letterSpacing: 1.4,
    fontFamily: LUXE_FONT,
  },
  greeting: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 1,
    fontFamily: LUXE_FONT,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  purityCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  greenLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#15803D',
  },
  purityText: {
    color: '#0A192F',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.2,
    fontFamily: LUXE_FONT,
  },
  navIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E6E2DA',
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
  cartCountBadge: {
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
  cartCountText: {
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
    paddingTop: 18,
    paddingBottom: 14,
  },
  searchSection: {
    paddingHorizontal: 16,
  },
  heroBanner: {
    marginHorizontal: 14,
    marginTop: 14,
    backgroundColor: '#0A192F',
    borderRadius: 20,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#0A192F',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 6,
  },
  heroBannerCompact: {
    flexDirection: 'column',
    padding: 20,
    gap: 18,
  },
  heroContent: {
    flex: 1,
    paddingRight: 20,
  },
  heroContentCompact: {
    paddingRight: 0,
    width: '100%',
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D6CEBF',
    letterSpacing: 1.6,
    marginBottom: 6,
    fontFamily: LUXE_FONT,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FAF9F6',
    lineHeight: 38,
    letterSpacing: -0.6,
    fontFamily: LUXE_FONT,
  },
  heroTitleCompact: {
    fontSize: 26,
    lineHeight: 31,
  },
  heroSub: {
    fontSize: 13.5,
    color: '#CBD5E1',
    lineHeight: 20,
    marginTop: 10,
    maxWidth: 460,
    fontFamily: LUXE_FONT,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 16,
    width: '100%',
  },
  metricItem: {
    flex: 1,
    alignItems: 'flex-start',
  },
  metricVal: {
    color: '#FAF9F6',
    fontSize: 14.5,
    fontWeight: '800',
    letterSpacing: -0.2,
    fontFamily: LUXE_FONT,
  },
  metricLbl: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
    fontFamily: LUXE_FONT,
  },
  metricDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(250, 249, 246, 0.2)',
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
    flexWrap: 'wrap',
  },
  heroCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FAF9F6',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
  },
  heroCtaText: {
    color: '#0A192F',
    fontSize: 13.5,
    fontWeight: '700',
    fontFamily: LUXE_FONT,
  },
  heroSecondaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(250, 249, 246, 0.35)',
  },
  heroSecondaryText: {
    color: '#FAF9F6',
    fontSize: 13.5,
    fontWeight: '600',
    fontFamily: LUXE_FONT,
  },
  heroVisualFrame: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 6,
  },
  heroVisualFrameCompact: {
    width: '100%',
    height: 165,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  perksBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginHorizontal: 14,
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  perkItem: {
    width: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 3,
  },
  perkText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0A192F',
    fontFamily: LUXE_FONT,
  },
  categorySection: {
    marginTop: 18,
  },
  categoryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: 14,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0A192F',
    letterSpacing: -0.3,
    fontFamily: LUXE_FONT,
  },
  countTag: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
    fontFamily: LUXE_FONT,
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
    fontFamily: LUXE_FONT,
  },
  brandChipTextSelected: {
    color: '#FAF9F6',
    fontWeight: '700',
  },
});
