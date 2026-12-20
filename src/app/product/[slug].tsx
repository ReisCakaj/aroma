import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { COLORS, FONTS, isHovered, MAX_CONTENT_WIDTH, useResponsiveLayout } from '@/constants/theme';
import { Product } from '@/data/catalog';
import { LayoutShell } from '@/components/LayoutShell';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

export default function ProductDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { products, getProductBySlug } = useStore();
  const product = getProductBySlug(String(slug ?? '')) ?? products[0];

  return <ProductDetailContent key={product.id} product={product} />;
}

function ProductDetailContent({ product }: { product: Product }) {
  const router = useRouter();
  const { products, addItem } = useStore();
  const { isMobile, isTablet, horizontalPadding } = useResponsiveLayout();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
  const [quantity, setQuantity] = useState(1);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const linePrice = activeVariant.price * quantity;

  const companions = products.filter((p) => p.id !== product.id).slice(0, 4);
  const useTwoColCompanions = isMobile || isTablet;
  const companionRows = useTwoColCompanions
    ? [companions.slice(0, 2), companions.slice(2, 4)]
    : [companions];

  return (
    <LayoutShell>
      {/* Top Product Section */}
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
          {/* Back to Main Page + Breadcrumb */}
          <View style={styles.topNavRow}>
            <Pressable
              onPress={() => router.push('/')}
              style={(state) => [
                styles.backBtn,
                isHovered(state) && { opacity: 0.72 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Back to main page"
            >
              <Text style={styles.backBtnArrow}>←</Text>
              <Text style={styles.backBtnText}>Back to main page</Text>
            </Pressable>

            <View style={styles.breadcrumbRow}>
              <Pressable onPress={() => router.push('/')}>
                <Text style={styles.breadcrumbText}>HOME</Text>
              </Pressable>
              <Text style={styles.breadcrumbText}> / </Text>
              <Pressable
                onPress={() =>
                  router.push(
                    product.category === 'Makeup'
                      ? '/makeup'
                      : product.category === 'Skincare'
                      ? '/skincare'
                      : '/fragrance'
                  )
                }
              >
                <Text style={styles.breadcrumbText}>{product.category.toUpperCase()}</Text>
              </Pressable>
              <Text style={styles.breadcrumbText}> / </Text>
              <Text style={styles.breadcrumbText}>{product.name.toUpperCase()}</Text>
            </View>
          </View>

          <View style={[styles.pdpSplit, isMobile && styles.pdpSplitMobile]}>
            {/* Left Gallery */}
            <View style={styles.galleryCol}>
              <View style={styles.mainImageFrame}>
                <Image
                  source={product.gallery[activeImageIdx] ?? product.image}
                  style={styles.coverImage}
                  resizeMode="cover"
                />
              </View>

              {product.gallery.length > 1 && (
                <View style={styles.thumbRow}>
                  {product.gallery.map((img, idx) => {
                    const active = idx === activeImageIdx;
                    return (
                      <Pressable
                        key={idx}
                        onPress={() => setActiveImageIdx(idx)}
                        style={[styles.thumbFrame, active && styles.thumbFrameActive]}
                      >
                        <Image source={img} style={styles.coverImage} resizeMode="cover" />
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Right Info */}
            <View style={styles.infoCol}>
              <Text style={styles.eyebrow}>{product.eyebrow}</Text>
              <Text style={[styles.title, isMobile && styles.titleMobile]}>
                {product.name}
              </Text>

              <View style={styles.ratingRow}>
                <Text style={styles.stars}>★★★★★</Text>
                <Text style={styles.ratingMeta}>
                  {product.rating.toFixed(1)} · {product.reviewCount} reviews
                </Text>
              </View>

              <Text style={styles.description}>{product.description}</Text>

              <Text style={styles.price}>${activeVariant.price}</Text>

              <Text style={styles.sizeLabel}>
                OPTION · {activeVariant.label.split(' · ')[0].toUpperCase()}
              </Text>

              <View style={styles.variantsRow}>
                {product.variants.map((v) => {
                  const active = v.id === activeVariant.id;
                  return (
                    <Pressable
                      key={v.id}
                      onPress={() => setSelectedVariantId(v.id)}
                      style={[styles.variantBtn, active && styles.variantBtnActive]}
                    >
                      <Text
                        style={[
                          styles.variantText,
                          active && styles.variantTextActive,
                        ]}
                      >
                        {v.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Quantity + Add to bag */}
              <View style={styles.purchaseRow}>
                <View style={styles.qtyBox}>
                  <Pressable
                    onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                    style={styles.qtyStep}
                  >
                    <Text style={styles.qtyStepText}>−</Text>
                  </Pressable>
                  <Text style={styles.qtyValue}>{quantity}</Text>
                  <Pressable
                    onPress={() => setQuantity((q) => q + 1)}
                    style={styles.qtyStep}
                  >
                    <Text style={styles.qtyStepText}>+</Text>
                  </Pressable>
                </View>

                <Pressable
                  onPress={() => addItem(product, activeVariant.id, quantity)}
                  style={(state) => [
                    styles.addBtn,
                    isHovered(state) && { backgroundColor: COLORS.burgundyDark },
                  ]}
                >
                  <Text style={styles.addBtnText}>Add to bag — ${linePrice}</Text>
                  <Text style={styles.addBtnArrow}>↗</Text>
                </Pressable>
              </View>

              <Text style={styles.stockNote}>
                {linePrice >= 75
                  ? 'In stock · Complimentary shipping on this order'
                  : 'In stock · Complimentary shipping on orders $75+'}
              </Text>

              {/* Details Accordion / Specs */}
              <View style={styles.detailsList}>
                {product.details.map((row) => (
                  <View key={row.label} style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{row.label}</Text>
                    <Text style={styles.detailValue}>{row.value}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Editorial Scent / Formula Band */}
      <View style={styles.notesOuter}>
        <View
          style={[
            styles.notesInner,
            isMobile && styles.notesInnerMobile,
            {
              paddingHorizontal: horizontalPadding,
              maxWidth: MAX_CONTENT_WIDTH + horizontalPadding * 2,
            },
          ]}
        >
          <View style={styles.notesLead}>
            <Text style={styles.eyebrow}>{product.editorialEyebrow}</Text>
            <Text style={styles.notesTitle}>{product.editorialTitle}</Text>
          </View>

          <View style={[styles.notesCols, isMobile && styles.notesColsMobile]}>
            {product.notes.map((note) => (
              <View key={note.number} style={styles.noteCol}>
                <Text style={styles.noteNumber}>{note.number}</Text>
                <Text style={styles.noteDesc}>{note.description}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Companions */}
      <View style={styles.outer}>
        <View
          style={[
            styles.companionsInner,
            {
              paddingHorizontal: horizontalPadding,
              maxWidth: MAX_CONTENT_WIDTH + horizontalPadding * 2,
            },
          ]}
        >
          <Text style={styles.companionsTitle}>A few lovely companions.</Text>
          <View style={styles.companionsGrid}>
            {companionRows.map((row, rIdx) => (
              <View key={rIdx} style={styles.companionsRow}>
                {row.map((item) => (
                  <View key={item.id} style={styles.companionCol}>
                    <ProductCard product={item} />
                  </View>
                ))}
              </View>
            ))}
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
    paddingTop: 32,
    paddingBottom: 72,
  },
  topNavRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 28,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingRight: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.burgundy,
  },
  backBtnArrow: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.burgundy,
  },
  backBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.burgundy,
    letterSpacing: 0.2,
  },
  breadcrumbRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  breadcrumbText: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.3,
    color: COLORS.inkSubtle,
  },
  pdpSplit: {
    flexDirection: 'row',
    gap: 56,
    alignItems: 'flex-start',
  },
  pdpSplitMobile: {
    flexDirection: 'column',
    gap: 32,
  },
  galleryCol: {
    flex: 1,
    width: '100%',
  },
  mainImageFrame: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: COLORS.surfacePhoto,
    overflow: 'hidden',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  thumbRow: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 14,
  },
  thumbFrame: {
    width: 96,
    height: 96,
    backgroundColor: COLORS.surfacePhoto,
    borderWidth: 1,
    borderColor: 'transparent',
    overflow: 'hidden',
    opacity: 0.72,
  },
  thumbFrameActive: {
    borderColor: COLORS.burgundy,
    opacity: 1,
  },
  infoCol: {
    flex: 1,
    width: '100%',
    paddingTop: 8,
  },
  eyebrow: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.4,
    color: COLORS.inkSubtle,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: FONTS.serif,
    fontSize: 44,
    lineHeight: 48,
    color: COLORS.burgundy,
    marginBottom: 14,
  },
  titleMobile: {
    fontSize: 36,
    lineHeight: 40,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  stars: {
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.ink,
  },
  ratingMeta: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.inkMuted,
  },
  description: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    lineHeight: 22,
    color: COLORS.inkMuted,
    marginBottom: 24,
    maxWidth: 500,
  },
  price: {
    fontFamily: FONTS.serif,
    fontSize: 28,
    color: COLORS.ink,
    marginBottom: 22,
  },
  sizeLabel: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.3,
    color: COLORS.inkSubtle,
    marginBottom: 10,
  },
  variantsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  variantBtn: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  variantBtnActive: {
    borderColor: COLORS.burgundy,
  },
  variantText: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.inkMuted,
  },
  variantTextActive: {
    color: COLORS.ink,
    fontFamily: FONTS.sansMedium,
  },
  purchaseRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  qtyBox: {
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyStep: {
    width: 36,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyStepText: {
    fontFamily: FONTS.sans,
    fontSize: 15,
    color: COLORS.ink,
  },
  qtyValue: {
    width: 28,
    textAlign: 'center',
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  addBtn: {
    flex: 1,
    height: 48,
    backgroundColor: COLORS.burgundy,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
  },
  addBtnText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.white,
  },
  addBtnArrow: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.white,
  },
  stockNote: {
    fontFamily: FONTS.sans,
    fontSize: 11,
    color: COLORS.inkSubtle,
    marginBottom: 28,
  },
  detailsList: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  detailRow: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  detailLabel: {
    fontFamily: FONTS.serif,
    fontSize: 18,
    color: COLORS.ink,
    marginBottom: 4,
  },
  detailValue: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.inkMuted,
  },
  notesOuter: {
    width: '100%',
    backgroundColor: COLORS.surfaceSand,
    alignItems: 'center',
  },
  notesInner: {
    width: '100%',
    paddingVertical: 56,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 40,
  },
  notesInnerMobile: {
    flexDirection: 'column',
    gap: 32,
  },
  notesLead: {
    flex: 1,
  },
  notesTitle: {
    fontFamily: FONTS.serif,
    fontSize: 36,
    lineHeight: 40,
    color: COLORS.burgundy,
  },
  notesCols: {
    flex: 2.2,
    flexDirection: 'row',
    gap: 32,
  },
  notesColsMobile: {
    flexDirection: 'column',
    gap: 20,
  },
  noteCol: {
    flex: 1,
  },
  noteNumber: {
    fontFamily: FONTS.sans,
    fontSize: 10.5,
    letterSpacing: 1.1,
    color: COLORS.burgundy,
    marginBottom: 8,
  },
  noteDesc: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    lineHeight: 19,
    color: COLORS.inkMuted,
  },
  companionsInner: {
    width: '100%',
    paddingTop: 64,
    paddingBottom: 76,
  },
  companionsTitle: {
    fontFamily: FONTS.serif,
    fontSize: 36,
    color: COLORS.ink,
    marginBottom: 28,
  },
  companionsGrid: {
    gap: 28,
  },
  companionsRow: {
    flexDirection: 'row',
    gap: 24,
  },
  companionCol: {
    flex: 1,
    minWidth: 0,
  },
});
