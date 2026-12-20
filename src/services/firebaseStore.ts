import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { firebaseAuth, firebaseDb, isFirebaseConfigured } from '@/lib/firebase';
import {
  CategorySlug,
  IMAGES,
  Product,
  ProductDetailRow,
  ProductNote,
  ProductVariant,
  PRODUCTS,
} from '@/data/catalog';

export type UserRole = 'user' | 'admin' | 'superadmin';

export interface StoredUserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  createdAtMs?: number;
}

function normalizeRole(raw: unknown): UserRole {
  if (raw === 'superadmin' || raw === 'admin') return raw;
  return 'user';
}

export interface OrderLineItem {
  productId: string;
  slug: string;
  name: string;
  variantId: string;
  variantLabel: string;
  price: number;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  items: OrderLineItem[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  shippingCost: number;
  totalBeforeTax: number;
  giftWrap: boolean;
  status: string;
  createdAtMs: number;
}

export interface CreateOrderInput {
  userId: string | null;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  items: OrderLineItem[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  shippingCost: number;
  totalBeforeTax: number;
  giftWrap: boolean;
}

interface FirestoreProductDoc {
  id?: string;
  slug?: string;
  name?: string;
  price?: number;
  subtitle?: string;
  category?: CategorySlug;
  subCategory?: string;
  badge?: string;
  homeBadge?: string;
  rating?: number;
  reviewCount?: number;
  imageUrl?: string;
  galleryUrls?: string[];
  eyebrow?: string;
  description?: string;
  variants?: ProductVariant[];
  details?: ProductDetailRow[];
  editorialEyebrow?: string;
  editorialTitle?: string;
  notes?: ProductNote[];
  featuredOrder?: number;
}

function extractImageUri(source: Product['image']): string | null {
  if (typeof source === 'object' && source !== null && 'uri' in source) {
    const uri = (source as { uri?: string }).uri;
    return typeof uri === 'string' && uri.trim() ? uri.trim() : null;
  }
  return null;
}

function serializeProductForFirestore(product: Product) {
  const imageUrl = extractImageUri(product.image);
  const galleryUrls = product.gallery
    .map(extractImageUri)
    .filter((u): u is string => Boolean(u));

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    subtitle: product.subtitle,
    category: product.category,
    subCategory: product.subCategory,
    badge: product.badge,
    homeBadge: product.homeBadge ?? null,
    rating: product.rating,
    reviewCount: product.reviewCount,
    imageUrl,
    galleryUrls,
    eyebrow: product.eyebrow,
    description: product.description,
    variants: product.variants,
    details: product.details,
    editorialEyebrow: product.editorialEyebrow,
    editorialTitle: product.editorialTitle,
    notes: product.notes,
    featuredOrder: product.featuredOrder,
  };
}

function defaultCategoryImage(category?: CategorySlug) {
  if (category === 'Makeup') return IMAGES.heroMakeup;
  if (category === 'Skincare') return IMAGES.heroSkincare;
  if (category === 'Fragrance') return IMAGES.heroFragrance;
  return IMAGES.heroHome;
}

function hydrateFirestoreProduct(docId: string, data: FirestoreProductDoc): Product {
  const matchedLocal = PRODUCTS.find(
    (p) => p.slug === (data.slug ?? docId) || p.id === docId
  );
  const fallback = matchedLocal ?? PRODUCTS[0];
  const fallbackImg = matchedLocal
    ? matchedLocal.image
    : defaultCategoryImage(data.category);

  const image = data.imageUrl ? { uri: data.imageUrl } : fallbackImg;
  const gallery =
    Array.isArray(data.galleryUrls) && data.galleryUrls.length > 0
      ? data.galleryUrls.map((uri) => ({ uri }))
      : matchedLocal
      ? matchedLocal.gallery
      : [image];

  return {
    id: data.id ?? docId,
    slug: data.slug ?? fallback.slug,
    name: data.name ?? fallback.name,
    price: typeof data.price === 'number' ? data.price : fallback.price,
    subtitle: data.subtitle ?? fallback.subtitle,
    category: data.category ?? fallback.category,
    subCategory: data.subCategory ?? fallback.subCategory,
    badge: data.badge ?? fallback.badge,
    homeBadge: data.homeBadge ?? fallback.homeBadge,
    rating: typeof data.rating === 'number' ? data.rating : fallback.rating,
    reviewCount:
      typeof data.reviewCount === 'number'
        ? data.reviewCount
        : fallback.reviewCount,
    image,
    gallery: gallery.length > 0 ? gallery : [IMAGES.heroHome],
    eyebrow: data.eyebrow ?? fallback.eyebrow,
    description: data.description ?? fallback.description,
    variants:
      Array.isArray(data.variants) && data.variants.length > 0
        ? data.variants
        : fallback.variants,
    details:
      Array.isArray(data.details) && data.details.length > 0
        ? data.details
        : fallback.details,
    editorialEyebrow: data.editorialEyebrow ?? fallback.editorialEyebrow,
    editorialTitle: data.editorialTitle ?? fallback.editorialTitle,
    notes:
      Array.isArray(data.notes) && data.notes.length > 0
        ? data.notes
        : fallback.notes,
    featuredOrder:
      typeof data.featuredOrder === 'number'
        ? data.featuredOrder
        : fallback.featuredOrder,
  };
}

export async function seedProductsToFirestore(): Promise<Product[]> {
  if (!isFirebaseConfigured || !firebaseDb) {
    return PRODUCTS;
  }
  const batch = writeBatch(firebaseDb);
  for (const product of PRODUCTS) {
    const ref = doc(firebaseDb, 'products', product.id);
    batch.set(
      ref,
      {
        ...serializeProductForFirestore(product),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }
  await batch.commit();
  return PRODUCTS;
}

export async function fetchProductsFromFirestore(): Promise<{
  products: Product[];
  fromFirestore: boolean;
}> {
  if (!isFirebaseConfigured || !firebaseDb) {
    return { products: PRODUCTS, fromFirestore: false };
  }

  const snap = await getDocs(collection(firebaseDb, 'products'));
  if (snap.empty) {
    try {
      await seedProductsToFirestore();
      return { products: PRODUCTS, fromFirestore: true };
    } catch {
      return { products: PRODUCTS, fromFirestore: false };
    }
  }

  const hydrated = snap.docs
    .map((d) => hydrateFirestoreProduct(d.id, d.data() as FirestoreProductDoc))
    .sort((a, b) => a.featuredOrder - b.featuredOrder);

  return { products: hydrated, fromFirestore: true };
}

export async function saveProductToFirestore(product: Product): Promise<void> {
  if (!isFirebaseConfigured || !firebaseDb) {
    throw new Error('Firebase is not configured.');
  }
  await setDoc(
    doc(firebaseDb, 'products', product.id),
    {
      ...serializeProductForFirestore(product),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  if (!isFirebaseConfigured || !firebaseDb) {
    throw new Error('Firebase is not configured.');
  }
  await deleteDoc(doc(firebaseDb, 'products', productId));
}

export async function registerUserWithFirebase(
  email: string,
  password: string,
  name: string
): Promise<StoredUserProfile> {
  if (!isFirebaseConfigured || !firebaseAuth || !firebaseDb) {
    throw new Error('Firebase is not configured.');
  }

  const trimmedEmail = email.trim();
  const displayName = name.trim() || trimmedEmail.split('@')[0] || 'Guest';

  const cred = await createUserWithEmailAndPassword(
    firebaseAuth,
    trimmedEmail,
    password
  );
  await updateProfile(cred.user, { displayName });

  await setDoc(doc(firebaseDb, 'users', cred.user.uid), {
    uid: cred.user.uid,
    name: displayName,
    email: trimmedEmail,
    role: 'user',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    uid: cred.user.uid,
    name: displayName,
    email: trimmedEmail,
    role: 'user',
  };
}

export async function loginUserWithFirebase(
  email: string,
  password: string
): Promise<StoredUserProfile> {
  if (!isFirebaseConfigured || !firebaseAuth || !firebaseDb) {
    throw new Error('Firebase is not configured.');
  }

  const trimmedEmail = email.trim();
  const cred = await signInWithEmailAndPassword(
    firebaseAuth,
    trimmedEmail,
    password
  );

  const userRef = doc(firebaseDb, 'users', cred.user.uid);
  const existing = await getDoc(userRef);
  const existingData = existing.exists()
    ? (existing.data() as { name?: string; email?: string; role?: unknown })
    : null;

  const displayName =
    existingData?.name ||
    cred.user.displayName ||
    trimmedEmail.split('@')[0] ||
    'Guest';

  const role = normalizeRole(existingData?.role);

  await setDoc(
    userRef,
    {
      uid: cred.user.uid,
      name: displayName,
      email: cred.user.email ?? trimmedEmail,
      role,
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  return {
    uid: cred.user.uid,
    name: displayName,
    email: cred.user.email ?? trimmedEmail,
    role,
  };
}

export async function fetchUserProfileFromFirestore(
  uid: string,
  fallbackEmail: string,
  fallbackName?: string | null
): Promise<StoredUserProfile> {
  const defaultName =
    fallbackName?.trim() || fallbackEmail.split('@')[0] || 'Guest';

  if (!isFirebaseConfigured || !firebaseDb) {
    return { uid, email: fallbackEmail, name: defaultName, role: 'user' };
  }

  try {
    const snap = await getDoc(doc(firebaseDb, 'users', uid));
    if (snap.exists()) {
      const data = snap.data() as { name?: string; email?: string; role?: unknown };
      return {
        uid,
        name: data.name || defaultName,
        email: data.email || fallbackEmail,
        role: normalizeRole(data.role),
      };
    }
  } catch {
    // Fall back to auth user metadata
  }
  return { uid, email: fallbackEmail, name: defaultName, role: 'user' };
}

export async function fetchAllUsersFromFirestore(): Promise<StoredUserProfile[]> {
  if (!isFirebaseConfigured || !firebaseDb) {
    return [];
  }
  const snap = await getDocs(collection(firebaseDb, 'users'));
  return snap.docs
    .map((d) => {
      const data = d.data() as {
        uid?: string;
        name?: string;
        email?: string;
        role?: unknown;
        createdAt?: Timestamp;
      };
      const createdAtMs =
        data.createdAt && typeof data.createdAt.toMillis === 'function'
          ? data.createdAt.toMillis()
          : 0;
      return {
        uid: data.uid ?? d.id,
        name: data.name ?? 'User',
        email: data.email ?? '',
        role: normalizeRole(data.role),
        createdAtMs,
      };
    })
    .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
}

export async function updateUserRoleInFirestore(
  uid: string,
  role: UserRole
): Promise<void> {
  if (!isFirebaseConfigured || !firebaseDb) {
    throw new Error('Firebase is not configured.');
  }
  await setDoc(
    doc(firebaseDb, 'users', uid),
    {
      role,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function sendFirebasePasswordReset(email: string): Promise<void> {
  if (!isFirebaseConfigured || !firebaseAuth) {
    throw new Error('Firebase is not configured.');
  }
  await sendPasswordResetEmail(firebaseAuth, email.trim());
}

export async function logoutFirebaseUser(): Promise<void> {
  if (!isFirebaseConfigured || !firebaseAuth) return;
  await signOut(firebaseAuth);
}

export async function placeOrderInFirestore(
  input: CreateOrderInput
): Promise<OrderRecord> {
  const orderNumber = `ARM-${Date.now().toString().slice(-6)}`;

  if (!isFirebaseConfigured || !firebaseDb) {
    return {
      id: orderNumber,
      orderNumber,
      ...input,
      status: 'placed',
      createdAtMs: Date.now(),
    };
  }

  const docRef = await addDoc(collection(firebaseDb, 'orders'), {
    orderNumber,
    userId: input.userId,
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    shippingAddress: input.shippingAddress,
    items: input.items,
    subtotal: input.subtotal,
    discount: input.discount,
    promoCode: input.promoCode,
    shippingCost: input.shippingCost,
    totalBeforeTax: input.totalBeforeTax,
    giftWrap: input.giftWrap,
    status: 'placed',
    createdAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    orderNumber,
    ...input,
    status: 'placed',
    createdAtMs: Date.now(),
  };
}

export type OrderStatus = 'placed' | 'processing' | 'shipped' | 'delivered';

function mapOrderDoc(id: string, data: Record<string, unknown>): OrderRecord {
  const createdAt = data.createdAt as Timestamp | undefined;
  const createdAtMs =
    createdAt && typeof createdAt.toMillis === 'function'
      ? createdAt.toMillis()
      : Date.now();

  return {
    id,
    orderNumber: String(data.orderNumber ?? id.slice(0, 8)),
    userId: (data.userId as string | null) ?? null,
    customerName: String(data.customerName ?? ''),
    customerEmail: String(data.customerEmail ?? ''),
    shippingAddress: String(data.shippingAddress ?? ''),
    items: Array.isArray(data.items) ? (data.items as OrderLineItem[]) : [],
    subtotal: Number(data.subtotal ?? 0),
    discount: Number(data.discount ?? 0),
    promoCode: (data.promoCode as string | null) ?? null,
    shippingCost: Number(data.shippingCost ?? 0),
    totalBeforeTax: Number(data.totalBeforeTax ?? 0),
    giftWrap: Boolean(data.giftWrap),
    status: String(data.status ?? 'placed'),
    createdAtMs,
  };
}

export async function fetchOrdersForUserFromFirestore(
  uid: string
): Promise<OrderRecord[]> {
  if (!isFirebaseConfigured || !firebaseDb) {
    return [];
  }

  const q = query(
    collection(firebaseDb, 'orders'),
    where('userId', '==', uid)
  );
  const snap = await getDocs(q);

  return snap.docs
    .map((d) => mapOrderDoc(d.id, d.data() as Record<string, unknown>))
    .sort((a, b) => b.createdAtMs - a.createdAtMs);
}

export async function fetchAllOrdersFromFirestore(): Promise<OrderRecord[]> {
  if (!isFirebaseConfigured || !firebaseDb) {
    return [];
  }

  const snap = await getDocs(collection(firebaseDb, 'orders'));
  return snap.docs
    .map((d) => mapOrderDoc(d.id, d.data() as Record<string, unknown>))
    .sort((a, b) => b.createdAtMs - a.createdAtMs);
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  if (!isFirebaseConfigured || !firebaseDb) {
    throw new Error('Firebase is not configured.');
  }
  await setDoc(
    doc(firebaseDb, 'orders', orderId),
    {
      status,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
