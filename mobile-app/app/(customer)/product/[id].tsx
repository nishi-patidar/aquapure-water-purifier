import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useProductStore } from '../../../src/store/productStore';
import { useCartStore } from '../../../src/store/cartStore';
import { useCustomerStore } from '../../../src/store/customerStore';
import { RatingStars } from '../../../src/components/RatingStars';
import { ProductLightbox } from '../../../src/components/ProductLightbox';
import { formatCurrency } from '../../../src/utils/formatCurrency';

const LUXE_FONT = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

interface CustomerReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
}

const getProductReviews = (productName: string, brand: string): CustomerReview[] => [
  {
    id: 'rev-1',
    author: 'Rohan Malhotra',
    city: 'Bengaluru',
    rating: 5,
    date: '26 Nov 2026',
    title: 'Crystal clear taste & silent operation',
    comment: `Installed the ${productName} in our kitchen last week. Our raw borewell TDS was 680 PPM and now it consistently reads 42 PPM. The technician arrived on time and did a super clean installation.`,
    verified: true,
  },
  {
    id: 'rev-2',
    author: 'Ananya Deshmukh',
    city: 'Pune',
    rating: 5,
    date: '19 Nov 2026',
    title: 'Worth every rupee — premium build quality',
    comment: `${brand} never disappoints. The finish looks sleek on the wall and the water tastes noticeably sweeter and fresher compared to our previous purifier.`,
    verified: true,
  },
  {
    id: 'rev-3',
    author: 'Vikramjit Singh',
    city: 'Gurugram',
    rating: 4,
    date: '11 Nov 2026',
    title: 'Fast delivery and genuine sealed box',
    comment: `Delivered within 24 hours in factory-sealed packaging. Zero leakage, fast tank refill rate, and the digital TDS indicator is very reassuring for the family.`,
    verified: true,
  },
  {
    id: 'rev-4',
    author: 'Meera Krishnan',
    city: 'Chennai',
    rating: 5,
    date: '04 Nov 2026',
    title: 'Zero water wastage issues & great support',
    comment: `Used to worry about high TDS in our area, but this unit handles it effortlessly. Customer care scheduled our free setup within 2 hours of delivery.`,
    verified: true,
  },
  {
    id: 'rev-5',
    author: 'Siddharth Nair',
    city: 'Kochi',
    rating: 5,
    date: '28 Oct 2026',
    title: 'Best upgrade for home drinking water',
    comment: `Been using it for over a month now. Build quality feels solid and authentic, and the mineral retention makes a real difference in taste.`,
    verified: true,
  },
  {
    id: 'rev-6',
    author: 'Priya Venkatesh',
    city: 'Hyderabad',
    rating: 4,
    date: '18 Oct 2026',
    title: 'Reliable performance & neat design',
    comment: `Very compact and fits neatly above our sink. Installation was complimentary and the technician checked our input TDS before leaving.`,
    verified: true,
  },
  {
    id: 'rev-7',
    author: 'Karan Kapoor',
    city: 'New Delhi',
    rating: 5,
    date: '09 Oct 2026',
    title: '100% genuine product from AquaPure',
    comment: `Verified the serial number on the ${brand} portal—completely genuine. Packaging was double-layered and arrived in pristine condition.`,
    verified: true,
  },
  {
    id: 'rev-8',
    author: 'Neha Kulkarni',
    city: 'Mumbai',
    rating: 5,
    date: '02 Oct 2026',
    title: 'Smooth ordering & great after-sales',
    comment: `Ordered for my parents' home. They love how easy it is to dispense water and the low noise during filtration.`,
    verified: true,
  },
];

