import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, FONTS, isHovered, MAX_CONTENT_WIDTH, useResponsiveLayout } from '@/constants/theme';
import { IMAGES } from '@/data/catalog';
import { LayoutShell } from '@/components/LayoutShell';

const PILLARS = [
  {
    number: '01',
    title: 'Less, but meaningful',
    body: 'Essentials with a place in your life.\nNothing more than you need.',
  },
  {
    number: '02',
    title: 'Beauty, your way',
    body: 'Color, texture, and scent to express\nwho you are. Never to hide it.',
  },
  {
    number: '03',
    title: 'Ritual over routine',
    body: 'A quiet moment to reconnect.\nA little luxury in the everyday.',
  },
];

export default function OurStoryScreen() {
  const router = useRouter();
  const { isMobile, horizontalPadding } = useResponsiveLayout();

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
          <Text style={styles.eyebrow}>OUR STORY</Text>
          <Text style={[styles.heroTitle, isMobile && styles.heroTitleMobile]}>
            {"Beauty is not\na transformation.\nIt's a feeling."}
          </Text>
          <Text style={styles.heroSubtitle}>
            {'AUREL is an invitation to slow down, find your ritual,\nand feel a little more like yourself.'}
          </Text>
        </View>

        <View style={[styles.heroRight, isMobile && styles.heroRightMobile]}>
          <Image source={IMAGES.heroMakeup} style={styles.coverImage} resizeMode="cover" />
        </View>
      </View>

      {/* Centered Editorial Manifesto */}
      <View style={styles.manifestoOuter}>
        <View
          style={[
            styles.manifestoInner,
            {
              paddingHorizontal: horizontalPadding,
              maxWidth: 740,
            },
          ]}
        >
          <Text style={styles.eyebrowCentered}>THE BEAUTY OF LESS, BUT BETTER</Text>
          <Text style={[styles.manifestoTitle, isMobile && styles.manifestoTitleMobile]}>
            {'Not more to become.\nMore moments to simply be.'}
          </Text>
          <Text style={styles.manifestoBody}>
            {'The familiar weight of your favorite lipstick. A scent that becomes a memory.\nThe quiet minute you keep for yourself. We believe these small rituals matter.\nSo we make room for beauty that feels personal, thoughtful, and wholly yours.'}
          </Text>
        </View>
      </View>

      {/* 50/50 Workshop Split */}
      <View style={[styles.workshopSplit, isMobile && styles.workshopSplitMobile]}>
        <View style={[styles.workshopLeft, isMobile && styles.workshopLeftMobile]}>
          <Image source={IMAGES.storyWorkshop} style={styles.coverImage} resizeMode="cover" />
        </View>

        <View
          style={[
            styles.workshopRight,
            {
              paddingHorizontal: isMobile ? horizontalPadding : 64,
            },
          ]}
        >
          <Text style={styles.eyebrow}>EVERY DETAIL, CONSIDERED</Text>
          <Text style={[styles.workshopTitle, isMobile && styles.workshopTitleMobile]}>
            {'Thoughtful by nature.\nBeautiful by design.'}
          </Text>
          <Text style={styles.workshopBody}>
            {
              'From the way a formula feels to the way a fragrance unfolds, we believe the details make the difference. Our collection brings together wearable color, everyday skincare, and scents that stay with you.'
            }
          </Text>
          <Pressable
            onPress={() => router.push('/shop')}
            style={(state) => [
              styles.inlineLink,
              isHovered(state) && { opacity: 0.7 },
            ]}
          >
            <Text style={styles.inlineLinkText}>Discover the collection  ↗</Text>
          </Pressable>
        </View>
      </View>

      {/* 3 Pillars */}
      <View style={styles.pillarsOuter}>
        <View
          style={[
            styles.pillarsInner,
            isMobile && styles.pillarsInnerMobile,
            {
              paddingHorizontal: horizontalPadding,
              maxWidth: MAX_CONTENT_WIDTH + horizontalPadding * 2,
            },
          ]}
        >
          {PILLARS.map((pillar) => (
            <View key={pillar.number} style={styles.pillarCol}>
              <Text style={styles.pillarNumber}>{pillar.number}</Text>
              <Text style={styles.pillarTitle}>{pillar.title}</Text>
              <Text style={styles.pillarBody}>{pillar.body}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Burgundy CTA Band */}
      <View style={[styles.ctaBand, { paddingHorizontal: horizontalPadding }]}>
        <Text style={[styles.ctaTitle, isMobile && styles.ctaTitleMobile]}>
          Your everyday deserves something beautiful.
        </Text>
        <Pressable
          onPress={() => router.push('/shop')}
          style={(state) => [
            styles.ctaLink,
            isHovered(state) && { opacity: 0.8 },
          ]}
        >
          <Text style={styles.ctaLinkText}>Explore your next little luxury  ↗</Text>
        </Pressable>
      </View>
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
    minHeight: 540,
    backgroundColor: COLORS.surfaceSandLight,
    flexDirection: 'row',
  },
  heroSplitMobile: {
    flexDirection: 'column',
  },
  heroLeft: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 64,
  },
  eyebrow: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.inkSubtle,
    marginBottom: 20,
  },
  heroTitle: {
    fontFamily: FONTS.serif,
    fontSize: 54,
    lineHeight: 58,
    color: COLORS.burgundy,
    marginBottom: 22,
  },
  heroTitleMobile: {
    fontSize: 38,
    lineHeight: 42,
  },
  heroSubtitle: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    lineHeight: 22,
    color: COLORS.inkMuted,
  },
  heroRight: {
    flex: 1,
    minHeight: 540,
  },
  heroRightMobile: {
    minHeight: 320,
    height: 320,
  },
  manifestoOuter: {
    width: '100%',
    backgroundColor: COLORS.bg,
    alignItems: 'center',
  },
  manifestoInner: {
    width: '100%',
    paddingVertical: 88,
    alignItems: 'center',
  },
  eyebrowCentered: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.inkSubtle,
    marginBottom: 20,
    textAlign: 'center',
  },
  manifestoTitle: {
    fontFamily: FONTS.serif,
    fontSize: 44,
    lineHeight: 50,
    color: COLORS.burgundy,
    textAlign: 'center',
    marginBottom: 24,
  },
  manifestoTitleMobile: {
    fontSize: 32,
    lineHeight: 38,
  },
  manifestoBody: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    lineHeight: 23,
    color: COLORS.inkMuted,
    textAlign: 'center',
  },
  workshopSplit: {
    width: '100%',
    minHeight: 480,
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceSand,
  },
  workshopSplitMobile: {
    flexDirection: 'column',
  },
  workshopLeft: {
    flex: 1,
    minHeight: 480,
  },
  workshopLeftMobile: {
    minHeight: 300,
    height: 300,
  },
  workshopRight: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 64,
    backgroundColor: COLORS.surfaceSand,
  },
  workshopTitle: {
    fontFamily: FONTS.serif,
    fontSize: 44,
    lineHeight: 48,
    color: COLORS.burgundy,
    marginBottom: 20,
  },
  workshopTitleMobile: {
    fontSize: 32,
    lineHeight: 36,
  },
  workshopBody: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    lineHeight: 22,
    color: COLORS.inkMuted,
    maxWidth: 480,
    marginBottom: 26,
  },
  inlineLink: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  inlineLinkText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.burgundy,
  },
  pillarsOuter: {
    width: '100%',
    backgroundColor: COLORS.bg,
    alignItems: 'center',
  },
  pillarsInner: {
    width: '100%',
    paddingVertical: 76,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 40,
  },
  pillarsInnerMobile: {
    flexDirection: 'column',
    gap: 32,
    paddingVertical: 52,
  },
  pillarCol: {
    flex: 1,
  },
  pillarNumber: {
    fontFamily: FONTS.sans,
    fontSize: 10.5,
    color: COLORS.inkSubtle,
    marginBottom: 14,
  },
  pillarTitle: {
    fontFamily: FONTS.serif,
    fontSize: 28,
    color: COLORS.ink,
    marginBottom: 10,
  },
  pillarBody: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.inkMuted,
  },
  ctaBand: {
    width: '100%',
    backgroundColor: COLORS.burgundy,
    paddingVertical: 64,
    alignItems: 'center',
  },
  ctaTitle: {
    fontFamily: FONTS.serif,
    fontSize: 36,
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 18,
  },
  ctaTitleMobile: {
    fontSize: 28,
  },
  ctaLink: {
    paddingVertical: 6,
  },
  ctaLinkText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: '#F3EAEB',
  },
});
