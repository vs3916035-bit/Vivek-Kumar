import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  ConfirmationResult,
  RecaptchaVerifier,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut as fbSignOut,
  updateProfile as fbUpdateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_PROFILE,
  DEFAULT_RESTAURANT_ID,
  INITIAL_BILLING_RECORDS,
  INITIAL_CUSTOMERS,
  INITIAL_MENU_ITEMS,
  INITIAL_MENU_VERSIONS,
  INITIAL_ORDERS,
  INITIAL_RESERVATIONS,
  INITIAL_STAFF,
} from '../data/seedData';
import { firebaseAuth, firestoreDb, googleProvider, isFirebaseConfigured } from '../firebase/config';
import { restaurantCollectionPath, verifyFirebaseMemberRole } from '../services/serverOperations';
import {
  BillingRecord,
  CartItem,
  ContactMessage,
  CustomerUser,
  ImportedMenuDraft,
  MenuItem,
  MenuVersion,
  OrderStatus,
  OrderType,
  OwnerSession,
  PaymentStatus,
  ReservationStatus,
  RestaurantOrder,
  RestaurantProfile,
  StaffMember,
  TableReservation,
} from '../types';

const STORAGE_KEY = 'lajij_bakkery_web_state_v2';

interface PersistedState {
  profile: RestaurantProfile;
  menu: MenuItem[];
  customers: CustomerUser[];
  orders: RestaurantOrder[];
  billingRecords: BillingRecord[];
  reservations: TableReservation[];
  staff: StaffMember[];
  menuVersions: MenuVersion[];
  contactMessages: ContactMessage[];
  currentUser: CustomerUser | null;
}

