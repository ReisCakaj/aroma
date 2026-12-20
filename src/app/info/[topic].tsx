import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { COLORS, FONTS, MAX_CONTENT_WIDTH, useResponsiveLayout } from '@/constants/theme';
import { LayoutShell } from '@/components/LayoutShell';

const TOPIC_CONTENT: Record<
  string,
  { eyebrow: string; title: string; paragraphs: string[] }
> = {
  contact: {
    eyebrow: 'LET US HELP',
    title: 'Contact us.',
    paragraphs: [
      'Our beauty advisors are here Monday through Friday, 9 AM – 6 PM EST for personal scent recommendations, shade matching, and order assistance.',
      'Placeholder contact channels are shown here — replace with your live support email, phone number, or helpdesk widget before launch.',
    ],
  },
  shipping: {
    eyebrow: 'LET US HELP',
    title: 'Shipping & returns.',
    paragraphs: [
      'Orders over $75 qualify for complimentary standard shipping within the continental United States.',
      'Unused or gently tried items may be returned within 30 days of delivery. Update this section with your official carrier timelines and return portal URL.',
    ],
  },
  faqs: {
    eyebrow: 'LET US HELP',
    title: 'Frequently asked questions.',
    paragraphs: [
      'Discovery Set credits, fragrance concentration details, and skincare layering guides can be published here once final brand copy is ready.',
    ],
  },
  tracking: {
    eyebrow: 'LET US HELP',
    title: 'Order tracking.',
    paragraphs: [
      'Connect your fulfillment provider or Shopify/Stripe order lookup endpoint here so customers can check live shipment status by order number and email.',
    ],
  },
  privacy: {
    eyebrow: 'LEGAL',
    title: 'Privacy policy.',
    paragraphs: [
      'Placeholder privacy policy view. Supply your legal privacy notice before publishing to production.',
    ],
  },
  terms: {
    eyebrow: 'LEGAL',
    title: 'Terms of service.',
    paragraphs: [
      'Placeholder terms of service view. Supply your official store terms before publishing to production.',
    ],
  },
};

export default function InfoTopicScreen() {
  const { topic } = useLocalSearchParams<{ topic: string }>();
  const router = useRouter();
  const { horizontalPadding } = useResponsiveLayout();
  const content = TOPIC_CONTENT[String(topic ?? 'contact')] ?? TOPIC_CONTENT.contact;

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
          <Text style={styles.eyebrow}>{content.eyebrow}</Text>
          <Text style={styles.title}>{content.title}</Text>
          {content.paragraphs.map((p, idx) => (
            <Text key={idx} style={styles.body}>
              {p}
            </Text>
          ))}
          <Pressable onPress={() => router.push('/shop')} style={styles.backLink}>
            <Text style={styles.backLinkText}>Explore the collection  ↗</Text>
          </Pressable>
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
    paddingBottom: 96,
  },
  eyebrow: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.4,
    color: COLORS.inkSubtle,
    marginBottom: 14,
  },
  title: {
    fontFamily: FONTS.serif,
    fontSize: 44,
    color: COLORS.burgundy,
    marginBottom: 24,
  },
  body: {
    fontFamily: FONTS.sans,
    fontSize: 14,
    lineHeight: 23,
    color: COLORS.inkMuted,
    maxWidth: 640,
    marginBottom: 16,
  },
  backLink: {
    marginTop: 16,
    alignSelf: 'flex-start',
  },
  backLinkText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.burgundy,
  },
});
