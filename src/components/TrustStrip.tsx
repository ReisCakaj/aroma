import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, MAX_CONTENT_WIDTH, useResponsiveLayout } from '@/constants/theme';

const TRUST_ITEMS = [
  {
    title: 'A beautiful arrival',
    subtitle: 'Complimentary shipping on orders $75+',
  },
  {
    title: 'The gift of choice',
    subtitle: 'Thoughtful gifts, beautifully wrapped',
  },
  {
    title: 'Here for your ritual',
    subtitle: 'Personal beauty advice, just a message away',
  },
];

export function TrustStrip() {
  const { isMobile, horizontalPadding } = useResponsiveLayout();

  return (
    <View style={styles.outer}>
      <View
        style={[
          styles.inner,
          isMobile && styles.innerMobile,
          {
            paddingHorizontal: horizontalPadding,
            maxWidth: MAX_CONTENT_WIDTH + horizontalPadding * 2,
          },
        ]}
      >
        {TRUST_ITEMS.map((item) => (
          <View key={item.title} style={styles.col}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: '100%',
    backgroundColor: COLORS.bg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    paddingVertical: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 24,
  },
  innerMobile: {
    flexDirection: 'column',
    gap: 28,
    paddingVertical: 36,
  },
  col: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontFamily: FONTS.serif,
    fontSize: 21,
    color: COLORS.ink,
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.inkSubtle,
    textAlign: 'center',
  },
});
