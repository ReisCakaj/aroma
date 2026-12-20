import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Href, useRouter } from 'expo-router';
import { COLORS, FONTS, isHovered, MAX_CONTENT_WIDTH, useResponsiveLayout } from '@/constants/theme';
import { IMAGES, MOST_LOVED_SLUGS } from '@/data/catalog';
import { LayoutShell } from '@/components/LayoutShell';
import { ProductCard } from '@/components/ProductCard';
import { TrustStrip } from '@/components/TrustStrip';
import { useStore } from '@/context/StoreContext';

const RITUAL_CATEGORIES: {
  number: string;
  title: string;
  subtitle: string;
  image: typeof IMAGES.catMakeup;
  href: Href;
}[] = [
  {
    number: '01',
    title: 'Makeup',
    subtitle: 'A little color. A lot of you.',
    image: IMAGES.catMakeup,
    href: '/makeup',
  },
  {
    number: '02',
    title: 'Skincare',
    subtitle: 'Make room for your glow.',
    image: IMAGES.catSkincare,
    href: '/skincare',
  },
  {
    number: '03',
    title: 'Fragrance',
    subtitle: 'Leave a little of yourself.',
    image: IMAGES.catFragrance,
    href: '/fragrance',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { products } = useStore();
  const { isMobile, isTablet, horizontalPadding } = useResponsiveLayout();

  const mostLovedProducts = MOST_LOVED_SLUGS.map((slug) =>
    products.find((p) => p.slug === slug)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const useTwoColCards = isMobile || isTablet;
  const cardRows = useTwoColCards
    ? [mostLovedProducts.slice(0, 2), mostLovedProducts.slice(2, 4)]
    : [mostLovedProducts];

  return (
    <LayoutShell>
      {/* Hero 50/50 Split */}
      <View style={[styles.heroSplit, isMobile && styles.heroSplitMobile]}>
        <View
          style={[
            styles.heroLeft,
            {
              paddingLeft: horizontalPadding,
              paddingRight: isMobile ? horizontalPadding : 48,
            },
          ]}
        >
          <Text style={styles.heroEyebrow}>THE ART OF EVERYDAY BEAUTY</Text>
          <Text style={[styles.heroTitle, isMobile && styles.heroTitleMobile]}>
            {'A little ritual.\nA lasting feeling.'}
          </Text>
          <Text style={styles.heroSubtitle}>
            {'Discover thoughtful beauty and unforgettable scents.\nFor the everyday. For the extraordinary. For you.'}
          </Text>

          <Pressable
            onPress={() => router.push('/shop')}
            style={(state) => [
              styles.heroButton,
              isHovered(state) && { backgroundColor: COLORS.burgundyDark },
            ]}
          >
            <Text style={styles.heroButtonText}>Explore the collection</Text>
            <Text style={styles.heroButtonArrow}>↗</Text>
          </Pressable>

          <Text style={styles.heroMicro}>BEAUTY, CHOSEN WITH INTENTION.</Text>
        </View>

        <View style={[styles.heroRight, isMobile && styles.heroRightMobile]}>
          <Image source={IMAGES.heroHome} style={styles.coverImage} resizeMode="cover" />
        </View>
      </View>

      {/* 3-Column Editorial Value Strip */}
      <View style={styles.valueStripOuter}>
        <View
          style={[
            styles.valueStripInner,
            isMobile && styles.valueStripMobile,
            {
              paddingHorizontal: horizontalPadding,
              maxWidth: MAX_CONTENT_WIDTH + horizontalPadding * 2,
            },
          ]}
        >
          <Text style={styles.valueText}>Considered ingredients.</Text>
          <Text style={styles.valueText}>Extraordinary formulas.</Text>
          <Text style={styles.valueText}>Your kind of beautiful.</Text>
        </View>
      </View>

      {/* The Most-Loved List */}
      <View style={styles.sectionOuter}>
        <View
          style={[
            styles.sectionInner,
            {
              paddingHorizontal: horizontalPadding,
              maxWidth: MAX_CONTENT_WIDTH + horizontalPadding * 2,
            },
          ]}
        >
          <Text style={styles.sectionEyebrow}>THE MOST-LOVED LIST</Text>
          <View style={[styles.sectionHeaderRow, isMobile && styles.sectionHeaderRowMobile]}>
            <Text style={[styles.sectionTitle, isMobile && styles.sectionTitleMobile]}>
              Good things, on repeat.
            </Text>
            <Pressable
              onPress={() => router.push('/shop')}
              style={(state) => [
                styles.inlineLink,
                isHovered(state) && { opacity: 0.7 },
              ]}
            >
              <Text style={styles.inlineLinkText}>Shop bestsellers  ↗</Text>
            </Pressable>
          </View>

          <View style={styles.cardsGrid}>
            {cardRows.map((row, rIdx) => (
              <View key={rIdx} style={styles.cardsRow}>
                {row.map((product) => (
                  <View key={product.id} style={styles.cardCol}>
                    <ProductCard
                      product={product}
                      badgeText={product.homeBadge ?? product.badge}
                    />
                  </View>
                ))}
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Find your everyday ritual */}
      <View style={styles.ritualOuter}>
        <View
          style={[
            styles.ritualInner,
            {
              paddingHorizontal: horizontalPadding,
              maxWidth: MAX_CONTENT_WIDTH + horizontalPadding * 2,
            },
          ]}
        >
          <View style={[styles.sectionHeaderRow, isMobile && styles.sectionHeaderRowMobile]}>
            <Text style={[styles.sectionTitle, isMobile && styles.sectionTitleMobile]}>
              Find your everyday ritual.
            </Text>
            <Text style={styles.ritualCaption}>A world of beauty, made personal.</Text>
          </View>

          <View style={[styles.ritualGrid, isMobile && styles.ritualGridMobile]}>
            {RITUAL_CATEGORIES.map((cat) => (
              <Pressable
                key={cat.number}
                onPress={() => router.push(cat.href)}
                style={(state) => [
                  styles.ritualCard,
                  isHovered(state) && { opacity: 0.92 },
                ]}
              >
                <View style={styles.ritualImageWrap}>
                  <Image
                    source={cat.image}
                    style={styles.coverImage}
                    resizeMode="cover"
                  />
                </View>
                <View style={styles.ritualMeta}>
                  <View style={styles.ritualTitleGroup}>
                    <Text style={styles.ritualNumber}>{cat.number}</Text>
                    <Text style={styles.ritualTitle}>{cat.title}</Text>
                  </View>
                  <Text style={styles.ritualArrow}>↗</Text>
                </View>
                <Text style={styles.ritualSub}>{cat.subtitle}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      {/* Featured Scent Split Banner */}
      <View style={[styles.featureSplit, isMobile && styles.featureSplitMobile]}>
        <View style={[styles.featureLeft, isMobile && styles.featureLeftMobile]}>
          <Image
            source={IMAGES.santalMoody}
            style={styles.coverImage}
            resizeMode="cover"
          />
        </View>

        <View
          style={[
            styles.featureRight,
            {
              paddingHorizontal: isMobile ? horizontalPadding : 64,
            },
          ]}
        >
          <Text style={styles.featureEyebrow}>SCENT, WITH A STORY</Text>
          <Text style={[styles.featureTitle, isMobile && styles.featureTitleMobile]}>
            {'Some things\nstay with you.'}
          </Text>
          <Text style={styles.featureBody}>
            {'Sun-warmed sandalwood. A whisper of iris.\nMeet Santal No. 04 — an intimate fragrance that\nfeels like you, only a little more unforgettable.'}
          </Text>

          <Pressable
            onPress={() => router.push('/product/santal-no-04')}
            style={(state) => [
              styles.featureButton,
              isHovered(state) && { opacity: 0.92 },
            ]}
          >
            <Text style={styles.featureButtonText}>Find your signature scent</Text>
            <Text style={styles.featureButtonArrow}>↗</Text>
          </Pressable>
        </View>
      </View>

      {/* 3-Column Trust Strip */}
      <TrustStrip />
    </LayoutShell>
  );
}

const styles = StyleSheet.create({
  coverImage: {
    width: '100%',
    height: '100%',
  },
  heroSplit: {
    width: '100%',
    minHeight: 590,
    backgroundColor: COLORS.surfaceSandLight,
    flexDirection: 'row',
  },
  heroSplitMobile: {
    flexDirection: 'column',
  },
  heroLeft: {
    flex: 0.9,
    justifyContent: 'center',
    paddingVertical: 64,
  },
  heroEyebrow: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.inkSubtle,
    marginBottom: 22,
  },
  heroTitle: {
    fontFamily: FONTS.serif,
    fontSize: 60,
    lineHeight: 66,
    color: COLORS.burgundy,
    marginBottom: 22,
  },
  heroTitleMobile: {
    fontSize: 42,
    lineHeight: 46,
  },
  heroSubtitle: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    lineHeight: 22,
    color: COLORS.inkMuted,
    marginBottom: 32,
  },
  heroButton: {
    backgroundColor: COLORS.burgundy,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    height: 46,
    width: 228,
    marginBottom: 24,
  },
  heroButtonText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.white,
  },
  heroButtonArrow: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.white,
  },
  heroMicro: {
    fontFamily: FONTS.sans,
    fontSize: 9.5,
    letterSpacing: 1.4,
    color: COLORS.inkSubtle,
  },
  heroRight: {
    flex: 1.1,
    minHeight: 590,
  },
  heroRightMobile: {
    minHeight: 340,
    height: 340,
  },
  valueStripOuter: {
    width: '100%',
    backgroundColor: COLORS.bg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    alignItems: 'center',
  },
  valueStripInner: {
    width: '100%',
    paddingVertical: 44,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 64,
  },
  valueStripMobile: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 28,
  },
  valueText: {
    fontFamily: FONTS.serif,
    fontSize: 19,
    color: COLORS.inkMuted,
  },
  sectionOuter: {
    width: '100%',
    backgroundColor: COLORS.bg,
    alignItems: 'center',
  },
  sectionInner: {
    width: '100%',
    paddingTop: 64,
    paddingBottom: 76,
  },
  sectionEyebrow: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.4,
    color: COLORS.inkSubtle,
    marginBottom: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 32,
    gap: 16,
  },
  sectionHeaderRowMobile: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 8,
  },
  sectionTitle: {
    fontFamily: FONTS.serif,
    fontSize: 38,
    lineHeight: 44,
    color: COLORS.ink,
  },
  sectionTitleMobile: {
    fontSize: 30,
    lineHeight: 36,
  },
  inlineLink: {
    paddingVertical: 4,
  },
  inlineLinkText: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.burgundy,
  },
  cardsGrid: {
    gap: 32,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 24,
  },
  cardCol: {
    flex: 1,
    minWidth: 0,
  },
  ritualOuter: {
    width: '100%',
    backgroundColor: COLORS.surfaceSand,
    alignItems: 'center',
  },
  ritualInner: {
    width: '100%',
    paddingTop: 72,
    paddingBottom: 72,
  },
  ritualCaption: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.inkSubtle,
  },
  ritualGrid: {
    flexDirection: 'row',
    gap: 24,
  },
  ritualGridMobile: {
    flexDirection: 'column',
    gap: 32,
  },
  ritualCard: {
    flex: 1,
  },
  ritualImageWrap: {
    width: '100%',
    aspectRatio: 1.24,
    backgroundColor: COLORS.surfacePhoto,
    overflow: 'hidden',
  },
  ritualMeta: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ritualTitleGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  ritualNumber: {
    fontFamily: FONTS.sans,
    fontSize: 10.5,
    color: COLORS.inkSubtle,
  },
  ritualTitle: {
    fontFamily: FONTS.serif,
    fontSize: 28,
    color: COLORS.ink,
  },
  ritualArrow: {
    fontFamily: FONTS.sans,
    fontSize: 14,
    color: COLORS.ink,
  },
  ritualSub: {
    marginTop: 4,
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.inkMuted,
  },
  featureSplit: {
    width: '100%',
    minHeight: 520,
    flexDirection: 'row',
    backgroundColor: COLORS.burgundy,
  },
  featureSplitMobile: {
    flexDirection: 'column',
  },
  featureLeft: {
    flex: 1,
    minHeight: 520,
  },
  featureLeftMobile: {
    minHeight: 320,
    height: 320,
  },
  featureRight: {
    flex: 1,
    backgroundColor: COLORS.burgundy,
    justifyContent: 'center',
    paddingVertical: 64,
  },
  featureEyebrow: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#D8C5C8',
    marginBottom: 20,
  },
  featureTitle: {
    fontFamily: FONTS.serif,
    fontSize: 52,
    lineHeight: 56,
    color: COLORS.white,
    marginBottom: 20,
  },
  featureTitleMobile: {
    fontSize: 38,
    lineHeight: 42,
  },
  featureBody: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    lineHeight: 22,
    color: '#EADFE1',
    marginBottom: 32,
  },
  featureButton: {
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    height: 46,
    width: 248,
  },
  featureButtonText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  featureButtonArrow: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.ink,
  },
});
