import React from 'react';
import { LayoutShell } from '@/components/LayoutShell';
import { CatalogView } from '@/components/CatalogView';
import { IMAGES } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';

const TABS = [
  { key: 'all', label: 'All fragrance' },
  { key: 'Woody', label: 'Woody' },
  { key: 'Floral', label: 'Floral' },
  { key: 'Citrus', label: 'Citrus' },
  { key: 'Discovery', label: 'Discovery' },
];

export default function FragranceScreen() {
  const { products } = useStore();
  const fragranceProducts = products.filter((p) => p.category === 'Fragrance');

  return (
    <LayoutShell>
      <CatalogView
        breadcrumb="HOME / FRAGRANCE"
        heroTitle={'A feeling,\nbottled.'}
        heroSubtitle="Intimate scents. Lasting impressions. Find the one that feels like you."
        heroImage={IMAGES.heroFragrance}
        products={fragranceProducts}
        tabs={TABS}
        countSuffix="everyday essentials"
        filterFn={(product, tabKey) =>
          tabKey === 'all' ? true : product.subCategory === tabKey
        }
        callout={{
          eyebrow: 'THE DISCOVERY EDIT',
          title: 'Your signature starts here.',
          body: 'Three scents. A world of possibility. Take your time finding your favorite with The Discovery Set.',
          ctaLabel: 'Explore the discovery set — $24  ↗',
          ctaHref: '/product/the-discovery-set',
        }}
        showTrustStrip
      />
    </LayoutShell>
  );
}
