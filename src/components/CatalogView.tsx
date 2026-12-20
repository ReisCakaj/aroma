import React, { useMemo, useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Href, useRouter } from 'expo-router';
import { COLORS, FONTS, isHovered, MAX_CONTENT_WIDTH, useResponsiveLayout } from '@/constants/theme';
import { Product } from '@/data/catalog';
import { ProductCard } from '@/components/ProductCard';
import { TrustStrip } from '@/components/TrustStrip';

export interface CatalogTab {
  key: string;
  label: string;
}

export interface EditorialCallout {
  eyebrow: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: Href;
}

interface CatalogViewProps {
  breadcrumb: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: ImageSourcePropType;
  products: Product[];
  tabs: CatalogTab[];
  initialTab?: string;
  countSuffix: string;
  filterFn: (product: Product, tabKey: string) => boolean;
  callout?: EditorialCallout;
  showEndSummary?: boolean;
  showTrustStrip?: boolean;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';
type QuickFilter = 'all' | 'under-40' | 'bestseller' | 'new';

export function CatalogView({
  breadcrumb,
  heroTitle,
  heroSubtitle,
  heroImage,
  products,
  tabs,
  initialTab,
  countSuffix,
  filterFn,
  callout,
  showEndSummary = false,
  showTrustStrip = false,
}: CatalogViewProps) {
  const router = useRouter();
  const { isMobile, productColumns, horizontalPadding } = useResponsiveLayout();

  const [activeTab, setActiveTab] = useState(initialTab ?? tabs[0]?.key ?? 'all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (!filterFn(p, activeTab)) return false;
      if (quickFilter === 'under-40' && p.price >= 40) return false;
      if (quickFilter === 'bestseller' && p.badge !== 'BESTSELLER' && p.badge !== 'MOST LOVED')
        return false;
      if (quickFilter === 'new' && p.badge !== 'NEW') return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') sorted.sort((a, b) => b.reviewCount - a.reviewCount);
    else sorted.sort((a, b) => a.featuredOrder - b.featuredOrder);
    return sorted;
  }, [products, filterFn, activeTab, quickFilter, sortBy]);

  const sortLabels: Record<SortOption, string> = {
    featured: 'Featured',
    'price-asc': 'Price: Low to high',
    'price-desc': 'Price: High to low',
    rating: 'Most reviewed',
  };

  // Chunk into rows for even grid alignment across React Native & Web
  const rows: Product[][] = [];
  for (let i = 0; i < filteredProducts.length; i += productColumns) {
    rows.push(filteredProducts.slice(i, i + productColumns));
  }

