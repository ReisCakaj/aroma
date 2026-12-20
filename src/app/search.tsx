import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Href, useRouter } from 'expo-router';
import { COLORS, FONTS, isHovered, MAX_CONTENT_WIDTH, useResponsiveLayout } from '@/constants/theme';
import { MOST_LOVED_SLUGS, SEARCH_INSPIRATION_TERMS } from '@/data/catalog';
import { LayoutShell } from '@/components/LayoutShell';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

const CATEGORY_CARDS: { label: string; href: Href }[] = [
  { label: 'Makeup', href: '/makeup' },
  { label: 'Skincare', href: '/skincare' },
  { label: 'Fragrance', href: '/fragrance' },
];

export default function SearchScreen() {
  const router = useRouter();
  const { products } = useStore();
  const { isMobile, productColumns, horizontalPadding } = useResponsiveLayout();
  const [query, setQuery] = useState('');

  const trimmed = query.trim().toLowerCase();

  const displayProducts = useMemo(() => {
    if (!trimmed) {
      return MOST_LOVED_SLUGS.map((slug) =>
        products.find((p) => p.slug === slug)
      ).filter((p): p is NonNullable<typeof p> => Boolean(p));
    }
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(trimmed) ||
        p.subtitle.toLowerCase().includes(trimmed) ||
        p.category.toLowerCase().includes(trimmed) ||
        p.subCategory.toLowerCase().includes(trimmed) ||
        p.description.toLowerCase().includes(trimmed)
    );
  }, [trimmed, products]);

  const rows = [];
  for (let i = 0; i < displayProducts.length; i += productColumns) {
    rows.push(displayProducts.slice(i, i + productColumns));
  }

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
          <Text style={styles.eyebrow}>FIND YOUR NEXT LITTLE LUXURY</Text>
          <Text style={[styles.heading, isMobile && styles.headingMobile]}>
            What are you looking for?
          </Text>

          {/* Search Input Box */}
          <View style={styles.searchBar}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search products, scents, or your next ritual"
              placeholderTextColor={COLORS.inkSubtle}
              autoCapitalize="none"
              style={styles.searchInput}
            />
            {trimmed ? (
              <Pressable onPress={() => setQuery('')} style={styles.searchAction}>
                <Text style={styles.searchActionText}>Clear</Text>
              </Pressable>
            ) : (
              <Pressable style={styles.searchAction}>
                <Text style={styles.searchActionText}>Search  ↗</Text>
              </Pressable>
            )}
          </View>

          {/* Inspiration Chips */}
          <View style={styles.inspirationRow}>
            <Text style={styles.inspirationLabel}>A LITTLE INSPIRATION</Text>
            <View style={styles.chipsWrap}>
              {SEARCH_INSPIRATION_TERMS.map((term) => (
                <Pressable
                  key={term}
                  onPress={() => setQuery(term)}
                  style={(state) => [
                    styles.chipBtn,
                    isHovered(state) && { opacity: 0.7 },
                  ]}
                >
                  <Text style={styles.chipText}>{term}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* 3 Category Quick Cards */}
          <View style={[styles.catRow, isMobile && styles.catRowMobile]}>
            {CATEGORY_CARDS.map((cat) => (
              <Pressable
                key={cat.label}
                onPress={() => router.push(cat.href)}
                style={(state) => [
                  styles.catCard,
                  isHovered(state) && { backgroundColor: '#E8DFD4' },
                ]}
              >
                <Text style={styles.catLabel}>{cat.label}</Text>
                <Text style={styles.catArrow}>↗</Text>
              </Pressable>
            ))}
          </View>

          {/* Results or Trending */}
          <Text style={styles.sectionTitle}>
            {trimmed
              ? `${displayProducts.length} result${displayProducts.length === 1 ? '' : 's'} for “${query.trim()}”`
              : 'The ones everyone is talking about.'}
          </Text>

          {displayProducts.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Nothing matched just yet.</Text>
              <Text style={styles.emptySub}>
                Try searching for Santal, Serum, Lip, or explore our full collection.
              </Text>
              <Pressable onPress={() => setQuery('')} style={styles.emptyBtn}>
                <Text style={styles.emptyBtnText}>Reset search  ↗</Text>
              </Pressable>
            </View>
          ) : (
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
    paddingTop: 56,
    paddingBottom: 84,
  },
  eyebrow: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.4,
    color: COLORS.inkSubtle,
    marginBottom: 14,
  },
  heading: {
    fontFamily: FONTS.serif,
    fontSize: 48,
    lineHeight: 54,
    color: COLORS.burgundy,
    marginBottom: 28,
  },
  headingMobile: {
    fontSize: 36,
    lineHeight: 40,
  },
  searchBar: {
    width: '100%',
    backgroundColor: COLORS.surfaceSandLight,
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    color: COLORS.ink,
    outlineStyle: 'none' as any,
  },
  searchAction: {
    paddingLeft: 16,
    paddingVertical: 8,
  },
  searchActionText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  inspirationRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 20,
    marginBottom: 28,
  },
  inspirationLabel: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.3,
    color: COLORS.inkSubtle,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  chipBtn: {
    paddingVertical: 2,
  },
  chipText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  catRow: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 56,
  },
  catRowMobile: {
    flexDirection: 'column',
    gap: 12,
  },
  catCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceSand,
    height: 76,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catLabel: {
    fontFamily: FONTS.serif,
    fontSize: 26,
    color: COLORS.burgundy,
  },
  catArrow: {
    fontFamily: FONTS.sans,
    fontSize: 14,
    color: COLORS.ink,
  },
  sectionTitle: {
    fontFamily: FONTS.serif,
    fontSize: 36,
    color: COLORS.ink,
    marginBottom: 28,
  },
  grid: {
    gap: 36,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 24,
  },
  gridCell: {
    flex: 1,
    minWidth: 0,
  },
  emptyBox: {
    backgroundColor: COLORS.surfaceSandLight,
    padding: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: FONTS.serif,
    fontSize: 26,
    color: COLORS.burgundy,
    marginBottom: 8,
  },
  emptySub: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.inkMuted,
    marginBottom: 20,
    textAlign: 'center',
  },
  emptyBtn: {
    borderWidth: 1,
    borderColor: COLORS.burgundy,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  emptyBtnText: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.burgundy,
  },
});
