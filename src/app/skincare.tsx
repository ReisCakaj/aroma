import React from 'react';
import { LayoutShell } from '@/components/LayoutShell';
import { CatalogView } from '@/components/CatalogView';
import { IMAGES } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';

const TABS = [
  { key: 'all', label: 'All skincare' },
  { key: 'Cleanse', label: 'Cleanse' },
  { key: 'Hydrate', label: 'Hydrate' },
  { key: 'Nourish', label: 'Nourish' },
];

export default function SkincareScreen() {
  const { products } = useStore();
  const skincareProducts = products.filter((p) => p.category === 'Skincare');

  return (
    <LayoutShell>
      <CatalogView
        breadcrumb="HOME / SKINCARE"
        heroTitle={'Make room\nfor your glow.'}
        heroSubtitle="Thoughtful formulas for the skin you're in. Keep it simple."
        heroImage={IMAGES.heroSkincare}
        products={skincareProducts}
        tabs={TABS}
        countSuffix="everyday essentials"
        filterFn={(product, tabKey) =>
          tabKey === 'all' ? true : product.subCategory === tabKey
        }
        callout={{
          eyebrow: 'THE EVERYDAY RITUAL',
          title: 'Less, but lovelier.',
          body: 'Cleanse gently. Hydrate generously. Take a moment for yourself. Good skincare is a ritual you look forward to.',
          ctaLabel: 'Meet your daily ritual  ↗',
          ctaHref: '/product/dew-drop-serum',
        }}
        showTrustStrip
      />
    </LayoutShell>
  );
}
