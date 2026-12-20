import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  COLORS,
  FONTS,
  isHovered,
  MAX_CONTENT_WIDTH,
  useResponsiveLayout,
} from '@/constants/theme';
import { CategorySlug, IMAGES, Product } from '@/data/catalog';
import { LayoutShell } from '@/components/LayoutShell';
import { useStore } from '@/context/StoreContext';
import {
  fetchAllOrdersFromFirestore,
  fetchAllUsersFromFirestore,
  OrderRecord,
  OrderStatus,
  StoredUserProfile,
  updateOrderStatusInFirestore,
  updateUserRoleInFirestore,
  UserRole,
} from '@/services/firebaseStore';

type AdminTab = 'users' | 'orders' | 'products';

const CATEGORIES: CategorySlug[] = ['Makeup', 'Skincare', 'Fragrance'];

interface ProductFormState {
  id: string | null;
  name: string;
  price: string;
  category: CategorySlug;
  subCategory: string;
  subtitle: string;
  badge: string;
  imageUrl: string;
  description: string;
}

const EMPTY_FORM: ProductFormState = {
  id: null,
  name: '',
  price: '',
  category: 'Fragrance',
  subCategory: 'Woody',
  subtitle: '',
  badge: 'NEW',
  imageUrl: '',
  description: '',
};

function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ORDER_STATUSES: OrderStatus[] = [
  'placed',
  'processing',
  'shipped',
  'delivered',
];

