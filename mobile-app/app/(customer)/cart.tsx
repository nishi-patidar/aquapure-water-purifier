import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useCartStore } from '../../src/store/cartStore';
import { useCustomerStore, SavedAddress } from '../../src/store/customerStore';
import { CartItem } from '../../src/components/CartItem';
import { EmptyState } from '../../src/components/EmptyState';
import { formatCurrency } from '../../src/utils/formatCurrency';

const LUXE_FONT = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

export default function CartScreen() {
  const router = useRouter();
  const { items, updateQty, removeItem, total, clearCart } = useCartStore();
  const { savedAddress, updateAddress } = useCustomerStore();

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [draftAddress, setDraftAddress] = useState<SavedAddress>(savedAddress);

  const subtotal = total();
  const totalMRP = items.reduce(
    (acc, item) => acc + Math.round(item.price * 1.25) * item.quantity,
    0
  );
  const totalSavings = Math.max(0, totalMRP - subtotal);
  const gst = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gst;
  const totalUnits = items.reduce((acc, item) => acc + item.quantity, 0);

  // Compute dynamic delivery date (+2 days from today)
  const deliveryDateObj = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  const formattedDeliveryDate = deliveryDateObj.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const handleSaveAddress = () => {
    if (!draftAddress.fullName.trim() || !draftAddress.street.trim() || !draftAddress.pincode.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Incomplete Address',
        text2: 'Please fill in your name, street address, and pincode.',
      });
      return;
    }
    updateAddress(draftAddress);
    setAddressModalOpen(false);
    Toast.show({
      type: 'success',
      text1: 'Delivery Address Updated',
      text2: `Delivering to ${draftAddress.city} - ${draftAddress.pincode}`,
    });
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FAF9F6" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Shopping Bag</Text>
        </View>
        <View style={styles.emptyContainer}>
          <EmptyState
            icon="bag-outline"
            title="Your Shopping Bag is Empty"
            subtitle="Explore our collection of certified RO purifiers, mineral cartridges, and dispensers."
          />
          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => router.push('/(customer)/home')}
          >
            <Text style={styles.browseBtnText}>Explore Collection</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF9F6" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <View>
            <Text style={styles.headerTitle}>Shopping Bag</Text>
            <Text style={styles.headerSubtitle}>
              {totalUnits} {totalUnits === 1 ? 'item' : 'items'} · Ready for dispatch
            </Text>
          </View>
          <TouchableOpacity onPress={clearCart} style={styles.clearBtn}>
            <Text style={styles.clearText}>Clear Bag</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.responsiveWrapper}>
        <FlatList
          data={items}
          keyExtractor={(item) => item.productId}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View>
              {/* ================= Customer Delivery Details Card ================= */}
              <View style={styles.deliveryCard}>
                <View style={styles.deliveryHeader}>
                  <View style={styles.deliveryTitleRow}>
                    <Ionicons name="location" size={20} color="#0A192F" />
                    <Text style={styles.deliveryHeading}>Delivering to {savedAddress.fullName}</Text>
                    <View style={styles.addressLabelPill}>
                      <Text style={styles.addressLabelText}>{savedAddress.label}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      setDraftAddress(savedAddress);
                      setAddressModalOpen(true);
                    }}
                    style={styles.changeBtn}
                  >
                    <Text style={styles.changeBtnText}>Change</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.deliveryAddressText}>
                  {savedAddress.street}, {savedAddress.city}, {savedAddress.state} - {savedAddress.pincode}
                </Text>
                <Text style={styles.deliveryPhoneText}>Phone: {savedAddress.phone}</Text>

                {/* Estimated Delivery Date Banner */}
                <View style={styles.deliveryDateBanner}>
                  <Ionicons name="checkmark-circle" size={18} color="#15803D" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.deliveryDateTitle}>
                      FREE Delivery by <Text style={{ fontWeight: '800' }}>{formattedDeliveryDate}</Text>
                    </Text>
                    <Text style={styles.deliveryDateSub}>
                      Complimentary white-glove installation & TDS check included
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.sectionLabel}>Items in Your Bag ({items.length})</Text>
            </View>
          }
          renderItem={({ item }) => (
            <CartItem
              item={item}
              onUpdateQty={(qty) => updateQty(item.productId, qty)}
              onRemove={() => removeItem(item.productId)}
            />
          )}
          ListFooterComponent={
            <View>
              {/* ================= Detailed Order Summary ================= */}
              <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>Order Details & Price Breakdown</Text>

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Total MRP ({totalUnits} items)</Text>
                  <Text style={styles.summaryValue}>{formatCurrency(totalMRP)}</Text>
                </View>

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Atelier Privilege Discount</Text>
                  <Text style={styles.savingsValue}>- {formatCurrency(totalSavings)}</Text>
                </View>

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Subtotal</Text>
                  <Text style={styles.summaryValue}>{formatCurrency(subtotal)}</Text>
                </View>

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Estimated GST (18%)</Text>
                  <Text style={styles.summaryValue}>{formatCurrency(gst)}</Text>
                </View>

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Express Delivery & Setup</Text>
                  <Text style={styles.freeValue}>FREE</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.totalRow}>
                  <View>
                    <Text style={styles.totalLabel}>Order Total</Text>
                    <Text style={styles.taxIncludedText}>Inclusive of all taxes</Text>
                  </View>
                  <Text style={styles.totalValue}>{formatCurrency(grandTotal)}</Text>
                </View>

                <View style={styles.savingsBanner}>
                  <Ionicons name="sparkles" size={16} color="#15803D" />
                  <Text style={styles.savingsBannerText}>
                    You are saving {formatCurrency(totalSavings)} on this order!
                  </Text>
                </View>
              </View>

              {/* ================= E-Commerce Trust & Return Assurance ================= */}
              <View style={styles.assuranceCard}>
                <View style={styles.assuranceItem}>
                  <Ionicons name="shield-checkmark-outline" size={20} color="#0A192F" />
                  <Text style={styles.assuranceText}>1-Year Official Warranty</Text>
                </View>
                <View style={styles.assuranceItem}>
                  <Ionicons name="refresh-outline" size={20} color="#0A192F" />
                  <Text style={styles.assuranceText}>7-Day Replacement</Text>
                </View>
                <View style={styles.assuranceItem}>
                  <Ionicons name="lock-closed-outline" size={20} color="#0A192F" />
                  <Text style={styles.assuranceText}>100% Secure Checkout</Text>
                </View>
              </View>
            </View>
          }
        />
      </View>

      {/* Bottom Checkout Bar */}
      <View style={styles.checkoutBar}>
        <View style={styles.checkoutBarInner}>
          <View style={{ flex: 1, minWidth: 0, marginRight: 10 }}>
            <Text style={styles.bottomTotalLabel} numberOfLines={1}>
              Order Total · {formattedDeliveryDate}
            </Text>
            <Text style={styles.bottomTotalAmount} numberOfLines={1}>
              {formatCurrency(grandTotal)}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.checkoutBtn}
            onPress={() => router.push('/(customer)/checkout')}
            activeOpacity={0.88}
          >
            <Text style={styles.checkoutBtnText}>Proceed to Checkout</Text>
            <Ionicons name="arrow-forward" size={16} color="#FAF9F6" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Edit Delivery Address Modal */}
      <Modal
        visible={addressModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setAddressModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Delivery Address</Text>
              <TouchableOpacity onPress={() => setAddressModalOpen(false)}>
                <Ionicons name="close" size={24} color="#0A192F" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.modalInput}
              value={draftAddress.fullName}
              onChangeText={(t) => setDraftAddress({ ...draftAddress, fullName: t })}
              placeholder="Recipient Full Name"
            />

            <Text style={styles.inputLabel}>Phone Number</Text>
            <TextInput
              style={styles.modalInput}
              value={draftAddress.phone}
              onChangeText={(t) => setDraftAddress({ ...draftAddress, phone: t })}
              placeholder="+91 98765 43210"
              keyboardType="phone-pad"
            />

            <Text style={styles.inputLabel}>Street / House / Apartment</Text>
            <TextInput
              style={styles.modalInput}
              value={draftAddress.street}
              onChangeText={(t) => setDraftAddress({ ...draftAddress, street: t })}
              placeholder="Flat, Building, Street"
            />

            <View style={styles.rowInputs}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>City</Text>
                <TextInput
                  style={styles.modalInput}
                  value={draftAddress.city}
                  onChangeText={(t) => setDraftAddress({ ...draftAddress, city: t })}
                  placeholder="City"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Pincode</Text>
                <TextInput
                  style={styles.modalInput}
                  value={draftAddress.pincode}
                  onChangeText={(t) => setDraftAddress({ ...draftAddress, pincode: t })}
                  placeholder="560038"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <TouchableOpacity style={styles.saveModalBtn} onPress={handleSaveAddress}>
              <Text style={styles.saveModalBtnText}>Save & Use This Address</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0A192F',
    fontFamily: LUXE_FONT,
  },
  headerSubtitle: {
    fontSize: 13.5,
    color: '#64748B',
    marginTop: 2,
  },
  clearBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  clearText: {
    color: '#B91C1C',
    fontSize: 13,
    fontWeight: '700',
  },
  responsiveWrapper: {
    flex: 1,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  listContent: {
    padding: 18,
    paddingBottom: 120,
  },
  deliveryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  deliveryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  deliveryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    flexWrap: 'wrap',
  },
  deliveryHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0A192F',
  },
  addressLabelPill: {
    backgroundColor: '#F3EFE6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 5,
  },
  addressLabelText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0A192F',
  },
  changeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0A192F',
  },
  changeBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0A192F',
  },
  deliveryAddressText: {
    fontSize: 14.5,
    color: '#334155',
    lineHeight: 21,
  },
  deliveryPhoneText: {
    fontSize: 13.5,
    color: '#64748B',
    marginTop: 4,
  },
  deliveryDateBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F0FDF4',
    padding: 12,
    borderRadius: 10,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  deliveryDateTitle: {
    fontSize: 14,
    color: '#166534',
    fontWeight: '600',
  },
  deliveryDateSub: {
    fontSize: 12.5,
    color: '#15803D',
    marginTop: 2,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0A192F',
    marginBottom: 10,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  summaryTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0A192F',
    marginBottom: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 14.5,
    color: '#475569',
  },
  summaryValue: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#0A192F',
  },
  savingsValue: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#15803D',
  },
  freeValue: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#15803D',
  },
  divider: {
    height: 1,
    backgroundColor: '#E6E2DA',
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0A192F',
  },
  taxIncludedText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0A192F',
  },
  savingsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    padding: 11,
    borderRadius: 10,
    marginTop: 14,
  },
  savingsBannerText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#15803D',
  },
  assuranceCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FAF8F5',
    borderRadius: 14,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#E6E2DA',
    flexWrap: 'wrap',
    gap: 10,
  },
  assuranceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  assuranceText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#0A192F',
  },
  checkoutBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FAF9F6',
    borderTopWidth: 1,
    borderTopColor: '#E6E2DA',
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  checkoutBarInner: {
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
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0A192F',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    flexShrink: 0,
  },
  checkoutBtnText: {
    color: '#FAF9F6',
    fontSize: 12.5,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  browseBtn: {
    marginTop: 18,
    backgroundColor: '#0A192F',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
  },
  browseBtnText: {
    color: '#FAF9F6',
    fontWeight: '700',
    fontSize: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 25, 47, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 480,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0A192F',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0A192F',
    marginBottom: 6,
    marginTop: 10,
  },
  modalInput: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#E2DDD3',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: '#0A192F',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  saveModalBtn: {
    backgroundColor: '#0A192F',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 22,
  },
  saveModalBtnText: {
    color: '#FAF9F6',
    fontSize: 15,
    fontWeight: '700',
  },
});
