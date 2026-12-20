import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, FONTS, isHovered, MAX_CONTENT_WIDTH, useResponsiveLayout } from '@/constants/theme';
import { LayoutShell } from '@/components/LayoutShell';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

const UPSELL_SLUGS = [
  'dew-drop-serum',
  'soft-focus-blush',
  'the-discovery-set',
  'cloud-cream',
];

export default function ShoppingBagScreen() {
  const router = useRouter();
  const { isMobile, isTablet, horizontalPadding } = useResponsiveLayout();
  const {
    products,
    getProductBySlug,
    items,
    totalItems,
    subtotal,
    discount,
    shippingCost,
    totalBeforeTax,
    freeShippingThreshold,
    qualifiesFreeShipping,
    promoCode,
    promoError,
    giftWrap,
    setGiftWrap,
    updateQuantity,
    removeItem,
    applyPromoCode,
    removePromoCode,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');

  const upsells = UPSELL_SLUGS.map((slug) =>
    products.find((p) => p.slug === slug)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const useTwoColUpsells = isMobile || isTablet;
  const upsellRows = useTwoColUpsells
    ? [upsells.slice(0, 2), upsells.slice(2, 4)]
    : [upsells];

  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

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
          {/* Header Row */}
          <View style={styles.headerRow}>
            <Text style={[styles.heading, isMobile && styles.headingMobile]}>
              Your bag ({totalItems})
            </Text>
            <Pressable onPress={() => router.push('/shop')}>
              <Text style={styles.continueLink}>Continue shopping  ↗</Text>
            </Pressable>
          </View>

          {items.length === 0 ? (
            <View style={styles.emptyBag}>
              <Text style={styles.emptyTitle}>Your bag is feeling a little light.</Text>
              <Text style={styles.emptySub}>
                Explore our signature scents, skincare, and everyday color to begin your ritual.
              </Text>
              <Pressable
                onPress={() => router.push('/shop')}
                style={styles.checkoutBtn}
              >
                <Text style={styles.checkoutBtnText}>Explore the collection</Text>
                <Text style={styles.checkoutBtnArrow}>↗</Text>
              </Pressable>
            </View>
          ) : (
            <View style={[styles.bagSplit, isMobile && styles.bagSplitMobile]}>
              {/* Left Line Items */}
              <View style={styles.itemsCol}>
                <View style={styles.shippingBanner}>
                  <Text style={styles.shippingTitle}>A little luxury, on us.</Text>
                  <Text style={styles.shippingSub}>
                    {qualifiesFreeShipping
                      ? 'Your order qualifies for complimentary shipping.'
                      : `Add $${remainingForFreeShipping} more for complimentary shipping.`}
                  </Text>
                </View>

                {items.map((item) => {
                  const product = getProductBySlug(item.slug);
                  if (!product) return null;
                  const lineTotal = item.price * item.quantity;

                  return (
                    <View
                      key={`${item.productId}-${item.variantId}`}
                      style={styles.lineItem}
                    >
                      <Pressable
                        onPress={() => router.push(`/product/${product.slug}`)}
                        style={styles.itemThumbWrap}
                      >
                        <Image
                          source={product.image}
                          style={styles.coverImage}
                          resizeMode="cover"
                        />
                      </Pressable>

                      <View style={styles.itemBody}>
                        <View style={styles.itemTopRow}>
                          <Pressable
                            onPress={() => router.push(`/product/${product.slug}`)}
                          >
                            <Text style={styles.itemTitle}>{product.name}</Text>
                          </Pressable>
                          <Text style={styles.itemPrice}>${lineTotal}</Text>
                        </View>

                        <Text style={styles.itemMeta}>
                          {product.subtitle}
                          {item.variantLabel ? ` · ${item.variantLabel.split(' · ')[0]}` : ''}
                        </Text>

                        <View style={styles.itemActions}>
                          <View style={styles.qtyBox}>
                            <Pressable
                              onPress={() =>
                                updateQuantity(
                                  item.productId,
                                  item.variantId,
                                  item.quantity - 1
                                )
                              }
                              style={styles.qtyStep}
                            >
                              <Text style={styles.qtyStepText}>−</Text>
                            </Pressable>
                            <Text style={styles.qtyVal}>{item.quantity}</Text>
                            <Pressable
                              onPress={() =>
                                updateQuantity(
                                  item.productId,
                                  item.variantId,
                                  item.quantity + 1
                                )
                              }
                              style={styles.qtyStep}
                            >
                              <Text style={styles.qtyStepText}>+</Text>
                            </Pressable>
                          </View>

                          <Pressable
                            onPress={() => removeItem(item.productId, item.variantId)}
                          >
                            <Text style={styles.removeLink}>Remove</Text>
                          </Pressable>
                        </View>

                        <Text style={styles.itemStock}>
                          In stock · Ready for your ritual
                        </Text>
                      </View>
                    </View>
                  );
                })}

                {/* Gift wrap note */}
                <Pressable
                  onPress={() => setGiftWrap(!giftWrap)}
                  style={styles.giftBox}
                >
                  <View style={styles.giftTextCol}>
                    <Text style={styles.giftTitle}>A thoughtful little gift?</Text>
                    <Text style={styles.giftSub}>
                      {giftWrap
                        ? 'Complimentary gift wrapping added to your order.'
                        : 'Complimentary gift wrapping available at checkout.'}
                    </Text>
                  </View>
                  <View style={[styles.giftToggle, giftWrap && styles.giftToggleActive]}>
                    <Text
                      style={[
                        styles.giftToggleText,
                        giftWrap && styles.giftToggleTextActive,
                      ]}
                    >
                      {giftWrap ? 'Added ✓' : 'Add'}
                    </Text>
                  </View>
                </Pressable>
              </View>

              {/* Right Summary Card */}
              <View style={styles.summaryCol}>
                <View style={styles.summaryCard}>
                  <Text style={styles.summaryTitle}>Order summary</Text>

                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Subtotal</Text>
                    <Text style={styles.summaryVal}>${subtotal}</Text>
                  </View>

                  {discount > 0 && (
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>
                        Promo ({promoCode})
                      </Text>
                      <Text style={styles.summaryVal}>−${discount}</Text>
                    </View>
                  )}

                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Shipping</Text>
                    <Text style={styles.summaryVal}>
                      {shippingCost === 0 ? 'Complimentary' : `$${shippingCost}`}
                    </Text>
                  </View>

                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Estimated tax</Text>
                    <Text style={styles.summaryValMuted}>Calculated at checkout</Text>
                  </View>

                  {/* Promo Input */}
                  <View style={styles.promoBox}>
                    <TextInput
                      value={promoInput}
                      onChangeText={setPromoInput}
                      placeholder="Promo code"
                      placeholderTextColor={COLORS.inkSubtle}
                      autoCapitalize="characters"
                      style={styles.promoInput}
                    />
                    {promoCode ? (
                      <Pressable onPress={removePromoCode}>
                        <Text style={styles.applyText}>Remove</Text>
                      </Pressable>
                    ) : (
                      <Pressable
                        onPress={() => {
                          if (applyPromoCode(promoInput)) setPromoInput('');
                        }}
                      >
                        <Text style={styles.applyText}>Apply</Text>
                      </Pressable>
                    )}
                  </View>

                  {promoError ? (
                    <Text style={styles.promoError}>{promoError}</Text>
                  ) : null}

                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total before tax</Text>
                    <Text style={styles.totalVal}>${totalBeforeTax}</Text>
                  </View>

                  <Pressable
                    onPress={() => router.push('/checkout')}
                    style={(state) => [
                      styles.checkoutBtn,
                      isHovered(state) && { backgroundColor: COLORS.burgundyDark },
                    ]}
                  >
                    <Text style={styles.checkoutBtnText}>Continue to checkout</Text>
                    <Text style={styles.checkoutBtnArrow}>↗</Text>
                  </Pressable>

                  <Text style={styles.secureNote}>
                    Secure checkout · Taxes calculated at checkout
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Upsells */}
          <View style={styles.upsellSection}>
            <Text style={styles.upsellTitle}>One more lovely thing?</Text>
            <View style={styles.upsellGrid}>
              {upsellRows.map((row, rIdx) => (
                <View key={rIdx} style={styles.upsellRow}>
                  {row.map((product) => (
                    <View key={product.id} style={styles.upsellCol}>
                      <ProductCard product={product} />
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </View>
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
    paddingBottom: 76,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 32,
  },
  heading: {
    fontFamily: FONTS.serif,
    fontSize: 44,
    color: COLORS.burgundy,
  },
  headingMobile: {
    fontSize: 34,
  },
  continueLink: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.ink,
  },
  emptyBag: {
    backgroundColor: COLORS.surfaceSandLight,
    padding: 44,
    alignItems: 'flex-start',
    marginBottom: 56,
  },
  emptyTitle: {
    fontFamily: FONTS.serif,
    fontSize: 30,
    color: COLORS.burgundy,
    marginBottom: 8,
  },
  emptySub: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    color: COLORS.inkMuted,
    marginBottom: 24,
  },
  bagSplit: {
    flexDirection: 'row',
    gap: 56,
    alignItems: 'flex-start',
    marginBottom: 64,
  },
  bagSplitMobile: {
    flexDirection: 'column',
    gap: 36,
  },
  itemsCol: {
    flex: 1.45,
    width: '100%',
  },
  shippingBanner: {
    backgroundColor: COLORS.surfaceSandLight,
    paddingHorizontal: 22,
    paddingVertical: 18,
    marginBottom: 8,
  },
  shippingTitle: {
    fontFamily: FONTS.serif,
    fontSize: 22,
    color: COLORS.burgundy,
    marginBottom: 2,
  },
  shippingSub: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.inkMuted,
  },
  lineItem: {
    flexDirection: 'row',
    gap: 20,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  itemThumbWrap: {
    width: 110,
    height: 110,
    backgroundColor: COLORS.surfacePhoto,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  itemBody: {
    flex: 1,
  },
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  itemTitle: {
    fontFamily: FONTS.serif,
    fontSize: 23,
    color: COLORS.ink,
  },
  itemPrice: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    color: COLORS.ink,
  },
  itemMeta: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.inkMuted,
    marginBottom: 14,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    marginBottom: 12,
  },
  qtyBox: {
    height: 36,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyStep: {
    width: 30,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyStepText: {
    fontFamily: FONTS.sans,
    fontSize: 14,
    color: COLORS.ink,
  },
  qtyVal: {
    width: 24,
    textAlign: 'center',
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.ink,
  },
  removeLink: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.inkMuted,
    textDecorationLine: 'underline',
  },
  itemStock: {
    fontFamily: FONTS.sans,
    fontSize: 10.5,
    color: COLORS.inkSubtle,
  },
  giftBox: {
    paddingTop: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
  },
  giftTextCol: {
    flex: 1,
  },
  giftTitle: {
    fontFamily: FONTS.serif,
    fontSize: 21,
    color: COLORS.burgundy,
    marginBottom: 2,
  },
  giftSub: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.inkMuted,
  },
  giftToggle: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  giftToggleActive: {
    borderColor: COLORS.burgundy,
    backgroundColor: COLORS.burgundy,
  },
  giftToggleText: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.ink,
  },
  giftToggleTextActive: {
    color: COLORS.white,
  },
  summaryCol: {
    flex: 1,
    width: '100%',
    maxWidth: 440,
  },
  summaryCard: {
    backgroundColor: COLORS.surfaceSand,
    padding: 28,
  },
  summaryTitle: {
    fontFamily: FONTS.serif,
    fontSize: 28,
    color: COLORS.burgundy,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.inkMuted,
  },
  summaryVal: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  summaryValMuted: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.inkMuted,
  },
  promoBox: {
    marginTop: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.bg,
    height: 44,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  promoInput: {
    flex: 1,
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.ink,
    outlineStyle: 'none' as any,
  },
  applyText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.ink,
  },
  promoError: {
    fontFamily: FONTS.sans,
    fontSize: 11,
    color: COLORS.burgundy,
    marginBottom: 8,
  },
  totalRow: {
    marginTop: 14,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#DFD5CA',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 20,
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
  checkoutBtn: {
    backgroundColor: COLORS.burgundy,
    height: 48,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minWidth: 240,
  },
  checkoutBtnText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.white,
  },
  checkoutBtnArrow: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.white,
  },
  secureNote: {
    marginTop: 12,
    fontFamily: FONTS.sans,
    fontSize: 10.5,
    color: COLORS.inkSubtle,
  },
  upsellSection: {
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  upsellTitle: {
    fontFamily: FONTS.serif,
    fontSize: 36,
    color: COLORS.ink,
    marginBottom: 28,
  },
  upsellGrid: {
    gap: 28,
  },
  upsellRow: {
    flexDirection: 'row',
    gap: 24,
  },
  upsellCol: {
    flex: 1,
    minWidth: 0,
  },
});
