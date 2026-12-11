import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  deleteDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, logFirestoreError, OperationType } from './firebase';
import {
  BrandInfo,
  CustomerProfile,
  HeroSlide,
  OrderRecord,
  Product,
  PromoBannerConfig,
  PromoCodeRule,
  SectionVisibility,
  SiteSettings,
} from '../data/catalog';

export interface StorefrontConfigDoc {
  brands: BrandInfo[];
  heroConfig: HeroSlide;
  promoBanner: PromoBannerConfig;
  sectionVisibility: SectionVisibility;
  promoCodes: PromoCodeRule[];
  siteSettings: SiteSettings;
  updatedAtMs?: number;
}

export type FirebaseSyncState = 'connecting' | 'live' | 'needs-init' | 'error';

const STOREFRONT_DOC_PATH = 'site_config/storefront';
const PRODUCTS_COL = 'products';
const ORDERS_COL = 'orders';
const SUBSCRIBERS_COL = 'subscribers';
const USERS_COL = 'users';

function readLocalProfile(uid: string): Partial<CustomerProfile> {
  try {
    const raw = window.localStorage.getItem(`karomi_user_profile_${uid}`);
    return raw ? (JSON.parse(raw) as Partial<CustomerProfile>) : {};
  } catch {
    return {};
  }
}

function writeLocalProfile(profile: CustomerProfile): void {
  try {
    window.localStorage.setItem(`karomi_user_profile_${profile.uid}`, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

function stripUndefined<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

function subscriberDocId(email: string): string {
  return email
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9@._-]/g, '_')
    .slice(0, 120);
}

export function subscribeStorefrontConfig(
  onData: (exists: boolean, data: Partial<StorefrontConfigDoc> | null) => void,
  onError: (msg: string) => void
): Unsubscribe {
  const ref = doc(db, 'site_config', 'storefront');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(false, null);
        return;
      }
      onData(true, snap.data() as Partial<StorefrontConfigDoc>);
    },
    (error) => {
      const info = logFirestoreError(error, OperationType.GET, STOREFRONT_DOC_PATH);
      onError(info.error);
    }
  );
}

export function subscribeProducts(
  onData: (items: Product[]) => void,
  onError: (msg: string) => void
): Unsubscribe {
  const q = query(collection(db, PRODUCTS_COL), limit(150));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({ ...(d.data() as Product), id: d.id }));
      onData(list);
    },
    (error) => {
      const info = logFirestoreError(error, OperationType.LIST, PRODUCTS_COL);
      onError(info.error);
    }
  );
}

function mapOrderDoc(id: string, raw: OrderRecord & { createdAtMs?: number }): OrderRecord {
  return {
    id: raw.id || id,
    userId: raw.userId,
    customerEmail: raw.customerEmail,
    createdAt: raw.createdAt,
    customerName: raw.customerName,
    phone: raw.phone,
    province: raw.province,
    city: raw.city,
    zone: raw.zone,
    landmark: raw.landmark,
    deliveryLabel: raw.deliveryLabel,
    address: raw.address,
    area: raw.area,
    paymentMethod: raw.paymentMethod,
    items: raw.items || [],
    subtotal: raw.subtotal,
    discount: raw.discount,
    shipping: raw.shipping,
    total: raw.total,
    status: raw.status,
  };
}

export function subscribeOrders(
  onData: (items: OrderRecord[]) => void,
  onError: (msg: string) => void
): Unsubscribe {
  const q = query(collection(db, ORDERS_COL), orderBy('createdAtMs', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) =>
        mapOrderDoc(d.id, d.data() as OrderRecord & { createdAtMs?: number })
      );
      onData(list);
    },
    (error) => {
      const info = logFirestoreError(error, OperationType.LIST, ORDERS_COL);
      onError(info.error);
    }
  );
}

export function subscribeUserOrders(
  uid: string,
  onData: (items: OrderRecord[]) => void,
  onError: (msg: string) => void
): Unsubscribe {
  const q = query(collection(db, ORDERS_COL), where('userId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => {
          const data = d.data() as OrderRecord & { createdAtMs?: number };
          return {
            order: mapOrderDoc(d.id, data),
            createdAtMs: data.createdAtMs || 0,
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs)
        .map((entry) => entry.order);
      onData(list);
    },
    (error) => {
      const info = logFirestoreError(error, OperationType.LIST, ORDERS_COL);
      onError(info.error);
    }
  );
}

