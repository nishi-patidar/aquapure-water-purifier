import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useAdminStore } from '../../src/store/adminStore';

export default function AdminDealersScreen() {
  const { dealers, updateDealerStatus } = useAdminStore();

  const handleDecision = (id: string, firmName: string, status: 'approved' | 'rejected') => {
    updateDealerStatus(id, status);
    Toast.show({
      type: status === 'approved' ? 'success' : 'info',
      text1: status === 'approved' ? 'Dealer Approved' : 'Dealer Rejected',
      text2: `${firmName} marked as ${status}.`,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF9F6" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dealer KYC & Approvals</Text>
        <Text style={styles.headerSub}>Review distributor GST & compliance documents</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {dealers.map((d) => (
          <View key={d.id} style={styles.card}>
            <View style={styles.topRow}>
              <Text style={styles.firmName}>{d.firmName}</Text>
              <View
                style={[
                  styles.statusPill,
                  d.status === 'approved'
                    ? styles.pillApproved
                    : d.status === 'rejected'
                    ? styles.pillRejected
                    : styles.pillPending,
                ]}
              >
                <Text style={styles.statusText}>{d.status.toUpperCase()}</Text>
              </View>
            </View>

            <Text style={styles.ownerText}>
              {d.ownerName} · {d.city}
            </Text>
            <Text style={styles.gstinText}>GSTIN: {d.gstin}</Text>

            <View style={styles.docsRow}>
              {d.docsSubmitted.map((doc) => (
                <View key={doc} style={styles.docChip}>
                  <Ionicons name="document-text-outline" size={12} color="#0A192F" />
                  <Text style={styles.docChipText}>{doc}</Text>
                </View>
              ))}
            </View>

            {d.status === 'pending' && (
              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.rejectBtn}
                  onPress={() => handleDecision(d.id, d.firmName, 'rejected')}
                >
                  <Text style={styles.rejectText}>Reject</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.approveBtn}
                  onPress={() => handleDecision(d.id, d.firmName, 'approved')}
                >
                  <Ionicons name="checkmark" size={16} color="#FAF9F6" />
                  <Text style={styles.approveText}>Approve Partner</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F4EF' },
  header: {
    backgroundColor: '#FAF9F6',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E2DA',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#0A192F' },
  headerSub: { fontSize: 13, color: '#64748B', marginTop: 2 },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  firmName: { fontSize: 16, fontWeight: '700', color: '#0A192F', flex: 1 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  pillApproved: { backgroundColor: '#DCFCE7' },
  pillRejected: { backgroundColor: '#FEE2E2' },
  pillPending: { backgroundColor: '#FEF3C7' },
  statusText: { fontSize: 10.5, fontWeight: '800', color: '#0A192F' },
  ownerText: { fontSize: 13.5, color: '#475569', marginTop: 4 },
  gstinText: { fontSize: 12.5, fontWeight: '600', color: '#0A192F', marginTop: 4 },
  docsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  docChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FAF8F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  docChipText: { fontSize: 11.5, fontWeight: '600', color: '#0A192F' },
  actionsRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  rejectBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  rejectText: { color: '#B91C1C', fontSize: 13.5, fontWeight: '700' },
  approveBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#0A192F',
  },
  approveText: { color: '#FAF9F6', fontSize: 13.5, fontWeight: '700' },
});
