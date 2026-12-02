import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Switch,
  Alert,
  Modal,
  TextInput,
  Image,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useAuthStore } from '../../src/store/authStore';
import { useCartStore } from '../../src/store/cartStore';
import { useProductStore } from '../../src/store/productStore';
import { useCustomerStore, SavedAddress } from '../../src/store/customerStore';
import { authService } from '../../src/services/authService';
import { formatCurrency } from '../../src/utils/formatCurrency';

const LUXE_FONT = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

export default function CustomerProfileScreen() {
  const router = useRouter();
  const { user, setUser, clearUser } = useAuthStore();
  const { addItem, itemCount } = useCartStore();
  const { products } = useProductStore();
  const {
    wishlistIds,
    toggleWishlist,
    walletBalance,
    walletTransactions,
    addWalletMoney,
    savedAddress,
    updateAddress,
  } = useCustomerStore();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [tdsAlertsEnabled, setTdsAlertsEnabled] = useState(true);

  // Modals
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editAddressOpen, setEditAddressOpen] = useState(false);
  const [wishlistModalOpen, setWishlistModalOpen] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);

  // Draft States
  const [draftName, setDraftName] = useState(user?.name || savedAddress.fullName);
  const [draftEmail, setDraftEmail] = useState(user?.email || 'patron@aquapure.in');
  const [draftPhone, setDraftPhone] = useState(user?.phone || savedAddress.phone);
  const [draftAddress, setDraftAddress] = useState<SavedAddress>(savedAddress);

  const referralCode = user?.referralCode || 'AQUAPURE2026';
  const wishlistedProducts = products.filter((p) => wishlistIds.includes(p.id));
  const bagCount = itemCount();

  const handleSaveProfile = () => {
    if (!draftName.trim()) {
      Toast.show({ type: 'error', text1: 'Name is required' });
      return;
    }
    setUser({
      uid: user?.uid || 'guest-user',
      name: draftName.trim(),
      email: draftEmail.trim(),
      phone: draftPhone.trim(),
      role: user?.role || 'customer',
      createdAt: user?.createdAt || new Date().toISOString(),
      referralCode,
    });
    setEditProfileOpen(false);
    Toast.show({
      type: 'success',
      text1: 'Profile Updated',
      text2: 'Your personal details have been saved.',
    });
  };

  const handleSaveAddress = () => {
    if (!draftAddress.street.trim() || !draftAddress.pincode.trim()) {
      Toast.show({ type: 'error', text1: 'Please complete street and pincode' });
      return;
    }
    updateAddress(draftAddress);
    setEditAddressOpen(false);
    Toast.show({
      type: 'success',
      text1: 'Delivery Address Saved',
      text2: `${draftAddress.city} - ${draftAddress.pincode}`,
    });
  };

  const handleCopyReferral = () => {
    Toast.show({
      type: 'success',
      text1: 'Referral Code Copied',
      text2: `Share "${referralCode}" with friends for ₹500 off.`,
    });
  };

  const handleTopUpWallet = (amount: number) => {
    addWalletMoney(amount);
    Toast.show({
      type: 'success',
      text1: `₹${amount} Added to Wallet`,
      text2: 'Instant credit via UPI.',
    });
  };

  const handleLogout = async () => {
    if (Platform.OS === 'web') {
      await authService.logout();
      clearUser();
      router.replace('/(auth)/login');
      return;
    }
    Alert.alert('Sign Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await authService.logout();
          clearUser();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF9F6" />

      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <Text style={styles.headerTitle}>My Account</Text>
          <TouchableOpacity
            style={styles.headerBagBtn}
            onPress={() => router.push('/(customer)/cart')}
          >
            <Ionicons name="bag-outline" size={20} color="#0A192F" />
            <Text style={styles.headerBagText}>Bag ({bagCount})</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ================= Profile Identity Card ================= */}
        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {(user?.name || draftName || 'A').charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>{user?.name || draftName}</Text>
            <Text style={styles.userEmail}>{user?.email || draftEmail}</Text>
            <Text style={styles.userPhone}>{user?.phone || draftPhone}</Text>
          </View>
          <TouchableOpacity
            style={styles.editProfileBtn}
            onPress={() => {
              setDraftName(user?.name || savedAddress.fullName);
              setDraftEmail(user?.email || 'patron@aquapure.in');
              setDraftPhone(user?.phone || savedAddress.phone);
              setEditProfileOpen(true);
            }}
          >
            <Ionicons name="create-outline" size={16} color="#0A192F" />
            <Text style={styles.editProfileText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* ================= 2x2 E-Commerce Quick Hub ================= */}
        <View style={styles.quickGrid}>
          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => router.push('/(customer)/orders')}
            activeOpacity={0.8}
          >
            <View style={styles.quickIconBox}>
              <Ionicons name="cube-outline" size={22} color="#0A192F" />
            </View>
            <Text style={styles.quickTitle}>My Orders</Text>
            <Text style={styles.quickSub}>Track & manage returns</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => setWishlistModalOpen(true)}
            activeOpacity={0.8}
          >
            <View style={styles.quickIconBox}>
              <Ionicons name="heart-outline" size={22} color="#B91C1C" />
            </View>
            <Text style={styles.quickTitle}>Wishlist ({wishlistedProducts.length})</Text>
            <Text style={styles.quickSub}>Saved purifiers & spares</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => router.push('/(customer)/cart')}
            activeOpacity={0.8}
          >
            <View style={styles.quickIconBox}>
              <Ionicons name="bag-outline" size={22} color="#0A192F" />
            </View>
            <Text style={styles.quickTitle}>Shopping Bag ({bagCount})</Text>
            <Text style={styles.quickSub}>Ready for checkout</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => setWalletModalOpen(true)}
            activeOpacity={0.8}
          >
            <View style={styles.quickIconBox}>
              <Ionicons name="wallet-outline" size={22} color="#15803D" />
            </View>
            <Text style={styles.quickTitle}>Wallet</Text>
            <Text style={styles.quickSub}>{formatCurrency(walletBalance)} available</Text>
          </TouchableOpacity>
        </View>

        {/* ================= Saved Delivery Address ================= */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeaderLeft}>
              <Ionicons name="location-outline" size={20} color="#0A192F" />
              <Text style={styles.sectionTitle}>Saved Delivery Address</Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                setDraftAddress(savedAddress);
                setEditAddressOpen(true);
              }}
            >
              <Text style={styles.linkAction}>Edit Address</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.addressBox}>
            <View style={styles.addressTopRow}>
              <Text style={styles.addressName}>{savedAddress.fullName}</Text>
              <View style={styles.labelBadge}>
                <Text style={styles.labelBadgeText}>{savedAddress.label}</Text>
              </View>
            </View>
            <Text style={styles.addressLine}>
              {savedAddress.street}, {savedAddress.city}, {savedAddress.state} - {savedAddress.pincode}
            </Text>
            <Text style={styles.addressPhone}>Mobile: {savedAddress.phone}</Text>
          </View>
        </View>

        {/* ================= Account Settings & Preferences ================= */}
        <View style={styles.card}>
          <Text style={[styles.sectionTitle, { marginBottom: 14 }]}>Account Settings</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingLabelRow}>
              <Ionicons name="notifications-outline" size={20} color="#0A192F" />
              <View>
                <Text style={styles.settingLabel}>Order & Delivery Updates</Text>
                <Text style={styles.settingSub}>SMS and push notifications</Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#CBD5E1', true: '#0A192F' }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingLabelRow}>
              <Ionicons name="water-outline" size={20} color="#0A192F" />
              <View>
                <Text style={styles.settingLabel}>TDS & Filter Replacement Alerts</Text>
                <Text style={styles.settingSub}>Automated cartridge life reminders</Text>
              </View>
            </View>
            <Switch
              value={tdsAlertsEnabled}
              onValueChange={setTdsAlertsEnabled}
              trackColor={{ false: '#CBD5E1', true: '#0A192F' }}
            />
          </View>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.navSettingRow}
            onPress={() => router.push('/(customer)/service')}
          >
            <View style={styles.settingLabelRow}>
              <Ionicons name="construct-outline" size={20} color="#0A192F" />
              <View>
                <Text style={styles.settingLabel}>AMC & Service Bookings</Text>
                <Text style={styles.settingSub}>Schedule technician visit or filter change</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#64748B" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.navSettingRow}
            onPress={() => setWalletModalOpen(true)}
          >
            <View style={styles.settingLabelRow}>
              <Ionicons name="card-outline" size={20} color="#0A192F" />
              <View>
                <Text style={styles.settingLabel}>Saved Payments & AquaPure Wallet</Text>
                <Text style={styles.settingSub}>UPI, Cards · Balance {formatCurrency(walletBalance)}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* ================= Referral Program ================= */}
        <View style={styles.card}>
          <View style={styles.cardHeaderLeft}>
            <Ionicons name="gift-outline" size={20} color="#0A192F" />
            <Text style={styles.sectionTitle}>Refer & Earn ₹500</Text>
          </View>
          <Text style={styles.referralDesc}>
            Invite friends to AquaPure. Both of you receive ₹500 wallet credit on their first purifier order.
          </Text>
          <View style={styles.codeContainer}>
            <Text style={styles.codeText}>{referralCode}</Text>
            <TouchableOpacity style={styles.copyBtn} onPress={handleCopyReferral}>
              <Ionicons name="copy-outline" size={16} color="#FAF9F6" />
              <Text style={styles.copyBtnText}>Copy</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ================= Dealer Portal ================= */}
        <View style={styles.card}>
          <Text style={[styles.sectionTitle, { marginBottom: 6 }]}>Wholesale Dealer Network</Text>
          <Text style={styles.dealerInfoText}>
            Business or hardware partner? Access wholesale pricing (up to 30% off) on bulk orders.
          </Text>
          <TouchableOpacity
            style={styles.dealerBtn}
            onPress={() => router.push('/(dealer)/home')}
          >
            <Text style={styles.dealerBtnText}>Open Dealer Portal</Text>
            <Ionicons name="arrow-forward" size={16} color="#0A192F" />
          </TouchableOpacity>
        </View>

        {/* Sign Out */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#B91C1C" />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* ================= Edit Profile Modal ================= */}
      <Modal
        visible={editProfileOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setEditProfileOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile Details</Text>
              <TouchableOpacity onPress={() => setEditProfileOpen(false)}>
                <Ionicons name="close" size={24} color="#0A192F" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.modalInput}
              value={draftName}
              onChangeText={setDraftName}
              placeholder="Your full name"
            />

            <Text style={styles.inputLabel}>Email Address</Text>
            <TextInput
              style={styles.modalInput}
              value={draftEmail}
              onChangeText={setDraftEmail}
              placeholder="name@example.com"
              keyboardType="email-address"
            />

            <Text style={styles.inputLabel}>Phone Number</Text>
            <TextInput
              style={styles.modalInput}
              value={draftPhone}
              onChangeText={setDraftPhone}
              placeholder="+91 98765 43210"
              keyboardType="phone-pad"
            />

            <TouchableOpacity style={styles.saveModalBtn} onPress={handleSaveProfile}>
              <Text style={styles.saveModalBtnText}>Save Profile Changes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ================= Edit Address Modal ================= */}
      <Modal
        visible={editAddressOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setEditAddressOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Delivery Address</Text>
              <TouchableOpacity onPress={() => setEditAddressOpen(false)}>
                <Ionicons name="close" size={24} color="#0A192F" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Recipient Name</Text>
            <TextInput
              style={styles.modalInput}
              value={draftAddress.fullName}
              onChangeText={(t) => setDraftAddress({ ...draftAddress, fullName: t })}
            />

            <Text style={styles.inputLabel}>Phone</Text>
            <TextInput
              style={styles.modalInput}
              value={draftAddress.phone}
              onChangeText={(t) => setDraftAddress({ ...draftAddress, phone: t })}
            />

            <Text style={styles.inputLabel}>Street / Apartment</Text>
            <TextInput
              style={styles.modalInput}
              value={draftAddress.street}
              onChangeText={(t) => setDraftAddress({ ...draftAddress, street: t })}
            />

            <View style={styles.rowInputs}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>City</Text>
                <TextInput
                  style={styles.modalInput}
                  value={draftAddress.city}
                  onChangeText={(t) => setDraftAddress({ ...draftAddress, city: t })}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Pincode</Text>
                <TextInput
                  style={styles.modalInput}
                  value={draftAddress.pincode}
                  onChangeText={(t) => setDraftAddress({ ...draftAddress, pincode: t })}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <TouchableOpacity style={styles.saveModalBtn} onPress={handleSaveAddress}>
              <Text style={styles.saveModalBtnText}>Save Address</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ================= Wishlist Modal ================= */}
      <Modal
        visible={wishlistModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setWishlistModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { maxHeight: '82%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>My Wishlist ({wishlistedProducts.length})</Text>
              <TouchableOpacity onPress={() => setWishlistModalOpen(false)}>
                <Ionicons name="close" size={24} color="#0A192F" />
              </TouchableOpacity>
            </View>

            {wishlistedProducts.length === 0 ? (
              <View style={styles.emptyModalBox}>
                <Ionicons name="heart-outline" size={44} color="#94A3B8" />
                <Text style={styles.emptyModalText}>No items in your wishlist yet.</Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {wishlistedProducts.map((item) => (
                  <View key={item.id} style={styles.wishlistRow}>
                    <Image source={{ uri: item.imageUrl }} style={styles.wishlistThumb} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.wishlistName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.wishlistPrice}>{formatCurrency(item.price)}</Text>
                      <View style={styles.wishlistActions}>
                        <TouchableOpacity
                          style={styles.moveBagBtn}
                          onPress={() => {
                            addItem(item, 1, false);
                            Toast.show({ type: 'success', text1: 'Added to Bag' });
                          }}
                        >
                          <Text style={styles.moveBagText}>Add to Bag</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => toggleWishlist(item.id)}>
                          <Text style={styles.removeWishText}>Remove</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ================= Wallet Modal ================= */}
      <Modal
        visible={walletModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setWalletModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { maxHeight: '82%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>AquaPure Wallet</Text>
              <TouchableOpacity onPress={() => setWalletModalOpen(false)}>
                <Ionicons name="close" size={24} color="#0A192F" />
              </TouchableOpacity>
            </View>

            <View style={styles.walletHero}>
              <Text style={styles.walletHeroLbl}>AVAILABLE BALANCE</Text>
              <Text style={styles.walletHeroBal}>{formatCurrency(walletBalance)}</Text>
              <View style={styles.topUpRow}>
                <TouchableOpacity
                  style={styles.topUpChip}
                  onPress={() => handleTopUpWallet(500)}
                >
                  <Text style={styles.topUpChipText}>+ ₹500</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.topUpChip}
                  onPress={() => handleTopUpWallet(1000)}
                >
                  <Text style={styles.topUpChipText}>+ ₹1,000</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.topUpChip}
                  onPress={() => handleTopUpWallet(2500)}
                >
                  <Text style={styles.topUpChipText}>+ ₹2,500</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.txHeading}>Recent Transactions</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {walletTransactions.map((tx) => (
                <View key={tx.id} style={styles.txRow}>
                  <View>
                    <Text style={styles.txTitle}>{tx.title}</Text>
                    <Text style={styles.txDate}>{tx.date}</Text>
                  </View>
                  <Text style={styles.txAmount}>+ {formatCurrency(tx.amount)}</Text>
                </View>
              ))}
            </ScrollView>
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
    maxWidth: 920,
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
  headerBagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  headerBagText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0A192F',
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 60,
    maxWidth: 920,
    width: '100%',
    alignSelf: 'center',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#0A192F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FAF9F6',
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  userName: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0A192F',
  },
  userEmail: {
    fontSize: 14,
    color: '#475569',
    marginTop: 2,
  },
  userPhone: {
    fontSize: 13.5,
    color: '#64748B',
    marginTop: 2,
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  editProfileText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0A192F',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  quickCard: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  quickIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FAF8F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EFECE6',
  },
  quickTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0A192F',
  },
  quickSub: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 3,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0A192F',
  },
  linkAction: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0A192F',
    textDecorationLine: 'underline',
  },
  addressBox: {
    backgroundColor: '#FAF8F5',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EFECE6',
  },
  addressTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  addressName: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#0A192F',
  },
  labelBadge: {
    backgroundColor: '#0A192F',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 5,
  },
  labelBadgeText: {
    color: '#FAF9F6',
    fontSize: 11,
    fontWeight: '700',
  },
  addressLine: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 20,
  },
  addressPhone: {
    fontSize: 13.5,
    color: '#64748B',
    marginTop: 4,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  navSettingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  settingLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingLabel: {
    fontSize: 15,
    color: '#0A192F',
    fontWeight: '600',
  },
  settingSub: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#EFECE6',
    marginVertical: 12,
  },
  referralDesc: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 14,
  },
  codeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAF8F5',
    borderRadius: 12,
    padding: 10,
    paddingLeft: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#0A192F',
  },
  codeText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0A192F',
    letterSpacing: 1.5,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0A192F',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 9,
  },
  copyBtnText: {
    color: '#FAF9F6',
    fontSize: 13.5,
    fontWeight: '700',
  },
  dealerInfoText: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 21,
    marginBottom: 12,
  },
  dealerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dealerBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0A192F',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: {
    color: '#B91C1C',
    fontSize: 15.5,
    fontWeight: '700',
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
  emptyModalBox: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 10,
  },
  emptyModalText: {
    fontSize: 15,
    color: '#64748B',
  },
  wishlistRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EFECE6',
    alignItems: 'center',
  },
  wishlistThumb: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: '#FAF8F5',
    resizeMode: 'contain',
  },
  wishlistName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0A192F',
  },
  wishlistPrice: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0A192F',
    marginTop: 3,
  },
  wishlistActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 8,
  },
  moveBagBtn: {
    backgroundColor: '#0A192F',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  moveBagText: {
    color: '#FAF9F6',
    fontSize: 12.5,
    fontWeight: '700',
  },
  removeWishText: {
    color: '#B91C1C',
    fontSize: 13,
    fontWeight: '600',
  },
  walletHero: {
    backgroundColor: '#0A192F',
    borderRadius: 16,
    padding: 20,
    marginBottom: 18,
  },
  walletHeroLbl: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  walletHeroBal: {
    color: '#FAF9F6',
    fontSize: 32,
    fontWeight: '800',
    marginTop: 4,
  },
  topUpRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  topUpChip: {
    backgroundColor: '#FAF9F6',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  topUpChipText: {
    color: '#0A192F',
    fontSize: 13.5,
    fontWeight: '700',
  },
  txHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0A192F',
    marginBottom: 10,
  },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#EFECE6',
  },
  txTitle: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#0A192F',
  },
  txDate: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  txAmount: {
    fontSize: 15,
    fontWeight: '800',
    color: '#15803D',
  },
});
