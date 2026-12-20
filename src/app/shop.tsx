import React from 'react';
import { LayoutShell } from '@/components/LayoutShell';
import { CatalogView } from '@/components/CatalogView';
import { IMAGES } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';

export default function ShopAllScreen() {
  const { products } = useStore();

  const tabs = [
    { key: 'all', label: `All beauty (${products.length})` },
    {
      key: 'Makeup',
      label: `Makeup (${products.filter((p) => p.category === 'Makeup').length})`,
    },
    {
      key: 'Skincare',
      label: `Skincare (${products.filter((p) => p.category === 'Skincare').length})`,
    },
    {
      key: 'Fragrance',
      label: `Fragrance (${products.filter((p) => p.category === 'Fragrance').length})`,
    },
  ];

  return (
    <LayoutShell>
      <CatalogView
        breadcrumb="HOME / SHOP ALL"
        heroTitle="Your beauty, beautifully chosen."
        heroSubtitle="Everyday essentials. Extraordinary little luxuries. Discover the full AUREL collection."
        heroImage={IMAGES.heroHome}
        products={products}
        tabs={tabs}
        countSuffix="considered essentials"
        filterFn={(product, tabKey) =>
          tabKey === 'all' ? true : product.category === tabKey
        }
        showEndSummary
      />
    </LayoutShell>
  );
}
