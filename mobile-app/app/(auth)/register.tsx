import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { authService } from '../../src/services/authService';
import { useAuthStore } from '../../src/store/authStore';
import { UserRole } from '../../src/types';

type RegisterRole = 'customer' | 'dealer' | 'admin';

const LUXE_FONT = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

const ROLE_OPTIONS: {
  id: RegisterRole;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { id: 'customer', title: 'Customer', subtitle: 'Retail Store', icon: 'person-outline' },
  { id: 'dealer', title: 'Dealer', subtitle: 'B2B Wholesale', icon: 'business-outline' },
  { id: 'admin', title: 'Admin', subtitle: 'Control Panel', icon: 'shield-checkmark-outline' },
];

export default function RegisterScreen() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [role, setRole] = useState<RegisterRole>('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim() || !phone.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Required Fields',
        text2: 'Please fill in your name, email, phone, and password',
      });
      return;
    }

    if (password.length < 6) {
      Toast.show({
        type: 'error',
        text1: 'Weak Password',
        text2: 'Password must be at least 6 characters long',
      });
      return;
    }

    if (role === 'dealer' && !businessName.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Business Info Required',
        text2: 'Please enter your business or agency name',
      });
      return;
    }

    setLoading(true);
    try {
      const mappedRole: UserRole = role === 'dealer' ? 'dealer' : 'customer';
      const newUser = await authService.register(
        email.trim(),
        password,
        name.trim(),
        phone.trim(),
        mappedRole,
        businessName.trim(),
        gstNumber.trim()
      );

      setUser({
        ...newUser,
        role: role === 'admin' ? 'admin' : mappedRole,
      });

      Toast.show({
        type: 'success',
        text1: 'Account Created',
        text2:
          role === 'dealer'
            ? 'Dealer wholesale application submitted!'
            : role === 'admin'
            ? 'Admin account ready!'
            : 'Welcome to AquaPure!',
      });

      if (role === 'admin') {
        router.replace('/(admin)/dashboard');
      } else if (role === 'dealer') {
        router.replace('/(dealer)/home');
      } else {
        router.replace('/(customer)/home');
      }
    } catch (err: any) {
      Toast.show({
        type: 'error',
        text1: 'Registration Failed',
        text2: err.message || 'Could not register. Try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.authShell}>
          {/* Midnight Navy Header */}
          <View style={styles.heroPanel}>
            <View style={styles.brandRow}>
              <TouchableOpacity
                onPress={() => router.back()}
                style={styles.backIconBtn}
              >
                <Ionicons name="arrow-back" size={20} color="#FAF9F6" />
              </TouchableOpacity>
              <Text style={styles.brandName}>AQUAPURE</Text>
            </View>
            <Text style={styles.heroHeadline}>Create Your Account</Text>
            <Text style={styles.heroCopy}>
              Join as a homeowner, authorized B2B dealer, or operations administrator.
            </Text>
          </View>

          {/* Off-White Form Card */}
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>SELECT ACCOUNT TYPE</Text>
            <View style={styles.radioGrid}>
              {ROLE_OPTIONS.map((opt) => {
                const isSelected = role === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[
                      styles.radioCard,
                      isSelected && styles.radioCardActive,
                    ]}
                    onPress={() => setRole(opt.id)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.radioTopRow}>
                      <Ionicons
                        name={opt.icon}
                        size={19}
                        color={isSelected ? '#FAF9F6' : '#0A192F'}
                      />
                      <View
                        style={[
                          styles.radioOuter,
                          isSelected && styles.radioOuterActive,
                        ]}
                      >
                        {isSelected && <View style={styles.radioInner} />}
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.radioTitle,
                        isSelected && styles.radioTitleActive,
                      ]}
                      numberOfLines={1}
                    >
                      {opt.title}
                    </Text>
                    <Text
                      style={[
                        styles.radioSub,
                        isSelected && styles.radioSubActive,
                      ]}
                      numberOfLines={1}
                    >
                      {opt.subtitle}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={19} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="Aarav Sharma"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={19} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="name@example.com"
                  placeholderTextColor="#94A3B8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone Number</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="call-outline" size={19} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="+91 98765 43210"
                  placeholderTextColor="#94A3B8"
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            {role === 'dealer' && (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Business / Agency Name</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons name="business-outline" size={19} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      value={businessName}
                      onChangeText={setBusinessName}
                      placeholder="AquaFlow Distributors Pvt. Ltd."
                      placeholderTextColor="#94A3B8"
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>GSTIN (Optional)</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons name="document-text-outline" size={19} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      value={gstNumber}
                      onChangeText={setGstNumber}
                      placeholder="29ABCDE1234F1Z5"
                      placeholderTextColor="#94A3B8"
                      autoCapitalize="characters"
                    />
                  </View>
                </View>
              </>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={19} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Minimum 6 characters"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPass}
                />
                <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                  <Ionicons
                    name={showPass ? 'eye-off-outline' : 'eye-outline'}
                    size={19}
                    color="#64748B"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.88}
            >
              {loading ? (
                <ActivityIndicator color="#FAF9F6" />
              ) : (
                <>
                  <Text style={styles.primaryBtnText}>
                    Create {role.charAt(0).toUpperCase() + role.slice(1)} Account
                  </Text>
                  <Ionicons name="arrow-forward" size={18} color="#FAF9F6" />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already have an account?</Text>
              <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
                <Text style={styles.footerLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F4EF',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    paddingVertical: 32,
  },
  authShell: {
    maxWidth: 540,
    width: '100%',
    alignSelf: 'center',
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E2DA',
    shadowColor: '#0A192F',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.1,
    shadowRadius: 28,
    elevation: 6,
  },
  heroPanel: {
    backgroundColor: '#0A192F',
    padding: 26,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  backIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(250, 249, 246, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FAF9F6',
    letterSpacing: 2.2,
    fontFamily: LUXE_FONT,
  },
  heroHeadline: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FAF9F6',
    fontFamily: LUXE_FONT,
  },
  heroCopy: {
    fontSize: 14,
    color: '#CBD5E1',
    marginTop: 6,
    lineHeight: 21,
  },
  card: {
    padding: 26,
    backgroundColor: '#FFFFFF',
  },
  sectionLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  radioGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  radioCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: '#FAF8F5',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1.5,
    borderColor: '#E2DDD3',
  },
  radioCardActive: {
    backgroundColor: '#0A192F',
    borderColor: '#0A192F',
  },
  radioTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: '#FAF9F6',
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FAF9F6',
  },
  radioTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0A192F',
  },
  radioTitleActive: {
    color: '#FAF9F6',
  },
  radioSub: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 2,
  },
  radioSubActive: {
    color: '#CBD5E1',
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0A192F',
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF8F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2DDD3',
    paddingHorizontal: 12,
    paddingVertical: 11,
    overflow: 'hidden',
  },
  inputIcon: {
    marginRight: 9,
    flexShrink: 0,
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 14.5,
    color: '#0A192F',
    padding: 0,
    ...Platform.select({
      web: { outlineStyle: 'none' } as any,
      default: {},
    }),
  },
  eyeBtn: {
    flexShrink: 0,
    marginLeft: 8,
    padding: 2,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0A192F',
    borderRadius: 12,
    paddingVertical: 15,
    marginTop: 10,
  },
  primaryBtnText: {
    color: '#FAF9F6',
    fontSize: 15.5,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#EFECE6',
  },
  footerText: {
    fontSize: 14,
    color: '#64748B',
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0A192F',
    textDecorationLine: 'underline',
  },
});