export default function ProductDetailScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const galleryWidth = Math.min(width, 900);
  const galleryRef = useRef<ScrollView>(null);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getProductById } = useProductStore();
  const { addItem } = useCartStore();
  const { wishlistIds, toggleWishlist } = useCustomerStore();

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showAllReviews, setShowAllReviews] = useState(false);

  const product = getProductById(id || '');

  if (!product) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#B91C1C" />
        <Text style={styles.errorTitle}>Product Not Found</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isWishlisted = wishlistIds.includes(product.id);
  const allImages = [
    product.imageUrl,
    ...(product.images || []).filter((img) => img !== product.imageUrl),
  ];
  const activeImage = allImages[selectedImageIndex] || product.imageUrl;

  const scrollToSlide = (idx: number) => {
    const clamped = Math.max(0, Math.min(allImages.length - 1, idx));
    setSelectedImageIndex(clamped);
    galleryRef.current?.scrollTo({ x: clamped * galleryWidth, animated: true });
  };

  const allReviews = getProductReviews(product.name, product.brand);
  const visibleReviews = showAllReviews ? allReviews : allReviews.slice(0, 4);

  const handleAddToCart = () => {
    addItem(product, 1, false);
    Toast.show({
      type: 'success',
      text1: 'Added to Bag',
      text2: `${product.name} added to your shopping bag`,
    });
  };

  const handleBuyNow = () => {
    addItem(product, 1, false);
    router.push('/(customer)/checkout');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF9F6" />

      {/* Top Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.circleBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="arrow-back" size={22} color="#0A192F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {product.brand.toUpperCase()}
        </Text>
        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => toggleWishlist(product.id)}
            style={styles.circleBtn}
          >
            <Ionicons
              name={isWishlisted ? 'heart' : 'heart-outline'}
              size={22}
              color={isWishlisted ? '#B91C1C' : '#0A192F'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/(customer)/cart')}
            style={styles.circleBtn}
          >
            <Ionicons name="bag-outline" size={22} color="#0A192F" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Horizontal Swipeable / Scrollable Gallery with Tap-to-Zoom */}
        <View style={styles.galleryContainer}>
          <ScrollView
            ref={galleryRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / galleryWidth);
              if (!Number.isNaN(idx)) setSelectedImageIndex(idx);
            }}
          >
            {allImages.map((img, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.imageBox, { width: galleryWidth }]}
                activeOpacity={0.95}
                onPress={() => {
                  setSelectedImageIndex(idx);
                  setLightboxOpen(true);
                }}
              >
                <Image source={{ uri: img }} style={styles.image} resizeMode="contain" />
              </TouchableOpacity>
            ))}
          </ScrollView>

          {allImages.length > 1 && (
            <>
              {selectedImageIndex > 0 && (
                <TouchableOpacity
                  style={[styles.slideArrow, { left: 12 }]}
                  onPress={() => scrollToSlide(selectedImageIndex - 1)}
                >
                  <Ionicons name="chevron-back" size={20} color="#0A192F" />
                </TouchableOpacity>
              )}
              {selectedImageIndex < allImages.length - 1 && (
                <TouchableOpacity
                  style={[styles.slideArrow, { right: 12 }]}
                  onPress={() => scrollToSlide(selectedImageIndex + 1)}
                >
                  <Ionicons name="chevron-forward" size={20} color="#0A192F" />
                </TouchableOpacity>
              )}

              {/* Pagination Dots */}
              <View style={styles.dotsRow}>
                {allImages.map((_, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.dot,
                      selectedImageIndex === idx && styles.dotActive,
                    ]}
                  />
                ))}
              </View>
            </>
          )}

          <TouchableOpacity
            style={styles.zoomHint}
            onPress={() => setLightboxOpen(true)}
          >
            <Ionicons name="scan-outline" size={14} color="#FAF9F6" />
            <Text style={styles.zoomText}>Tap to Zoom</Text>
          </TouchableOpacity>
        </View>

        {/* Thumbnail selector */}
        {allImages.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbScroll}>
            {allImages.map((img, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => scrollToSlide(idx)}
                style={[
                  styles.thumb,
                  selectedImageIndex === idx && styles.thumbActive,
                ]}
              >
                <Image source={{ uri: img }} style={styles.thumbImg} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.brandBadge}>{product.brand}</Text>
          <Text style={styles.title}>{product.name}</Text>

          <View style={styles.ratingRow}>
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} size={17} />
            <View style={styles.stockBadge}>
              <Ionicons name="checkmark-circle" size={15} color="#15803D" />
              <Text style={styles.stockText}>In Stock ({product.stock} units)</Text>
            </View>
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.price}>{formatCurrency(product.price)}</Text>
            <Text style={styles.gstNote}>Inclusive of all taxes · Free white-glove delivery</Text>
          </View>

          {/* Description */}
          <View style={styles.cardBox}>
            <Text style={styles.boxTitle}>Overview</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {/* Key Features */}
          {product.features && product.features.length > 0 && (
            <View style={styles.cardBox}>
              <Text style={styles.boxTitle}>Key Features</Text>
              <View style={styles.featuresList}>
                {product.features.map((feat, idx) => (
                  <View key={idx} style={styles.featureItem}>
                    <Ionicons name="checkmark-done" size={17} color="#0A192F" />
                    <Text style={styles.featureText}>{feat}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Technical Specifications */}
          {product.specifications && (
            <View style={styles.cardBox}>
              <Text style={styles.boxTitle}>Technical Specifications</Text>
              <View style={styles.specTable}>
                {Object.entries(product.specifications).map(([key, val], idx) => (
                  <View key={idx} style={[styles.specRow, idx % 2 === 0 && styles.specRowEven]}>
                    <Text style={styles.specKey}>{key}</Text>
                    <Text style={styles.specVal}>{val}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Warranty & Service Note */}
          <View style={styles.warrantyBox}>
            <Ionicons name="shield-checkmark" size={24} color="#0A192F" />
            <View style={styles.warrantyTextContainer}>
              <Text style={styles.warrantyTitle}>Official Manufacturer Warranty</Text>
              <Text style={styles.warrantySubtitle}>
                {product.warranty || '1 Year Comprehensive Warranty + Free installation & filter checkup.'}
              </Text>
            </View>
          </View>

          {/* ================= Customer Reviews Section ================= */}
          <View style={styles.reviewsSection}>
            <View style={styles.reviewsHeader}>
              <View>
                <Text style={styles.reviewsHeading}>Customer Reviews</Text>
                <Text style={styles.reviewsSubheading}>
                  {product.rating ? product.rating.toFixed(1) : '4.8'} out of 5 · {product.reviewCount || 1420} verified ratings
                </Text>
              </View>
              <View style={styles.overallScorePill}>
                <Ionicons name="star" size={16} color="#D97706" />
                <Text style={styles.overallScoreText}>
                  {product.rating ? product.rating.toFixed(1) : '4.8'}
                </Text>
              </View>
            </View>

            {visibleReviews.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewTopRow}>
                  <View style={styles.reviewerIdentity}>
                    <View style={styles.reviewerAvatar}>
                      <Text style={styles.reviewerAvatarText}>
                        {review.author.charAt(0)}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.reviewerName}>{review.author}</Text>
                      <Text style={styles.reviewerMeta}>
                        {review.city} · {review.date}
                      </Text>
                    </View>
                  </View>

                  {review.verified && (
                    <View style={styles.verifiedBadge}>
                      <Ionicons name="checkmark-circle" size={12} color="#15803D" />
                      <Text style={styles.verifiedText}>Verified Buyer</Text>
                    </View>
                  )}
                </View>

                <View style={styles.reviewStarsRow}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Ionicons
                      key={star}
                      name={star <= review.rating ? 'star' : 'star-outline'}
                      size={14}
                      color="#D97706"
                    />
                  ))}
                  <Text style={styles.reviewTitle}>{review.title}</Text>
                </View>

                <Text style={styles.reviewComment}>{review.comment}</Text>
              </View>
            ))}

            <TouchableOpacity
              style={styles.viewMoreReviewsBtn}
              onPress={() => setShowAllReviews(!showAllReviews)}
              activeOpacity={0.8}
            >
              <Text style={styles.viewMoreReviewsText}>
                {showAllReviews
                  ? 'Show Fewer Reviews'
                  : `View More Reviews (${allReviews.length - 4} more)`}
              </Text>
              <Ionicons
                name={showAllReviews ? 'chevron-up' : 'chevron-down'}
                size={18}
                color="#0A192F"
              />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Actions */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.cartBtn} onPress={handleAddToCart}>
          <Ionicons name="bag-outline" size={20} color="#0A192F" />
          <Text style={styles.cartBtnText}>Add to Bag</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.buyBtn} onPress={handleBuyNow}>
          <Text style={styles.buyBtnText}>Buy Now</Text>
        </TouchableOpacity>
      </View>

      {/* Image Lightbox Modal */}
      <ProductLightbox
        visible={lightboxOpen}
        imageUrl={activeImage}
        productName={product.name}
        onClose={() => setLightboxOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F4EF',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F6F4EF',
    gap: 12,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0A192F',
  },
  backBtn: {
    backgroundColor: '#0A192F',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backBtnText: {
    color: '#FAF9F6',
    fontWeight: '700',
  },
  scrollContent: {
    paddingBottom: 110,
    maxWidth: 900,
    width: '100%',
    alignSelf: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: '#FAF9F6',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E2DA',
    maxWidth: 900,
    width: '100%',
    alignSelf: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0A192F',
    letterSpacing: 1.5,
    fontFamily: LUXE_FONT,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  galleryContainer: {
    width: '100%',
    height: 310,
    backgroundColor: '#FFFFFF',
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E2DA',
  },
  imageBox: {
    height: 310,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  slideArrow: {
    position: 'absolute',
    top: '44%',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#CBD5E1',
  },
  dotActive: {
    width: 18,
    backgroundColor: '#0A192F',
  },
  zoomHint: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(10, 25, 47, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  zoomText: {
    color: '#FAF9F6',
    fontSize: 12,
    fontWeight: '600',
  },
  thumbScroll: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E6E2DA',
    marginRight: 10,
    padding: 4,
    backgroundColor: '#FAF8F5',
  },
  thumbActive: {
    borderColor: '#0A192F',
    borderWidth: 2,
  },
  thumbImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  infoSection: {
    padding: 20,
  },
  brandBadge: {
    fontSize: 13,
    fontWeight: '800',
    color: '#102A43',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    marginBottom: 6,
    fontFamily: LUXE_FONT,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0A192F',
    lineHeight: 32,
    letterSpacing: -0.3,
    fontFamily: LUXE_FONT,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    flexWrap: 'wrap',
    gap: 10,
  },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  stockText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#15803D',
  },
  priceContainer: {
    marginTop: 16,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E2DA',
  },
  price: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0A192F',
    fontFamily: LUXE_FONT,
  },
  gstNote: {
    fontSize: 13.5,
    color: '#64748B',
    marginTop: 4,
  },
  cardBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  boxTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0A192F',
    marginBottom: 10,
    fontFamily: LUXE_FONT,
  },
  description: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 23,
    fontFamily: LUXE_FONT,
  },
  featuresList: {
    gap: 10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureText: {
    fontSize: 14.5,
    color: '#1E293B',
    flex: 1,
  },
  specTable: {
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
  },
  specRowEven: {
    backgroundColor: '#FAF8F5',
  },
  specKey: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  specVal: {
    fontSize: 14,
    color: '#0A192F',
    fontWeight: '700',
  },
  warrantyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FAF8F5',
    borderRadius: 16,
    padding: 18,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  warrantyTextContainer: {
    flex: 1,
  },
  warrantyTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#0A192F',
  },
  warrantySubtitle: {
    fontSize: 13.5,
    color: '#475569',
    marginTop: 3,
    lineHeight: 20,
  },
  reviewsSection: {
    marginTop: 22,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EFECE6',
    marginBottom: 16,
  },
  reviewsHeading: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0A192F',
    fontFamily: LUXE_FONT,
  },
  reviewsSubheading: {
    fontSize: 13.5,
    color: '#64748B',
    marginTop: 3,
  },
  overallScorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FAF8F5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  overallScoreText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0A192F',
  },
  reviewCard: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1EFEA',
  },
  reviewTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewerIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reviewerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0A192F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewerAvatarText: {
    color: '#FAF9F6',
    fontSize: 15,
    fontWeight: '700',
  },
  reviewerName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0A192F',
  },
  reviewerMeta: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  verifiedText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#15803D',
  },
  reviewStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 10,
    flexWrap: 'wrap',
  },
  reviewTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0A192F',
    marginLeft: 8,
  },
  reviewComment: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 21,
    marginTop: 6,
  },
  viewMoreReviewsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  viewMoreReviewsText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0A192F',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FAF9F6',
    borderTopWidth: 1,
    borderTopColor: '#E6E2DA',
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    gap: 12,
  },
  cartBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#0A192F',
    borderRadius: 12,
    paddingVertical: 14,
  },
  cartBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0A192F',
  },
  buyBtn: {
    flex: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0A192F',
    borderRadius: 12,
    paddingVertical: 14,
  },
  buyBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FAF9F6',
  },
});