export function subscribeSubscribers(
  onData: (emails: string[]) => void,
  onError: (msg: string) => void
): Unsubscribe {
  const q = query(collection(db, SUBSCRIBERS_COL), orderBy('createdAtMs', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const emails = snap.docs
        .map((d) => String((d.data() as { email?: string }).email || ''))
        .filter(Boolean);
      onData(emails);
    },
    (error) => {
      const info = logFirestoreError(error, OperationType.LIST, SUBSCRIBERS_COL);
      onError(info.error);
    }
  );
}

export async function saveStorefrontConfig(config: StorefrontConfigDoc): Promise<void> {
  try {
    const ref = doc(db, 'site_config', 'storefront');
    await setDoc(
      ref,
      stripUndefined({
        ...config,
        updatedAtMs: Date.now(),
      })
    );
  } catch (error) {
    logFirestoreError(error, OperationType.WRITE, STOREFRONT_DOC_PATH);
    throw error;
  }
}

export async function seedFullCatalogToFirebase(
  config: StorefrontConfigDoc,
  products: Product[]
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(
      doc(db, 'site_config', 'storefront'),
      stripUndefined({
        ...config,
        updatedAtMs: Date.now(),
      })
    );
    for (const product of products) {
      batch.set(doc(db, PRODUCTS_COL, product.id), stripUndefined(product));
    }
    await batch.commit();
  } catch (error) {
    logFirestoreError(error, OperationType.WRITE, `${STOREFRONT_DOC_PATH} + ${PRODUCTS_COL}`);
    throw error;
  }
}

export async function resetCatalogInFirebase(
  prevProducts: Product[],
  config: StorefrontConfigDoc,
  nextProducts: Product[]
): Promise<void> {
  try {
    const nextIds = new Set(nextProducts.map((p) => p.id));
    const batch = writeBatch(db);
    batch.set(
      doc(db, 'site_config', 'storefront'),
      stripUndefined({
        ...config,
        updatedAtMs: Date.now(),
      })
    );
    for (const product of nextProducts) {
      batch.set(doc(db, PRODUCTS_COL, product.id), stripUndefined(product));
    }
    for (const prev of prevProducts) {
      if (!nextIds.has(prev.id)) {
        batch.delete(doc(db, PRODUCTS_COL, prev.id));
      }
    }
    await batch.commit();
  } catch (error) {
    logFirestoreError(error, OperationType.WRITE, `${STOREFRONT_DOC_PATH} + ${PRODUCTS_COL}`);
    throw error;
  }
}

export async function syncProductDiffToFirebase(
  prevProducts: Product[],
  nextProducts: Product[]
): Promise<void> {
  try {
    const prevMap = new Map(prevProducts.map((p) => [p.id, p]));
    const nextMap = new Map(nextProducts.map((p) => [p.id, p]));
    const batch = writeBatch(db);
    let mutations = 0;

    for (const p of nextProducts) {
      const prev = prevMap.get(p.id);
      if (!prev || JSON.stringify(prev) !== JSON.stringify(p)) {
        batch.set(doc(db, PRODUCTS_COL, p.id), stripUndefined(p));
        mutations++;
      }
    }

    for (const prev of prevProducts) {
      if (!nextMap.has(prev.id)) {
        batch.delete(doc(db, PRODUCTS_COL, prev.id));
        mutations++;
      }
    }

    if (mutations > 0) {
      await batch.commit();
    }
  } catch (error) {
    logFirestoreError(error, OperationType.WRITE, PRODUCTS_COL);
    throw error;
  }
}

export async function createOrderInFirebase(order: OrderRecord): Promise<void> {
  try {
    await setDoc(
      doc(db, ORDERS_COL, order.id),
      stripUndefined({
        ...order,
        createdAtMs: Date.now(),
      })
    );
  } catch (error) {
    logFirestoreError(error, OperationType.CREATE, `${ORDERS_COL}/${order.id}`);
    throw error;
  }
}

export async function syncOrderDiffToFirebase(
  prevOrders: OrderRecord[],
  nextOrders: OrderRecord[]
): Promise<void> {
  try {
    const prevMap = new Map(prevOrders.map((o) => [o.id, o]));
    const nextMap = new Map(nextOrders.map((o) => [o.id, o]));

    for (const order of nextOrders) {
      const prev = prevMap.get(order.id);
      if (!prev) {
        await createOrderInFirebase(order);
      } else if (prev.status !== order.status) {
        await updateDoc(doc(db, ORDERS_COL, order.id), { status: order.status });
      }
    }

    for (const prev of prevOrders) {
      if (!nextMap.has(prev.id)) {
        await deleteDoc(doc(db, ORDERS_COL, prev.id));
      }
    }
  } catch (error) {
    logFirestoreError(error, OperationType.UPDATE, ORDERS_COL);
    throw error;
  }
}

