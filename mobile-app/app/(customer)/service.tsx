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
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useAuthStore } from '../../src/store/authStore';
import { orderService } from '../../src/services/orderService';
import { notificationService } from '../../src/services/notificationService';

const SERVICE_CATEGORIES = [
  'RO Filter & Membrane Replacement',
  'Water Purifier Installation',
  'Low Flow / Water Leakage Repair',
  'Dispenser Cooling / Heating Issue',
  'Booster Pump Inspection',
  'Annual Maintenance Contract (AMC)',
];

export default function CustomerServiceScreen() {
  const { user } = useAuthStore();
  const [selectedCat, setSelectedCat] = useState(SERVICE_CATEGORIES[0]);
  const [modelName, setModelName] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [issue, setIssue] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!issue.trim() || !phone.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Required Fields',
        text2: 'Please describe the issue and provide a contact phone',
      });
      return;
    }

    setSubmitting(true);
    try {
      await orderService.bookTechnicianService(
        {
          id: user?.id || 'guest',
          name: user?.name || 'Customer',
          email: user?.email || '',
          phone,
        },
        selectedCat,
        modelName.trim() || 'General Water Purifier',
        issue.trim()
      );

      setSubmitted(true);
      await notificationService.triggerLocalAlert(
        'Service Ticket Created! 🔧',
        'Our certified RO technician will call you within 2 hours to confirm time.'
      );
      Toast.show({
        type: 'success',
        text1: 'Request Dispatched',
        text2: 'Synced to Admin Panel Service Desk in real-time!',
      });
    } catch (err: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: err.message || 'Could not submit service ticket',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Service Desk</Text>
        <Text style={styles.headerSubtitle}>Book a certified water purifier technician</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {submitted ? (
          <View style={styles.successCard}>
            <View style={styles.successIconCircle}>
              <Ionicons name="checkmark-done" size={36} color="#15803D" />
            </View>
            <Text style={styles.successTitle}>Service Booked Successfully!</Text>
            <Text style={styles.successText}>
              Your ticket for <Text style={{ fontWeight: '700' }}>{selectedCat}</Text> has been submitted to the Admin Service Desk. A certified technician will contact you on {phone}.
            </Text>
            <TouchableOpacity
              style={styles.newRequestBtn}
              onPress={() => {
                setSubmitted(false);
                setIssue('');
                setModelName('');
              }}
            >
              <Text style={styles.newRequestBtnText}>Book Another Service</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Select Service Type</Text>
            <View style={styles.catGrid}>
              {SERVICE_CATEGORIES.map((cat) => {
                const isSelected = selectedCat === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catChip, isSelected && styles.catChipActive]}
                    onPress={() => setSelectedCat(cat)}
                  >
                    <Text style={[styles.catChipText, isSelected && styles.catChipTextActive]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Purifier Brand / Model</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Kent Grand Star / Livpure Bolt"
                value={modelName}
                onChangeText={setModelName}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Contact Phone Number *</Text>
              <TextInput
                style={styles.input}
                placeholder="+91 98765 43210"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Describe the Problem *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="e.g. Red alarm beeping continuously, water flow is very slow, or bad taste..."
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={issue}
                onChangeText={setIssue}
              />
            </View>

            <View style={styles.infoBanner}>
              <Ionicons name="shield-checkmark-outline" size={20} color="#0077B6" />
              <Text style={styles.infoText}>
                Includes 30-day post-service warranty & free TDS purity check.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitBtnText}>Request Technician Visit</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 10,
  },
  catGrid: {
    gap: 8,
    marginBottom: 18,
  },
  catChip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  catChipActive: {
    backgroundColor: '#0077B6',
    borderColor: '#0077B6',
  },
  catChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  catChipTextActive: {
    color: '#FFFFFF',
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
    fontSize: 14,
    color: '#0F172A',
  },
  textArea: {
    height: 100,
    paddingTop: 10,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    marginBottom: 18,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: '#0369A1',
    lineHeight: 16,
  },
  submitBtn: {
    backgroundColor: '#0077B6',
    borderRadius: 12,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  successCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  successIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  successText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  newRequestBtn: {
    marginTop: 20,
    backgroundColor: '#0077B6',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  newRequestBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
