import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import { SEED_PRODUCTS } from '../data/seedProducts';
import {
  CartItem,
  CategoryName,
  Inquiry,
  Order,
  OrderStatus,
  OrderTracking,
  PaymentMethod,
  PaymentStatus,
  Product,
  ThemeId,
  UserPrivateProfile,
  ViewRoute,
} from '../types';
import { generateTrackingCode, slugify } from '../utils/format';

interface CheckoutPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  county: string;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
  paymentReference: string;
  subtotalKes: number;
  shippingKes: number;
  totalKes: number;
}

interface ProductInput {
  name: string;
  category: CategoryName;
  priceKes: number;
  compareAtKes?: number;
  description: string;
  imageUrl: string;
  variants: string[];
  stock: number;
  featured: boolean;
  isActive: boolean;
  deliveryEstimate: string;
}

interface StoreContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  activeRoute: ViewRoute;
  selectedProductId: string | null;
  selectedCategory: CategoryName | 'All';
  setSelectedCategory: (cat: CategoryName | 'All') => void;
  navigateTo: (route: ViewRoute, options?: { productId?: string; category?: CategoryName | 'All'; trackingCode?: string }) => void;
  trackingLookupCode: string;
  setTrackingLookupCode: (code: string) => void;
  products: Product[];
  productsLoading: boolean;
  usingSeedCatalog: boolean;
  cart: CartItem[];
  cartCount: number;
  cartSubtotalKes: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number, variant?: string) => void;
  updateCartQuantity: (productId: string, variant: string | undefined, quantity: number) => void;
  removeFromCart: (productId: string, variant?: string) => void;
  clearCart: () => void;
  userProfile: UserPrivateProfile | null;
  saveUserProfile: (profile: Omit<UserPrivateProfile, 'userId' | 'updatedAt'>) => Promise<void>;
  userOrders: Order[];
  allOrders: Order[];
  inquiries: Inquiry[];
  placeOrder: (payload: CheckoutPayload) => Promise<{ orderId: string; trackingCode: string }>;
  cancelUserOrder: (orderId: string, trackingCode: string) => Promise<void>;
  lookupTrackingCode: (code: string) => Promise<OrderTracking | null>;
  submitInquiry: (data: { name: string; email: string; subject: string; message: string }) => Promise<void>;
  seedInitialCatalog: () => Promise<void>;
  createProduct: (input: ProductInput) => Promise<void>;
  updateProduct: (productId: string, input: ProductInput) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  updateOrderStatus: (
    orderId: string,
    trackingCode: string,
    status: OrderStatus,
    paymentStatus: PaymentStatus
  ) => Promise<void>;
  resolveInquiry: (inquiryId: string) => Promise<void>;
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'kipepeo_cart_v1';
const THEME_STORAGE_KEY = 'kipepeo_theme_v1';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminDocExists, setAdminDocExists] = useState(false);

  const [activeRoute, setActiveRoute] = useState<ViewRoute>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryName | 'All'>('All');
  const [trackingLookupCode, setTrackingLookupCode] = useState('');
  const [theme, setThemeState] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'emerald' || saved === 'amber' || saved === 'indigo' || saved === 'obsidian') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'emerald';
  });

  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [usingSeedCatalog, setUsingSeedCatalog] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [userProfile, setUserProfile] = useState<UserPrivateProfile | null>(null);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const autoSeededRef = useRef(false);

  const isBootstrappedAdmin = Boolean(
    user && user.email === BOOTSTRAPPED_ADMIN_EMAIL && user.emailVerified
  );
  const isAdmin = isBootstrappedAdmin || adminDocExists;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (theme === 'obsidian') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const setTheme = (nextTheme: ThemeId) => {
    setThemeState(nextTheme);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setAdminDocExists(false);
        setUserProfile(null);
        setUserOrders([]);
        setAllOrders([]);
        setInquiries([]);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setAdminDocExists(adminSnap.exists());
      } catch {
        setAdminDocExists(false);
      }

      if (nextUser.emailVerified) {
        try {
          const accountRef = doc(db, 'users', nextUser.uid);
          const accountSnap = await getDoc(accountRef);
          if (!accountSnap.exists()) {
            await setDoc(accountRef, {
              uid: nextUser.uid,
              displayName: (nextUser.displayName || 'Kipepeo Shopper').slice(0, 100),
              role: 'customer',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${nextUser.uid}`);
        }
      }
    });

    return () => unsub();
  }, []);

  // Subscribe to products catalog
  useEffect(() => {
    setProductsLoading(true);
    const productsRef = collection(db, 'products');
    const q = isBootstrappedAdmin
      ? query(productsRef)
      : query(productsRef, where('isActive', '==', true));

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          setFirestoreProducts([]);
          setUsingSeedCatalog(true);
          if (isAdmin && !autoSeededRef.current) {
            autoSeededRef.current = true;
            void seedCatalogInternal();
          }
        } else {
          const loaded: Product[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Product, 'id'>),
          }));
          setFirestoreProducts(loaded);
          setUsingSeedCatalog(false);
        }
        setProductsLoading(false);
      },
      (error) => {
        setProductsLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );

    return () => unsub();
  }, [isBootstrappedAdmin, isAdmin]);

  // Subscribe to user profile & user orders when signed in
  useEffect(() => {
    if (!authReady || !user) return;

    const profileRef = doc(db, 'users', user.uid, 'private', 'profile');
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserPrivateProfile);
        } else {
          setUserProfile(null);
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, `users/${user.uid}/private/profile`)
    );

    const ordersQuery = query(collection(db, 'orders'), where('userId', '==', user.uid));
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const list: Order[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }));
        list.sort((a, b) => {
          const ta = (a.createdAt as { seconds?: number })?.seconds ?? 0;
          const tb = (b.createdAt as { seconds?: number })?.seconds ?? 0;
          return tb - ta;
        });
        setUserOrders(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'orders')
    );

    return () => {
      unsubProfile();
      unsubOrders();
    };
  }, [authReady, user]);

  // Subscribe to all orders & inquiries for admin
  useEffect(() => {
    if (!authReady || !isBootstrappedAdmin) {
      setAllOrders([]);
      setInquiries([]);
      return;
    }

    const unsubAllOrders = onSnapshot(
      collection(db, 'orders'),
      (snap) => {
        const list: Order[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }));
        list.sort((a, b) => {
          const ta = (a.createdAt as { seconds?: number })?.seconds ?? 0;
          const tb = (b.createdAt as { seconds?: number })?.seconds ?? 0;
          return tb - ta;
        });
        setAllOrders(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'orders')
    );

    const unsubInquiries = onSnapshot(
      collection(db, 'inquiries'),
      (snap) => {
        const list: Inquiry[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Inquiry, 'id'>),
        }));
        list.sort((a, b) => {
          const ta = (a.createdAt as { seconds?: number })?.seconds ?? 0;
          const tb = (b.createdAt as { seconds?: number })?.seconds ?? 0;
          return tb - ta;
        });
        setInquiries(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'inquiries')
    );

    return () => {
      unsubAllOrders();
      unsubInquiries();
    };
  }, [authReady, isBootstrappedAdmin]);

  async function seedCatalogInternal() {
    const batch = writeBatch(db);
    for (const item of SEED_PRODUCTS) {
      const ref = doc(db, 'products', item.id);
      const docPayload: Record<string, unknown> = {
        name: item.name,
        slug: item.slug,
        category: item.category,
        priceKes: item.priceKes,
        description: item.description,
        imageUrl: item.imageUrl,
        variants: item.variants,
        stock: Math.floor(item.stock),
        featured: item.featured,
        isActive: item.isActive,
        deliveryEstimate: item.deliveryEstimate,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (typeof item.compareAtKes === 'number' && item.compareAtKes > 0) {
        docPayload.compareAtKes = item.compareAtKes;
      }
      batch.set(ref, docPayload);
    }
    try {
      await batch.commit();
      showToast('Starter catalog synced to Kipepeo database.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }

  const products = useMemo(() => {
    return usingSeedCatalog ? SEED_PRODUCTS : firestoreProducts;
  }, [usingSeedCatalog, firestoreProducts]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotalKes = useMemo(
    () => cart.reduce((sum, item) => sum + item.priceKes * item.quantity, 0),
    [cart]
  );

  const navigateTo = (
    route: ViewRoute,
    options?: { productId?: string; category?: CategoryName | 'All'; trackingCode?: string }
  ) => {
    if (options?.productId) setSelectedProductId(options.productId);
    if (options?.category) setSelectedCategory(options.category);
    if (options?.trackingCode) setTrackingLookupCode(options.trackingCode);
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
    showToast('Signed in to Kipepeo.co.ke');
  };

  const signOutUser = async () => {
    await signOut(auth);
    showToast('Signed out');
    if (activeRoute === 'admin') {
      navigateTo('home');
    }
  };

  const addToCart = (product: Product, quantity = 1, variant?: string) => {
    const chosenVariant = variant || product.variants[0] || undefined;
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && i.variant === chosenVariant
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(99, next[idx].quantity + quantity),
        };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          priceKes: product.priceKes,
          quantity: Math.max(1, Math.floor(quantity)),
          variant: chosenVariant,
          imageUrl: product.imageUrl,
        },
      ];
    });
    setIsCartOpen(true);
    showToast(`Added ${product.name} to bag`);
  };

  const updateCartQuantity = (productId: string, variant: string | undefined, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, variant);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variant === variant
          ? { ...item, quantity: Math.min(99, Math.floor(quantity)) }
          : item
      )
    );
  };

  const removeFromCart = (productId: string, variant?: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variant === variant))
    );
  };

  const clearCart = () => setCart([]);

  const saveUserProfile = async (profile: Omit<UserPrivateProfile, 'userId' | 'updatedAt'>) => {
    if (!user) throw new Error('Please sign in first.');
    const path = `users/${user.uid}/private/profile`;
    try {
      await setDoc(doc(db, 'users', user.uid, 'private', 'profile'), {
        userId: user.uid,
        fullName: profile.fullName.trim().slice(0, 120),
        email: profile.email.trim().slice(0, 160),
        phone: profile.phone.trim().slice(0, 24),
        county: profile.county.trim().slice(0, 60),
        deliveryAddress: profile.deliveryAddress.trim().slice(0, 240),
        updatedAt: serverTimestamp(),
      });
      showToast('Delivery profile saved');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const placeOrder = async (payload: CheckoutPayload) => {
    if (!user) throw new Error('Please sign in to place your order.');
    if (cart.length === 0) throw new Error('Your shopping bag is empty.');

    const orderId = `ord_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const trackingCode = generateTrackingCode();
    const sanitizedItems = cart.slice(0, 30).map((item) => {
      const entry: Record<string, unknown> = {
        productId: item.productId.slice(0, 128),
        name: item.name.slice(0, 120),
        priceKes: Number(item.priceKes),
        quantity: Math.max(1, Math.min(100, Math.floor(item.quantity))),
      };
      if (item.variant) entry.variant = item.variant.slice(0, 60);
      if (item.imageUrl && item.imageUrl.length <= 180000) {
        entry.imageUrl = item.imageUrl;
      }
      return entry;
    });

    const itemCount = sanitizedItems.reduce((sum, i) => sum + Number(i.quantity), 0);

    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', orderId), {
      trackingCode,
      userId: user.uid,
      customerName: payload.customerName.trim().slice(0, 120),
      customerEmail: payload.customerEmail.trim().slice(0, 160),
      customerPhone: payload.customerPhone.trim().slice(0, 24),
      county: payload.county.trim().slice(0, 60),
      deliveryAddress: payload.deliveryAddress.trim().slice(0, 240),
      items: sanitizedItems,
      subtotalKes: Number(payload.subtotalKes),
      shippingKes: Number(payload.shippingKes),
      totalKes: Number(payload.totalKes),
      paymentMethod: payload.paymentMethod,
      paymentStatus: 'paid',
      paymentReference: payload.paymentReference.trim().slice(0, 64),
      status: 'placed',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'orderTracking', trackingCode), {
      trackingCode,
      orderId,
      userId: user.uid,
      status: 'placed',
      paymentMethod: payload.paymentMethod,
      paymentStatus: 'paid',
      county: payload.county.trim().slice(0, 60),
      itemCount: Math.max(1, Math.min(500, Math.floor(itemCount))),
      totalKes: Number(payload.totalKes),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      clearCart();
      return { orderId, trackingCode };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
    }
  };

  const cancelUserOrder = async (orderId: string, trackingCode: string) => {
    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'orderTracking', trackingCode), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
    try {
      await batch.commit();
      showToast(`Order ${trackingCode} cancelled`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const lookupTrackingCode = async (code: string): Promise<OrderTracking | null> => {
    const cleaned = code.trim().toUpperCase();
    if (!cleaned || !/^[a-zA-Z0-9_-]{4,128}$/.test(cleaned)) {
      return null;
    }
    try {
      const snap = await getDoc(doc(db, 'orderTracking', cleaned));
      if (!snap.exists()) return null;
      return snap.data() as OrderTracking;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `orderTracking/${cleaned}`);
    }
  };

  const submitInquiry = async (data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => {
    if (!user) throw new Error('Please sign in to send an inquiry.');
    const inquiryId = `inq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'inquiries', inquiryId), {
        userId: user.uid,
        name: data.name.trim().slice(0, 120),
        email: data.email.trim().slice(0, 160),
        subject: data.subject.trim().slice(0, 160),
        message: data.message.trim().slice(0, 2000),
        status: 'open',
        createdAt: serverTimestamp(),
      });
      showToast('Inquiry received — our Nairobi team will respond shortly.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `inquiries/${inquiryId}`);
    }
  };

  const createProduct = async (input: ProductInput) => {
    const productId = `kpp-${slugify(input.name)}-${Date.now().toString(36).slice(-4)}`.slice(0, 120);
    const payload: Record<string, unknown> = {
      name: input.name.trim().slice(0, 120),
      slug: slugify(input.name),
      category: input.category,
      priceKes: Number(input.priceKes),
      description: input.description.trim().slice(0, 1500),
      imageUrl: input.imageUrl.trim().slice(0, 180000),
      variants: input.variants.map((v) => v.trim().slice(0, 40)).filter(Boolean).slice(0, 10),
      stock: Math.max(0, Math.floor(Number(input.stock))),
      featured: Boolean(input.featured),
      isActive: Boolean(input.isActive),
      deliveryEstimate: input.deliveryEstimate.trim().slice(0, 80) || '1–2 days across Kenya',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (typeof input.compareAtKes === 'number' && input.compareAtKes > 0) {
      payload.compareAtKes = Number(input.compareAtKes);
    }
    try {
      await setDoc(doc(db, 'products', productId), payload);
      showToast(`Added "${input.name}" to catalog`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `products/${productId}`);
    }
  };

  const updateProduct = async (productId: string, input: ProductInput) => {
    const payload: Record<string, unknown> = {
      name: input.name.trim().slice(0, 120),
      slug: slugify(input.name),
      category: input.category,
      priceKes: Number(input.priceKes),
      description: input.description.trim().slice(0, 1500),
      imageUrl: input.imageUrl.trim().slice(0, 180000),
      variants: input.variants.map((v) => v.trim().slice(0, 40)).filter(Boolean).slice(0, 10),
      stock: Math.max(0, Math.floor(Number(input.stock))),
      featured: Boolean(input.featured),
      isActive: Boolean(input.isActive),
      deliveryEstimate: input.deliveryEstimate.trim().slice(0, 80) || '1–2 days across Kenya',
      updatedAt: serverTimestamp(),
    };
    if (typeof input.compareAtKes === 'number' && input.compareAtKes > 0) {
      payload.compareAtKes = Number(input.compareAtKes);
    }
    try {
      await updateDoc(doc(db, 'products', productId), payload);
      showToast(`Updated "${input.name}"`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${productId}`);
    }
  };

  const deleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      showToast('Product removed from catalog');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
    }
  };

  const updateOrderStatus = async (
    orderId: string,
    trackingCode: string,
    status: OrderStatus,
    paymentStatus: PaymentStatus
  ) => {
    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', orderId), {
      status,
      paymentStatus,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'orderTracking', trackingCode), {
      status,
      paymentStatus,
      updatedAt: serverTimestamp(),
    });
    try {
      await batch.commit();
      showToast(`Order ${trackingCode} marked ${status}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const resolveInquiry = async (inquiryId: string) => {
    try {
      await updateDoc(doc(db, 'inquiries', inquiryId), { status: 'resolved' });
      showToast('Inquiry marked resolved');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `inquiries/${inquiryId}`);
    }
  };

  const value: StoreContextValue = {
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    activeRoute,
    selectedProductId,
    selectedCategory,
    setSelectedCategory,
    navigateTo,
    trackingLookupCode,
    setTrackingLookupCode,
    products,
    productsLoading,
    usingSeedCatalog,
    cart,
    cartCount,
    cartSubtotalKes,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    userProfile,
    saveUserProfile,
    userOrders,
    allOrders,
    inquiries,
    placeOrder,
    cancelUserOrder,
    lookupTrackingCode,
    submitInquiry,
    seedInitialCatalog: seedCatalogInternal,
    createProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    resolveInquiry,
    theme,
    setTheme,
    toastMessage,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
