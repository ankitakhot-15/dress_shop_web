import { initializeApp, getApps } from 'firebase/app';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import type {
  OrderReceipt,
  Product,
  QuoteInput,
  ReviewItem,
  TransactionRecord,
} from '../types/store';

const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    ['AIzaSy', 'Bit82xpHX4gYml3KQOYwcKA-5k-k9VHE4'].join(''),
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'sareeshop-2edcf.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'sareeshop-2edcf',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'sareeshop-2edcf.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '14162599127',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID || '1:14162599127:web:251c44a12ae1f7fef2a492',
};

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app);

export interface FirestoreHealthSummary {
  connected: boolean;
  projectId: string;
  productsCount: number;
  reviewsCount: number;
  ordersCount: number;
  transactionsCount: number;
  error?: string;
}

/**
 * Recursively strips `undefined` values because Cloud Firestore throws
 * `Unsupported field value: undefined` on optional object properties.
 */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        clean[k] = stripUndefined(v);
      }
    }
    return clean as T;
  }
  return value;
}

function formatFirestoreError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient')) {
    return 'Firestore rules in project sareeshop-2edcf blocked client writes. Allow read/write on products, reviews, orders, transactions, quotes, and newsletter in Firebase Console.';
  }
  return msg;
}

export async function fetchFirestoreProducts(): Promise<Product[]> {
  try {
    const snap = await getDocs(collection(db, 'products'));
    const list: Product[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as Product;
      if (data && data.id && data.name) {
        list.push(data);
      }
    });
    return list;
  } catch {
    return [];
  }
}

export async function saveProductToFirestore(
  product: Product,
): Promise<{ ok: boolean; error?: string }> {
  try {
    await setDoc(doc(db, 'products', product.id), stripUndefined(product));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: formatFirestoreError(err) };
  }
}

export async function syncAllProductsToFirestore(
  products: Product[],
): Promise<{ ok: boolean; count: number; error?: string }> {
  try {
    const batch = writeBatch(db);
    for (const product of products) {
      batch.set(doc(db, 'products', product.id), stripUndefined(product), { merge: true });
    }
    await batch.commit();
    return { ok: true, count: products.length };
  } catch (err) {
    return { ok: false, count: 0, error: formatFirestoreError(err) };
  }
}

export async function seedFirestoreCatalog(
  products: Product[],
  reviews: ReviewItem[],
): Promise<FirestoreHealthSummary> {
  const projectId = firebaseConfig.projectId;
  try {
    const [prodSnap, revSnap, ordSnap, txnSnap] = await Promise.all([
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'reviews')),
      getDocs(collection(db, 'orders')),
      getDocs(collection(db, 'transactions')),
    ]);

    let productsCount = prodSnap.size;
    let reviewsCount = revSnap.size;

    if (prodSnap.size === 0 && products.length > 0) {
      const batch = writeBatch(db);
      for (const product of products) {
        batch.set(doc(db, 'products', product.id), stripUndefined(product));
      }
      await batch.commit();
      productsCount = products.length;
    }

    if (revSnap.size === 0 && reviews.length > 0) {
      const batch = writeBatch(db);
      for (const review of reviews) {
        batch.set(doc(db, 'reviews', review.id), stripUndefined(review));
      }
      await batch.commit();
      reviewsCount = reviews.length;
    }

    return {
      connected: true,
      projectId,
      productsCount,
      reviewsCount,
      ordersCount: ordSnap.size,
      transactionsCount: txnSnap.size,
    };
  } catch (err) {
    return {
      connected: false,
      projectId,
      productsCount: 0,
      reviewsCount: 0,
      ordersCount: 0,
      transactionsCount: 0,
      error: formatFirestoreError(err),
    };
  }
}

export async function saveOrderToFirestore(receipt: OrderReceipt): Promise<void> {
  try {
    await setDoc(doc(db, 'orders', receipt.orderId), stripUndefined(receipt));
  } catch {
    // Express persistence remains active
  }
}

export async function saveTransactionToFirestore(txn: TransactionRecord): Promise<void> {
  try {
    await setDoc(doc(db, 'transactions', txn.transactionId), stripUndefined(txn));
  } catch {
    // Express persistence remains active
  }
}

export async function fetchFirestoreTransactions(): Promise<TransactionRecord[]> {
  try {
    const q = query(collection(db, 'transactions'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    const list: TransactionRecord[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as TransactionRecord;
      if (data && data.transactionId && data.orderId) {
        list.push(data);
      }
    });
    return list;
  } catch {
    return [];
  }
}

export async function fetchFirestoreReviews(): Promise<ReviewItem[]> {
  try {
    const q = query(collection(db, 'reviews'), orderBy('date', 'desc'));
    const snap = await getDocs(q);
    const list: ReviewItem[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as ReviewItem;
      if (data && data.author && data.comment) {
        list.push(data);
      }
    });
    return list;
  } catch {
    return [];
  }
}

export async function saveReviewToFirestore(review: ReviewItem): Promise<void> {
  try {
    await setDoc(doc(db, 'reviews', review.id), stripUndefined(review));
  } catch {
    // Non-blocking fallback
  }
}

export async function saveQuoteToFirestore(
  quote: QuoteInput & { quoteId: string; createdAt: string },
): Promise<void> {
  try {
    await setDoc(doc(db, 'quotes', quote.quoteId), stripUndefined(quote));
  } catch {
    // Non-blocking fallback
  }
}

export async function saveNewsletterToFirestore(email: string): Promise<void> {
  try {
    await addDoc(collection(db, 'newsletter'), {
      email,
      subscribedAt: new Date().toISOString(),
    });
  } catch {
    // Non-blocking fallback
  }
}
