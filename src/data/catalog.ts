import { ImageSourcePropType } from 'react-native';

export type CategorySlug = 'Makeup' | 'Skincare' | 'Fragrance';

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
}

export interface ProductNote {
  number: string;
  title: string;
  description: string;
}

export interface ProductDetailRow {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  price: number;
  subtitle: string;
  category: CategorySlug;
  subCategory: string;
  badge: string;
  homeBadge?: string;
  rating: number;
  reviewCount: number;
  image: ImageSourcePropType;
  gallery: ImageSourcePropType[];
  eyebrow: string;
  description: string;
  variants: ProductVariant[];
  details: ProductDetailRow[];
  editorialEyebrow: string;
  editorialTitle: string;
  notes: ProductNote[];
  featuredOrder: number;
}

export const IMAGES = {
  logoHeader: require('../../assets/images/logo-header.png'),
  logoFooter: require('../../assets/images/logo-footer.png'),
  heroHome: require('../../assets/images/hero-home.jpg'),
  heroFragrance: require('../../assets/images/hero-fragrance.jpg'),
  heroSkincare: require('../../assets/images/hero-skincare.jpg'),
  heroMakeup: require('../../assets/images/hero-makeup.jpg'),
  accountFragrance: require('../../assets/images/account-fragrance.jpg'),
  santalMoody: require('../../assets/images/santal-moody.jpg'),
  storyWorkshop: require('../../assets/images/story-workshop.jpg'),
  catMakeup: require('../../assets/images/cat-makeup.jpg'),
  catSkincare: require('../../assets/images/cat-skincare.jpg'),
  catFragrance: require('../../assets/images/cat-fragrance.jpg'),
};

