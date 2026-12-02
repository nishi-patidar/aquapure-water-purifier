import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  Switch,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useAuthStore } from '../../src/store/authStore';
import { useAdminStore } from '../../src/store/adminStore';
import { useProductStore } from '../../src/store/productStore';
import { authService } from '../../src/services/authService';

const LUXE_FONT = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

export default function AdminProfileScreen() {
  const router = useRouter();
  const { user, setUser, clearUser } = useAuthStore();
  const { orders, dealers } = useAdminStore();
  const { products } = useProductStore();

  const [adminName, setAdminName] = useState(user?.name || 'Nishi Patidar');
  const [adminEmail, setAdminEmail] = useState(user?.email || 'admin@aquapure.com');
  const [adminPhone, setAdminPhone] = useState(user?.phone || '+91 98111 22334');
  const [designation, setDesignation] = useState('Super Admin · Operations Head');
  const [hqAddress, setHqAddress] = useState(
    'AquaPure Technologies Pvt. Ltd., 12th Floor, Prestige Trade Tower, Bengaluru - 560001'
  );

  // Alert Toggles
  const [newOrderAlerts, setNewOrderAlerts] = useState(true);
  const [kycAlerts, setKycAlerts] = useState(true);
  const [lowStockAlerts, setLowStockAlerts] = useState(true);

  // Edit Modal
  const [editOpen, setEditOpen] = useState(false);
  const [draftName, setDraftName] = useState(adminName);
  const [draftEmail, setDraftEmail] = useState(adminEmail);
  const [draftPhone, setDraftPhone] = useState(adminPhone);
  const [draftDesig, setDraftDesig] = useState(designation);
  const [draftHq, setDraftHq] = useState(hqAddress);

  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const pendingDealersCount = dealers.filter((d) => d.status === 'pending').length;

  const handleSaveProfile = () => {
    if (!draftName.trim() || !draftEmail.trim()) {
      Toast.show({ type: 'error', text1: 'Name and Email are required' });
      return;
    }
    setAdminName(draftName.trim());
    setAdminEmail(draftEmail.trim());
    setAdminPhone(draftPhone.trim());
    setDesignation(draftDesig.trim());
    setHqAddress(draftHq.trim());
    if (user) {
      setUser({
        ...user,
        name: draftName.trim(),
        email: draftEmail.trim(),
        phone: draftPhone.trim(),
      });
    }
    setEditOpen(false);
    Toast.show({ type: 'success', text1: 'Admin Profile Updated' });
  };

  const handleLogout = async () => {
    if (Platform.OS === 'web') {
      await authService.logout();
      clearUser();
      router.replace('/(auth)/login');
      return;
    }
    Alert.alert('Sign Out', 'Sign out of Admin Operations?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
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

      <View style={styles.header}>
        <View style={styles.headerInner}>
          <Text style={styles.headerTitle}>Admin Account & Settings</Text>
          <View style={styles.empBadge}>
            <Text style={styles.empBadgeText}>ID: AQP-ADM-001</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ================= Admin Profile Card ================= */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {adminName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{adminName}</Text>
            <Text style={styles.roleTitle}>{designation}</Text>
            <Text style={styles.email}>{adminEmail}</Text>
            <Text style={styles.phone}>{adminPhone}</Text>
          </View>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => {
              setDraftName(adminName);
              setDraftEmail(adminEmail);
              setDraftPhone(adminPhone);
              setDraftDesig(designation);
              setDraftHq(hqAddress);
              setEditOpen(true);
            }}
          >
            <Ionicons name="create-outline" size={16} color="#0A192F" />
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* ================= 2x2 Operations Quick Hub ================= */}
        <View style={styles.quickGrid}>
          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => router.push('/(admin)/orders')}
          >
            <Ionicons name="receipt-outline" size={20} color="#0A192F" />
            <Text style={styles.quickTitle}>Orders ({orders.length})</Text>
            <Text style={styles.quickSub}>{pendingOrdersCount} pending dispatch</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => router.push('/(admin)/dealers')}
          >
            <Ionicons name="business-outline" size={20} color="#0A192F" />
            <Text style={styles.quickTitle}>Dealers ({dealers.length})</Text>
            <Text style={styles.quickSub}>{pendingDealersCount} awaiting KYC</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => router.push('/(admin)/products')}
          >
            <Ionicons name="cube-outline" size={20} color="#0A192F" />
            <Text style={styles.quickTitle}>Catalog ({products.length})</Text>
            <Text style={styles.quickSub}>Manage SKUs & stock</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => router.push('/(admin)/dashboard')}
          >
            <Ionicons name="stats-chart-outline" size={20} color="#15803D" />
            <Text style={styles.quickTitle}>Analytics</Text>
            <Text style={styles.quickSub}>Revenue & sales mix</Text>
          </TouchableOpacity>
        </View>

        {/* ================= Organization & HQ Details ================= */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.sectionTitle}>Organization & Security</Text>
            <View style={styles.secPill}>
              <Ionicons name="lock-closed" size={12} color="#15803D" />
              <Text style={styles.secPillText}>2FA Active</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Department</Text>
            <Text style={styles.infoVal}>Executive Operations & Dispatch</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Access Level</Text>
            <Text style={styles.infoVal}>Full Read / Write / Payouts</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Company GSTIN</Text>
            <Text style={styles.infoVal}>29AAACA9912B1Z4</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomWidth: 0, flexDirection: 'column', gap: 4 }]}>
            <Text style={styles.infoLabel}>Corporate HQ Address</Text>
            <Text style={[styles.infoVal, { textAlign: 'left' }]}>{hqAddress}</Text>
          </View>
        </View>

        {/* ================= Operations Notification Settings ================= */}
        <View style={styles.card}>
          <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>
            Store Alert Preferences
          </Text>

          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>New Order Push Alerts</Text>
              <Text style={styles.settingSub}>Instant notification on checkout</Text>
            </View>
            <Switch
              value={newOrderAlerts}
              onValueChange={setNewOrderAlerts}
              trackColor={{ false: '#CBD5E1', true: '#0A192F' }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Dealer KYC Submissions</Text>
              <Text style={styles.settingSub}>Notify when GST/PAN docs arrive</Text>
            </View>
            <Switch
              value={kycAlerts}
              onValueChange={setKycAlerts}
              trackColor={{ false: '#CBD5E1', true: '#0A192F' }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Low Inventory Warnings</Text>
              <Text style={styles.settingSub}>Alert when SKU stock drops below 10</Text>
            </View>
            <Switch
              value={lowStockAlerts}
              onValueChange={setLowStockAlerts}
              trackColor={{ false: '#CBD5E1', true: '#0A192F' }}
            />
          </View>
        </View>

        {/* ================= Switch View ================= */}
        <View style={styles.card}>
          <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>Portal Switching</Text>
          <TouchableOpacity
            style={styles.switchBtn}
            onPress={() => router.push('/(customer)/home')}
          >
            <Text style={styles.switchText}>Open Customer Storefront</Text>
            <Ionicons name="arrow-forward" size={16} color="#0A192F" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.switchBtn, { marginTop: 10 }]}
            onPress={() => router.push('/(dealer)/home')}
          >
            <Text style={styles.switchText}>Open Dealer Wholesale Portal</Text>
            <Ionicons name="arrow-forward" size={16} color="#0A192F" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#B91C1C" />
          <Text style={styles.logoutText}>Sign Out of Admin</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* ================= Edit Admin Profile Modal ================= */}
      <Modal visible={editOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Admin Profile</Text>
              <TouchableOpacity onPress={() => setEditOpen(false)}>
                <Ionicons name="close" size={24} color="#0A192F" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput style={styles.modalInput} value={draftName} onChangeText={setDraftName} />

              <Text style={styles.inputLabel}>Designation</Text>
              <TextInput style={styles.modalInput} value={draftDesig} onChangeText={setDraftDesig} />

              <Text style={styles.inputLabel}>Email</Text>
              <TextInput style={styles.modalInput} value={draftEmail} onChangeText={setDraftEmail} />

              <Text style={styles.inputLabel}>Phone</Text>
              <TextInput style={styles.modalInput} value={draftPhone} onChangeText={setDraftPhone} />

              <Text style={styles.inputLabel}>Corporate HQ Address</Text>
              <TextInput
                style={[styles.modalInput, { minHeight: 68 }]}
                value={draftHq}
                onChangeText={setDraftHq}
                multiline
              />

              <TouchableOpacity style={styles.saveModalBtn} onPress={handleSaveProfile}>
                <Text style={styles.saveModalBtnText}>Save Admin Details</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    maxWidth: 920,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0A192F',
    fontFamily: LUXE_FONT,
  },
  empBadge: {
    backgroundColor: '#0A192F',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  empBadgeText: { color: '#FAF9F6', fontSize: 10.5, fontWeight: '700' },
  scrollContent: {
    padding: 14,
    paddingBottom: 50,
    maxWidth: 920,
    width: '100%',
    alignSelf: 'center',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0A192F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 22, fontWeight: '800', color: '#FAF9F6' },
  name: { fontSize: 17, fontWeight: '800', color: '#0A192F' },
  roleTitle: { fontSize: 12.5, fontWeight: '600', color: '#1D4ED8', marginTop: 1 },
  email: { fontSize: 12.5, color: '#475569', marginTop: 2 },
  phone: { fontSize: 12, color: '#64748B', marginTop: 1 },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FAF8F5',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  editBtnText: { fontSize: 12.5, fontWeight: '700', color: '#0A192F' },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  quickCard: {
    width: '48.5%',
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  quickTitle: { fontSize: 14.5, fontWeight: '700', color: '#0A192F', marginTop: 8 },
  quickSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 15.5, fontWeight: '800', color: '#0A192F' },
  secPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  secPillText: { fontSize: 11, fontWeight: '700', color: '#15803D' },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1EFEA',
    gap: 10,
  },
  infoLabel: { fontSize: 13, color: '#64748B' },
  infoVal: { fontSize: 13, fontWeight: '700', color: '#0A192F', textAlign: 'right', flexShrink: 1 },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  settingLabel: { fontSize: 14, fontWeight: '600', color: '#0A192F' },
  settingSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#EFECE6', marginVertical: 10 },
  switchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAF8F5',
    padding: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  switchText: { fontSize: 14, fontWeight: '700', color: '#0A192F' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: { color: '#B91C1C', fontSize: 14.5, fontWeight: '700' },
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
    padding: 20,
    width: '100%',
    maxWidth: 460,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#0A192F' },
  inputLabel: { fontSize: 12.5, fontWeight: '700', color: '#0A192F', marginBottom: 4, marginTop: 10 },
  modalInput: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#E2DDD3',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0A192F',
  },
  saveModalBtn: {
    backgroundColor: '#0A192F',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 18,
  },
  saveModalBtnText: { color: '#FAF9F6', fontSize: 14.5, fontWeight: '700' },
});
