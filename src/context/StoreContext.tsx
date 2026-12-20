import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import { Product, PRODUCTS } from '@/data/catalog';
import { firebaseAuth, isFirebaseConfigured } from '@/lib/firebase';
import {
  deleteProductFromFirestore,
  fetchOrdersForUserFromFirestore,
  fetchProductsFromFirestore,
  fetchUserProfileFromFirestore,
  loginUserWithFirebase,
  logoutFirebaseUser,
  OrderLineItem,
  OrderRecord,
  placeOrderInFirestore,
  registerUserWithFirebase,
  saveProductToFirestore,
  seedProductsToFirestore,
  sendFirebasePasswordReset,
  StoredUserProfile,
} from '@/services/firebaseStore';

export interface CartItem {
  productId: string;
  slug: string;
  variantId: string;
  variantLabel: string;
  price: number;
  quantity: number;
}

export type UserProfile = StoredUserProfile;

interface PlaceOrderInput {
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
}

interface StoreContextValue {
  firebaseReady: boolean;
  products: Product[];
  productsSyncedToFirestore: boolean;
  getProductBySlug: (slug: string) => Product | undefined;
  syncCatalogToFirestore: () => Promise<void>;
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  discount: number;
  shippingCost: number;
  totalBeforeTax: number;
  freeShippingThreshold: number;
  qualifiesFreeShipping: boolean;
  promoCode: string | null;
  promoError: string | null;
  giftWrap: boolean;
  setGiftWrap: (enabled: boolean) => void;
  addItem: (product: Product, variantId?: string, quantity?: number) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearBag: () => void;
  applyPromoCode: (code: string) => boolean;
  removePromoCode: () => void;
  user: UserProfile | null;
  authLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  orders: OrderRecord[];
  ordersLoading: boolean;
  refreshOrders: () => Promise<void>;
  placeOrder: (input: PlaceOrderInput) => Promise<OrderRecord>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const FREE_SHIPPING_THRESHOLD = 75;
const STANDARD_SHIPPING = 8;
const STORAGE_KEY = 'aroma_store_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

interface PersistedState {
  items: CartItem[];
  promoCode: string | null;
  giftWrap: boolean;
  user: UserProfile | null;
  localOrders: OrderRecord[];
}

function readPersistedState(): PersistedState {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          items: Array.isArray(parsed.items) ? parsed.items : [],
          promoCode: typeof parsed.promoCode === 'string' ? parsed.promoCode : null,
          giftWrap: typeof parsed.giftWrap === 'boolean' ? parsed.giftWrap : false,
          user: parsed.user && parsed.user.email ? parsed.user : null,
          localOrders: Array.isArray(parsed.localOrders) ? parsed.localOrders : [],
        };
      }
    } catch {
      // Ignore corrupt storage
    }
  }
  return { items: [], promoCode: null, giftWrap: false, user: null, localOrders: [] };
}