const DEFAULT_STATE: PersistedState = {
  profile: DEFAULT_PROFILE,
  menu: INITIAL_MENU_ITEMS,
  customers: INITIAL_CUSTOMERS,
  orders: INITIAL_ORDERS,
  billingRecords: INITIAL_BILLING_RECORDS,
  reservations: INITIAL_RESERVATIONS,
  staff: INITIAL_STAFF,
  menuVersions: INITIAL_MENU_VERSIONS,
  contactMessages: [],
  currentUser: null,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      profile: parsed.profile ?? DEFAULT_PROFILE,
      menu: parsed.menu ?? INITIAL_MENU_ITEMS,
      customers: parsed.customers ?? INITIAL_CUSTOMERS,
      orders: parsed.orders ?? INITIAL_ORDERS,
      billingRecords: parsed.billingRecords ?? INITIAL_BILLING_RECORDS,
      reservations: parsed.reservations ?? INITIAL_RESERVATIONS,
      staff: parsed.staff ?? INITIAL_STAFF,
      menuVersions: parsed.menuVersions ?? INITIAL_MENU_VERSIONS,
      contactMessages: parsed.contactMessages ?? [],
      currentUser: parsed.currentUser ?? null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface AppContextValue {
  profile: RestaurantProfile;
  menu: MenuItem[];
  customers: CustomerUser[];
  orders: RestaurantOrder[];
  billingRecords: BillingRecord[];
  reservations: TableReservation[];
  staff: StaffMember[];
  menuVersions: MenuVersion[];
  contactMessages: ContactMessage[];
  currentUser: CustomerUser | null;
  adminSession: OwnerSession | null;
  isAdminUnlocked: boolean;
  cart: CartItem[];
  firebaseActive: boolean;
  toast: string | null;
  clearToast: () => void;
  notify: (msg: string) => void;
  addToCart: (item: MenuItem, qty?: number) => void;
  decrementCart: (itemId: string) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  reorderPastOrder: (order: RestaurantOrder) => void;
  registerCustomer: (data: {
    name: string;
    email: string;
    phone: string;
    address: string;
    password: string;
  }) => Promise<boolean>;
  loginCustomer: (email: string, password: string) => Promise<boolean>;
  sendPhoneOtp: (
    rawPhone: string,
    recaptchaContainerId: string
  ) => Promise<{ ok: boolean; normalizedPhone: string; demoCode?: string }>;
  verifyPhoneOtp: (payload: {
    rawPhone: string;
    otp: string;
    name?: string;
    address?: string;
  }) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  logoutCustomer: () => Promise<void>;
  updateCustomerProfile: (name: string, phone: string, address: string) => Promise<void>;
  placeOrder: (payload: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    orderType: OrderType;
    tableNumber: string;
    paymentMethod: string;
    useLoyaltyDiscount: boolean;
    notes: string;
  }) => Promise<string | null>;
  cancelMyOrder: (orderId: string) => Promise<void>;
  createReservation: (payload: {
    guestName: string;
    guestPhone: string;
    guestCount: number;
    reservationDate: string;
    timeSlot: string;
    seatingPreference: TableReservation['seatingPreference'];
    specialRequest: string;
  }) => Promise<void>;
  cancelReservation: (reservationId: string) => Promise<void>;
  submitContactMessage: (payload: {
    senderName: string;
    senderEmail: string;
    senderPhone: string;
    subject: string;
    message: string;
  }) => Promise<void>;
  loginOwnerWithFirebase: (email: string, password: string) => Promise<boolean>;
  loginOwnerWithGoogle: () => Promise<boolean>;
  enterLocalDemoAdmin: (
    displayName: string,
    email: string,
    role: 'owner' | 'manager'
  ) => boolean;
  logoutAdmin: () => Promise<void>;
  updateProfile: (next: RestaurantProfile) => Promise<void>;
  saveMenuItem: (item: MenuItem) => Promise<void>;
  deleteMenuItem: (itemId: string) => Promise<void>;
  bulkAdjustPrices: (percent: number) => Promise<void>;
  publishImportedMenu: (
    drafts: ImportedMenuDraft[],
    sourceType: string,
    fileName: string,
    versionLabel: string,
    publishMode: 'replace' | 'append'
  ) => Promise<void>;
  createMenuSnapshot: (versionLabel: string, notes: string) => Promise<void>;
  restoreMenuVersion: (version: MenuVersion) => Promise<void>;
  updateOrderAdmin: (
    orderId: string,
    status: OrderStatus,
    paymentStatus: PaymentStatus,
    assignedWaiterName: string
  ) => Promise<void>;
  updateReservationAdmin: (
    reservationId: string,
    status: ReservationStatus,
    tableAssigned: string
  ) => Promise<void>;
  saveStaffMember: (member: StaffMember) => Promise<void>;
  deleteStaffMember: (staffId: string) => Promise<void>;
  updateCustomerLoyalty: (
    uid: string,
    pointsDelta: number,
    nextTier: CustomerUser['loyaltyTier']
  ) => Promise<void>;
  markContactReplied: (id: string) => Promise<void>;
  resetDemoData: () => void;
  clearDemoCatalog: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [adminSession, setAdminSession] = useState<OwnerSession | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const phoneConfirmRef = useRef<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
  const demoOtpRef = useRef<{ phone: string; code: string } | null>(null);

  const restaurantId = state.profile.restaurantId || DEFAULT_RESTAURANT_ID;
  const isAdminUnlocked = adminSession !== null;

  const notify = (msg: string) => setToast(msg);
  const clearToast = () => setToast(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Real-time multi-restaurant Firebase Auth & Firestore listeners when credentials are set in .env
  useEffect(() => {
    if (!isFirebaseConfigured || !firebaseAuth || !firestoreDb) return;

    const unsubAuth = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      if (!fbUser) {
        setState((prev) => ({ ...prev, currentUser: null }));
        setAdminSession((prev) => (prev?.authMethod === 'firebase-rbac' ? null : prev));
        return;
      }

      const roleSession = await verifyFirebaseMemberRole(
        restaurantId,
        fbUser.uid,
        fbUser.email || '',
        fbUser.displayName || 'Owner'
      );
      if (roleSession) {
        setAdminSession(roleSession);
      }

      setState((prev) => {
        const existing = prev.customers.find((c) => c.uid === fbUser.uid);
        const profile: CustomerUser = existing ?? {
          uid: fbUser.uid,
          restaurantId,
          displayName: fbUser.displayName || (fbUser.phoneNumber ? `Guest (${fbUser.phoneNumber.slice(-4)})` : 'Valued Guest'),
          email: fbUser.email || '',
          phone: fbUser.phoneNumber || '',
          address: 'Dumraon, Bihar 802136',
          loyaltyPoints: 0,
          loyaltyTier: 'Bronze',
          totalOrders: 0,
          totalSpent: 0,
          createdAt: new Date().toISOString(),
        };
        return { ...prev, currentUser: profile };
      });
    });

    const unsubMenu = onSnapshot(
      collection(firestoreDb, restaurantCollectionPath(restaurantId, 'menuItems')),
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<MenuItem, 'id'>),
          }));
          setState((prev) => ({ ...prev, menu: items }));
        }
      }
    );

    const unsubProfile = onSnapshot(doc(firestoreDb, 'restaurants', restaurantId), (snap) => {
      if (snap.exists()) {
        setState((prev) => ({ ...prev, profile: snap.data() as RestaurantProfile }));
      }
    });

    return () => {
      unsubAuth();
      unsubMenu();
      unsubProfile();
    };
  }, [restaurantId]);

  const addToCart = (item: MenuItem, qty = 1) => {
    if (!item.available) {
      notify(`${item.name} is currently sold out.`);
      return;
    }
    const addCount = Math.max(1, qty);
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.item.id === item.id);
      if (idx >= 0) {
        return prev.map((c, i) => (i === idx ? { ...c, quantity: c.quantity + addCount } : c));
      }
      return [...prev, { item, quantity: addCount }];
    });
    notify(`Added ${addCount > 1 ? `${addCount}× ` : ''}${item.name} to cart`);
  };

  const decrementCart = (itemId: string) => {
    setCart((prev) =>
      prev
        .map((c) => (c.item.id === itemId ? { ...c, quantity: c.quantity - 1 } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((c) => c.item.id !== itemId));
  };

  const clearCart = () => setCart([]);

  const reorderPastOrder = (order: RestaurantOrder) => {
    const nextCart: CartItem[] = [...cart];
    let added = 0;
    order.lineItems.forEach((line) => {
      const found = state.menu.find((m) => m.id === line.itemId || m.name === line.name);
      if (found && found.available) {
        const existingIdx = nextCart.findIndex((c) => c.item.id === found.id);
        if (existingIdx >= 0) {
          nextCart[existingIdx] = {
            ...nextCart[existingIdx],
            quantity: nextCart[existingIdx].quantity + line.qty,
          };
        } else {
          nextCart.push({ item: found, quantity: line.qty });
        }
        added++;
      }
    });
    setCart(nextCart);
    notify(added > 0 ? `Added ${added} items from order #${order.id}` : 'Items no longer available');
  };

  const registerCustomer: AppContextValue['registerCustomer'] = async ({
    name,
    email,
    phone,
    address,
    password,
  }) => {
  const normalizePhone = (raw: string): string => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 10) return `+91${digits}`;
    if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
    if (raw.trim().startsWith('+') && digits.length >= 10) return `+${digits}`;
    return raw.trim();
  };

  const phonesMatch = (a: string, b: string): boolean => {
    const da = a.replace(/\D/g, '').slice(-10);
    const db = b.replace(/\D/g, '').slice(-10);
    return da.length === 10 && da === db;
  };

  const registerCustomer: AppContextValue['registerCustomer'] = async ({
    name,
    email,
    phone,
    address,
    password,
  }) => {
    const cleanPhone = normalizePhone(phone);
    const hasEmail = Boolean(email.trim());

    if (!name.trim() || (!hasEmail && cleanPhone.replace(/\D/g, '').length < 10)) {
      notify('Please enter your name and mobile number (or email).');
      return false;
    }

    if (hasEmail && password.length < 6) {
      notify('Please enter a password (min 6 characters) for email registration.');
      return false;
    }

    if (isFirebaseConfigured && firebaseAuth && firestoreDb && hasEmail) {
      try {
        const cred = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
        await fbUpdateProfile(cred.user, { displayName: name.trim() });
        const userDoc: CustomerUser = {
          uid: cred.user.uid,
          restaurantId,
          displayName: name.trim(),
          email: email.trim(),
          phone: cleanPhone,
          address: address.trim(),
          loyaltyPoints: 0,
          loyaltyTier: 'Bronze',
          totalOrders: 0,
          totalSpent: 0,
          createdAt: new Date().toISOString(),
        };
        await setDoc(
          doc(firestoreDb, restaurantCollectionPath(restaurantId, 'customers'), cred.user.uid),
          userDoc
        );
        setState((prev) => ({
          ...prev,
          currentUser: userDoc,
          customers: [userDoc, ...prev.customers.filter((c) => c.uid !== userDoc.uid)],
        }));
        notify(`Welcome to LAJIJ BAKKERY, ${name.trim()}!`);
        return true;
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Registration failed');
        return false;
      }
    }

    if (isFirebaseConfigured && !hasEmail) {
      notify('Use Phone OTP tab to verify your mobile number via SMS.');
      return false;
    }

    const newCustomer: CustomerUser = {
      uid: `cust_${Date.now()}`,
      restaurantId,
      displayName: name.trim(),
      email: email.trim(),
      phone: cleanPhone,
      address: address.trim() || 'SH 79, Dumraon, Bihar 802136',
      loyaltyPoints: 0,
      loyaltyTier: 'Bronze',
      totalOrders: 0,
      totalSpent: 0,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      currentUser: newCustomer,
      customers: [
        newCustomer,
        ...prev.customers.filter(
          (c) =>
            !(newCustomer.email && c.email === newCustomer.email) &&
            !(newCustomer.phone && phonesMatch(c.phone, newCustomer.phone))
        ),
      ],
    }));
    notify(`Customer account created for ${newCustomer.displayName}!`);
    return true;
  };

  const loginCustomer = async (email: string, password: string): Promise<boolean> => {
    if (!email.trim() || !password) {
      notify('Enter email and password.');
      return false;
    }
    if (isFirebaseConfigured && firebaseAuth) {
      try {
        await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
        notify('Signed in successfully');
        return true;
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Sign-in failed');
        return false;
      }
    }
    const existing = state.customers.find(
      (c) => c.email.toLowerCase() === email.trim().toLowerCase()
    );
    const user: CustomerUser = existing ?? {
      uid: `cust_${Date.now()}`,
      restaurantId,
      displayName: email.split('@')[0],
      email: email.trim(),
      phone: '+91 98350 00000',
      address: 'SH 79, Dumraon, Bihar 802136',
      loyaltyPoints: 50,
      loyaltyTier: 'Bronze',
      totalOrders: 0,
      totalSpent: 0,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      currentUser: user,
      customers: existing ? prev.customers : [user, ...prev.customers],
    }));
    notify(`Welcome back, ${user.displayName}!`);
    return true;
  };

  const sendPhoneOtp: AppContextValue['sendPhoneOtp'] = async (
    rawPhone,
    recaptchaContainerId
  ) => {
    const normalizedPhone = normalizePhone(rawPhone);
    const digits = normalizedPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      notify('Please enter a valid 10-digit mobile number.');
      return { ok: false, normalizedPhone };
    }

    if (isFirebaseConfigured && firebaseAuth) {
      try {
        if (!recaptchaRef.current) {
          recaptchaRef.current = new RecaptchaVerifier(firebaseAuth, recaptchaContainerId, {
            size: 'invisible',
          });
        }
        const confirmation = await signInWithPhoneNumber(
          firebaseAuth,
          normalizedPhone,
          recaptchaRef.current
        );
        phoneConfirmRef.current = confirmation;
        notify(`Verification OTP sent to ${normalizedPhone}`);
        return { ok: true, normalizedPhone };
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Could not send Phone OTP');
        return { ok: false, normalizedPhone };
      }
    }

    const demoCode = String(Math.floor(100000 + Math.random() * 900000));
    demoOtpRef.current = { phone: normalizedPhone, code: demoCode };
    notify(`Demo OTP ready for ${normalizedPhone} (Local preview — no SMS sent)`);
    return { ok: true, normalizedPhone, demoCode };
  };

  const verifyPhoneOtp: AppContextValue['verifyPhoneOtp'] = async ({
    rawPhone,
    otp,
    name,
    address,
  }) => {
    const normalizedPhone = normalizePhone(rawPhone);
    const cleanOtp = otp.trim();
    if (cleanOtp.length < 6) {
      notify('Enter the 6-digit OTP code.');
      return false;
    }

    if (isFirebaseConfigured && firebaseAuth && firestoreDb) {
      if (!phoneConfirmRef.current) {
        notify('Please request an OTP first.');
        return false;
      }
      try {
        const cred = await phoneConfirmRef.current.confirm(cleanOtp);
        const existing = state.customers.find(
          (c) => c.uid === cred.user.uid || phonesMatch(c.phone, normalizedPhone)
        );
        const userDoc: CustomerUser = existing
          ? {
              ...existing,
              displayName: name?.trim() || existing.displayName,
              phone: normalizedPhone,
              address: address?.trim() || existing.address,
            }
          : {
              uid: cred.user.uid,
              restaurantId,
              displayName: name?.trim() || `Guest (${normalizedPhone.slice(-4)})`,
              email: cred.user.email || '',
              phone: normalizedPhone,
              address: address?.trim() || 'SH 79, Dumraon, Bihar 802136',
              loyaltyPoints: 0,
              loyaltyTier: 'Bronze',
              totalOrders: 0,
              totalSpent: 0,
              createdAt: new Date().toISOString(),
            };
        await setDoc(
          doc(firestoreDb, restaurantCollectionPath(restaurantId, 'customers'), cred.user.uid),
          userDoc,
          { merge: true }
        );
        setState((prev) => ({
          ...prev,
          currentUser: userDoc,
          customers: [userDoc, ...prev.customers.filter((c) => c.uid !== userDoc.uid)],
        }));
        phoneConfirmRef.current = null;
        notify(`Welcome, ${userDoc.displayName}!`);
        return true;
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Invalid OTP code');
        return false;
      }
    }

    const pending = demoOtpRef.current;
    if (!pending || !phonesMatch(pending.phone, normalizedPhone) || pending.code !== cleanOtp) {
      notify('Invalid Demo OTP code. Please check the code shown above.');
      return false;
    }

    const existing = state.customers.find((c) => phonesMatch(c.phone, normalizedPhone));
    const user: CustomerUser = existing
      ? {
          ...existing,
          displayName: name?.trim() || existing.displayName,
          address: address?.trim() || existing.address,
        }
      : {
          uid: `cust_phone_${Date.now()}`,
          restaurantId,
          displayName: name?.trim() || `Guest (${normalizedPhone.slice(-4)})`,
          email: '',
          phone: normalizedPhone,
          address: address?.trim() || 'SH 79, Dumraon, Bihar 802136',
          loyaltyPoints: 50,
          loyaltyTier: 'Bronze',
          totalOrders: 0,
          totalSpent: 0,
          createdAt: new Date().toISOString(),
        };

    setState((prev) => ({
      ...prev,
      currentUser: user,
      customers: existing
        ? prev.customers.map((c) => (c.uid === user.uid ? user : c))
        : [user, ...prev.customers],
    }));
    demoOtpRef.current = null;
    notify(`Signed in with mobile ${normalizedPhone}!`);
    return true;
  };

  const loginWithGoogle = async (): Promise<boolean> => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      notify('Configure Firebase Web credentials in .env to enable Google Sign-In.');
      return false;
    }
    try {
      await signInWithPopup(firebaseAuth, googleProvider);
      notify('Signed in with Google');
      return true;
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Google Sign-In failed');
      return false;
    }
  };

  const logoutCustomer = async () => {
    if (isFirebaseConfigured && firebaseAuth) {
      await fbSignOut(firebaseAuth);
    }
    setState((prev) => ({ ...prev, currentUser: null }));
    notify('Signed out');
  };

  const updateCustomerProfile = async (name: string, phone: string, address: string) => {
    if (!state.currentUser) return;
    const updated: CustomerUser = {
      ...state.currentUser,
      displayName: name.trim() || state.currentUser.displayName,
      phone: phone.trim(),
      address: address.trim(),
    };
    if (isFirebaseConfigured && firestoreDb) {
      await setDoc(
        doc(firestoreDb, restaurantCollectionPath(restaurantId, 'customers'), updated.uid),
        updated,
        { merge: true }
      );
    }
    setState((prev) => ({
      ...prev,
      currentUser: updated,
      customers: prev.customers.map((c) => (c.uid === updated.uid ? updated : c)),
    }));
    notify('Profile updated');
  };

  const placeOrder: AppContextValue['placeOrder'] = async (payload) => {
    if (cart.length === 0) {
      notify('Your cart is empty');
      return null;
    }
    if (!state.profile.acceptingOnlineOrders) {
      notify('Online ordering is currently paused.');
      return null;
    }
    const subtotal = cart.reduce((acc, c) => acc + c.item.price * c.quantity, 0);
    const taxRateAtOrder = state.profile.taxRatePercent;
    const taxAmount = Math.round(subtotal * (taxRateAtOrder / 100));
    const deliveryFee = payload.orderType === 'Delivery' ? state.profile.deliveryFee : 0;
    const availablePts = state.currentUser?.loyaltyPoints ?? 0;
    const discountAmount =
      payload.useLoyaltyDiscount && availablePts >= 50
        ? Math.min(50, Math.round(subtotal * 0.25))
        : 0;
    const totalAmount = Math.max(0, subtotal + taxAmount + deliveryFee - discountAmount);
    const orderNum = Math.floor(1000 + Math.random() * 9000);
    const orderId = `ORD${orderNum}`;
    const invoiceNumber = `INV-${new Date().getFullYear()}-${orderNum}`;
    const nowIso = new Date().toISOString();

    const lineItems = cart.map((c) => ({
      itemId: c.item.id,
      name: c.item.name,
      priceAtOrder: c.item.price,
      qty: c.quantity,
    }));

    const newOrder: RestaurantOrder = {
      id: orderId,
      restaurantId,
      invoiceNumber,
      userId: state.currentUser?.uid ?? 'guest_browser',
      customerName: payload.customerName.trim() || 'Guest',
      customerPhone: payload.customerPhone.trim(),
      deliveryAddress:
        payload.orderType === 'Delivery'
          ? payload.deliveryAddress.trim()
          : `${payload.orderType}${payload.tableNumber ? ` (${payload.tableNumber})` : ''}`,
      orderType: payload.orderType,
      tableNumber: payload.tableNumber,
      lineItems,
      itemsSummary: cart.map((c) => `${c.quantity}x ${c.item.name}`).join(', '),
      subtotal,
      taxRateAtOrder,
      taxAmount,
      deliveryFee,
      discountAmount,
      totalAmount,
      menuVersionAtOrder: state.profile.activeMenuVersion,
      priceLockedAtOrder: true,
      paymentMethod: payload.paymentMethod,
      paymentStatus: 'Pending',
      status: 'Placed',
      assignedWaiterName: '',
      notes: payload.notes.trim(),
      createdAt: nowIso,
    };

    const newBill: BillingRecord = {
      id: `bill_${orderId}`,
      restaurantId,
      orderId,
      invoiceNumber,
      customerName: newOrder.customerName,
      customerPhone: newOrder.customerPhone,
      orderType: newOrder.orderType,
      lineItems,
      subtotal,
      taxRateAtOrder,
      taxAmount,
      deliveryFee,
      discountAmount,
      totalAmount,
      paymentMethod: newOrder.paymentMethod,
      paymentStatus: 'Pending',
      issuedAt: nowIso,
      immutableSnapshot: true,
    };

    if (isFirebaseConfigured && firestoreDb) {
      const batch = writeBatch(firestoreDb);
      batch.set(
        doc(firestoreDb, restaurantCollectionPath(restaurantId, 'orders'), newOrder.id),
        newOrder
      );
      batch.set(
        doc(firestoreDb, restaurantCollectionPath(restaurantId, 'billingRecords'), newBill.id),
        newBill
      );
      await batch.commit();
    }

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      billingRecords: [newBill, ...prev.billingRecords],
      currentUser: prev.currentUser
        ? {
            ...prev.currentUser,
            totalOrders: prev.currentUser.totalOrders + 1,
            totalSpent: prev.currentUser.totalSpent + totalAmount,
            loyaltyPoints: Math.max(
              0,
              prev.currentUser.loyaltyPoints -
                (discountAmount > 0 ? 50 : 0) +
                Math.floor(totalAmount / 20)
            ),
          }
        : null,
    }));
    clearCart();
    notify(`Order #${newOrder.id} placed (Invoice ${invoiceNumber})!`);
    return newOrder.id;
  };

  const cancelMyOrder = async (orderId: string) => {
    if (isFirebaseConfigured && firestoreDb) {
      await updateDoc(doc(firestoreDb, restaurantCollectionPath(restaurantId, 'orders'), orderId), {
        status: 'Cancelled',
      });
    }
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status: 'Cancelled' } : o)),
    }));
    notify('Order cancelled');
  };

  const createReservation: AppContextValue['createReservation'] = async (payload) => {
    if (!state.profile.acceptingReservations) {
      notify('Table reservations are temporarily paused.');
      return;
    }
    const res: TableReservation = {
      id: `RES${Math.floor(200 + Math.random() * 799)}`,
      restaurantId,
      userId: state.currentUser?.uid ?? 'guest_browser',
      guestName: payload.guestName.trim(),
      guestPhone: payload.guestPhone.trim(),
      guestCount: payload.guestCount,
      reservationDate: payload.reservationDate,
      timeSlot: payload.timeSlot,
      seatingPreference: payload.seatingPreference,
      specialRequest: payload.specialRequest.trim(),
      tableAssigned: '',
      status: 'Requested',
      createdAt: new Date().toISOString(),
    };
    if (isFirebaseConfigured && firestoreDb) {
      await setDoc(
        doc(firestoreDb, restaurantCollectionPath(restaurantId, 'reservations'), res.id),
        res
      );
    }
    setState((prev) => ({ ...prev, reservations: [res, ...prev.reservations] }));
    notify(`Table reservation #${res.id} requested!`);
  };

  const cancelReservation = async (reservationId: string) => {
    if (isFirebaseConfigured && firestoreDb) {
      await updateDoc(
        doc(firestoreDb, restaurantCollectionPath(restaurantId, 'reservations'), reservationId),
        { status: 'Cancelled' }
      );
    }
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        r.id === reservationId ? { ...r, status: 'Cancelled' } : r
      ),
    }));
    notify('Reservation cancelled');
  };

  const submitContactMessage: AppContextValue['submitContactMessage'] = async (payload) => {
    const msg: ContactMessage = {
      id: `MSG${Date.now()}`,
      restaurantId,
      userId: state.currentUser?.uid ?? 'guest_browser',
      senderName: payload.senderName.trim(),
      senderEmail: payload.senderEmail.trim(),
      senderPhone: payload.senderPhone.trim(),
      subject: payload.subject.trim(),
      message: payload.message.trim(),
      status: 'New',
      createdAt: new Date().toISOString(),
    };
    if (isFirebaseConfigured && firestoreDb) {
      await setDoc(
        doc(firestoreDb, restaurantCollectionPath(restaurantId, 'contactMessages'), msg.id),
        msg
      );
    }
    setState((prev) => ({ ...prev, contactMessages: [msg, ...prev.contactMessages] }));
    notify('Inquiry sent to LAJIJ BAKKERY!');
  };

  const loginOwnerWithFirebase = async (email: string, password: string): Promise<boolean> => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      notify('Firebase Web credentials are not configured in .env.');
      return false;
    }
    try {
      const cred = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
      const session = await verifyFirebaseMemberRole(
        restaurantId,
        cred.user.uid,
        cred.user.email || email.trim(),
        cred.user.displayName || 'Restaurant Owner'
      );
      if (!session) {
        notify('Access denied: This account does not have owner/manager RBAC permissions.');
        return false;
      }
      setAdminSession(session);
      notify(`Signed in as ${session.role.toUpperCase()}`);
      return true;
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Owner login failed');
      return false;
    }
  };

  const loginOwnerWithGoogle = async (): Promise<boolean> => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      notify('Configure Firebase Web credentials in .env for Google RBAC login.');
      return false;
    }
    try {
      const cred = await signInWithPopup(firebaseAuth, googleProvider);
      const session = await verifyFirebaseMemberRole(
        restaurantId,
        cred.user.uid,
        cred.user.email || '',
        cred.user.displayName || 'Owner'
      );
      if (!session) {
        notify('Access denied: Account is missing owner/manager role in Firestore.');
        return false;
      }
      setAdminSession(session);
      notify(`Owner workspace unlocked (${session.role})`);
      return true;
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Google RBAC sign-in failed');
      return false;
    }
  };

  const enterLocalDemoAdmin = (
    displayName: string,
    email: string,
    role: 'owner' | 'manager'
  ): boolean => {
    if (!displayName.trim() || !email.trim()) {
      notify('Enter display name and email for the demo session.');
      return false;
    }
    setAdminSession({
      uid: `demo_${role}_${Date.now()}`,
      email: email.trim(),
      displayName: displayName.trim(),
      role,
      restaurantId,
      authMethod: 'local-demo-rbac',
    });
    notify(`Entered Local Demo ${role.toUpperCase()} Workspace`);
    return true;
  };

  const logoutAdmin = async () => {
    if (adminSession?.authMethod === 'firebase-rbac' && firebaseAuth) {
      await fbSignOut(firebaseAuth);
    }
    setAdminSession(null);
    notify('Admin session locked');
  };

  const updateProfile = async (next: RestaurantProfile) => {
    if (isFirebaseConfigured && firestoreDb) {
      await setDoc(doc(firestoreDb, 'restaurants', next.restaurantId), next);
    }
    setState((prev) => ({ ...prev, profile: next }));
    notify('Restaurant profile & settings saved');
  };

  const saveMenuItem = async (item: MenuItem) => {
    const finalItem: MenuItem = {
      ...item,
      id: item.id || `item_${Date.now()}`,
      restaurantId,
      isDemoData: false,
    };
    if (isFirebaseConfigured && firestoreDb) {
      await setDoc(
        doc(firestoreDb, restaurantCollectionPath(restaurantId, 'menuItems'), finalItem.id),
        finalItem
      );
    }
    setState((prev) => {
      const exists = prev.menu.some((m) => m.id === finalItem.id);
      return {
        ...prev,
        menu: exists
          ? prev.menu.map((m) => (m.id === finalItem.id ? finalItem : m))
          : [finalItem, ...prev.menu],
      };
    });
    notify(`Saved ${finalItem.name}`);
  };

  const deleteMenuItem = async (itemId: string) => {
    if (isFirebaseConfigured && firestoreDb) {
      await deleteDoc(doc(firestoreDb, restaurantCollectionPath(restaurantId, 'menuItems'), itemId));
    }
    setState((prev) => ({ ...prev, menu: prev.menu.filter((m) => m.id !== itemId) }));
    notify('Menu item removed');
  };

  const bulkAdjustPrices = async (percent: number) => {
    const mult = 1 + percent / 100;
    const nextMenu = state.menu.map((m) => ({
      ...m,
      price: Math.max(10, Math.round(m.price * mult)),
    }));
    if (isFirebaseConfigured && firestoreDb) {
      const batch = writeBatch(firestoreDb);
      nextMenu.forEach((m) => {
        batch.set(
          doc(firestoreDb!, restaurantCollectionPath(restaurantId, 'menuItems'), m.id),
          m
        );
      });
      await batch.commit();
    }
    setState((prev) => ({ ...prev, menu: nextMenu }));
    notify(`Updated menu prices by ${percent > 0 ? `+${percent}` : percent}% (Historical bills preserved)`);
  };

  const publishImportedMenu: AppContextValue['publishImportedMenu'] = async (
    drafts,
    sourceType,
    fileName,
    versionLabel,
    publishMode
  ) => {
    const selected = drafts.filter((d) => d.selected);
    if (selected.length === 0) {
      notify('Select at least one item to publish');
      return;
    }

    // Archive current live menu first so no previous menu version is ever lost
    const archiveVersion: MenuVersion = {
      id: `ver_prev_${Date.now()}`,
      restaurantId,
      versionLabel: `${state.profile.activeMenuVersion} (Archived)`,
      sourceType: 'Pre-Publish Archive',
      fileName: 'archived_before_update',
      publishMode: 'snapshot',
      itemCount: state.menu.length,
      notes: `Auto-archived before ${publishMode === 'replace' ? 'replacing' : 'appending'} menu from ${fileName}`,
      publishedBy: adminSession?.email || 'Admin Portal',
      snapshotItems: state.menu,
      createdAt: new Date().toISOString(),
    };

    const created: MenuItem[] = selected.map((d, idx) => ({
      id: `imp_${Date.now()}_${idx}`,
      restaurantId,
      name: d.name,
      hindiName: d.hindiName,
      category: d.category,
      description: d.description,
      price: d.price,
      imageStyle: d.imageStyle,
      portionSize: d.portionSize || 'Standard Serving',
      ingredients: ['Fresh Chef Selection'],
      allergens: [],
      veg: d.veg,
      available: true,
      popular: false,
      prepTimeMinutes: d.prepTimeMinutes,
      spiceLevel: d.spiceLevel,
      isDemoData: false,
    }));

    const nextMenu = publishMode === 'replace' ? created : [...created, ...state.menu];
    const finalLabel = versionLabel.trim() || `v${state.menuVersions.length + 1}.0 Import`;

    const newVersion: MenuVersion = {
      id: `ver_${Date.now()}`,
      restaurantId,
      versionLabel: finalLabel,
      sourceType,
      fileName,
      publishMode,
      itemCount: nextMenu.length,
      notes: `${publishMode === 'replace' ? 'Replaced complete active menu' : 'Appended items'} (${created.length} items from ${sourceType})`,
      publishedBy: adminSession?.email || 'Admin Portal',
      snapshotItems: nextMenu,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      menu: nextMenu,
      menuVersions: [newVersion, archiveVersion, ...prev.menuVersions],
      profile: { ...prev.profile, activeMenuVersion: finalLabel },
    }));
    notify(
      publishMode === 'replace'
        ? `Replaced active menu with ${created.length} items (${finalLabel}). Previous menu preserved in Version History.`
        : `Appended ${created.length} items (${finalLabel}).`
    );
  };

  const createMenuSnapshot = async (versionLabel: string, notes: string) => {
    const version: MenuVersion = {
      id: `ver_${Date.now()}`,
      restaurantId,
      versionLabel,
      sourceType: 'Manual Snapshot',
      fileName: 'live_menu_snapshot',
      publishMode: 'snapshot',
      itemCount: state.menu.length,
      notes,
      publishedBy: adminSession?.email || 'Admin Portal',
      snapshotItems: state.menu,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      menuVersions: [version, ...prev.menuVersions],
      profile: { ...prev.profile, activeMenuVersion: versionLabel },
    }));
    notify(`Saved menu version ${versionLabel}`);
  };

  const restoreMenuVersion = async (version: MenuVersion) => {
    setState((prev) => ({
      ...prev,
      menu: version.snapshotItems,
      profile: { ...prev.profile, activeMenuVersion: version.versionLabel },
    }));
    notify(`Restored active menu to ${version.versionLabel}`);
  };

  const updateOrderAdmin = async (
    orderId: string,
    status: OrderStatus,
    paymentStatus: PaymentStatus,
    assignedWaiterName: string
  ) => {
    if (isFirebaseConfigured && firestoreDb) {
      await updateDoc(doc(firestoreDb, restaurantCollectionPath(restaurantId, 'orders'), orderId), {
        status,
        paymentStatus,
        assignedWaiterName,
      });
    }
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status, paymentStatus, assignedWaiterName } : o
      ),
      billingRecords: prev.billingRecords.map((b) =>
        b.orderId === orderId ? { ...b, paymentStatus } : b
      ),
    }));
    notify(`Order #${orderId} updated (${status} · ${paymentStatus})`);
  };

  const updateReservationAdmin = async (
    reservationId: string,
    status: ReservationStatus,
    tableAssigned: string
  ) => {
    if (isFirebaseConfigured && firestoreDb) {
      await updateDoc(
        doc(firestoreDb, restaurantCollectionPath(restaurantId, 'reservations'), reservationId),
        { status, tableAssigned }
      );
    }
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        r.id === reservationId ? { ...r, status, tableAssigned } : r
      ),
    }));
    notify(`Reservation #${reservationId} updated (${status})`);
  };

  const saveStaffMember = async (member: StaffMember) => {
    const finalMember: StaffMember = {
      ...member,
      id: member.id || `st_${Date.now()}`,
      restaurantId,
      isDemoData: false,
    };
    if (isFirebaseConfigured && firestoreDb) {
      await setDoc(
        doc(firestoreDb, restaurantCollectionPath(restaurantId, 'staff'), finalMember.id),
        finalMember
      );
    }
    setState((prev) => {
      const exists = prev.staff.some((s) => s.id === finalMember.id);
      return {
        ...prev,
        staff: exists
          ? prev.staff.map((s) => (s.id === finalMember.id ? finalMember : s))
          : [finalMember, ...prev.staff],
      };
    });
    notify(`Saved ${finalMember.name}`);
  };

  const deleteStaffMember = async (staffId: string) => {
    if (isFirebaseConfigured && firestoreDb) {
      await deleteDoc(doc(firestoreDb, restaurantCollectionPath(restaurantId, 'staff'), staffId));
    }
    setState((prev) => ({ ...prev, staff: prev.staff.filter((s) => s.id !== staffId) }));
    notify('Staff member removed');
  };

  const updateCustomerLoyalty = async (
    uid: string,
    pointsDelta: number,
    nextTier: CustomerUser['loyaltyTier']
  ) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.uid === uid
          ? {
              ...c,
              loyaltyPoints: Math.max(0, c.loyaltyPoints + pointsDelta),
              loyaltyTier: nextTier,
            }
          : c
      ),
    }));
    notify('Customer loyalty updated');
  };

  const markContactReplied = async (id: string) => {
    setState((prev) => ({
      ...prev,
      contactMessages: prev.contactMessages.map((m) =>
        m.id === id ? { ...m, status: 'Replied' } : m
      ),
    }));
    notify('Inquiry marked as Replied');
  };

  const resetDemoData = () => {
    setState(DEFAULT_STATE);
    notify('Restored sample Dumraon demo menu & records');
  };

  const clearDemoCatalog = () => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.filter((m) => !m.isDemoData),
    }));
    notify('Cleared sample demo menu items');
  };

  return (
    <AppContext.Provider
      value={{
        profile: state.profile,
        menu: state.menu,
        customers: state.customers,
        orders: state.orders,
        billingRecords: state.billingRecords,
        reservations: state.reservations,
        staff: state.staff,
        menuVersions: state.menuVersions,
        contactMessages: state.contactMessages,
        currentUser: state.currentUser,
        adminSession,
        isAdminUnlocked,
        cart,
        firebaseActive: isFirebaseConfigured,
        toast,
        clearToast,
        notify,
        addToCart,
        decrementCart,
        removeFromCart,
        clearCart,
        reorderPastOrder,
        registerCustomer,
        loginCustomer,
        sendPhoneOtp,
        verifyPhoneOtp,
        loginWithGoogle,
        logoutCustomer,
        updateCustomerProfile,
        placeOrder,
        cancelMyOrder,
        createReservation,
        cancelReservation,
        submitContactMessage,
        loginOwnerWithFirebase,
        loginOwnerWithGoogle,
        enterLocalDemoAdmin,
        logoutAdmin,
        updateProfile,
        saveMenuItem,
        deleteMenuItem,
        bulkAdjustPrices,
        publishImportedMenu,
        createMenuSnapshot,
        restoreMenuVersion,
        updateOrderAdmin,
        updateReservationAdmin,
        saveStaffMember,
        deleteStaffMember,
        updateCustomerLoyalty,
        markContactReplied,
        resetDemoData,
        clearDemoCatalog,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
