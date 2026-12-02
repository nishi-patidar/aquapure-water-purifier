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
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useAuthStore } from '../../src/store/authStore';
import { useDealerStore, DealerDocument } from '../../src/store/dealerStore';
import { authService } from '../../src/services/authService';

const LUXE_FONT = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

export default function DealerProfileScreen() {
  const router = useRouter();
  const { user, clearUser } = useAuthStore();
  const { businessInfo, documents, updateBusinessInfo, submitDocument } = useDealerStore();

  const [editBizOpen, setEditBizOpen] = useState(false);
  const [editAddrOpen, setEditAddrOpen] = useState(false);
  const [activeDoc, setActiveDoc] = useState<DealerDocument | null>(null);

  // Drafts
  const [draftFirm, setDraftFirm] = useState(businessInfo.firmName);
  const [draftOwner, setDraftOwner] = useState(businessInfo.ownerName);
  const [draftEmail, setDraftEmail] = useState(user?.email || businessInfo.email);
  const [draftPhone, setDraftPhone] = useState(businessInfo.phone);
  const [draftGstin, setDraftGstin] = useState(businessInfo.gstin);
  const [draftPan, setDraftPan] = useState(businessInfo.pan);

  const [draftStreet, setDraftStreet] = useState(businessInfo.street);
  const [draftCity, setDraftCity] = useState(businessInfo.city);
  const [draftState, setDraftState] = useState(businessInfo.state);
  const [draftPin, setDraftPin] = useState(businessInfo.pincode);

  const [docNumInput, setDocNumInput] = useState('');
  const [docFileInput, setDocFileInput] = useState('');

  const handleSaveBusiness = () => {
    if (!draftFirm.trim() || !draftGstin.trim()) {
      Toast.show({ type: 'error', text1: 'Firm Name & GSTIN are required' });
      return;
    }
    updateBusinessInfo({
      firmName: draftFirm.trim(),
      ownerName: draftOwner.trim(),
      email: draftEmail.trim(),
      phone: draftPhone.trim(),
      gstin: draftGstin.trim().toUpperCase(),
      pan: draftPan.trim().toUpperCase(),
    });
    setEditBizOpen(false);
    Toast.show({ type: 'success', text1: 'Business Details Updated' });
  };

  const handleSaveAddress = () => {
    if (!draftStreet.trim() || !draftPin.trim()) {
      Toast.show({ type: 'error', text1: 'Street and Pincode are required' });
      return;
    }
    updateBusinessInfo({
      street: draftStreet.trim(),
      city: draftCity.trim(),
      state: draftState.trim(),
      pincode: draftPin.trim(),
    });
    setEditAddrOpen(false);
    Toast.show({ type: 'success', text1: 'Warehouse Address Saved' });
  };

  const handleOpenDocModal = (doc: DealerDocument) => {
    setActiveDoc(doc);
    setDocNumInput(doc.docNumber);
    setDocFileInput(doc.fileName || `${doc.id}_2026.pdf`);
  };

  const handleSubmitDoc = () => {
    if (!activeDoc) return;
    if (!docNumInput.trim()) {
      Toast.show({ type: 'error', text1: 'Please enter document reference number' });
      return;
    }
    submitDocument(activeDoc.id, docNumInput, docFileInput);
    setActiveDoc(null);
    Toast.show({
      type: 'success',
      text1: 'Document Submitted',
      text2: `${activeDoc.title} sent for verification.`,
    });
  };

  const handleLogout = async () => {
    if (Platform.OS === 'web') {
      await authService.logout();
      clearUser();
      router.replace('/(auth)/login');
      return;
    }
    Alert.alert('Sign Out', 'Sign out of dealer wholesale account?', [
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
          <Text style={styles.headerTitle}>Dealer Enterprise Profile</Text>
          <View style={styles.tierBadge}>
            <Text style={styles.tierBadgeText}>TIER-1</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ================= Dealership Identity Card ================= */}
        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Ionicons name="business" size={28} color="#FAF9F6" />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>{businessInfo.firmName}</Text>
            <Text style={styles.userEmail}>{businessInfo.email}</Text>
            <Text style={styles.userPhone}>{businessInfo.phone}</Text>
          </View>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => {
              setDraftFirm(businessInfo.firmName);
              setDraftOwner(businessInfo.ownerName);
              setDraftEmail(businessInfo.email);
              setDraftPhone(businessInfo.phone);
              setDraftGstin(businessInfo.gstin);
              setDraftPan(businessInfo.pan);
              setEditBizOpen(true);
            }}
          >
            <Ionicons name="create-outline" size={16} color="#0A192F" />
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* ================= B2B Quick Hub ================= */}
        <View style={styles.quickGrid}>
          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => router.push('/(dealer)/orders')}
          >
            <Ionicons name="receipt-outline" size={22} color="#0A192F" />
            <Text style={styles.quickTitle}>PO Orders</Text>
            <Text style={styles.quickSub}>Track bulk shipments</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => router.push('/(dealer)/bulk-order')}
          >
            <Ionicons name="layers-outline" size={22} color="#0A192F" />
            <Text style={styles.quickTitle}>Bulk Matrix</Text>
            <Text style={styles.quickSub}>Master carton rates</Text>
          </TouchableOpacity>
        </View>

        {/* ================= Business & Tax Details ================= */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.sectionTitle}>Business & GST Details</Text>
            <TouchableOpacity onPress={() => setEditBizOpen(true)}>
              <Text style={styles.linkAction}>Edit Info</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Authorized Signatory</Text>
            <Text style={styles.infoVal}>{businessInfo.ownerName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Price Tier</Text>
            <Text style={[styles.infoVal, { color: '#15803D', fontWeight: '800' }]}>
              Tier-1 (28% Margin)
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>GSTIN</Text>
            <Text style={styles.infoVal}>{businessInfo.gstin}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>PAN Number</Text>
            <Text style={styles.infoVal}>{businessInfo.pan}</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.infoLabel}>Credit Line</Text>
            <Text style={styles.infoVal}>₹5,00,000 (30-Day Net)</Text>
          </View>
        </View>

        {/* ================= Warehouse & Billing Address ================= */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.sectionTitle}>Warehouse & Billing Address</Text>
            <TouchableOpacity
              onPress={() => {
                setDraftStreet(businessInfo.street);
                setDraftCity(businessInfo.city);
                setDraftState(businessInfo.state);
                setDraftPin(businessInfo.pincode);
                setEditAddrOpen(true);
              }}
            >
              <Text style={styles.linkAction}>Change</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.addressBox}>
            <Text style={styles.addressText}>
              {businessInfo.street}, {businessInfo.city}, {businessInfo.state} - {businessInfo.pincode}
            </Text>
          </View>
        </View>

        {/* ================= KYC & Compliance Documents ================= */}
        <View style={styles.card}>
          <Text style={[styles.sectionTitle, { marginBottom: 4 }]}>
            KYC & Business Documents
          </Text>
          <Text style={styles.docIntro}>
            Keep your compliance documents up to date for GST invoicing and credit line approval.
          </Text>

          {documents.map((doc) => {
            const isVerified = doc.status === 'verified';
            const isSubmitted = doc.status === 'submitted';
            return (
              <View key={doc.id} style={styles.docRow}>
                <View style={{ flex: 1 }}>
                  <View style={styles.docTitleRow}>
                    <Text style={styles.docTitle}>{doc.title}</Text>
                    <View
                      style={[
                        styles.docStatusPill,
                        isVerified
                          ? styles.docVerified
                          : isSubmitted
                          ? styles.docSubmitted
                          : styles.docPending,
                      ]}
                    >
                      <Text
                        style={[
                          styles.docStatusText,
                          isVerified
                            ? { color: '#15803D' }
                            : isSubmitted
                            ? { color: '#0A192F' }
                            : { color: '#B45309' },
                        ]}
                      >
                        {doc.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.docSub}>
                    {doc.docNumber ? `Ref: ${doc.docNumber}` : doc.subtitle}
                  </Text>
                  {doc.fileName ? (
                    <Text style={styles.docFile}>File: {doc.fileName} · {doc.updatedAt}</Text>
                  ) : null}
                </View>

                <TouchableOpacity
                  style={styles.uploadDocBtn}
                  onPress={() => handleOpenDocModal(doc)}
                >
                  <Ionicons name="cloud-upload-outline" size={16} color="#FAF9F6" />
                  <Text style={styles.uploadDocText}>
                    {doc.status === 'pending' ? 'Submit' : 'Update'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        {/* ================= Portal Switch ================= */}
        <View style={styles.card}>
          <Text style={[styles.sectionTitle, { marginBottom: 6 }]}>Portal Switching</Text>
          <Text style={styles.switchDesc}>
            Preview standard retail consumer pricing or book consumer AMC service.
          </Text>
          <TouchableOpacity
            style={styles.switchBtn}
            onPress={() => router.push('/(customer)/home')}
          >
            <Text style={styles.switchBtnText}>Switch to Retail Customer Store</Text>
            <Ionicons name="arrow-forward" size={16} color="#0A192F" />
          </TouchableOpacity>
        </View>

        {/* Working Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#B91C1C" />
          <Text style={styles.logoutText}>Sign Out of Dealership</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* ================= Edit Business Info Modal ================= */}
      <Modal visible={editBizOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Business Details</Text>
              <TouchableOpacity onPress={() => setEditBizOpen(false)}>
                <Ionicons name="close" size={24} color="#0A192F" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Firm / Agency Name</Text>
              <TextInput style={styles.modalInput} value={draftFirm} onChangeText={setDraftFirm} />

              <Text style={styles.inputLabel}>Owner / Authorized Signatory</Text>
              <TextInput style={styles.modalInput} value={draftOwner} onChangeText={setDraftOwner} />

              <Text style={styles.inputLabel}>Business Email</Text>
              <TextInput style={styles.modalInput} value={draftEmail} onChangeText={setDraftEmail} />

              <Text style={styles.inputLabel}>Phone Number</Text>
              <TextInput style={styles.modalInput} value={draftPhone} onChangeText={setDraftPhone} />

              <Text style={styles.inputLabel}>GSTIN</Text>
              <TextInput
                style={styles.modalInput}
                value={draftGstin}
                onChangeText={setDraftGstin}
                autoCapitalize="characters"
              />

              <Text style={styles.inputLabel}>PAN Number</Text>
              <TextInput
                style={styles.modalInput}
                value={draftPan}
                onChangeText={setDraftPan}
                autoCapitalize="characters"
              />

              <TouchableOpacity style={styles.saveModalBtn} onPress={handleSaveBusiness}>
                <Text style={styles.saveModalBtnText}>Save Business Details</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ================= Edit Warehouse Address Modal ================= */}
      <Modal visible={editAddrOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Warehouse Address</Text>
              <TouchableOpacity onPress={() => setEditAddrOpen(false)}>
                <Ionicons name="close" size={24} color="#0A192F" />
              </TouchableOpacity>
            </View>
            <Text style={styles.inputLabel}>Street / Industrial Plot</Text>
            <TextInput style={styles.modalInput} value={draftStreet} onChangeText={setDraftStreet} />

            <Text style={styles.inputLabel}>City</Text>
            <TextInput style={styles.modalInput} value={draftCity} onChangeText={setDraftCity} />

            <View style={styles.rowInputs}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>State</Text>
                <TextInput style={styles.modalInput} value={draftState} onChangeText={setDraftState} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Pincode</Text>
                <TextInput
                  style={styles.modalInput}
                  value={draftPin}
                  onChangeText={setDraftPin}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <TouchableOpacity style={styles.saveModalBtn} onPress={handleSaveAddress}>
              <Text style={styles.saveModalBtnText}>Save Warehouse Address</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ================= Submit KYC Document Modal ================= */}
      <Modal visible={!!activeDoc} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{activeDoc?.title}</Text>
              <TouchableOpacity onPress={() => setActiveDoc(null)}>
                <Ionicons name="close" size={24} color="#0A192F" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Document / Registration Number</Text>
            <TextInput
              style={styles.modalInput}
              value={docNumInput}
              onChangeText={setDocNumInput}
              placeholder="e.g. 29AABCU9603R1ZM"
            />

            <Text style={styles.inputLabel}>Document File (PDF / Image)</Text>
            <TextInput
              style={styles.modalInput}
              value={docFileInput}
              onChangeText={setDocFileInput}
              placeholder="document_scan.pdf"
            />

            <TouchableOpacity style={styles.saveModalBtn} onPress={handleSubmitDoc}>
              <Text style={styles.saveModalBtnText}>Submit Document for Verification</Text>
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
    fontSize: 20,
    fontWeight: '800',
    color: '#0A192F',
    fontFamily: LUXE_FONT,
  },
  tierBadge: {
    backgroundColor: '#0A192F',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tierBadgeText: {
    color: '#FAF9F6',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  scrollContent: {
    padding: 16,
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
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  avatarCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#0A192F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    marginLeft: 14,
    flex: 1,
  },
  userName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0A192F',
  },
  userEmail: {
    fontSize: 13.5,
    color: '#475569',
    marginTop: 2,
  },
  userPhone: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FAF8F5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  editBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0A192F',
  },
  quickGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  quickCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  quickTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#0A192F',
    marginTop: 8,
  },
  quickSub: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#0A192F',
  },
  linkAction: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0A192F',
    textDecorationLine: 'underline',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1EFEA',
    gap: 12,
  },
  infoLabel: {
    fontSize: 13.5,
    color: '#64748B',
  },
  infoVal: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0A192F',
    textAlign: 'right',
    flexShrink: 1,
  },
  addressBox: {
    backgroundColor: '#FAF8F5',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EFECE6',
  },
  addressText: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 20,
  },
  docIntro: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 14,
    lineHeight: 19,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1EFEA',
  },
  docTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  docTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0A192F',
  },
  docStatusPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  docVerified: { backgroundColor: '#DCFCE7' },
  docSubmitted: { backgroundColor: '#E2E8F0' },
  docPending: { backgroundColor: '#FEF3C7' },
  docStatusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  docSub: {
    fontSize: 12.5,
    color: '#475569',
    marginTop: 3,
  },
  docFile: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  uploadDocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#0A192F',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
  },
  uploadDocText: {
    color: '#FAF9F6',
    fontSize: 12.5,
    fontWeight: '700',
  },
  switchDesc: {
    fontSize: 13.5,
    color: '#64748B',
    lineHeight: 20,
    marginBottom: 12,
  },
  switchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAF8F5',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  switchBtnText: {
    fontSize: 14,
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
    fontSize: 15,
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
    padding: 22,
    width: '100%',
    maxWidth: 460,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0A192F',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0A192F',
    marginBottom: 5,
    marginTop: 10,
  },
  modalInput: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#E2DDD3',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14.5,
    color: '#0A192F',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 10,
  },
  saveModalBtn: {
    backgroundColor: '#0A192F',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  saveModalBtnText: {
    color: '#FAF9F6',
    fontSize: 15,
    fontWeight: '700',
  },
});
