import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../types';
import { formatCurrency, calculateDealerSavings } from '../utils/formatCurrency';
import { useCustomerStore } from '../store/customerStore';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  onAddToCart: () => void;
  isDealer?: boolean;
}

const LUXE_FONT = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  onAddToCart,
  isDealer = false,
}) => {
  const { wishlistIds, toggleWishlist } = useCustomerStore();
  const isWishlisted = wishlistIds.includes(product.id);

  const [justAdded, setJustAdded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const heartScale = useRef(new Animated.Value(1)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  const savings = calculateDealerSavings(product.price, product.dealerPrice);
  const displayPrice = isDealer ? product.dealerPrice : product.price;
  const originalMRP = isDealer
    ? product.price
    : Math.round(product.price * 1.25);
  const discountPercent = isDealer
    ? savings
    : Math.round(((originalMRP - product.price) / originalMRP) * 100);

  const imageUrl = product.imageUrl || product.images?.[0] || '';

  const handleHeartPress = () => {
    toggleWishlist(product.id);
    Animated.sequence([
      Animated.timing(heartScale, {
        toValue: 1.3,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(heartScale, {
        toValue: 1,
        friction: 4,
        tension: 50,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleAddPress = () => {
    Animated.sequence([
      Animated.timing(btnScale, {
        toValue: 0.96,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(btnScale, {
        toValue: 1,
        friction: 5,
        tension: 50,
        useNativeDriver: true,
      }),
    ]).start();

    onAddToCart();
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <View style={styles.cardOuter}>
      <TouchableOpacity
        style={styles.card}
        onPress={onPress}
        activeOpacity={0.95}
      >
        {/* ================= Clean Off-White Studio Frame ================= */}
        <View style={styles.imageFrame}>
          {/* Top-Left Minimal Luxury Badge */}
          <View style={styles.topBadgeWrapper}>
            {isDealer ? (
              <View style={styles.navyBadge}>
                <Text style={styles.navyBadgeText}>B2B WHOLESALE</Text>
              </View>
            ) : product.isFeatured ? (
              <View style={styles.navyBadge}>
                <Text style={styles.navyBadgeText}>SIGNATURE</Text>
              </View>
            ) : product.isPopular ? (
              <View style={styles.navyOutlineBadge}>
                <Text style={styles.navyOutlineBadgeText}>BEST SELLER</Text>
              </View>
            ) : null}
          </View>

          {/* Bottom-Left Rating Pill — Always visible on every card including Signature / Best Seller */}
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={13} color="#D97706" />
            <Text style={styles.ratingText}>
              {product.rating ? product.rating.toFixed(1) : '4.8'}
            </Text>
            <View style={styles.ratingDivider} />
            <Text style={styles.ratingCount}>
              {product.reviewCount > 999
                ? `${(product.reviewCount / 1000).toFixed(1)}k`
                : product.reviewCount || '1.4k'}
            </Text>
          </View>

          {/* Top-Right Wishlist Heart */}
          <Animated.View
            style={[
              styles.heartBtnWrapper,
              { transform: [{ scale: heartScale }] },
            ]}
          >
            <TouchableOpacity
              style={[styles.heartBtn, isWishlisted && styles.heartBtnActive]}
              onPress={(e) => {
                e.stopPropagation();
                handleHeartPress();
              }}
              activeOpacity={0.75}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name={isWishlisted ? 'heart' : 'heart-outline'}
                size={21}
                color={isWishlisted ? '#B91C1C' : '#0A192F'}
              />
            </TouchableOpacity>
          </Animated.View>

          {/* Clean Framed Product Image */}
          {!imageError && imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.image}
              resizeMode="contain"
              onError={() => setImageError(true)}
            />
          ) : (
            <View style={styles.fallbackBox}>
              <Ionicons name="water" size={50} color="#0A192F" />
            </View>
          )}
        </View>

        {/* ================= Editorial Luxury Details ================= */}
        <View style={styles.details}>
          <View style={styles.brandRow}>
            <Text style={styles.brandText}>{product.brand}</Text>
            <Text style={styles.categoryTag}>{product.category}</Text>
          </View>

          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>

          <Text style={styles.snippet} numberOfLines={1}>
            {product.specifications?.['Storage Capacity']
              ? `${product.specifications['Storage Capacity']} Storage · Certified`
              : 'Genuine Certified Specification'}
          </Text>

          {/* Elevated Price Row */}
          <View style={styles.priceRow}>
            <Text style={styles.sellingPrice}>
              {formatCurrency(displayPrice)}
            </Text>
            <Text style={styles.mrpPrice}>
              {formatCurrency(originalMRP)}
            </Text>
            <View style={styles.discountPill}>
              <Text style={styles.discountPillText}>{discountPercent}% OFF</Text>
            </View>
          </View>

          {isDealer && (
            <View style={styles.marginStrip}>
              <Text style={styles.marginStripText}>
                Margin {formatCurrency(originalMRP - displayPrice)} / unit · {product.stock} in stock
              </Text>
            </View>
          )}

          {/* Deep Dark Blue Luxury CTA */}
          <Animated.View style={{ transform: [{ scale: btnScale }] }}>
            <TouchableOpacity
              style={[
                styles.addCartBtn,
                justAdded && styles.addCartBtnActive,
              ]}
              onPress={(e) => {
                e.stopPropagation();
                handleAddPress();
              }}
              activeOpacity={0.88}
            >
              <Ionicons
                name={justAdded ? 'checkmark-circle' : 'bag-outline'}
                size={19}
                color="#FAF9F6"
              />
              <Text style={styles.addCartText}>
                {justAdded
                  ? 'Added to Bag'
                  : isDealer
                  ? 'Add Wholesale Lot'
                  : 'Add to Bag'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  cardOuter: {
    width: '100%',
    marginBottom: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E6E2DA',
    overflow: 'hidden',
    shadowColor: '#0A192F',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 3,
  },
  imageFrame: {
    width: '100%',
    height: 215,
    backgroundColor: '#FFFFFF',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1EFEA',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallbackBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBadgeWrapper: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 10,
  },
  navyBadge: {
    backgroundColor: '#0A192F',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
  },
  navyBadgeText: {
    color: '#FAF9F6',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    fontFamily: LUXE_FONT,
  },
  navyOutlineBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#0A192F',
  },
  navyOutlineBadgeText: {
    color: '#0A192F',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
    fontFamily: LUXE_FONT,
  },
  ratingBadge: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E6E2DA',
    zIndex: 10,
  },
  ratingText: {
    color: '#0A192F',
    fontSize: 12.5,
    fontWeight: '800',
    fontFamily: LUXE_FONT,
  },
  ratingDivider: {
    width: 1,
    height: 11,
    backgroundColor: '#CBD5E1',
    marginHorizontal: 2,
  },
  ratingCount: {
    color: '#64748B',
    fontSize: 11.5,
    fontWeight: '600',
    fontFamily: LUXE_FONT,
  },
  heartBtnWrapper: {
    position: 'absolute',
    top: 14,
    right: 14,
    zIndex: 10,
  },
  heartBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E6E2DA',
    shadowColor: '#0A192F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  heartBtnActive: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  details: {
    padding: 13,
    backgroundColor: '#FFFFFF',
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  brandText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#102A43',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    fontFamily: LUXE_FONT,
  },
  categoryTag: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
    fontFamily: LUXE_FONT,
  },
  name: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0A192F',
    lineHeight: 20,
    minHeight: 40,
    letterSpacing: -0.2,
    fontFamily: LUXE_FONT,
  },
  snippet: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 3,
    fontWeight: '400',
    fontFamily: LUXE_FONT,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    marginTop: 10,
    gap: 6,
  },
  sellingPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0A192F',
    letterSpacing: -0.3,
    fontFamily: LUXE_FONT,
  },
  mrpPrice: {
    fontSize: 12.5,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
    fontWeight: '400',
    fontFamily: LUXE_FONT,
  },
  discountPill: {
    backgroundColor: '#F3EFE6',
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 4,
  },
  discountPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0A192F',
    letterSpacing: 0.2,
    fontFamily: LUXE_FONT,
  },
  marginStrip: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 7,
  },
  marginStripText: {
    color: '#166534',
    fontSize: 11.5,
    fontWeight: '600',
    fontFamily: LUXE_FONT,
  },
  addCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#0A192F',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 12,
  },
  addCartBtnActive: {
    backgroundColor: '#15803D',
  },
  addCartText: {
    color: '#FAF9F6',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
    fontFamily: LUXE_FONT,
  },
});

export default ProductCard;
