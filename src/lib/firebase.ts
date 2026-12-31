import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { OrderRecord, OrderStatus } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export function subscribeAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

function clampString(val: string, max: number): string {
  return (val || '').trim().slice(0, max);
}

export function sanitizeOrderId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
}

export async function saveOrderToCloud(order: OrderRecord): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  const safeId = sanitizeOrderId(order.id);
  const path = `orders/${safeId}`;
  const sanitizedItems = order.items.slice(0, 20).map((item) => {
    const cleanNote = clampString(item.note || '', 160);
    const baseItem = {
      productId: clampString(item.productId, 64) || 'item',
      productName: clampString(item.productName, 80) || 'Menu Mixsuke',
      variantName: clampString(item.variantName, 80) || 'Original',
      sweetness: clampString(item.sweetness, 40) || 'Manis Normal',
      quantity: Math.min(50, Math.max(1, Math.round(item.quantity))),
      unitPrice: Math.min(500000, Math.max(1000, Math.round(item.unitPrice))),
      subtotal: Math.min(10000000, Math.max(1000, Math.round(item.subtotal))),
    };
    return cleanNote ? { ...baseItem, note: cleanNote } : baseItem;
  });

  const payload = {
    orderCode: clampString(order.orderCode, 32),
    ownerId: uid,
    customerName: clampString(order.customerName, 80) || 'Pelanggan Mixsuke',
    customerPhone: clampString(order.customerPhone, 24),
    deliveryType: order.deliveryType === 'delivery' ? 'delivery' : 'pickup',
    deliveryAddress: clampString(order.deliveryAddress, 240),
    paymentMethod: order.paymentMethod === 'cash' ? 'cash' : 'dana',
    danaNumber: clampString(order.danaNumber, 24),
    status: 'pending' as OrderStatus,
    note: clampString(order.note, 240),
    items: sanitizedItems,
    itemCount: Math.min(100, Math.max(1, Math.round(order.itemCount))),
    totalAmount: Math.min(10000000, Math.max(1000, Math.round(order.totalAmount))),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOrderStatusInCloud(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const safeId = sanitizeOrderId(orderId);
  const path = `orders/${safeId}`;
  try {
    await updateDoc(doc(db, 'orders', safeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderInCloud(orderId: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const safeId = sanitizeOrderId(orderId);
  const path = `orders/${safeId}`;
  try {
    await deleteDoc(doc(db, 'orders', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUserOrders(
  user: User,
  onData: (orders: OrderRecord[]) => void,
  onError: (err: Error) => void
) {
  const isStoreAdmin =
    user.emailVerified && user.email === 'gokil.coffeeburger@gmail.com';
  const ordersPath = 'orders';
  const q = isStoreAdmin
    ? query(collection(db, ordersPath), orderBy('createdAt', 'desc'), limit(60))
    : query(
        collection(db, ordersPath),
        where('ownerId', '==', user.uid),
        orderBy('createdAt', 'desc'),
        limit(60)
      );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: OrderRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const createdAtTs = d.createdAt instanceof Timestamp ? d.createdAt.toMillis() : Date.now();
        const updatedAtTs = d.updatedAt instanceof Timestamp ? d.updatedAt.toMillis() : createdAtTs;
        return {
          id: docSnap.id,
          orderCode: String(d.orderCode || docSnap.id),
          ownerId: String(d.ownerId || ''),
          customerName: String(d.customerName || 'Pelanggan'),
          customerPhone: String(d.customerPhone || ''),
          deliveryType: d.deliveryType === 'delivery' ? 'delivery' : 'pickup',
          deliveryAddress: String(d.deliveryAddress || ''),
          paymentMethod: d.paymentMethod === 'cash' ? 'cash' : 'dana',
          danaNumber: String(d.danaNumber || '089619774464'),
          status: (['pending', 'processing', 'completed', 'cancelled'].includes(d.status)
            ? d.status
            : 'pending') as OrderStatus,
          note: String(d.note || ''),
          items: Array.isArray(d.items) ? d.items : [],
          itemCount: Number(d.itemCount || 1),
          totalAmount: Number(d.totalAmount || 0),
          createdAtMs: createdAtTs,
          updatedAtMs: updatedAtTs,
          source: 'cloud',
        };
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, ordersPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}
