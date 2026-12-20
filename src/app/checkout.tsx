import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, FONTS, isHovered, MAX_CONTENT_WIDTH, useResponsiveLayout } from '@/constants/theme';
import { LayoutShell } from '@/components/LayoutShell';
import { useStore } from '@/context/StoreContext';
import { OrderRecord } from '@/services/firebaseStore';

export default function CheckoutScreen() {
  const router = useRouter();
  const { isMobile, horizontalPadding } = useResponsiveLayout();
  const {
    firebaseReady,
    user,
    items,
    totalItems,
    subtotal,
    discount,
    shippingCost,
    totalBeforeTax,
    giftWrap,
    placeOrder,
    showToast,
  } = useStore();

  const [fullName, setFullName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  const handlePlaceOrder = async () => {
    if (!fullName.trim() || !email.trim() || !email.includes('@') || !address.trim()) {
      showToast('Please enter your name, email, and shipping address.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await placeOrder({
        customerName: fullName,
        customerEmail: email,
        shippingAddress: address,
      });
      setPlacedOrder(created);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LayoutShell>
      <View style={styles.outer}>
        <View
          style={[
            styles.inner,
            {
              paddingHorizontal: horizontalPadding,
              maxWidth: MAX_CONTENT_WIDTH + horizontalPadding * 2,
            },
          ]}
        >
          <Text style={styles.eyebrow}>CHECKOUT</Text>
          <Text style={[styles.heading, isMobile && styles.headingMobile]}>
            {placedOrder ? 'Thank you for your ritual.' : 'Complete your order.'}
          </Text>

          {placedOrder ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>
                Order {placedOrder.orderNumber} confirmed
              </Text>
              <Text style={styles.cardBody}>
                {firebaseReady
                  ? `Saved to Firestore for ${placedOrder.customerEmail}. We’ve recorded ${placedOrder.items.reduce(
                      (sum, i) => sum + i.quantity,
                      0
                    )} item(s) totaling $${placedOrder.totalBeforeTax}.`
                  : `Order recorded locally in preview mode for ${placedOrder.customerEmail}. Connect Firebase in .env to persist orders in Firestore.`}
              </Text>

              <View style={styles.confirmActions}>
                <Pressable
                  onPress={() => router.push('/shop')}
                  style={(state) => [
                    styles.primaryBtn,
                    isHovered(state) && { backgroundColor: COLORS.burgundyDark },
                  ]}
                >
                  <Text style={styles.primaryBtnText}>Return to collection</Text>
                  <Text style={styles.primaryBtnArrow}>↗</Text>
                </Pressable>

                {user && (
                  <Pressable
                    onPress={() => router.push('/account')}
                    style={styles.secondaryLink}
                  >
                    <Text style={styles.secondaryLinkText}>View order history  ↗</Text>
                  </Pressable>
                )}
              </View>
            </View>
          ) : (
            <View style={[styles.split, isMobile && styles.splitMobile]}>
              <View style={styles.formCol}>
                <Text style={styles.label}>Full name</Text>
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Your full name"
                  placeholderTextColor={COLORS.inkSubtle}
                  style={styles.input}
                />

                <Text style={styles.label}>Contact email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={COLORS.inkSubtle}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />

                <Text style={styles.label}>Shipping address</Text>
                <TextInput
                  value={address}
                  onChangeText={setAddress}
                  placeholder="Street, city, postal code"
                  placeholderTextColor={COLORS.inkSubtle}
                  style={styles.input}
                />

                <Text style={styles.previewNotice}>
                  {firebaseReady
                    ? 'Orders are saved directly to Firebase Firestore. Connect a payment gateway (e.g. Stripe) when ready to charge cards.'
                    : 'Preview mode: add your Firebase keys to .env to persist orders in Firestore.'}
                </Text>

                <Pressable
                  onPress={handlePlaceOrder}
                  disabled={items.length === 0 || submitting}
                  style={(state) => [
                    styles.primaryBtn,
                    (items.length === 0 || submitting) && { opacity: 0.5 },
                    isHovered(state) && { backgroundColor: COLORS.burgundyDark },
                  ]}
                >
                  <Text style={styles.primaryBtnText}>
                    {submitting
                      ? 'Saving order...'
                      : `Place order — $${totalBeforeTax}`}
                  </Text>
                  <Text style={styles.primaryBtnArrow}>↗</Text>
                </Pressable>
              </View>

              <View style={styles.summaryCol}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Summary ({totalItems} items)</Text>
                  <View style={styles.row}>
                    <Text style={styles.rowLabel}>Subtotal</Text>
                    <Text style={styles.rowVal}>${subtotal}</Text>
                  </View>
                  {discount > 0 && (
                    <View style={styles.row}>
                      <Text style={styles.rowLabel}>Discount</Text>
                      <Text style={styles.rowVal}>−${discount}</Text>
                    </View>
                  )}
                  <View style={styles.row}>
                    <Text style={styles.rowLabel}>Shipping</Text>
                    <Text style={styles.rowVal}>
                      {shippingCost === 0 ? 'Complimentary' : `$${shippingCost}`}
                    </Text>
                  </View>
                  <View style={styles.row}>
                    <Text style={styles.rowLabel}>Gift wrapping</Text>
                    <Text style={styles.rowVal}>
                      {giftWrap ? 'Complimentary' : 'None'}
                    </Text>
                  </View>
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total before tax</Text>
                    <Text style={styles.totalVal}>${totalBeforeTax}</Text>
                  </View>
                </View>
              </View>
            </View>
          )}
        </View>
      </View>
    </LayoutShell>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: '100%',
    backgroundColor: COLORS.bg,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    paddingTop: 48,
    paddingBottom: 84,
  },
  eyebrow: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.4,
    color: COLORS.inkSubtle,
    marginBottom: 12,
  },
  heading: {
    fontFamily: FONTS.serif,
    fontSize: 44,
    color: COLORS.burgundy,
    marginBottom: 32,
  },
  headingMobile: {
    fontSize: 34,
  },
  split: {
    flexDirection: 'row',
    gap: 56,
  },
  splitMobile: {
    flexDirection: 'column',
  },
  formCol: {
    flex: 1.2,
  },
  summaryCol: {
    flex: 1,
  },
  label: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.ink,
    marginBottom: 8,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 14,
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.ink,
    marginBottom: 20,
    outlineStyle: 'none' as any,
  },
  previewNotice: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.inkMuted,
    marginBottom: 22,
  },
  card: {
    backgroundColor: COLORS.surfaceSand,
    padding: 28,
  },
  cardTitle: {
    fontFamily: FONTS.serif,
    fontSize: 28,
    color: COLORS.burgundy,
    marginBottom: 16,
  },
  cardBody: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    lineHeight: 21,
    color: COLORS.inkMuted,
    marginBottom: 24,
  },
  confirmActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 20,
  },
  secondaryLink: {
    paddingVertical: 10,
  },
  secondaryLinkText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.burgundy,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  rowLabel: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.inkMuted,
  },
  rowVal: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  totalRow: {
    marginTop: 12,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#DFD5CA',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  totalLabel: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.ink,
  },
  totalVal: {
    fontFamily: FONTS.serif,
    fontSize: 28,
    color: COLORS.burgundy,
  },
  primaryBtn: {
    backgroundColor: COLORS.burgundy,
    height: 48,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minWidth: 240,
    maxWidth: 320,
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
});
