import React from 'react';
import { LayoutShell } from '@/components/LayoutShell';
import { CatalogView } from '@/components/CatalogView';
import { IMAGES } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';

const TABS = [
  { key: 'all', label: 'All makeup' },
  { key: 'Lips', label: 'Lips' },
  { key: 'Cheeks', label: 'Cheeks' },
  { key: 'Eyes', label: 'Eyes' },
];

export default function MakeupScreen() {
  const { products } = useStore();
  const makeupProducts = products.filter((p) => p.category === 'Makeup');

  return (
    <LayoutShell>
      <CatalogView
        breadcrumb="HOME / MAKEUP"
        heroTitle={'A little color.\nA lot of you.'}
        heroSubtitle="Effortless textures. Wearable color. Your everyday, elevated."
        heroImage={IMAGES.heroMakeup}
        products={makeupProducts}
        tabs={TABS}
        countSuffix="everyday essentials"
        filterFn={(product, tabKey) =>
          tabKey === 'all' ? true : product.subCategory === tabKey
        }
        callout={{
          eyebrow: 'THE EVERYDAY RITUAL',
          title: 'The five-minute face.',
          body: "A touch of blush, your favorite lip, and you're already you. Build a ritual that feels effortless, never complicated.",
          ctaLabel: 'Discover your everyday essentials  ↗',
          ctaHref: '/product/the-satin-lip',
        }}
        showTrustStrip
      />
    </LayoutShell>
  );
}
