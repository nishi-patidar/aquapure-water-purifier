import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useCartStore } from '../../src/store/cartStore';
import { useAuthStore } from '../../src/store/authStore';
import { orderService } from '../../src/services/orderService';
import { notificationService } from '../../src/services/notificationService';
import { emailService } from '../../src/services/emailService';
import { formatCurrency } from '../../src/utils/formatCurrency';
import { RAZORPAY_TEST_KEY } from '../../src/utils/constants';

export default function CheckoutScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items, total, clearCart } = useCartStore();

  const subtotal = total();
  const gst = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gst;

  // Address Form State
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [state, setState] = useState('Karnataka');
  const [pincode, setPincode] = useState('560100');

  // OpenStreetMap Location Modal State (Free Alternative to Google Maps)
  const [mapModalVisible, setMapModalVisible] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState({ lat: 12.9716, lng: 77.5946 });

  // Payment State
  const [processing, setProcessing] = useState(false);
  const [razorpayModalVisible, setRazorpayModalVisible] = useState(false);

  // Quick fill sample addresses
  const handleSelectPrebuiltLocation = (cityName: string, stateName: string, pin: string, lat: number, lng: number) => {
    setCity(cityName);
    setState(stateName);
    setPincode(pin);
    setSelectedCoords({ lat, lng });
    setStreet(`Plot ${Math.floor(Math.random() * 80 + 1)}, Phase 1 Industrial Area, ${cityName}`);
    setMapModalVisible(false);
    Toast.show({
      type: 'info',
      text1: 'Address Selected via OpenStreetMap',
      text2: `${cityName}, ${stateName} - ${pin}`,
    });
  };

  const handleStartPayment = () => {
    if (!name.trim() || !phone.trim() || !street.trim() || !city.trim() || !pincode.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Missing Address',
        text2: 'Please fill in all delivery address details',
      });
      return;
    }
    // Launch Razorpay checkout simulation modal
    setRazorpayModalVisible(true);
  };

  const handleCompleteOrder = async (payMethod: string = 'Razorpay Test Mode') => {
    setRazorpayModalVisible(false);
    setProcessing(true);

    try {
      const address = {
        name,
        phone,
        line1: street,
        city,
        state,
        pincode,
        lat: selectedCoords.lat,
        lng: selectedCoords.lng,
      };

      const testPaymentId = 'pay_test_' + Math.random().toString(36).substring(2, 10);

      // 1. Place order into Firestore /orders (Triggers real-time update in Admin Panel!)
      const orderDocId = await orderService.placeOrder(
        {
          id: user?.id || 'guest_user',
          name: name || user?.name || 'Customer',
          email: user?.email || 'customer@aquapure.com',
          phone: phone || user?.phone || '',
        },
        items,
        grandTotal,
        address,
        testPaymentId,
        payMethod
      );

      // 2. Trigger instant push alert
      await notificationService.triggerLocalAlert(
        'Order Placed Successfully! 💧',
        `Your order of ${formatCurrency(grandTotal)} has been received and sent for technician dispatch.`
      );

      // 3. Trigger EmailJS & SMS notifications
      await emailService.sendOrderConfirmationEmail(
        user?.email || 'customer@aquapure.com',
        name,
        orderDocId.slice(0, 8),
        grandTotal
      );
      await emailService.sendOrderSMS(phone, orderDocId.slice(0, 8), grandTotal);

      // 4. Clear Cart
      clearCart();

      // 5. Navigate to Orders Screen
      Toast.show({
        type: 'success',
        text1: 'Order Confirmed! 🎉',
        text2: 'Synced to Firestore & Admin Panel in real-time!',
        visibilityTime: 4000,
      });

      router.replace('/(customer)/orders');
    } catch (err: any) {
      Alert.alert('Order Placement Error', err.message || 'Could not complete order');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delivery & Payment</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Address Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardTitleRow}>
              <Ionicons name="location-outline" size={20} color="#0077B6" />
              <Text style={styles.cardTitle}>Delivery Address</Text>
            </View>
            <TouchableOpacity
              onPress={() => setMapModalVisible(true)}
              style={styles.mapPickerBtn}
            >
              <Ionicons name="map-outline" size={14} color="#0077B6" />
              <Text style={styles.mapPickerText}>OpenStreetMap</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Recipient Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Rahul Sharma"
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Mobile Number</Text>
            <TextInput
              style={styles.input}
              placeholder="+91 98765 43210"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Flat, House No., Street Address</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 104, Blue Ridge Apts, MG Road"
              value={street}
              onChangeText={setStreet}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>City</Text>
              <TextInput
                style={styles.input}
                placeholder="Bengaluru"
                value={city}
                onChangeText={setCity}
              />
            </View>

            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>Pincode</Text>
              <TextInput
                style={styles.input}
                placeholder="560100"
                keyboardType="number-pad"
                value={pincode}
                onChangeText={setPincode}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>State</Text>
            <TextInput
              style={styles.input}
              placeholder="Karnataka"
              value={state}
              onChangeText={setState}
            />
          </View>
        </View>

        {/* Payment Method Card */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="card-outline" size={20} color="#0077B6" />
            <Text style={styles.cardTitle}>Payment Method</Text>
          </View>

          <View style={styles.paymentOption}>
            <View style={styles.paymentRadioActive}>
              <View style={styles.paymentRadioInner} />
            </View>
            <View style={styles.paymentDetails}>
              <View style={styles.paymentBadgeRow}>
                <Text style={styles.paymentName}>Razorpay Payment Gateway</Text>
                <View style={styles.testBadge}>
                  <Text style={styles.testBadgeText}>TEST MODE</Text>
                </View>
              </View>
              <Text style={styles.paymentSub}>
                UPI, Credit/Debit Card, Netbanking (Free sandbox test keys)
              </Text>
            </View>
          </View>
        </View>

        {/* Order Summary Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order Items ({items.length})</Text>
          {items.map((it) => (
            <View key={it.productId} style={styles.itemRow}>
              <Text style={styles.itemName} numberOfLines={1}>
                {it.product.name} (x{it.qty})
              </Text>
              <Text style={styles.itemPrice}>
                {formatCurrency(it.price * it.qty)}
              </Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Subtotal</Text>
            <Text style={styles.billVal}>{formatCurrency(subtotal)}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>GST (18%)</Text>
            <Text style={styles.billVal}>{formatCurrency(gst)}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Technician Installation</Text>
            <Text style={[styles.billVal, { color: '#15803D' }]}>FREE</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Grand Total</Text>
            <Text style={styles.totalVal}>{formatCurrency(grandTotal)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Pay Now Button */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomTotalLabel}>Total to Pay</Text>
          <Text style={styles.bottomTotalAmount}>{formatCurrency(grandTotal)}</Text>
        </View>
        <TouchableOpacity
          style={styles.payBtn}
          onPress={handleStartPayment}
          disabled={processing}
        >
          {processing ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.payBtnText}>Pay with Razorpay</Text>
              <Ionicons name="lock-closed" size={16} color="#FFFFFF" />
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* OpenStreetMap Location Modal */}
      <Modal
        visible={mapModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setMapModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.mapModalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>OpenStreetMap Address Locator</Text>
                <Text style={styles.modalSub}>Zero-cost GPS geocoding alternative</Text>
              </View>
              <TouchableOpacity onPress={() => setMapModalVisible(false)}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.mapSimulation}>
              <Ionicons name="navigate-circle" size={48} color="#0077B6" />
              <Text style={styles.mapSimText}>OpenStreetMap Tiles (Free OSM Service)</Text>
              <Text style={styles.mapCoordsText}>
                Lat: {selectedCoords.lat.toFixed(4)}, Lng: {selectedCoords.lng.toFixed(4)}
              </Text>
            </View>

            <Text style={styles.presetTitle}>Select City GPS Coordinate Pin:</Text>
            <View style={styles.cityGrid}>
              <TouchableOpacity
                style={styles.cityBtn}
                onPress={() => handleSelectPrebuiltLocation('Bengaluru', 'Karnataka', '560001', 12.9716, 77.5946)}
              >
                <Text style={styles.cityName}>Bengaluru</Text>
                <Text style={styles.citySub}>MG Road Pin</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cityBtn}
                onPress={() => handleSelectPrebuiltLocation('Mumbai', 'Maharashtra', '400001', 19.076, 72.8777)}
              >
                <Text style={styles.cityName}>Mumbai</Text>
                <Text style={styles.citySub}>Andheri Pin</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cityBtn}
                onPress={() => handleSelectPrebuiltLocation('New Delhi', 'Delhi', '110001', 28.6139, 77.209)}
              >
                <Text style={styles.cityName}>Delhi</Text>
                <Text style={styles.citySub}>Connaught Pin</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Razorpay Standard Checkout Simulation Modal */}
      <Modal
        visible={razorpayModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setRazorpayModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.razorpayModal}>
            <View style={styles.razorpayHeader}>
              <View>
                <Text style={styles.razorpayBrand}>Razorpay Checkout</Text>
                <Text style={styles.razorpayMerchant}>AquaPure Technologies</Text>
              </View>
              <View style={styles.razorpayKeyBadge}>
                <Text style={styles.razorpayKeyText}>{RAZORPAY_TEST_KEY.slice(0, 12)}...</Text>
              </View>
            </View>

            <View style={styles.razorpayAmountBox}>
              <Text style={styles.razorpayAmountLabel}>Amount to Pay</Text>
              <Text style={styles.razorpayAmountVal}>{formatCurrency(grandTotal)}</Text>
            </View>

            <Text style={styles.razorpaySelectText}>Select Test Payment Instrument:</Text>

            <TouchableOpacity
              style={styles.payMethodOption}
              onPress={() => handleCompleteOrder('Razorpay UPI (Test)')}
            >
              <Ionicons name="flash-outline" size={20} color="#0077B6" />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.payMethodTitle}>UPI / Google Pay / PhonePe</Text>
                <Text style={styles.payMethodSub}>Instant approval in test sandbox</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.payMethodOption}
              onPress={() => handleCompleteOrder('Razorpay Card (Test)')}
            >
              <Ionicons name="card-outline" size={20} color="#15803D" />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.payMethodTitle}>Credit / Debit Card</Text>
                <Text style={styles.payMethodSub}>Visa, Mastercard, RuPay (Test)</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelPayBtn}
              onPress={() => setRazorpayModalVisible(false)}
            >
              <Text style={styles.cancelPayText}>Cancel Payment</Text>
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
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 110,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  mapPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  mapPickerText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0077B6',
  },
  inputGroup: {
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
    color: '#0F172A',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  paymentRadioActive: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#0077B6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  paymentRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0077B6',
  },
  paymentDetails: {
    flex: 1,
  },
  paymentBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paymentName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  testBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  testBadgeText: {
    color: '#B45309',
    fontSize: 9,
    fontWeight: '800',
  },
  paymentSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  itemName: {
    fontSize: 13,
    color: '#334155',
    flex: 1,
    marginRight: 10,
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 8,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  billLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  billVal: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  totalVal: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0077B6',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomTotalLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  bottomTotalAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
  },
  payBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#0F172A',
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 12,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  payBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  mapModalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  modalSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  mapSimulation: {
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  mapSimText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0077B6',
    marginTop: 8,
  },
  mapCoordsText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    fontFamily: 'monospace',
  },
  presetTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  cityGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  cityBtn: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  cityName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  citySub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  razorpayModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
  },
  razorpayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 14,
  },
  razorpayBrand: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0077B6',
  },
  razorpayMerchant: {
    fontSize: 12,
    color: '#64748B',
  },
  razorpayKeyBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  razorpayKeyText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0369A1',
    fontFamily: 'monospace',
  },
  razorpayAmountBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginVertical: 16,
  },
  razorpayAmountLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  razorpayAmountVal: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 4,
  },
  razorpaySelectText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 10,
  },
  payMethodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  payMethodTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  payMethodSub: {
    fontSize: 11,
    color: '#64748B',
  },
  cancelPayBtn: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 6,
  },
  cancelPayText: {
    fontSize: 13,
    color: '#EF4444',
    fontWeight: '600',
  },
});
