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

type LoginRole = 'customer' | 'dealer' | 'admin';

const LUXE_FONT = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

const ROLE_OPTIONS: {
  id: LoginRole;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    id: 'customer',
    title: 'Customer',
    subtitle: 'Store & Service',
    icon: 'person-outline',
  },
  {
    id: 'dealer',
    title: 'Dealer',
    subtitle: 'B2B Wholesale',
    icon: 'business-outline',
  },
  {
    id: 'admin',
    title: 'Admin',
    subtitle: 'Control Panel',
    icon: 'shield-checkmark-outline',
  },
];

export default function LoginScreen() {
  const router = useRouter();
  const { setUser } = useAuthStore();

  const [selectedRole, setSelectedRole] = useState<LoginRole>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSelectRole = (role: LoginRole) => {
    setSelectedRole(role);
  };

  const fillDemo = (role: LoginRole = selectedRole) => {
    setSelectedRole(role);
    if (role === 'customer') {
      setEmail('customer@aquapure.com');
      setPassword('password123');
    } else if (role === 'dealer') {
      setEmail('dealer@aquapure.com');
      setPassword('password123');
    } else {
      setEmail('admin@aquapure.com');
      setPassword('admin123');
    }
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Required Fields',
        text2: 'Please enter both email and password',
      });
      return;
    }

    setLoading(true);
    try {
      const loggedUser = await authService.login(email.trim(), password);
      const effectiveRole: LoginRole =
        selectedRole === 'admin'
          ? 'admin'
          : loggedUser.role === 'dealer' || selectedRole === 'dealer'
          ? 'dealer'
          : 'customer';

      setUser({
        ...loggedUser,
        role: effectiveRole === 'admin' ? 'admin' : effectiveRole,
      });

      Toast.show({
        type: 'success',
        text1: 'Welcome to AquaPure',
        text2: `Signed in as ${effectiveRole.toUpperCase()}`,
      });

      if (effectiveRole === 'admin') {
        router.replace('/(admin)/dashboard');
      } else if (effectiveRole === 'dealer') {
        router.replace('/(dealer)/home');
      } else {
        router.replace('/(customer)/home');
      }
    } catch (err: any) {
      Toast.show({
        type: 'error',
        text1: 'Login Failed',
        text2: err.message?.includes('auth/invalid-credential')
          ? 'Invalid email or password'
          : err.message || 'Check your credentials and try again',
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
          {/* ================= Midnight Navy Editorial Banner ================= */}
          <View style={styles.heroPanel}>
            <View style={styles.brandRow}>
              <View style={styles.logoMark}>
                <Ionicons name="water" size={24} color="#0A192F" />
              </View>
              <Text style={styles.brandName}>AQUAPURE</Text>
            </View>

            <Text style={styles.heroHeadline}>
              Pure Water.{'\n'}Elevated Living.
            </Text>

            <View style={styles.trustRow}>
              <View style={styles.trustPill}>
                <Ionicons name="shield-checkmark" size={14} color="#FAF9F6" />
                <Text style={styles.trustText}>ISO Certified</Text>
              </View>
              <View style={styles.trustPill}>
                <Ionicons name="flash" size={14} color="#FAF9F6" />
                <Text style={styles.trustText}>Instant Dispatch</Text>
              </View>
            </View>
          </View>

          {/* ================= Off-White Luxury Sign-In Card ================= */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign In</Text>
            <Text style={styles.cardSubtitle}>
              Select your account type and enter your credentials
            </Text>

            {/* 3-Way Radio Button Role Selector */}
            <Text style={styles.sectionLabel}>ACCOUNT TYPE</Text>
            <View style={styles.radioGrid}>
              {ROLE_OPTIONS.map((opt) => {
                const isSelected = selectedRole === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[
                      styles.radioCard,
                      isSelected && styles.radioCardActive,
                    ]}
                    onPress={() => handleSelectRole(opt.id)}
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

            {/* Email Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color="#64748B"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder={`${selectedRole}@aquapure.com`}
                  placeholderTextColor="#94A3B8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Password</Text>
                <TouchableOpacity
                  onPress={() => router.push('/(auth)/forgot-password')}
                >
                  <Text style={styles.forgotLink}>Forgot Password?</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color="#64748B"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPass}
                />
                <TouchableOpacity
                  onPress={() => setShowPass(!showPass)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={styles.eyeBtn}
                >
                  <Ionicons
                    name={showPass ? 'eye-off-outline' : 'eye-outline'}
                    size={19}
                    color="#64748B"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Primary Sign In Button */}
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.88}
            >
              {loading ? (
                <ActivityIndicator color="#FAF9F6" />
              ) : (
                <>
                  <Text style={styles.primaryBtnText}>
                    Continue as {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}
                  </Text>
                  <Ionicons name="arrow-forward" size={18} color="#FAF9F6" />
                </>
              )}
            </TouchableOpacity>

            {/* Quick Demo Fill */}
            <TouchableOpacity
              style={styles.demoBtn}
              onPress={() => fillDemo(selectedRole)}
              activeOpacity={0.75}
            >
              <Ionicons name="sparkles-outline" size={16} color="#0A192F" />
              <Text style={styles.demoBtnText}>
                Quick-Fill {selectedRole.toUpperCase()} Demo Credentials
              </Text>
            </TouchableOpacity>

            {/* Footer Link */}
            <View style={styles.footerRow}>
              <Text style={styles.footerText}>New to AquaPure?</Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                <Text style={styles.footerLink}>Create an Account</Text>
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
    padding: 22,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  logoMark: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: '#FAF9F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FAF9F6',
    letterSpacing: 2,
    fontFamily: LUXE_FONT,
  },
  heroHeadline: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FAF9F6',
    lineHeight: 30,
    letterSpacing: -0.4,
    fontFamily: LUXE_FONT,
  },
  trustRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  trustPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(250, 249, 246, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  trustText: {
    color: '#FAF9F6',
    fontSize: 11,
    fontWeight: '600',
  },
  card: {
    padding: 22,
    backgroundColor: '#FFFFFF',
  },
  cardTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#0A192F',
    fontFamily: LUXE_FONT,
  },
  cardSubtitle: {
    fontSize: 13.5,
    color: '#64748B',
    marginTop: 3,
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 1.1,
    marginBottom: 8,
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
    marginBottom: 6,
  },
  radioOuter: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.8,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: '#FAF9F6',
  },
  radioInner: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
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
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0A192F',
    marginBottom: 6,
  },
  forgotLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0A192F',
    textDecorationLine: 'underline',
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
    marginTop: 8,
  },
  primaryBtnText: {
    color: '#FAF9F6',
    fontSize: 15.5,
    fontWeight: '700',
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FAF8F5',
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  demoBtnText: {
    color: '#0A192F',
    fontSize: 13,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 22,
    paddingTop: 18,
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