function formatFirebaseError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return err instanceof Error ? err.message : 'Something went wrong. Please try again.';
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [initialState] = useState<PersistedState>(readPersistedState);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [productsSyncedToFirestore, setProductsSyncedToFirestore] = useState(false);

  const [items, setItems] = useState<CartItem[]>(initialState.items);
  const [promoCode, setPromoCode] = useState<string | null>(initialState.promoCode);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [giftWrap, setGiftWrap] = useState(initialState.giftWrap);

  const [user, setUser] = useState<UserProfile | null>(
    isFirebaseConfigured ? null : initialState.user
  );
  const [authLoading, setAuthLoading] = useState<boolean>(isFirebaseConfigured);

  const [orders, setOrders] = useState<OrderRecord[]>(
    isFirebaseConfigured ? [] : initialState.localOrders
  );
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => setToastMessage(msg), []);

  // Persist local bag/fallback state on web
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            items,
            promoCode,
            giftWrap,
            user: isFirebaseConfigured ? null : user,
            localOrders: isFirebaseConfigured ? [] : orders,
          })
        );
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [items, promoCode, giftWrap, user, orders]);

  // Toast auto-dismiss
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Load products from Firestore (auto-seeds on first run)
  useEffect(() => {
    let active = true;
    if (!isFirebaseConfigured) return undefined;

    fetchProductsFromFirestore()
      .then((res) => {
        if (!active) return;
        setProducts(res.products);
        setProductsSyncedToFirestore(res.fromFirestore);
      })
      .catch(() => {
        // Keep local catalog fallback on network/rules error
      });

    return () => {
      active = false;
    };
  }, []);

  const loadOrdersForUid = useCallback(async (uid: string) => {
    if (!isFirebaseConfigured) return;
    setOrdersLoading(true);
    try {
      const list = await fetchOrdersForUserFromFirestore(uid);
      setOrders(list);
    } catch {
      // Ignore if Firestore rules block or offline
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    if (!isFirebaseConfigured || !firebaseAuth) return undefined;

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setOrders([]);
        setAuthLoading(false);
        return;
      }

      const profile = await fetchUserProfileFromFirestore(
        fbUser.uid,
        fbUser.email ?? '',
        fbUser.displayName
      );
      setUser(profile);
      setAuthLoading(false);
      await loadOrdersForUid(fbUser.uid);
    });

    return unsubscribe;
  }, [loadOrdersForUid]);

  const getProductBySlug = useCallback(
    (slug: string) => products.find((p) => p.slug === slug),
    [products]
  );

  const syncCatalogToFirestore = useCallback(async () => {
    if (!isFirebaseConfigured) {
      showToast('Add your Firebase keys to .env to sync products.');
      return;
    }
    const synced = await seedProductsToFirestore();
    setProducts(synced);
    setProductsSyncedToFirestore(true);
    showToast('Catalog synced to Firestore.');
  }, [showToast]);

  const saveProduct = useCallback(
    async (product: Product) => {
      if (isFirebaseConfigured) {
        await saveProductToFirestore(product);
        setProductsSyncedToFirestore(true);
      }
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        const next = exists
          ? prev.map((p) => (p.id === product.id ? product : p))
          : [...prev, product];
        return next.sort((a, b) => a.featuredOrder - b.featuredOrder);
      });
      showToast(`${product.name} saved`);
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      if (isFirebaseConfigured) {
        await deleteProductFromFirestore(productId);
      }
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      showToast('Product removed');
    },
    [showToast]
  );

  const addItem = useCallback(
    (product: Product, variantId?: string, quantity = 1) => {
      const selectedVariant =
        product.variants.find((v) => v.id === variantId) ?? product.variants[0];

      setItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) =>
            item.productId === product.id && item.variantId === selectedVariant.id
        );
        if (existingIndex >= 0) {
          const next = [...prev];
          next[existingIndex] = {
            ...next[existingIndex],
            quantity: next[existingIndex].quantity + quantity,
          };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            variantId: selectedVariant.id,
            variantLabel: selectedVariant.label,
            price: selectedVariant.price,
            quantity,
          },
        ];
      });
      showToast(`Added ${product.name} to your bag`);
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      if (quantity <= 0) {
        setItems((prev) =>
          prev.filter(
            (item) => !(item.productId === productId && item.variantId === variantId)
          )
        );
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity }
            : item
        )
      );
    },
    []
  );

  const removeItem = useCallback((productId: string, variantId: string) => {
    setItems((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variantId === variantId)
      )
    );
  }, []);

  const clearBag = useCallback(() => {
    setItems([]);
    setPromoCode(null);
    setPromoError(null);
  }, []);

  const applyPromoCode = useCallback(
    (rawCode: string): boolean => {
      const cleaned = rawCode.trim().toUpperCase();
      if (!cleaned) {
        setPromoError('Enter a promo code to apply.');
        return false;
      }
      if (cleaned === 'AROMA10' || cleaned === 'RITUAL15' || cleaned === 'WELCOME') {
        setPromoCode(cleaned);
        setPromoError(null);
        showToast(`Code ${cleaned} applied`);
        return true;
      }
      setPromoError('Try code AROMA10 for 10% off your ritual.');
      return false;
    },
    [showToast]
  );

  const removePromoCode = useCallback(() => {
    setPromoCode(null);
    setPromoError(null);
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!isFirebaseConfigured) {
        const displayName = email.trim().split('@')[0] || 'Guest';
        setUser({
          uid: `local-${Date.now()}`,
          email: email.trim(),
          name: displayName,
          role: 'user',
        });
        showToast(`Signed in locally as ${displayName}`);
        return;
      }
      try {
        const profile = await loginUserWithFirebase(email, password);
        setUser(profile);
        showToast(`Welcome back, ${profile.name}`);
      } catch (err) {
        const message = formatFirebaseError(err);
        showToast(message);
        throw new Error(message);
      }
    },
    [showToast]
  );

  const register = useCallback(
    async (email: string, password: string, name: string) => {
      if (!isFirebaseConfigured) {
        const displayName = name.trim() || email.trim().split('@')[0] || 'Guest';
        setUser({
          uid: `local-${Date.now()}`,
          email: email.trim(),
          name: displayName,
          role: 'user',
        });
        showToast(`Account created locally for ${displayName}`);
        return;
      }
      try {
        const profile = await registerUserWithFirebase(email, password, name);
        setUser(profile);
        showToast(`Welcome to AROMA, ${profile.name}`);
      } catch (err) {
        const message = formatFirebaseError(err);
        showToast(message);
        throw new Error(message);
      }
    },
    [showToast]
  );

  const resetPassword = useCallback(
    async (email: string) => {
      if (!email.trim() || !email.includes('@')) {
        showToast('Enter your email address first to reset your password.');
        return;
      }
      if (!isFirebaseConfigured) {
        showToast('Connect Firebase in .env to send real password reset emails.');
        return;
      }
      try {
        await sendFirebasePasswordReset(email);
        showToast('Password reset link sent to your email.');
      } catch (err) {
        showToast(formatFirebaseError(err));
      }
    },
    [showToast]
  );

  const signOut = useCallback(async () => {
    if (isFirebaseConfigured) {
      await logoutFirebaseUser();
    }
    setUser(null);
    setOrders([]);
    showToast('Signed out');
  }, [showToast]);

  const refreshOrders = useCallback(async () => {
    if (user?.uid && isFirebaseConfigured) {
      await loadOrdersForUid(user.uid);
    }
  }, [user, loadOrdersForUid]);

  const refreshProfile = useCallback(async () => {
    if (user?.uid && isFirebaseConfigured) {
      const updated = await fetchUserProfileFromFirestore(
        user.uid,
        user.email,
        user.name
      );
      setUser(updated);
      showToast(`Role synced: ${updated.role}`);
    }
  }, [user, showToast]);

  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';
  const isSuperAdmin = user?.role === 'superadmin';

  const totals = useMemo(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => {
      const product = products.find((p) => p.slug === item.slug);
      const unitPrice = item.price || product?.price || 0;
      return sum + unitPrice * item.quantity;
    }, 0);

    let discount = 0;
    if (promoCode === 'AROMA10' || promoCode === 'WELCOME') {
      discount = Math.round(subtotal * 0.1);
    } else if (promoCode === 'RITUAL15') {
      discount = Math.round(subtotal * 0.15);
    }

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const qualifiesFreeShipping =
      discountedSubtotal >= FREE_SHIPPING_THRESHOLD || discountedSubtotal === 0;
    const shippingCost =
      discountedSubtotal === 0
        ? 0
        : qualifiesFreeShipping
        ? 0
        : STANDARD_SHIPPING;
    const totalBeforeTax = discountedSubtotal + shippingCost;

    return {
      totalItems,
      subtotal,
      discount,
      shippingCost,
      totalBeforeTax,
      qualifiesFreeShipping,
    };
  }, [items, promoCode, products]);

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<OrderRecord> => {
      const orderItems: OrderLineItem[] = items.map((item) => {
        const product = products.find((p) => p.slug === item.slug);
        return {
          productId: item.productId,
          slug: item.slug,
          name: product?.name ?? item.slug,
          variantId: item.variantId,
          variantLabel: item.variantLabel,
          price: item.price,
          quantity: item.quantity,
        };
      });

      const created = await placeOrderInFirestore({
        userId: user?.uid ?? null,
        customerName: input.customerName.trim(),
        customerEmail: input.customerEmail.trim(),
        shippingAddress: input.shippingAddress.trim(),
        items: orderItems,
        subtotal: totals.subtotal,
        discount: totals.discount,
        promoCode,
        shippingCost: totals.shippingCost,
        totalBeforeTax: totals.totalBeforeTax,
        giftWrap,
      });

      setOrders((prev) => [created, ...prev]);
      clearBag();
      showToast(`Order ${created.orderNumber} saved`);
      return created;
    },
    [items, products, user, totals, promoCode, giftWrap, clearBag, showToast]
  );

  const value: StoreContextValue = {
    firebaseReady: isFirebaseConfigured,
    products,
    productsSyncedToFirestore,
    getProductBySlug,
    syncCatalogToFirestore,
    saveProduct,
    deleteProduct,
    items,
    ...totals,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    promoCode,
    promoError,
    giftWrap,
    setGiftWrap,
    addItem,
    updateQuantity,
    removeItem,
    clearBag,
    applyPromoCode,
    removePromoCode,
    user,
    authLoading,
    signIn,
    register,
    resetPassword,
    signOut,
    refreshProfile,
    isAdmin,
    isSuperAdmin,
    orders,
    ordersLoading,
    refreshOrders,
    placeOrder,
    toastMessage,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