export async function saveSubscriberToFirebase(email: string): Promise<void> {
  const id = subscriberDocId(email);
  try {
    await setDoc(doc(db, SUBSCRIBERS_COL, id), {
      email: email.trim(),
      createdAtMs: Date.now(),
    });
  } catch (error) {
    logFirestoreError(error, OperationType.CREATE, `${SUBSCRIBERS_COL}/${id}`);
    throw error;
  }
}

export async function syncCustomerLoginToFirebase(authUser: {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
}): Promise<CustomerProfile> {
  const now = Date.now();
  const localPrev = readLocalProfile(authUser.uid);
  const baseProfile: CustomerProfile = {
    uid: authUser.uid,
    email: authUser.email,
    displayName: authUser.displayName || localPrev.displayName || authUser.email.split('@')[0] || 'Karomi Customer',
    photoURL: authUser.photoURL || localPrev.photoURL || '',
    phone: localPrev.phone || '',
    province: localPrev.province || '',
    city: localPrev.city || '',
    zone: localPrev.zone || '',
    landmark: localPrev.landmark || '',
    deliveryLabel: localPrev.deliveryLabel,
    address: localPrev.address || '',
    area: localPrev.area || 'dhaka',
    createdAtMs: localPrev.createdAtMs || now,
    lastLoginAtMs: now,
  };

  try {
    const userRef = doc(db, USERS_COL, authUser.uid);
    const snap = await getDoc(userRef);
    const existing = snap.exists() ? (snap.data() as Partial<CustomerProfile>) : {};

    const merged: CustomerProfile = {
      uid: authUser.uid,
      email: authUser.email || existing.email || baseProfile.email,
      displayName: existing.displayName || authUser.displayName || baseProfile.displayName,
      photoURL: authUser.photoURL || existing.photoURL || '',
      phone: existing.phone || baseProfile.phone || '',
      province: existing.province || baseProfile.province || '',
      city: existing.city || baseProfile.city || '',
      zone: existing.zone || baseProfile.zone || '',
      landmark: existing.landmark || baseProfile.landmark || '',
      deliveryLabel: existing.deliveryLabel || baseProfile.deliveryLabel,
      address: existing.address || baseProfile.address || '',
      area: existing.area || baseProfile.area || 'dhaka',
      createdAtMs: existing.createdAtMs || baseProfile.createdAtMs || now,
      lastLoginAtMs: now,
    };

    await setDoc(userRef, stripUndefined(merged), { merge: true });
    writeLocalProfile(merged);
    return merged;
  } catch (error) {
    logFirestoreError(error, OperationType.WRITE, `${USERS_COL}/${authUser.uid}`);
    writeLocalProfile(baseProfile);
    return baseProfile;
  }
}

export async function saveCustomerProfileDetails(
  uid: string,
  patch: Partial<
    Pick<
      CustomerProfile,
      'displayName' | 'phone' | 'province' | 'city' | 'zone' | 'landmark' | 'deliveryLabel' | 'address' | 'area'
    >
  >,
  fallbackEmail?: string
): Promise<CustomerProfile | null> {
  const existing = readLocalProfile(uid);
  const resolvedEmail = existing.email || fallbackEmail || '';
  if (!existing.uid && !resolvedEmail && !patch.displayName) return null;
  const updated: CustomerProfile = {
    uid,
    email: resolvedEmail,
    displayName: patch.displayName ?? existing.displayName ?? '',
    photoURL: existing.photoURL || '',
    phone: patch.phone ?? existing.phone ?? '',
    province: patch.province ?? existing.province ?? '',
    city: patch.city ?? existing.city ?? '',
    zone: patch.zone ?? existing.zone ?? '',
    landmark: patch.landmark ?? existing.landmark ?? '',
    deliveryLabel: patch.deliveryLabel ?? existing.deliveryLabel,
    address: patch.address ?? existing.address ?? '',
    area: patch.area ?? existing.area ?? 'dhaka',
    createdAtMs: existing.createdAtMs,
    lastLoginAtMs: Date.now(),
  };
  writeLocalProfile(updated);

  try {
    await setDoc(
      doc(db, USERS_COL, uid),
      stripUndefined({
        ...patch,
        uid,
        ...(updated.email ? { email: updated.email } : {}),
        lastLoginAtMs: updated.lastLoginAtMs,
      }),
      { merge: true }
    );
  } catch (error) {
    logFirestoreError(error, OperationType.UPDATE, `${USERS_COL}/${uid}`);
  }
  return updated;
}