export const PRODUCTS: Product[] = [
  {
    id: 'santal-no-04',
    slug: 'santal-no-04',
    name: 'Santal No. 04',
    price: 98,
    subtitle: 'Eau de parfum · 50 ml',
    category: 'Fragrance',
    subCategory: 'Woody',
    badge: 'BESTSELLER',
    homeBadge: 'BESTSELLER',
    rating: 5.0,
    reviewCount: 124,
    image: require('../../assets/images/prod-santal-04.jpg'),
    gallery: [
      require('../../assets/images/prod-santal-04.jpg'),
      IMAGES.santalMoody,
      IMAGES.heroFragrance,
    ],
    eyebrow: 'EAU DE PARFUM',
    description:
      'Sun-warmed sandalwood. A whisper of iris. An intimate, softly woody scent that feels like you — only a little more unforgettable.',
    variants: [
      { id: '50ml', label: '50 ml · $98', price: 98 },
      { id: 'discovery', label: 'Discovery · $24', price: 24 },
    ],
    details: [
      { label: 'The scent', value: 'Woody · Soft · Intimate' },
      { label: 'Key notes', value: 'Sandalwood, iris & warm amber' },
      { label: 'How to wear', value: 'Mist onto pulse points and let it settle into your skin.' },
      { label: 'Shipping & returns', value: 'Free shipping over $75. See our shipping & returns policy.' },
    ],
    editorialEyebrow: 'THE SCENT OF A FEELING',
    editorialTitle: 'Quiet at first.\nUnforgettable\nafter.',
    notes: [
      { number: '01 / SANDALWOOD', title: 'Sandalwood', description: 'Warm, creamy & grounded' },
      { number: '02 / IRIS', title: 'Iris', description: 'Powdery, soft & delicate' },
      { number: '03 / AMBER', title: 'Amber', description: 'A warm, lingering finish' },
    ],
    featuredOrder: 1,
  },
  {
    id: 'the-satin-lip',
    slug: 'the-satin-lip',
    name: 'The Satin Lip',
    price: 28,
    subtitle: 'Lip color · Rosewood',
    category: 'Makeup',
    subCategory: 'Lips',
    badge: 'BESTSELLER',
    homeBadge: 'THE EVERYDAY ESSENTIAL',
    rating: 5.0,
    reviewCount: 124,
    image: require('../../assets/images/prod-satin-lip.jpg'),
    gallery: [require('../../assets/images/prod-satin-lip.jpg'), IMAGES.heroMakeup],
    eyebrow: 'LIP COLOR',
    description:
      'Cushiony satin pigment in a flattering muted rosewood. Weightless, comfortable wear that leaves lips soft and softly defined.',
    variants: [
      { id: 'rosewood', label: 'Rosewood · $28', price: 28 },
      { id: 'fig', label: 'Velvet Fig · $28', price: 28 },
    ],
    details: [
      { label: 'The finish', value: 'Luminous satin · Buildable color' },
      { label: 'Key ingredients', value: 'Shea butter, rosehip oil & plant waxes' },
      { label: 'How to wear', value: 'Swipe once for a sheer stain or layer for richer depth.' },
      { label: 'Shipping & returns', value: 'Free shipping over $75. Easy 30-day returns.' },
    ],
    editorialEyebrow: 'THE EVERYDAY LIP',
    editorialTitle: 'Effortless color.\nNever\noverdone.',
    notes: [
      { number: '01 / ROSEHIP', title: 'Rosehip', description: 'Nourishes and smooths' },
      { number: '02 / SHEA', title: 'Shea Butter', description: 'Cushiony, all-day comfort' },
      { number: '03 / PIGMENT', title: 'Mineral Tint', description: 'True, wearable rosewood' },
    ],
    featuredOrder: 2,
  },
  {
    id: 'dew-drop-serum',
    slug: 'dew-drop-serum',
    name: 'Dew Drop Serum',
    price: 54,
    subtitle: 'Hydrating serum · 30 ml',
    category: 'Skincare',
    subCategory: 'Hydrate',
    badge: 'DAILY ESSENTIAL',
    homeBadge: 'A LITTLE DAILY LUXURY',
    rating: 5.0,
    reviewCount: 124,
    image: require('../../assets/images/prod-dew-drop-serum.jpg'),
    gallery: [require('../../assets/images/prod-dew-drop-serum.jpg'), IMAGES.heroSkincare],
    eyebrow: 'HYDRATING SERUM',
    description:
      'A silky, fast-absorbing hydration veil formulated with botanical hyaluronic acid and white tea to leave skin calm and luminous.',
    variants: [
      { id: '30ml', label: '30 ml · $54', price: 54 },
      { id: '50ml', label: '50 ml · $78', price: 78 },
    ],
    details: [
      { label: 'The texture', value: 'Water-light · Dewy · Non-sticky' },
      { label: 'Key ingredients', value: 'Hyaluronic acid, niacinamide & white tea' },
      { label: 'How to wear', value: 'Press 2–3 drops onto damp skin morning and evening.' },
      { label: 'Shipping & returns', value: 'Free shipping over $75. Dermatologist tested.' },
    ],
    editorialEyebrow: 'QUIET HYDRATION',
    editorialTitle: 'Softly dewy.\nCalm from\nthe first drop.',
    notes: [
      { number: '01 / HYALURONIC', title: 'Hyaluronic', description: 'Plumps and binds moisture' },
      { number: '02 / WHITE TEA', title: 'White Tea', description: 'Soothes stressed skin' },
      { number: '03 / NIACINAMIDE', title: 'Niacinamide', description: 'Refines tone and glow' },
    ],
    featuredOrder: 3,
  },
  {
    id: 'soft-focus-blush',
    slug: 'soft-focus-blush',
    name: 'Soft Focus Blush',
    price: 32,
    subtitle: 'Cream blush · Petal',
    category: 'Makeup',
    subCategory: 'Cheeks',
    badge: 'MOST LOVED',
    homeBadge: 'FAN FAVORITE',
    rating: 5.0,
    reviewCount: 124,
    image: require('../../assets/images/prod-soft-focus-blush.jpg'),
    gallery: [require('../../assets/images/prod-soft-focus-blush.jpg'), IMAGES.heroMakeup],
    eyebrow: 'CREAM BLUSH',
    description:
      'A weightless cream-to-velvet cheek tint that melts seamlessly into skin for a sunlit, second-skin flush.',
    variants: [
      { id: 'petal', label: 'Petal · $32', price: 32 },
      { id: 'terracotta', label: 'Warm Clay · $32', price: 32 },
    ],
    details: [
      { label: 'The finish', value: 'Soft-focus · Natural flush' },
      { label: 'Key ingredients', value: 'Jojoba esters, squalane & vitamin E' },
      { label: 'How to wear', value: 'Tap onto cheeks with fingertips and blend outward.' },
      { label: 'Shipping & returns', value: 'Free shipping over $75. Easy 30-day returns.' },
    ],
    editorialEyebrow: 'SECOND-SKIN COLOR',
    editorialTitle: 'A quiet flush,\nmade to blend\nin seconds.',
    notes: [
      { number: '01 / SQUALANE', title: 'Squalane', description: 'Melts cleanly on contact' },
      { number: '02 / JOJOBA', title: 'Jojoba', description: 'Balances without heaviness' },
      { number: '03 / PETAL', title: 'Petal Tint', description: 'Soft, lit-from-within warmth' },
    ],
    featuredOrder: 4,
  },
  {
    id: 'lash-veil-mascara',
    slug: 'lash-veil-mascara',
    name: 'Lash Veil Mascara',
    price: 30,
    subtitle: 'Lengthening mascara · Noir',
    category: 'Makeup',
    subCategory: 'Eyes',
    badge: 'NEW',
    rating: 5.0,
    reviewCount: 38,
    image: require('../../assets/images/prod-lash-veil-mascara.jpg'),
    gallery: [require('../../assets/images/prod-lash-veil-mascara.jpg'), IMAGES.heroMakeup],
    eyebrow: 'LENGTHENING MASCARA',
    description:
      'Feathery length and clean separation that stays smudge-free through long days and rinses away gently with warm water.',
    variants: [{ id: 'noir', label: 'Noir · $30', price: 30 }],
    details: [
      { label: 'The finish', value: 'Defined · Fluttery · Smudge-proof' },
      { label: 'Key ingredients', value: 'Carnauba wax, panthenol & castor seed oil' },
      { label: 'How to wear', value: 'Sweep from root to tip in gentle upward strokes.' },
      { label: 'Shipping & returns', value: 'Free shipping over $75. Ophthalmologist tested.' },
    ],
    editorialEyebrow: 'FRAMED WITH EASE',
    editorialTitle: 'Defined lashes,\nnever heavy\nor stiff.',
    notes: [
      { number: '01 / PANTHENOL', title: 'Panthenol', description: 'Conditions delicate lashes' },
      { number: '02 / CASTOR OIL', title: 'Castor Oil', description: 'Supports soft flexibility' },
      { number: '03 / NOIR', title: 'Mineral Noir', description: 'Deep, clean definition' },
    ],
    featuredOrder: 5,
  },
  {
    id: 'petal-lip-oil',
    slug: 'petal-lip-oil',
    name: 'Petal Lip Oil',
    price: 26,
    subtitle: 'Nourishing lip oil · Rosé',
    category: 'Makeup',
    subCategory: 'Lips',
    badge: 'NEW',
    rating: 5.0,
    reviewCount: 38,
    image: require('../../assets/images/prod-petal-lip-oil.jpg'),
    gallery: [require('../../assets/images/prod-petal-lip-oil.jpg'), IMAGES.heroMakeup],
    eyebrow: 'NOURISHING LIP OIL',
    description:
      'Glossy without the stickiness. A botanical lip elixir that wraps lips in sheer rosé sheen and lasting cushion.',
    variants: [{ id: 'rose', label: 'Rosé · $26', price: 26 }],
    details: [
      { label: 'The finish', value: 'Sheer glass sheen · Plush comfort' },
      { label: 'Key ingredients', value: 'Sweet almond, camellia & rosehip oil' },
      { label: 'How to wear', value: 'Wear alone for subtle shine or over The Satin Lip.' },
      { label: 'Shipping & returns', value: 'Free shipping over $75. Easy 30-day returns.' },
    ],
    editorialEyebrow: 'DAILY NOURISHMENT',
    editorialTitle: 'Soft gloss,\npure botanical\ncare.',
    notes: [
      { number: '01 / CAMELLIA', title: 'Camellia', description: 'Silky cushion and shine' },
      { number: '02 / ALMOND', title: 'Sweet Almond', description: 'Locks in lasting moisture' },
      { number: '03 / ROSE', title: 'Sheer Rosé', description: 'Subtle, healthy radiance' },
    ],
    featuredOrder: 6,
  },
  {
    id: 'cloud-cream',
    slug: 'cloud-cream',
    name: 'Cloud Cream',
    price: 48,
    subtitle: 'Daily moisturizer · 50 ml',
    category: 'Skincare',
    subCategory: 'Hydrate',
    badge: 'DAILY ESSENTIAL',
    rating: 5.0,
    reviewCount: 38,
    image: require('../../assets/images/prod-cloud-cream.jpg'),
    gallery: [require('../../assets/images/prod-cloud-cream.jpg'), IMAGES.heroSkincare],
    eyebrow: 'DAILY MOISTURIZER',
    description:
      'Whipped barrier-supporting moisture that feels airy on contact and leaves skin velvety, balanced, and deeply comforted.',
    variants: [
      { id: '50ml', label: '50 ml · $48', price: 48 },
      { id: 'refill', label: 'Refill · $40', price: 40 },
    ],
    details: [
      { label: 'The texture', value: 'Whipped cream · Velvety finish' },
      { label: 'Key ingredients', value: 'Ceramides, oat milk & plant squalane' },
      { label: 'How to wear', value: 'Smooth over face and neck after serum morning and night.' },
      { label: 'Shipping & returns', value: 'Free shipping over $75. Fragrance-free formula.' },
    ],
    editorialEyebrow: 'BARRIER COMFORT',
    editorialTitle: 'Rich care\nthat breathes\nlike air.',
    notes: [
      { number: '01 / CERAMIDES', title: 'Ceramides', description: 'Reinforces skin barrier' },
      { number: '02 / OAT MILK', title: 'Oat Milk', description: 'Calms visible redness' },
      { number: '03 / SQUALANE', title: 'Squalane', description: 'Weightless, velvety seal' },
    ],
    featuredOrder: 7,
  },
  {
    id: 'soft-start-cleanser',
    slug: 'soft-start-cleanser',
    name: 'Soft Start Cleanser',
    price: 34,
    subtitle: 'Gentle cleanser · 150 ml',
    category: 'Skincare',
    subCategory: 'Cleanse',
    badge: 'DAILY ESSENTIAL',
    rating: 5.0,
    reviewCount: 38,
    image: require('../../assets/images/prod-soft-start-cleanser.jpg'),
    gallery: [require('../../assets/images/prod-soft-start-cleanser.jpg'), IMAGES.heroSkincare],
    eyebrow: 'GENTLE CLEANSER',
    description:
      'A milky, pH-balanced gel cleanser that lifts away the day without ever stripping your skin’s natural calm.',
    variants: [{ id: '150ml', label: '150 ml · $34', price: 34 }],
    details: [
      { label: 'The texture', value: 'Silky gel-milk · Non-foaming' },
      { label: 'Key ingredients', value: 'Chamomile, glycerin & amino surfactants' },
      { label: 'How to wear', value: 'Massage onto damp skin for 30 seconds and rinse warm.' },
      { label: 'Shipping & returns', value: 'Free shipping over $75. Suitable for sensitive skin.' },
    ],
    editorialEyebrow: 'FIRST STEP RITUAL',
    editorialTitle: 'Clean skin,\nnever tight\nor hurried.',
    notes: [
      { number: '01 / CHAMOMILE', title: 'Chamomile', description: 'Gentle, soothing botanical' },
      { number: '02 / GLYCERIN', title: 'Glycerin', description: 'Preserves soft hydration' },
      { number: '03 / AMINO', title: 'Amino Base', description: 'Lifts makeup cleanly' },
    ],
    featuredOrder: 8,
  },
  {
    id: 'golden-hour-oil',
    slug: 'golden-hour-oil',
    name: 'Golden Hour Oil',
    price: 58,
    subtitle: 'Nourishing face oil · 30 ml',
    category: 'Skincare',
    subCategory: 'Nourish',
    badge: 'NEW',
    rating: 5.0,
    reviewCount: 38,
    image: require('../../assets/images/prod-golden-hour-oil.jpg'),
    gallery: [require('../../assets/images/prod-golden-hour-oil.jpg'), IMAGES.heroSkincare],
    eyebrow: 'NOURISHING FACE OIL',
    description:
      'Cold-pressed botanical oils rich in antioxidants and essential fatty acids to restore late-afternoon luminosity.',
    variants: [{ id: '30ml', label: '30 ml · $58', price: 58 }],
    details: [
      { label: 'The texture', value: 'Dry golden oil · Fast-absorbing' },
      { label: 'Key ingredients', value: 'Marula, sea buckthorn & evening primrose' },
      { label: 'How to wear', value: 'Warm 3 drops between palms and press in as your final step.' },
      { label: 'Shipping & returns', value: 'Free shipping over $75. Cold-pressed & vegan.' },
    ],
    editorialEyebrow: 'EVENING RESTORE',
    editorialTitle: 'Warm botanicals\nfor a quiet\nglow.',
    notes: [
      { number: '01 / MARULA', title: 'Marula', description: 'Deeply replenishing lipids' },
      { number: '02 / BUCKTHORN', title: 'Sea Buckthorn', description: 'Radiant vitamin boost' },
      { number: '03 / PRIMROSE', title: 'Primrose', description: 'Softens overnight' },
    ],
    featuredOrder: 9,
  },
  {
    id: 'rose-02',
    slug: 'rose-02',
    name: 'Rose No. 02',
    price: 98,
    subtitle: 'Eau de parfum · 50 ml',
    category: 'Fragrance',
    subCategory: 'Floral',
    badge: 'FLORAL',
    rating: 5.0,
    reviewCount: 38,
    image: require('../../assets/images/prod-rose-02.jpg'),
    gallery: [require('../../assets/images/prod-rose-02.jpg'), IMAGES.heroFragrance],
    eyebrow: 'EAU DE PARFUM',
    description:
      'Crisp pink pepper over bruised damask rose and clean skin musk. A modern floral with warmth, edge, and quiet poise.',
    variants: [
      { id: '50ml', label: '50 ml · $98', price: 98 },
      { id: 'discovery', label: 'Discovery · $24', price: 24 },
    ],
    details: [
      { label: 'The scent', value: 'Floral · Crisp · Airy' },
      { label: 'Key notes', value: 'Damask rose, pink pepper & skin musk' },
      { label: 'How to wear', value: 'Mist onto wrists and collarbone for an airy trail.' },
      { label: 'Shipping & returns', value: 'Free shipping over $75. Complimentary sample included.' },
    ],
    editorialEyebrow: 'THE SCENT OF A FEELING',
    editorialTitle: 'Fresh petals,\nsoftly grounded\nin skin.',
    notes: [
      { number: '01 / PINK PEPPER', title: 'Pink Pepper', description: 'Bright, sparkling lift' },
      { number: '02 / DAMASK ROSE', title: 'Damask Rose', description: 'Velvety, modern bloom' },
      { number: '03 / MUSK', title: 'White Musk', description: 'Clean, lingering warmth' },
    ],
    featuredOrder: 10,
  },
  {
    id: 'neroli-01',
    slug: 'neroli-01',
    name: 'Neroli No. 01',
    price: 98,
    subtitle: 'Eau de parfum · 50 ml',
    category: 'Fragrance',
    subCategory: 'Citrus',
    badge: 'CITRUS',
    rating: 5.0,
    reviewCount: 38,
    image: require('../../assets/images/prod-neroli-01.jpg'),
    gallery: [require('../../assets/images/prod-neroli-01.jpg'), IMAGES.heroFragrance],
    eyebrow: 'EAU DE PARFUM',
    description:
      'Sun-drenched orange blossom, bitter petitgrain, and soft cedarwood. Like open linen curtains on a late morning.',
    variants: [
      { id: '50ml', label: '50 ml · $98', price: 98 },
      { id: 'discovery', label: 'Discovery · $24', price: 24 },
    ],
    details: [
      { label: 'The scent', value: 'Citrus · Radiant · Clean' },
      { label: 'Key notes', value: 'Neroli blossom, bergamot & white cedar' },
      { label: 'How to wear', value: 'Spritz generously after your morning shower.' },
      { label: 'Shipping & returns', value: 'Free shipping over $75. Complimentary sample included.' },
    ],
    editorialEyebrow: 'THE SCENT OF A FEELING',
    editorialTitle: 'Morning light\ncaptured in\nglass.',
    notes: [
      { number: '01 / BERGAMOT', title: 'Bergamot', description: 'Crisp Mediterranean zest' },
      { number: '02 / NEROLI', title: 'Neroli', description: 'Sunlit orange blossom' },
      { number: '03 / CEDAR', title: 'White Cedar', description: 'Dry, airy serenity' },
    ],
    featuredOrder: 11,
  },
  {
    id: 'the-discovery-set',
    slug: 'the-discovery-set',
    name: 'The Discovery Set',
    price: 24,
    subtitle: 'Three signature scents · 3 × 2 ml',
    category: 'Fragrance',
    subCategory: 'Discovery',
    badge: 'FIND YOUR SCENT',
    rating: 5.0,
    reviewCount: 38,
    image: require('../../assets/images/prod-discovery-set.jpg'),
    gallery: [require('../../assets/images/prod-discovery-set.jpg'), IMAGES.heroFragrance],
    eyebrow: 'DISCOVERY EDITION',
    description:
      'Explore Santal No. 04, Rose No. 02, and Neroli No. 01 at your own pace. Includes a $24 credit toward your next full bottle.',
    variants: [{ id: '3x2ml', label: '3 × 2 ml · $24', price: 24 }],
    details: [
      { label: 'Inside the box', value: 'Santal No. 04, Rose No. 02 & Neroli No. 01' },
      { label: 'Format', value: 'Three 2 ml glass atomizers' },
      { label: 'How to wear', value: 'Try each scent over a full day to notice how it unfolds.' },
      { label: 'Shipping & returns', value: 'Complimentary shipping on orders $75+.' },
    ],
    editorialEyebrow: 'THE DISCOVERY EDIT',
    editorialTitle: 'Three moods.\nFind the one\nthat stays.',
    notes: [
      { number: '01 / SANTAL 04', title: 'Santal No. 04', description: 'Warm sandalwood & iris' },
      { number: '02 / ROSE 02', title: 'Rose No. 02', description: 'Damask rose & musk' },
      { number: '03 / NEROLI 01', title: 'Neroli No. 01', description: 'Orange blossom & cedar' },
    ],
    featuredOrder: 12,
  },
];

export const MOST_LOVED_SLUGS = [
  'santal-no-04',
  'the-satin-lip',
  'dew-drop-serum',
  'soft-focus-blush',
];

export const SEARCH_INSPIRATION_TERMS = [
  'Santal',
  'Lip color',
  'Serum',
  'Discovery set',
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductsByCategory(category: CategorySlug): Product[] {
  return PRODUCTS.filter((p) => p.category === category);
}
