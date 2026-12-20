import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, FONTS, isHovered } from '@/constants/theme';
import { Product } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';

interface ProductCardProps {
  product: Product;
  badgeText?: string;
}

export function ProductCard({ product, badgeText }: ProductCardProps) {
  const router = useRouter();
  const { addItem } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const label = badgeText ?? product.badge;

  const handleOpen = () => {
    router.push(`/product/${product.slug}`);
  };

  const handleAdd = () => {
    addItem(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <View style={styles.card}>
      <Pressable
        onPress={handleOpen}
        style={(state) => [
          styles.imageFrame,
          isHovered(state) && { opacity: 0.94 },
        ]}
      >
        <Image source={product.image} style={styles.image} resizeMode="cover" />
        <Text style={styles.badge}>{label}</Text>
      </Pressable>

      <Pressable onPress={handleOpen} style={styles.titleRow}>
        <Text style={styles.title} numberOfLines={1}>
          {product.name}
        </Text>
        <Text style={styles.price}>${product.price}</Text>
      </Pressable>

      <Text style={styles.subtitle} numberOfLines={1}>
        {product.subtitle}
      </Text>

      <View style={styles.ratingRow}>
        <Text style={styles.stars}>★★★★★</Text>
        <Text style={styles.reviews}>({product.reviewCount})</Text>
      </View>

      <Pressable
        onPress={handleAdd}
        style={(state) => [
          styles.addRow,
          isHovered(state) && { opacity: 0.72 },
        ]}
      >
        <Text style={[styles.addText, justAdded && styles.addedText]}>
          {justAdded ? 'Added to bag' : 'Add to bag'}
        </Text>
        <Text style={[styles.addPlus, justAdded && styles.addedText]}>
          {justAdded ? '✓' : '+'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
  },
  imageFrame: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: COLORS.surfacePhoto,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 14,
    left: 14,
    fontFamily: FONTS.sans,
    fontSize: 9.5,
    letterSpacing: 1,
    color: '#5C524E',
    textTransform: 'uppercase',
  },
  titleRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
  },
  title: {
    flex: 1,
    fontFamily: FONTS.serif,
    fontSize: 19,
    lineHeight: 24,
    color: COLORS.ink,
  },
  price: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.ink,
  },
  subtitle: {
    marginTop: 3,
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.inkMuted,
  },
  ratingRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  stars: {
    fontSize: 9.5,
    letterSpacing: 1.4,
    color: COLORS.star,
  },
  reviews: {
    fontFamily: FONTS.sans,
    fontSize: 10.5,
    color: COLORS.inkMuted,
  },
  addRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addText: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.ink,
  },
  addPlus: {
    fontFamily: FONTS.sans,
    fontSize: 14,
    color: COLORS.ink,
  },
  addedText: {
    color: COLORS.burgundy,
    fontFamily: FONTS.sansMedium,
  },
});
