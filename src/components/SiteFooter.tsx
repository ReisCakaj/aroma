import React, { useState } from 'react';
import {
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Href, useRouter } from 'expo-router';
import { COLORS, FONTS, isHovered, MAX_CONTENT_WIDTH, useResponsiveLayout } from '@/constants/theme';
import { IMAGES } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';

export function SiteFooter() {
  const router = useRouter();
  const { showToast } = useStore();
  const { isMobile, horizontalPadding } = useResponsiveLayout();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = () => {
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      showToast('Please enter a valid email address.');
      return;
    }
    setSubscribed(true);
    setEmail('');
    showToast('Welcome to the list — thank you for subscribing.');
  };

  const go = (href: Href) => router.push(href);

  return (
    <View style={styles.footerBg}>
      <View
        style={[
          styles.inner,
          {
            paddingHorizontal: horizontalPadding,
            maxWidth: MAX_CONTENT_WIDTH + horizontalPadding * 2,
          },
        ]}
      >
        <View style={[styles.topRow, isMobile && styles.topRowMobile]}>
          {/* Left Newsletter & Brand */}
          <View style={[styles.leftCol, isMobile && styles.leftColMobile]}>
            <Text style={styles.newsletterHeading}>A little beauty in your inbox.</Text>
            <Text style={styles.newsletterSub}>
              New discoveries, beauty rituals, and a few lovely things. Join the list.
            </Text>

            <View style={styles.inputRow}>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Your email address"
                placeholderTextColor={COLORS.inkSubtle}
                keyboardType="email-address"
                autoCapitalize="none"
                onSubmitEditing={handleSubscribe}
                style={styles.emailInput}
              />
              <Pressable
                onPress={handleSubscribe}
                style={(state) => [
                  styles.subscribeBtn,
                  isHovered(state) && { opacity: 0.7 },
                ]}
              >
                <Text style={styles.subscribeText}>
                  {subscribed ? 'Subscribed ✓' : 'Subscribe  ↗'}
                </Text>
              </Pressable>
            </View>

            <Text style={styles.legalHint}>
              By subscribing, you agree to our Privacy Policy. Unsubscribe anytime.
            </Text>

            <Pressable onPress={() => go('/')} style={styles.footerLogoWrap}>
              <Image
                source={IMAGES.logoFooter}
                style={styles.footerLogo}
                resizeMode="contain"
              />
            </Pressable>
          </View>

          {/* Right Link Columns */}
          <View style={[styles.columnsWrap, isMobile && styles.columnsWrapMobile]}>
            <View style={styles.linkCol}>
              <Text style={styles.colHeading}>EXPLORE</Text>
              <Pressable onPress={() => go('/makeup')}>
                <Text style={styles.colLink}>Makeup</Text>
              </Pressable>
              <Pressable onPress={() => go('/skincare')}>
                <Text style={styles.colLink}>Skincare</Text>
              </Pressable>
              <Pressable onPress={() => go('/fragrance')}>
                <Text style={styles.colLink}>Fragrance</Text>
              </Pressable>
              <Pressable onPress={() => go('/our-story')}>
                <Text style={styles.colLink}>Our story</Text>
              </Pressable>
            </View>

            <View style={styles.linkCol}>
              <Text style={styles.colHeading}>LET US HELP</Text>
              <Pressable onPress={() => go('/info/contact')}>
                <Text style={styles.colLink}>Contact us</Text>
              </Pressable>
              <Pressable onPress={() => go('/info/shipping')}>
                <Text style={styles.colLink}>Shipping & returns</Text>
              </Pressable>
              <Pressable onPress={() => go('/info/faqs')}>
                <Text style={styles.colLink}>FAQs</Text>
              </Pressable>
              <Pressable onPress={() => go('/info/tracking')}>
                <Text style={styles.colLink}>Order tracking</Text>
              </Pressable>
            </View>

            <View style={styles.linkCol}>
              <Text style={styles.colHeading}>FOLLOW ALONG</Text>
              <Pressable onPress={() => Linking.openURL('https://instagram.com')}>
                <Text style={styles.colLink}>Instagram</Text>
              </Pressable>
              <Pressable onPress={() => Linking.openURL('https://pinterest.com')}>
                <Text style={styles.colLink}>Pinterest</Text>
              </Pressable>
              <Pressable onPress={() => Linking.openURL('https://tiktok.com')}>
                <Text style={styles.colLink}>TikTok</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Bottom Tagline & Copyright */}
        <View style={styles.taglineRow}>
          <Text style={styles.taglineText}>Beauty, chosen with intention.</Text>
        </View>

        <View style={[styles.bottomBar, isMobile && styles.bottomBarMobile]}>
          <Text style={styles.copyright}>© 2026 Aurel Beauty. All rights reserved.</Text>
          <View style={styles.bottomLinks}>
            <Pressable onPress={() => go('/info/privacy')}>
              <Text style={styles.bottomLink}>Privacy policy</Text>
            </Pressable>
            <Pressable onPress={() => go('/info/terms')}>
              <Text style={styles.bottomLink}>Terms of service</Text>
            </Pressable>
            <Text style={styles.bottomLink}>United States · USD $</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footerBg: {
    width: '100%',
    backgroundColor: COLORS.surfaceSand,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    paddingTop: 64,
    paddingBottom: 32,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 56,
  },
  topRowMobile: {
    flexDirection: 'column',
    gap: 40,
  },
  leftCol: {
    flex: 1.05,
    maxWidth: 520,
  },
  leftColMobile: {
    maxWidth: '100%',
  },
  newsletterHeading: {
    fontFamily: FONTS.serif,
    fontSize: 30,
    lineHeight: 36,
    color: COLORS.burgundy,
    marginBottom: 8,
  },
  newsletterSub: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    lineHeight: 19,
    color: COLORS.inkMuted,
    marginBottom: 24,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#C9BFB5',
    paddingBottom: 10,
    marginBottom: 10,
  },
  emailInput: {
    flex: 1,
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.ink,
    paddingVertical: 4,
    outlineStyle: 'none' as any,
  },
  subscribeBtn: {
    paddingLeft: 16,
    paddingVertical: 4,
  },
  subscribeText: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.burgundy,
  },
  legalHint: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    color: COLORS.inkSubtle,
    marginBottom: 32,
  },
  footerLogoWrap: {
    alignSelf: 'flex-start',
  },
  footerLogo: {
    width: 207,
    height: 74,
  },
  columnsWrap: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 24,
  },
  columnsWrapMobile: {
    flexWrap: 'wrap',
    gap: 28,
  },
  linkCol: {
    minWidth: 120,
    gap: 10,
  },
  colHeading: {
    fontFamily: FONTS.sansMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    color: COLORS.burgundy,
    marginBottom: 4,
  },
  colLink: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.inkMuted,
  },
  taglineRow: {
    marginTop: 28,
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  taglineText: {
    fontFamily: FONTS.serif,
    fontSize: 18,
    color: COLORS.burgundy,
  },
  bottomBar: {
    borderTopWidth: 1,
    borderTopColor: '#DFD6CC',
    paddingTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bottomBarMobile: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 12,
  },
  copyright: {
    fontFamily: FONTS.sans,
    fontSize: 10.5,
    color: COLORS.inkSubtle,
  },
  bottomLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  bottomLink: {
    fontFamily: FONTS.sans,
    fontSize: 10.5,
    color: COLORS.inkSubtle,
  },
});