  return (
    <View style={styles.container}>
      {/* Split Hero Banner */}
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
          <Text style={styles.breadcrumb}>{breadcrumb}</Text>
          <Text style={[styles.heroTitle, isMobile && styles.heroTitleMobile]}>
            {heroTitle}
          </Text>
          <Text style={styles.heroSubtitle}>{heroSubtitle}</Text>
        </View>

        <View style={[styles.heroRight, isMobile && styles.heroRightMobile]}>
          <Image source={heroImage} style={styles.heroImage} resizeMode="cover" />
        </View>
      </View>

      {/* Main Content Container */}
      <View
        style={[
          styles.contentWrap,
          {
            paddingHorizontal: horizontalPadding,
            maxWidth: MAX_CONTENT_WIDTH + horizontalPadding * 2,
          },
        ]}
      >
        {/* Filter Tabs */}
        <View style={styles.tabsBar}>
          <View style={styles.tabsRow}>
            {tabs.map((tab) => {
              const isActive = tab.key === activeTab;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => setActiveTab(tab.key)}
                  style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                >
                  <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Count + Filter/Sort Bar */}
        <View style={styles.toolbar}>
          <Text style={styles.countText}>
            {filteredProducts.length} {countSuffix}
          </Text>

          <View style={styles.toolbarActions}>
            <Pressable
              onPress={() => {
                setFilterOpen((prev) => !prev);
                setSortMenuOpen(false);
              }}
              style={styles.toolBtn}
            >
              <Text style={styles.toolBtnText}>
                Filter{quickFilter !== 'all' ? ' (1)' : ''} {filterOpen ? '−' : '+'}
              </Text>
            </Pressable>

            <View style={styles.sortWrap}>
              <Pressable
                onPress={() => {
                  setSortMenuOpen((prev) => !prev);
                  setFilterOpen(false);
                }}
                style={styles.toolBtn}
              >
                <Text style={styles.toolBtnText}>
                  Sort: {sortLabels[sortBy]} ⌄
                </Text>
              </Pressable>

              {sortMenuOpen && (
                <View style={styles.sortDropdown}>
                  {(Object.keys(sortLabels) as SortOption[]).map((key) => (
                    <Pressable
                      key={key}
                      onPress={() => {
                        setSortBy(key);
                        setSortMenuOpen(false);
                      }}
                      style={styles.sortOption}
                    >
                      <Text
                        style={[
                          styles.sortOptionText,
                          sortBy === key && styles.sortOptionActive,
                        ]}
                      >
                        {sortLabels[key]}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Expandable Quick Filter Pills */}
        {filterOpen && (
          <View style={styles.quickFilterRow}>
            {(
              [
                { key: 'all', label: 'All products' },
                { key: 'under-40', label: 'Under $40' },
                { key: 'bestseller', label: 'Bestsellers' },
                { key: 'new', label: 'New arrivals' },
              ] as { key: QuickFilter; label: string }[]
            ).map((f) => {
              const active = quickFilter === f.key;
              return (
                <Pressable
                  key={f.key}
                  onPress={() => setQuickFilter(f.key)}
                  style={[styles.filterPill, active && styles.filterPillActive]}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      active && styles.filterPillTextActive,
                    ]}
                  >
                    {f.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Product Grid */}
        <View style={styles.grid}>
          {rows.map((row, rIdx) => (
            <View key={rIdx} style={styles.gridRow}>
              {row.map((product) => (
                <View key={product.id} style={styles.gridCell}>
                  <ProductCard product={product} />
                </View>
              ))}
              {row.length < productColumns &&
                Array.from({ length: productColumns - row.length }).map((_, idx) => (
                  <View key={`spacer-${idx}`} style={styles.gridCell} />
                ))}
            </View>
          ))}
        </View>

        {showEndSummary && (
          <View style={styles.endSummary}>
            <Text style={styles.endSummaryHint}>
              You’ve discovered all {filteredProducts.length} essentials.
            </Text>
            <Text style={styles.endSummaryTitle}>Beauty, chosen with intention.</Text>
          </View>
        )}
      </View>

      {/* Optional Category Callout Banner */}
      {callout && (
        <View style={styles.calloutOuter}>
          <View
            style={[
              styles.calloutInner,
              isMobile && styles.calloutInnerMobile,
              {
                paddingHorizontal: horizontalPadding,
                maxWidth: MAX_CONTENT_WIDTH + horizontalPadding * 2,
              },
            ]}
          >
            <View style={styles.calloutLeft}>
              <Text style={styles.calloutEyebrow}>{callout.eyebrow}</Text>
              <Text style={styles.calloutTitle}>{callout.title}</Text>
              <Text style={styles.calloutBody}>{callout.body}</Text>
            </View>
            <Pressable
              onPress={() => router.push(callout.ctaHref)}
              style={(state) => [
                styles.calloutLink,
                isHovered(state) && { opacity: 0.7 },
              ]}
            >
              <Text style={styles.calloutLinkText}>{callout.ctaLabel}</Text>
            </Pressable>
          </View>
        </View>
      )}

      {showTrustStrip && <TrustStrip />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: COLORS.bg,
    alignItems: 'center',
  },
  heroSplit: {
    width: '100%',
    minHeight: 360,
    backgroundColor: COLORS.surfaceSandLight,
    flexDirection: 'row',
  },
  heroSplitMobile: {
    flexDirection: 'column',
  },
  heroLeft: {
    flex: 1.05,
    justifyContent: 'center',
    paddingVertical: 56,
  },
  breadcrumb: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.4,
    color: COLORS.inkSubtle,
    marginBottom: 20,
    textTransform: 'uppercase',
  },
  heroTitle: {
    fontFamily: FONTS.serif,
    fontSize: 52,
    lineHeight: 56,
    color: COLORS.burgundy,
    marginBottom: 18,
  },
  heroTitleMobile: {
    fontSize: 38,
    lineHeight: 42,
  },
  heroSubtitle: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    lineHeight: 21,
    color: COLORS.inkMuted,
    maxWidth: 460,
  },
  heroRight: {
    flex: 0.95,
    minHeight: 340,
  },
  heroRightMobile: {
    height: 280,
    minHeight: 280,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  contentWrap: {
    width: '100%',
    paddingTop: 32,
    paddingBottom: 64,
  },
  tabsBar: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 28,
  },
  tabBtn: {
    paddingBottom: 14,
    borderBottomWidth: 1.5,
    borderBottomColor: 'transparent',
    marginBottom: -1,
  },
  tabBtnActive: {
    borderBottomColor: COLORS.ink,
  },
  tabText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.inkMuted,
  },
  tabTextActive: {
    color: COLORS.ink,
    fontFamily: FONTS.sansMedium,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    zIndex: 20,
  },
  countText: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.inkMuted,
  },
  toolbarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  toolBtn: {
    paddingVertical: 4,
  },
  toolBtnText: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.ink,
  },
  sortWrap: {
    position: 'relative',
  },
  sortDropdown: {
    position: 'absolute',
    top: 28,
    right: 0,
    width: 180,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    zIndex: 30,
  },
  sortOption: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  sortOptionText: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.inkMuted,
  },
  sortOptionActive: {
    color: COLORS.burgundy,
    fontFamily: FONTS.sansMedium,
  },
  quickFilterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  filterPill: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  filterPillActive: {
    borderColor: COLORS.burgundy,
    backgroundColor: COLORS.burgundy,
  },
  filterPillText: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.ink,
  },
  filterPillTextActive: {
    color: COLORS.white,
  },
  grid: {
    gap: 44,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 24,
  },
  gridCell: {
    flex: 1,
    minWidth: 0,
  },
  endSummary: {
    alignItems: 'center',
    paddingTop: 64,
    paddingBottom: 24,
  },
  endSummaryHint: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.inkSubtle,
    marginBottom: 8,
  },
  endSummaryTitle: {
    fontFamily: FONTS.serif,
    fontSize: 22,
    color: COLORS.burgundy,
  },
  calloutOuter: {
    width: '100%',
    backgroundColor: COLORS.surfaceSand,
    alignItems: 'center',
  },
  calloutInner: {
    width: '100%',
    paddingVertical: 56,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 32,
  },
  calloutInnerMobile: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  calloutLeft: {
    flex: 1,
    maxWidth: 580,
  },
  calloutEyebrow: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.4,
    color: COLORS.inkSubtle,
    marginBottom: 14,
    textTransform: 'uppercase',
  },
  calloutTitle: {
    fontFamily: FONTS.serif,
    fontSize: 38,
    lineHeight: 44,
    color: COLORS.burgundy,
    marginBottom: 12,
  },
  calloutBody: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.inkMuted,
  },
  calloutLink: {
    paddingVertical: 8,
  },
  calloutLinkText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.burgundy,
  },
});
