import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, FONTS, isHovered, useResponsiveLayout } from '@/constants/theme';
import { IMAGES } from '@/data/catalog';
import { LayoutShell } from '@/components/LayoutShell';
import { useStore } from '@/context/StoreContext';

export default function AccountScreen() {
  const router = useRouter();
  const { isMobile, horizontalPadding } = useResponsiveLayout();
  const {
    firebaseReady,
    user,
    isAdmin,
    isSuperAdmin,
    authLoading,
    signIn,
    register,
    resetPassword,
    refreshProfile,
    signOut,
    orders,
    ordersLoading,
    refreshOrders,
    showToast,
    totalItems,
  } = useStore();

  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setFormError(null);
    if (mode === 'register' && !name.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register(email, password, name);
      } else {
        await signIn(email, password);
      }
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const roleLabel = isSuperAdmin ? 'SUPERADMIN' : isAdmin ? 'ADMIN' : 'CUSTOMER';

  return (
    <LayoutShell>
      <View style={[styles.split, isMobile && styles.splitMobile]}>
        {/* Left Tall Visual */}
        <View style={[styles.leftPhoto, isMobile && styles.leftPhotoMobile]}>
          <Image
            source={IMAGES.accountFragrance}
            style={styles.coverImage}
            resizeMode="cover"
          />
        </View>

        {/* Right Form / Profile */}
        <View
          style={[
            styles.rightForm,
            {
              paddingHorizontal: isMobile ? horizontalPadding : 68,
            },
          ]}
        >
          <View style={styles.formCard}>
            <Text style={styles.eyebrow}>YOUR AUREL</Text>

            {!firebaseReady && (
              <View style={styles.configNotice}>
                <Text style={styles.configNoticeText}>
                  Firebase preview mode: check .env and restart Expo so accounts and
                  roles persist in Firebase Auth & Firestore.
                </Text>
              </View>
            )}

            {authLoading ? (
              <View style={styles.loadingWrap}>
                <ActivityIndicator color={COLORS.burgundy} />
                <Text style={styles.subtitle}>Checking your session...</Text>
              </View>
            ) : user ? (
              <>
                <View style={styles.roleRow}>
                  <View
                    style={[
                      styles.roleBadge,
                      isSuperAdmin && styles.roleBadgeSuper,
                      isAdmin && !isSuperAdmin && styles.roleBadgeAdmin,
                    ]}
                  >
                    <Text
                      style={[
                        styles.roleBadgeText,
                        (isAdmin || isSuperAdmin) && styles.roleBadgeTextLight,
                      ]}
                    >
                      {roleLabel}
                    </Text>
                  </View>

                  {firebaseReady && (
                    <Pressable onPress={refreshProfile}>
                      <Text style={styles.refreshLink}>Sync role</Text>
                    </Pressable>
                  )}
                </View>

                <Text style={[styles.heading, isMobile && styles.headingMobile]}>
                  Welcome back, {user.name}.
                </Text>
                <Text style={styles.subtitle}>
                  Signed in as {user.email}. Your saved rituals and bag ({totalItems} item
                  {totalItems === 1 ? '' : 's'}) are ready whenever you are.
                </Text>

                <View style={styles.profileActions}>
                  {isAdmin && (
                    <Pressable
                      onPress={() => router.push('/admin')}
                      style={(state) => [
                        styles.primaryBtn,
                        isHovered(state) && { backgroundColor: COLORS.burgundyDark },
                      ]}
                    >
                      <Text style={styles.primaryBtnText}>
                        {isSuperAdmin
                          ? 'Open Superadmin Dashboard'
                          : 'Open Admin Dashboard'}
                      </Text>
                      <Text style={styles.primaryBtnArrow}>↗</Text>
                    </Pressable>
                  )}

                  <Pressable
                    onPress={() => router.push('/bag')}
                    style={(state) => [
                      isAdmin ? styles.secondaryBtn : styles.primaryBtn,
                      isHovered(state) &&
                      (isAdmin
                        ? { borderColor: COLORS.burgundy }
                        : { backgroundColor: COLORS.burgundyDark }),
                    ]}
                  >
                    <Text style={isAdmin ? styles.secondaryBtnText : styles.primaryBtnText}>
                      View your bag ({totalItems})
                    </Text>
                    <Text style={isAdmin ? styles.secondaryBtnArrow : styles.primaryBtnArrow}>
                      ↗
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => router.push('/shop')}
                    style={(state) => [
                      styles.secondaryBtn,
                      isHovered(state) && { borderColor: COLORS.burgundy },
                    ]}
                  >
                    <Text style={styles.secondaryBtnText}>Explore the collection</Text>
                    <Text style={styles.secondaryBtnArrow}>↗</Text>
                  </Pressable>
                </View>

                {/* Order History from Firestore */}
                <View style={styles.ordersSection}>
                  <View style={styles.ordersHeader}>
                    <Text style={styles.ordersHeading}>Your orders</Text>
                    {firebaseReady && (
                      <Pressable onPress={refreshOrders}>
                        <Text style={styles.refreshLink}>Refresh</Text>
                      </Pressable>
                    )}
                  </View>

                  {ordersLoading ? (
                    <ActivityIndicator color={COLORS.burgundy} style={{ marginVertical: 16 }} />
                  ) : orders.length === 0 ? (
                    <Text style={styles.emptyOrders}>
                      You haven’t placed an order yet.
                    </Text>
                  ) : (
                    <View style={styles.ordersList}>
                      {orders.map((order) => (
                        <View key={order.id} style={styles.orderCard}>
                          <View style={styles.orderTopRow}>
                            <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                            <Text style={styles.orderTotal}>${order.totalBeforeTax}</Text>
                          </View>
                          <Text style={styles.orderMeta}>
                            {new Date(order.createdAtMs).toLocaleDateString()} ·{' '}
                            {order.items.reduce((s, i) => s + i.quantity, 0)} item(s) ·{' '}
                            {order.status.toUpperCase()}
                          </Text>
                          <Text style={styles.orderItems} numberOfLines={2}>
                            {order.items
                              .map((i) => `${i.name} × ${i.quantity}`)
                              .join(', ')}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>

                <Pressable onPress={signOut} style={styles.signOutLink}>
                  <Text style={styles.forgotLink}>Sign out</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={[styles.heading, isMobile && styles.headingMobile]}>
                  {mode === 'signin' ? 'Welcome back.' : 'Create your account.'}
                </Text>
                <Text style={styles.subtitle}>
                  {mode === 'signin'
                    ? 'A little closer to your next favorite. Sign in to manage your orders and keep your beauty rituals close.'
                    : 'Save your favorites, revisit past orders, and enjoy a more personal beauty experience.'}
                </Text>

                {mode === 'register' && (
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>Full name</Text>
                    <TextInput
                      value={name}
                      onChangeText={(text) => {
                        setName(text);
                        setFormError(null);
                      }}
                      placeholder="Your name"
                      placeholderTextColor={COLORS.inkSubtle}
                      style={styles.input}
                    />
                  </View>
                )}

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Email address</Text>
                  <TextInput
                    value={email}
                    onChangeText={(text) => {
                      setEmail(text);
                      setFormError(null);
                    }}
                    placeholder="you@example.com"
                    placeholderTextColor={COLORS.inkSubtle}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.input}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Password</Text>
                  <View style={styles.passwordWrap}>
                    <TextInput
                      value={password}
                      onChangeText={(text) => {
                        setPassword(text);
                        setFormError(null);
                      }}
                      placeholder="Minimum 6 characters"
                      placeholderTextColor={COLORS.inkSubtle}
                      secureTextEntry={!showPassword}
                      onSubmitEditing={mode === 'signin' ? handleSubmit : undefined}
                      style={styles.passwordInput}
                    />
                    <Pressable onPress={() => setShowPassword((prev) => !prev)}>
                      <Text style={styles.showToggle}>
                        {showPassword ? 'Hide' : 'Show'}
                      </Text>
                    </Pressable>
                  </View>
                </View>

                {mode === 'register' && (
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>Confirm password</Text>
                    <TextInput
                      value={confirmPassword}
                      onChangeText={(text) => {
                        setConfirmPassword(text);
                        setFormError(null);
                      }}
                      placeholder="Repeat your password"
                      placeholderTextColor={COLORS.inkSubtle}
                      secureTextEntry={!showPassword}
                      onSubmitEditing={handleSubmit}
                      style={styles.input}
                    />
                  </View>
                )}

                {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

                {mode === 'signin' && (
                  <Pressable
                    onPress={() => {
                      if (!email.trim()) {
                        showToast('Enter your email address first.');
                        return;
                      }
                      resetPassword(email);
                    }}
                    style={styles.forgotWrap}
                  >
                    <Text style={styles.forgotLink}>Forgot your password?</Text>
                  </Pressable>
                )}

                <Pressable
                  onPress={handleSubmit}
                  disabled={submitting}
                  style={(state) => [
                    styles.primaryBtn,
                    submitting && { opacity: 0.7 },
                    isHovered(state) && { backgroundColor: COLORS.burgundyDark },
                  ]}
                >
                  <Text style={styles.primaryBtnText}>
                    {submitting
                      ? 'Please wait...'
                      : mode === 'signin'
                        ? 'Sign in'
                        : 'Create account'}
                  </Text>
                  <Text style={styles.primaryBtnArrow}>↗</Text>
                </Pressable>

                <View style={styles.divider} />

                <Text style={styles.newHeading}>
                  {mode === 'signin' ? 'New to AROMA?' : 'Already have an account?'}
                </Text>
                <Text style={styles.newSub}>
                  {mode === 'signin'
                    ? 'Save your favorites, revisit past orders, and enjoy a more personal beauty experience.'
                    : 'Sign in with your email and password to pick up right where you left off.'}
                </Text>

                <Pressable
                  onPress={() => {
                    setFormError(null);
                    setMode((prev) => (prev === 'signin' ? 'register' : 'signin'));
                  }}
                  style={(state) => [
                    styles.secondaryBtn,
                    isHovered(state) && { borderColor: COLORS.burgundy },
                  ]}
                >
                  <Text style={styles.secondaryBtnText}>
                    {mode === 'signin' ? 'Create an account' : 'Sign in instead'}
                  </Text>
                  <Text style={styles.secondaryBtnArrow}>↗</Text>
                </Pressable>

                <Text style={styles.termsNote}>
                  By continuing, you agree to our Terms and Privacy Policy.
                </Text>
              </>
            )}
          </View>
        </View>
      </View>
    </LayoutShell>
  );
}

const styles = StyleSheet.create({
  split: {
    width: '100%',
    minHeight: 760,
    flexDirection: 'row',
    backgroundColor: COLORS.bg,
  },
  splitMobile: {
    flexDirection: 'column',
  },
  leftPhoto: {
    flex: 0.95,
    minHeight: 760,
  },
  leftPhotoMobile: {
    minHeight: 300,
    height: 300,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  rightForm: {
    flex: 1.05,
    justifyContent: 'center',
    paddingVertical: 64,
    backgroundColor: COLORS.bg,
  },
  formCard: {
    width: '100%',
    maxWidth: 480,
  },
  configNotice: {
    backgroundColor: COLORS.surfaceSandLight,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.burgundy,
    padding: 12,
    marginBottom: 20,
  },
  configNoticeText: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    lineHeight: 17,
    color: COLORS.inkMuted,
  },
  loadingWrap: {
    paddingVertical: 40,
    alignItems: 'flex-start',
    gap: 12,
  },
  eyebrow: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.4,
    color: COLORS.inkSubtle,
    marginBottom: 14,
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  roleBadge: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: COLORS.surfaceSandLight,
  },
  roleBadgeAdmin: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
  },
  roleBadgeSuper: {
    backgroundColor: COLORS.burgundy,
    borderColor: COLORS.burgundy,
  },
  roleBadgeText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 10,
    letterSpacing: 1.1,
    color: COLORS.ink,
  },
  roleBadgeTextLight: {
    color: COLORS.white,
  },
  heading: {
    fontFamily: FONTS.serif,
    fontSize: 48,
    lineHeight: 52,
    color: COLORS.burgundy,
    marginBottom: 14,
  },
  headingMobile: {
    fontSize: 36,
    lineHeight: 40,
  },
  subtitle: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    lineHeight: 21,
    color: COLORS.inkMuted,
    marginBottom: 28,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  fieldLabel: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.ink,
    marginBottom: 8,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 14,
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.ink,
    outlineStyle: 'none' as any,
  },
  passwordWrap: {
    height: 46,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.ink,
    outlineStyle: 'none' as any,
  },
  showToggle: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.inkMuted,
    paddingLeft: 12,
  },
  errorText: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.burgundy,
    marginBottom: 14,
  },
  forgotWrap: {
    alignSelf: 'flex-start',
    marginBottom: 22,
  },
  forgotLink: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.burgundy,
    textDecorationLine: 'underline',
  },
  primaryBtn: {
    backgroundColor: COLORS.burgundy,
    height: 48,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  primaryBtnText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.white,
  },
  primaryBtnArrow: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.white,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 12,
    marginBottom: 26,
  },
  newHeading: {
    fontFamily: FONTS.serif,
    fontSize: 30,
    color: COLORS.burgundy,
    marginBottom: 8,
  },
  newSub: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.inkMuted,
    marginBottom: 20,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: COLORS.ink,
    height: 48,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  secondaryBtnText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  secondaryBtnArrow: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.ink,
  },
  termsNote: {
    fontFamily: FONTS.sans,
    fontSize: 10.5,
    color: COLORS.inkSubtle,
  },
  profileActions: {
    marginTop: 4,
    marginBottom: 28,
  },
  ordersSection: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 24,
    marginBottom: 24,
  },
  ordersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 14,
  },
  ordersHeading: {
    fontFamily: FONTS.serif,
    fontSize: 26,
    color: COLORS.burgundy,
  },
  refreshLink: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.inkMuted,
    textDecorationLine: 'underline',
  },
  emptyOrders: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.inkMuted,
  },
  ordersList: {
    gap: 12,
  },
  orderCard: {
    backgroundColor: COLORS.surfaceSandLight,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  orderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  orderNumber: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
    color: COLORS.burgundy,
  },
  orderTotal: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    color: COLORS.ink,
  },
  orderMeta: {
    fontFamily: FONTS.sans,
    fontSize: 11,
    color: COLORS.inkSubtle,
    marginBottom: 6,
  },
  orderItems: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.inkMuted,
  },
  signOutLink: {
    alignSelf: 'flex-start',
    marginTop: 4,
  },
});