const ROLES: UserRole[] = ['user', 'admin', 'superadmin'];

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { isMobile, horizontalPadding } = useResponsiveLayout();
  const {
    firebaseReady,
    user,
    authLoading,
    isAdmin,
    isSuperAdmin,
    products,
    productsSyncedToFirestore,
    syncCatalogToFirestore,
    saveProduct,
    deleteProduct,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>(
    isSuperAdmin ? 'users' : 'orders'
  );
  const [allUsers, setAllUsers] = useState<StoredUserProfile[]>([]);
  const [allOrders, setAllOrders] = useState<OrderRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [productForm, setProductForm] = useState<ProductFormState>(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  const loadAdminData = useCallback(async () => {
    if (!firebaseReady || !isAdmin) return;
    setLoadingData(true);
    try {
      const [usersRes, ordersRes] = await Promise.all([
        fetchAllUsersFromFirestore(),
        fetchAllOrdersFromFirestore(),
      ]);
      setAllUsers(usersRes);
      setAllOrders(ordersRes);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to load admin data.'
      );
    } finally {
      setLoadingData(false);
    }
  }, [firebaseReady, isAdmin, showToast]);

  useEffect(() => {
    if (!firebaseReady || !isAdmin) return undefined;
    let active = true;

    Promise.all([
      fetchAllUsersFromFirestore(),
      fetchAllOrdersFromFirestore(),
    ])
      .then(([usersRes, ordersRes]) => {
        if (!active) return;
        setAllUsers(usersRes);
        setAllOrders(ordersRes);
      })
      .catch((err) => {
        if (!active) return;
        showToast(
          err instanceof Error ? err.message : 'Unable to load admin data.'
        );
      });

    return () => {
      active = false;
    };
  }, [firebaseReady, isAdmin, showToast]);

  const handleRoleChange = async (targetUser: StoredUserProfile, newRole: UserRole) => {
    if (!isSuperAdmin) {
      showToast('Only a Superadmin can change user roles.');
      return;
    }
    if (targetUser.uid === user?.uid && newRole !== 'superadmin') {
      showToast('You cannot remove your own Superadmin role.');
      return;
    }
    setBusyId(targetUser.uid);
    try {
      await updateUserRoleInFirestore(targetUser.uid, newRole);
      setAllUsers((prev) =>
        prev.map((u) => (u.uid === targetUser.uid ? { ...u, role: newRole } : u))
      );
      showToast(`Updated ${targetUser.name} to ${newRole.toUpperCase()}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update role.');
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (order: OrderRecord, status: OrderStatus) => {
    setBusyId(order.id);
    try {
      await updateOrderStatusInFirestore(order.id, status);
      setAllOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status } : o))
      );
      showToast(`Order ${order.orderNumber} marked as ${status}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update order.');
    } finally {
      setBusyId(null);
    }
  };

  const openNewProduct = () => {
    setProductForm(EMPTY_FORM);
    setEditorOpen(true);
  };

  const openEditProduct = (p: Product) => {
    const existingUri =
      typeof p.image === 'object' && p.image !== null && 'uri' in p.image
        ? String((p.image as { uri?: string }).uri ?? '')
        : '';

    setProductForm({
      id: p.id,
      name: p.name,
      price: String(p.price),
      category: p.category,
      subCategory: p.subCategory,
      subtitle: p.subtitle,
      badge: p.badge,
      imageUrl: existingUri,
      description: p.description,
    });
    setEditorOpen(true);
  };

  const handleSaveProduct = async () => {
    const trimmedName = productForm.name.trim();
    const numericPrice = Number(productForm.price);

    if (!trimmedName) {
      showToast('Enter a product name.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      showToast('Enter a valid price.');
      return;
    }

    const existing = productForm.id
      ? products.find((p) => p.id === productForm.id)
      : undefined;

    const generatedSlug =
      existing?.slug ?? (slugifyName(trimmedName) || `product-${Date.now()}`);
    const id = existing?.id ?? generatedSlug;

    const fallbackImg =
      productForm.category === 'Makeup'
        ? IMAGES.heroMakeup
        : productForm.category === 'Skincare'
        ? IMAGES.heroSkincare
        : IMAGES.heroFragrance;

    const imageSource = productForm.imageUrl.trim()
      ? { uri: productForm.imageUrl.trim() }
      : existing?.image ?? fallbackImg;

    const gallerySource = productForm.imageUrl.trim()
      ? [{ uri: productForm.imageUrl.trim() }]
      : existing?.gallery ?? [imageSource];

    const updatedVariants = existing?.variants?.length
      ? existing.variants.map((v, idx) =>
          idx === 0
            ? {
                ...v,
                label: `${v.label.split(' · ')[0]} · $${numericPrice}`,
                price: numericPrice,
              }
            : v
        )
      : [
          {
            id: 'standard',
            label: `Standard · $${numericPrice}`,
            price: numericPrice,
          },
        ];

    const nextProduct: Product = {
      id,
      slug: generatedSlug,
      name: trimmedName,
      price: numericPrice,
      subtitle:
        productForm.subtitle.trim() ||
        `${productForm.category} essential`,
      category: productForm.category,
      subCategory: productForm.subCategory.trim() || productForm.category,
      badge: (productForm.badge.trim() || 'NEW').toUpperCase(),
      homeBadge: existing?.homeBadge,
      rating: existing?.rating ?? 5.0,
      reviewCount: existing?.reviewCount ?? 1,
      image: imageSource,
      gallery: gallerySource,
      eyebrow:
        existing?.eyebrow ?? productForm.category.toUpperCase(),
      description:
        productForm.description.trim() ||
        'Thoughtfully formulated for your everyday ritual.',
      variants: updatedVariants,
      details: existing?.details ?? [
        { label: 'Category', value: productForm.category },
        {
          label: 'Shipping & returns',
          value: 'Complimentary shipping on orders $75+.',
        },
      ],
      editorialEyebrow: existing?.editorialEyebrow ?? 'THE EVERYDAY RITUAL',
      editorialTitle: existing?.editorialTitle ?? `${trimmedName},\nconsidered.`,
      notes: existing?.notes ?? [
        {
          number: '01 / FORMULA',
          title: trimmedName,
          description: 'Crafted with considered ingredients',
        },
      ],
      featuredOrder: existing?.featuredOrder ?? products.length + 1,
    };

    setSavingProduct(true);
    try {
      await saveProduct(nextProduct);
      setEditorOpen(false);
      setProductForm(EMPTY_FORM);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    setBusyId(product.id);
    try {
      await deleteProduct(product.id);
      if (productForm.id === product.id) {
        setEditorOpen(false);
        setProductForm(EMPTY_FORM);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete product.');
    } finally {
      setBusyId(null);
    }
  };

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
          {authLoading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator color={COLORS.burgundy} />
              <Text style={styles.bodyText}>Checking permissions...</Text>
            </View>
          ) : !user ? (
            <View style={styles.guardCard}>
              <Text style={styles.eyebrow}>RESTRICTED ACCESS</Text>
              <Text style={styles.heading}>Sign in required.</Text>
              <Text style={styles.bodyText}>
                Please sign in with an Admin or Superadmin account to access store
                management.
              </Text>
              <Pressable
                onPress={() => router.push('/account')}
                style={(state) => [
                  styles.primaryBtn,
                  isHovered(state) && { backgroundColor: COLORS.burgundyDark },
                ]}
              >
                <Text style={styles.primaryBtnText}>Go to sign in</Text>
                <Text style={styles.primaryBtnArrow}>↗</Text>
              </Pressable>
            </View>
          ) : !isAdmin ? (
            <View style={styles.guardCard}>
              <Text style={styles.eyebrow}>ACCESS RESTRICTED</Text>
              <Text style={styles.heading}>Customer account.</Text>
              <Text style={styles.bodyText}>
                Signed in as {user.email} ({user.role}). Only Admin and Superadmin
                accounts can view this dashboard.
              </Text>
              <Pressable
                onPress={() => router.push('/account')}
                style={(state) => [
                  styles.primaryBtn,
                  isHovered(state) && { backgroundColor: COLORS.burgundyDark },
                ]}
              >
                <Text style={styles.primaryBtnText}>Back to your account</Text>
                <Text style={styles.primaryBtnArrow}>↗</Text>
              </Pressable>
            </View>
          ) : (
            <>
              {/* Header */}
              <View style={[styles.headerRow, isMobile && styles.headerRowMobile]}>
                <View>
                  <Text style={styles.eyebrow}>
                    {isSuperAdmin ? 'SUPERADMIN CONSOLE' : 'ADMIN CONSOLE'}
                  </Text>
                  <Text style={[styles.heading, isMobile && styles.headingMobile]}>
                    {isSuperAdmin ? 'Store & role control.' : 'Store management.'}
                  </Text>
                </View>

                <Pressable
                  onPress={loadAdminData}
                  style={(state) => [
                    styles.outlineBtn,
                    isHovered(state) && { borderColor: COLORS.burgundy },
                  ]}
                >
                  <Text style={styles.outlineBtnText}>Refresh data</Text>
                </Pressable>
              </View>

              {/* Stats Row */}
              <View style={[styles.statsRow, isMobile && styles.statsRowMobile]}>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>YOUR ROLE</Text>
                  <Text style={styles.statValue}>
                    {isSuperAdmin ? 'Superadmin' : 'Admin'}
                  </Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>USERS</Text>
                  <Text style={styles.statValue}>{allUsers.length}</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>ORDERS</Text>
                  <Text style={styles.statValue}>{allOrders.length}</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>PRODUCTS</Text>
                  <Text style={styles.statValue}>{products.length}</Text>
                </View>
              </View>

              {/* Tabs */}
              <View style={styles.tabsRow}>
                {(
                  [
                    { key: 'users', label: `Users & Roles (${allUsers.length})` },
                    { key: 'orders', label: `Orders (${allOrders.length})` },
                    { key: 'products', label: `Products (${products.length})` },
                  ] as { key: AdminTab; label: string }[]
                ).map((t) => {
                  const active = activeTab === t.key;
                  return (
                    <Pressable
                      key={t.key}
                      onPress={() => setActiveTab(t.key)}
                      style={[styles.tabBtn, active && styles.tabBtnActive]}
                    >
                      <Text style={[styles.tabText, active && styles.tabTextActive]}>
                        {t.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {loadingData && (
                <ActivityIndicator
                  color={COLORS.burgundy}
                  style={{ marginBottom: 20, alignSelf: 'flex-start' }}
                />
              )}

              {/* Users & Roles Tab */}
              {activeTab === 'users' && (
                <View style={styles.panelSection}>
                  {!isSuperAdmin && (
                    <View style={styles.noticeBanner}>
                      <Text style={styles.noticeText}>
                        Viewing user directory as Admin. Only a Superadmin can promote or
                        change user roles.
                      </Text>
                    </View>
                  )}

                  {allUsers.length === 0 ? (
                    <Text style={styles.bodyText}>No users found in Firestore yet.</Text>
                  ) : (
                    <View style={styles.listGap}>
                      {allUsers.map((u) => (
                        <View
                          key={u.uid}
                          style={[styles.rowCard, isMobile && styles.rowCardMobile]}
                        >
                          <View style={styles.rowInfo}>
                            <Text style={styles.rowTitle}>{u.name}</Text>
                            <Text style={styles.rowSub}>{u.email}</Text>
                            <Text style={styles.rowMeta}>UID: {u.uid}</Text>
                          </View>

                          <View style={styles.roleControls}>
                            {ROLES.map((r) => {
                              const selected = u.role === r;
                              return (
                                <Pressable
                                  key={r}
                                  disabled={!isSuperAdmin || busyId === u.uid}
                                  onPress={() => handleRoleChange(u, r)}
                                  style={[
                                    styles.pillBtn,
                                    selected && styles.pillBtnActive,
                                    !isSuperAdmin && !selected && { opacity: 0.45 },
                                  ]}
                                >
                                  <Text
                                    style={[
                                      styles.pillText,
                                      selected && styles.pillTextActive,
                                    ]}
                                  >
                                    {r}
                                  </Text>
                                </Pressable>
                              );
                            })}
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}

              {/* Orders Tab */}
              {activeTab === 'orders' && (
                <View style={styles.panelSection}>
                  {allOrders.length === 0 ? (
                    <Text style={styles.bodyText}>No orders recorded in Firestore yet.</Text>
                  ) : (
                    <View style={styles.listGap}>
                      {allOrders.map((order) => (
                        <View key={order.id} style={styles.orderCard}>
                          <View style={styles.orderTopRow}>
                            <View>
                              <Text style={styles.rowTitle}>
                                {order.orderNumber} — ${order.totalBeforeTax}
                              </Text>
                              <Text style={styles.rowSub}>
                                {order.customerName} · {order.customerEmail}
                              </Text>
                            </View>
                            <Text style={styles.orderDate}>
                              {new Date(order.createdAtMs).toLocaleDateString()}
                            </Text>
                          </View>

                          <Text style={styles.rowMeta}>
                            Ship to: {order.shippingAddress}
                          </Text>
                          <Text style={styles.orderItems}>
                            {order.items
                              .map((i) => `${i.name} (${i.variantLabel}) × ${i.quantity}`)
                              .join(' · ')}
                          </Text>

                          <View style={styles.statusRow}>
                            {ORDER_STATUSES.map((s) => {
                              const active = order.status === s;
                              return (
                                <Pressable
                                  key={s}
                                  disabled={busyId === order.id}
                                  onPress={() => handleStatusChange(order, s)}
                                  style={[
                                    styles.pillBtn,
                                    active && styles.pillBtnActive,
                                  ]}
                                >
                                  <Text
                                    style={[
                                      styles.pillText,
                                      active && styles.pillTextActive,
                                    ]}
                                  >
                                    {s}
                                  </Text>
                                </Pressable>
                              );
                            })}
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}

              {/* Products Tab */}
              {activeTab === 'products' && (
                <View style={styles.panelSection}>
                  <View style={styles.productsToolbar}>
                    <Text style={styles.bodyText}>
                      Firestore sync:{' '}
                      {productsSyncedToFirestore ? 'Connected' : 'Local catalog'}
                    </Text>
                    <View style={styles.toolbarBtns}>
                      <Pressable
                        onPress={openNewProduct}
                        style={(state) => [
                          styles.smallPrimaryBtn,
                          isHovered(state) && { backgroundColor: COLORS.burgundyDark },
                        ]}
                      >
                        <Text style={styles.smallPrimaryBtnText}>+ Add product</Text>
                      </Pressable>
                      <Pressable
                        onPress={syncCatalogToFirestore}
                        style={(state) => [
                          styles.outlineBtn,
                          isHovered(state) && { borderColor: COLORS.burgundy },
                        ]}
                      >
                        <Text style={styles.outlineBtnText}>Sync catalog to Firestore</Text>
                      </Pressable>
                    </View>
                  </View>

                  {editorOpen && (
                    <View style={styles.editorCard}>
                      <Text style={styles.editorTitle}>
                        {productForm.id ? 'Edit product' : 'Add new product'}
                      </Text>

                      <View style={[styles.formRow, isMobile && styles.formRowMobile]}>
                        <View style={styles.formCol}>
                          <Text style={styles.fieldLabel}>Product name *</Text>
                          <TextInput
                            value={productForm.name}
                            onChangeText={(name) =>
                              setProductForm((prev) => ({ ...prev, name }))
                            }
                            placeholder="e.g. Velvet Amber Mist"
                            placeholderTextColor={COLORS.inkSubtle}
                            style={styles.input}
                          />
                        </View>
                        <View style={styles.formColSmall}>
                          <Text style={styles.fieldLabel}>Price (USD) *</Text>
                          <TextInput
                            value={productForm.price}
                            onChangeText={(price) =>
                              setProductForm((prev) => ({ ...prev, price }))
                            }
                            placeholder="48"
                            keyboardType="numeric"
                            placeholderTextColor={COLORS.inkSubtle}
                            style={styles.input}
                          />
                        </View>
                      </View>

                      <Text style={styles.fieldLabel}>Category</Text>
                      <View style={styles.categoryPills}>
                        {CATEGORIES.map((cat) => {
                          const active = productForm.category === cat;
                          return (
                            <Pressable
                              key={cat}
                              onPress={() =>
                                setProductForm((prev) => ({ ...prev, category: cat }))
                              }
                              style={[
                                styles.pillBtn,
                                active && styles.pillBtnActive,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.pillText,
                                  active && styles.pillTextActive,
                                ]}
                              >
                                {cat}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>

                      <View style={[styles.formRow, isMobile && styles.formRowMobile]}>
                        <View style={styles.formCol}>
                          <Text style={styles.fieldLabel}>Subtitle</Text>
                          <TextInput
                            value={productForm.subtitle}
                            onChangeText={(subtitle) =>
                              setProductForm((prev) => ({ ...prev, subtitle }))
                            }
                            placeholder="Eau de parfum · 50 ml"
                            placeholderTextColor={COLORS.inkSubtle}
                            style={styles.input}
                          />
                        </View>
                        <View style={styles.formColSmall}>
                          <Text style={styles.fieldLabel}>Sub-category</Text>
                          <TextInput
                            value={productForm.subCategory}
                            onChangeText={(subCategory) =>
                              setProductForm((prev) => ({ ...prev, subCategory }))
                            }
                            placeholder="Woody / Lips / Hydrate"
                            placeholderTextColor={COLORS.inkSubtle}
                            style={styles.input}
                          />
                        </View>
                        <View style={styles.formColSmall}>
                          <Text style={styles.fieldLabel}>Badge</Text>
                          <TextInput
                            value={productForm.badge}
                            onChangeText={(badge) =>
                              setProductForm((prev) => ({ ...prev, badge }))
                            }
                            placeholder="NEW / BESTSELLER"
                            placeholderTextColor={COLORS.inkSubtle}
                            style={styles.input}
                          />
                        </View>
                      </View>

                      <Text style={styles.fieldLabel}>Image URL (optional)</Text>
                      <TextInput
                        value={productForm.imageUrl}
                        onChangeText={(imageUrl) =>
                          setProductForm((prev) => ({ ...prev, imageUrl }))
                        }
                        placeholder="https://... (leave blank to use default category photo)"
                        placeholderTextColor={COLORS.inkSubtle}
                        autoCapitalize="none"
                        style={styles.input}
                      />

                      <Text style={styles.fieldLabel}>Description</Text>
                      <TextInput
                        value={productForm.description}
                        onChangeText={(description) =>
                          setProductForm((prev) => ({ ...prev, description }))
                        }
                        placeholder="Short editorial product description"
                        placeholderTextColor={COLORS.inkSubtle}
                        multiline
                        style={[styles.input, styles.textArea]}
                      />

                      <View style={styles.editorActions}>
                        <Pressable
                          disabled={savingProduct}
                          onPress={handleSaveProduct}
                          style={(state) => [
                            styles.smallPrimaryBtn,
                            savingProduct && { opacity: 0.6 },
                            isHovered(state) && { backgroundColor: COLORS.burgundyDark },
                          ]}
                        >
                          <Text style={styles.smallPrimaryBtnText}>
                            {savingProduct
                              ? 'Saving...'
                              : productForm.id
                              ? 'Save changes'
                              : 'Create product'}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            setEditorOpen(false);
                            setProductForm(EMPTY_FORM);
                          }}
                          style={styles.outlineBtn}
                        >
                          <Text style={styles.outlineBtnText}>Cancel</Text>
                        </Pressable>
                      </View>
                    </View>
                  )}

                  <View style={styles.listGap}>
                    {products.map((p) => (
                      <View
                        key={p.id}
                        style={[styles.rowCard, isMobile && styles.rowCardMobile]}
                      >
                        <View style={styles.rowInfo}>
                          <Text style={styles.rowTitle}>{p.name}</Text>
                          <Text style={styles.rowSub}>
                            {p.category} · {p.subtitle} · ${p.price}
                          </Text>
                        </View>
                        <View style={styles.productActions}>
                          <Pressable
                            onPress={() => openEditProduct(p)}
                            style={styles.outlineBtn}
                          >
                            <Text style={styles.outlineBtnText}>Edit</Text>
                          </Pressable>
                          <Pressable
                            disabled={busyId === p.id}
                            onPress={() => handleDeleteProduct(p)}
                            style={styles.outlineBtn}
                          >
                            <Text style={[styles.outlineBtnText, { color: COLORS.burgundy }]}>
                              Delete
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </>
          )}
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
    paddingTop: 48,
    paddingBottom: 88,
  },
  centerBox: {
    paddingVertical: 64,
    gap: 12,
    alignItems: 'flex-start',
  },
  guardCard: {
    backgroundColor: COLORS.surfaceSandLight,
    padding: 40,
    maxWidth: 540,
  },
  eyebrow: {
    fontFamily: FONTS.sans,
    fontSize: 10,
    letterSpacing: 1.4,
    color: COLORS.inkSubtle,
    marginBottom: 10,
  },
  heading: {
    fontFamily: FONTS.serif,
    fontSize: 44,
    lineHeight: 48,
    color: COLORS.burgundy,
    marginBottom: 12,
  },
  headingMobile: {
    fontSize: 34,
    lineHeight: 38,
  },
  bodyText: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    lineHeight: 21,
    color: COLORS.inkMuted,
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 28,
    gap: 16,
  },
  headerRowMobile: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  statsRowMobile: {
    flexWrap: 'wrap',
  },
  statCard: {
    flex: 1,
    minWidth: 140,
    backgroundColor: COLORS.surfaceSandLight,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statLabel: {
    fontFamily: FONTS.sans,
    fontSize: 9.5,
    letterSpacing: 1.2,
    color: COLORS.inkSubtle,
    marginBottom: 6,
  },
  statValue: {
    fontFamily: FONTS.serif,
    fontSize: 28,
    color: COLORS.burgundy,
  },
  tabsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 28,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 28,
  },
  tabBtn: {
    paddingBottom: 14,
    borderBottomWidth: 1.5,
    borderBottomColor: 'transparent',
    marginBottom: -1,
  },
  tabBtnActive: {
    borderBottomColor: COLORS.ink,
  },
  tabText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.inkMuted,
  },
  tabTextActive: {
    color: COLORS.ink,
    fontFamily: FONTS.sansMedium,
  },
  panelSection: {
    width: '100%',
  },
  noticeBanner: {
    backgroundColor: COLORS.surfaceSandLight,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.burgundy,
    padding: 14,
    marginBottom: 20,
  },
  noticeText: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.inkMuted,
  },
  listGap: {
    gap: 14,
  },
  rowCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
  },
  rowCardMobile: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  rowInfo: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: FONTS.serif,
    fontSize: 22,
    color: COLORS.ink,
    marginBottom: 2,
  },
  rowSub: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.inkMuted,
  },
  rowMeta: {
    fontFamily: FONTS.sans,
    fontSize: 11,
    color: COLORS.inkSubtle,
    marginTop: 4,
  },
  roleControls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pillBtn: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillBtnActive: {
    backgroundColor: COLORS.burgundy,
    borderColor: COLORS.burgundy,
  },
  pillText: {
    fontFamily: FONTS.sans,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: COLORS.ink,
  },
  pillTextActive: {
    color: COLORS.white,
  },
  orderCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
    padding: 20,
  },
  orderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
    gap: 12,
  },
  orderDate: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.inkSubtle,
  },
  orderItems: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.inkMuted,
    marginTop: 8,
    marginBottom: 14,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  productsToolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
    gap: 12,
  },
  toolbarBtns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  smallPrimaryBtn: {
    backgroundColor: COLORS.burgundy,
    paddingHorizontal: 18,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallPrimaryBtnText: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.white,
  },
  editorCard: {
    backgroundColor: COLORS.surfaceSandLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    marginBottom: 24,
  },
  editorTitle: {
    fontFamily: FONTS.serif,
    fontSize: 28,
    color: COLORS.burgundy,
    marginBottom: 18,
  },
  formRow: {
    flexDirection: 'row',
    gap: 14,
  },
  formRowMobile: {
    flexDirection: 'column',
    gap: 0,
  },
  formCol: {
    flex: 1.4,
  },
  formColSmall: {
    flex: 1,
  },
  fieldLabel: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
    color: COLORS.ink,
    marginBottom: 6,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 12,
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.ink,
    marginBottom: 14,
    outlineStyle: 'none' as any,
  },
  textArea: {
    height: 84,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  categoryPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  editorActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  productActions: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    backgroundColor: COLORS.burgundy,
    height: 46,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 260,
  },
  primaryBtnText: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    color: COLORS.white,
  },
  primaryBtnArrow: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.white,
  },
  outlineBtn: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  outlineBtnText: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.ink,
  },
});
