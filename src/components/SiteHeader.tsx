import React, { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Href, usePathname, useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { COLORS, FONTS, isHovered, MAX_CONTENT_WIDTH, useResponsiveLayout } from '@/constants/theme';
import { IMAGES } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';

interface NavLinkItem {
  label: string;
  href: Href;
}

const LEFT_LINKS: NavLinkItem[] = [
  { label: 'Shop all', href: '/shop' },
  { label: 'Makeup', href: '/makeup' },
  { label: 'Skincare', href: '/skincare' },
  { label: 'Fragrance', href: '/fragrance' },
];

const RIGHT_LINKS: NavLinkItem[] = [
  { label: 'Our story', href: '/our-story' },
  { label: 'Search', href: '/search' },
];

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const { totalItems, user, isAdmin } = useStore();
  const { width, horizontalPadding } = useResponsiveLayout();
  const isCompact = width < 980;
  const isVeryNarrow = width < 420;
  const [menuOpen, setMenuOpen] = useState(false);

  const mobileLogoWidth = Math.min(184, Math.max(132, Math.round(width * 0.38)));

  const navigate = (href: Href) => {
    setMenuOpen(false);
    router.push(href);
  };

  const renderNavLink = (item: NavLinkItem) => {
    const target = typeof item.href === 'string' ? item.href : '';
    const isActive = pathname === target;
    return (
      <Pressable
        key={item.label}
        onPress={() => navigate(item.href)}
        style={(state) => [
          styles.navLinkWrap,
          isActive && styles.navLinkActive,
          isHovered(state) && styles.navLinkHovered,
        ]}
      >
        <Text style={[styles.navLinkText, isActive && styles.navLinkTextActive]}>
          {item.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.wrapper}>
      {/* Top Announcement Bar */}
      <View style={styles.announcementBar}>
        <Text style={styles.announcementText}>
          A little luxury, on us. Complimentary shipping on orders $75+
        </Text>
      </View>

      {/* Main Nav Bar */}
      <View style={styles.navContainer}>
        <View
          style={[
            styles.navInner,
            isCompact && styles.navInnerCompact,
            {
              paddingHorizontal: horizontalPadding,
              maxWidth: MAX_CONTENT_WIDTH + horizontalPadding * 2,
            },
          ]}
        >
          {isCompact ? (
            <>
              <View style={styles.mobileLeftGroup}>
                <Pressable
                  onPress={() => setMenuOpen((prev) => !prev)}
                  style={(state) => [
                    styles.burgerButton,
                    isHovered(state) && styles.navLinkHovered,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                  accessibilityState={{ expanded: menuOpen }}
                >
                  {menuOpen ? (
                    <Feather name="x" size={20} color={COLORS.ink} />
                  ) : (
                    <View style={styles.burgerBars}>
                      <View style={styles.burgerBar} />
                      <View style={styles.burgerBar} />
                      <View style={styles.burgerBar} />
                    </View>
                  )}
                </Pressable>
              </View>

              <Pressable
                onPress={() => navigate('/')}
                style={styles.logoWrapCompact}
                accessibilityLabel="AROMA Home"
              >
                <Image
                  source={IMAGES.logoHeader}
                  style={[styles.logoMobile, { width: mobileLogoWidth }]}
                  resizeMode="contain"
                />
              </Pressable>

              <View style={styles.mobileRightGroup}>
                <Pressable
                  onPress={() => navigate('/search')}
                  style={(state) => [
                    styles.mobileIconBtn,
                    isHovered(state) && styles.navLinkHovered,
                  ]}
                  accessibilityLabel="Search"
                >
                  <Feather name="search" size={17} color={COLORS.ink} />
                </Pressable>
                <Pressable
                  onPress={() => navigate('/bag')}
                  style={(state) => [
                    styles.mobileAction,
                    isHovered(state) && styles.navLinkHovered,
                  ]}
                  accessibilityLabel={`Shopping bag with ${totalItems} items`}
                >
                  {isVeryNarrow ? (
                    <View style={styles.bagBadgeRow}>
                      <Feather name="shopping-bag" size={17} color={COLORS.ink} />
                      <Text style={styles.bagCountText}>({totalItems})</Text>
                    </View>
                  ) : (
                    <Text style={styles.navLinkText}>Bag ({totalItems})</Text>
                  )}
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <View style={styles.navGroupLeft}>{LEFT_LINKS.map(renderNavLink)}</View>

              <Pressable
                onPress={() => navigate('/')}
                style={styles.logoWrap}
                accessibilityLabel="AROMA Home"
              >
                <Image
                  source={IMAGES.logoHeader}
                  style={styles.logoDesktop}
                  resizeMode="contain"
                />
              </Pressable>

              <View style={styles.navGroupRight}>
                {RIGHT_LINKS.map(renderNavLink)}
                {isAdmin &&
                  renderNavLink({
                    label: user?.role === 'superadmin' ? 'Superadmin' : 'Admin',
                    href: '/admin',
                  })}
                {renderNavLink({
                  label: user ? user.name : 'Account',
                  href: '/account',
                })}
                <Pressable
                  onPress={() => navigate('/bag')}
                  style={(state) => [
                    styles.navLinkWrap,
                    pathname === '/bag' && styles.navLinkActive,
                    isHovered(state) && styles.navLinkHovered,
                  ]}
                >
                  <Text
                    style={[
                      styles.navLinkText,
                      pathname === '/bag' && styles.navLinkTextActive,
                    ]}
                  >
                    Bag ({totalItems})
                  </Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </View>

      {/* Mobile Burger Drawer */}
      {isCompact && menuOpen && (
        <View style={[styles.mobileMenu, { paddingHorizontal: horizontalPadding }]}>
          {[
            { label: 'Home', href: '/' as Href },
            ...LEFT_LINKS,
            ...RIGHT_LINKS,
            ...(isAdmin
              ? [
                  {
                    label: user?.role === 'superadmin' ? 'Superadmin' : 'Admin',
                    href: '/admin' as Href,
                  },
                ]
              : []),
            { label: user ? `Account (${user.name})` : 'Account', href: '/account' as Href },
            { label: `Bag (${totalItems})`, href: '/bag' as Href },
          ].map((item) => {
            const target = typeof item.href === 'string' ? item.href : '';
            const isActive = pathname === target;
            return (
              <Pressable
                key={item.label}
                onPress={() => navigate(item.href)}
                style={(state) => [
                  styles.mobileMenuItem,
                  isHovered(state) && styles.navLinkHovered,
                ]}
              >
                <Text
                  style={[
                    styles.mobileMenuText,
                    isActive && styles.mobileMenuTextActive,
                  ]}
                >
                  {item.label}
                </Text>
                <Text style={styles.mobileMenuArrow}>↗</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    backgroundColor: COLORS.bg,
    zIndex: 40,
  },
  announcementBar: {
    backgroundColor: COLORS.burgundy,
    minHeight: 32,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  announcementText: {
    fontFamily: FONTS.sans,
    fontSize: 11,
    letterSpacing: 0.2,
    color: '#F7F1EB',
    textAlign: 'center',
  },
  navContainer: {
    width: '100%',
    backgroundColor: COLORS.bg,
    borderBottomWidth: 1,
    borderBottomColor: '#EDE6DD',
    alignItems: 'center',
  },
  navInner: {
    width: '100%',
    height: 92,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navInnerCompact: {
    height: 74,
  },
  navGroupLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
  },
  navGroupRight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 28,
  },
  navLinkWrap: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  navLinkActive: {
    borderBottomColor: COLORS.burgundy,
  },
  navLinkHovered: {
    opacity: 0.72,
  },
  navLinkText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.ink,
    letterSpacing: 0.15,
  },
  navLinkTextActive: {
    color: COLORS.burgundy,
    fontFamily: FONTS.sansMedium,
  },
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  logoWrapCompact: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    flexShrink: 0,
  },
  logoDesktop: {
    width: 224,
    height: 46,
  },
  logoMobile: {
    aspectRatio: 348 / 70,
    height: undefined,
  },
  mobileLeftGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  burgerButton: {
    width: 40,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  burgerBars: {
    width: 20,
    gap: 4.5,
  },
  burgerBar: {
    width: '100%',
    height: 1.5,
    backgroundColor: COLORS.ink,
  },
  mobileRightGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
  },
  mobileIconBtn: {
    padding: 6,
  },
  mobileAction: {
    paddingVertical: 6,
  },
  bagBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bagCountText: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.ink,
  },
  mobileMenu: {
    backgroundColor: COLORS.bg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 10,
  },
  mobileMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#EFE9E1',
  },
  mobileMenuText: {
    fontFamily: FONTS.serif,
    fontSize: 21,
    color: COLORS.ink,
  },
  mobileMenuTextActive: {
    color: COLORS.burgundy,
  },
  mobileMenuArrow: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.burgundy,
  },
});
