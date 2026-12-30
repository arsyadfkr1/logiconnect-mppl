import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { getUserFriendlyError } from './asyncError';

/**
 * Menyimpan atau memperbarui satu dokumen di koleksi Cloud Firestore.
 * Gagal secara tenang (console.warn) jika API Firestore belum diaktifkan di Console.
 */
export async function saveDocument<T extends { id: string }>(
  collectionName: string,
  item: T
): Promise<boolean> {
  try {
    const cleanData = JSON.parse(JSON.stringify(item));
    await setDoc(
      doc(db, collectionName, item.id),
      { ...cleanData, updatedAt: serverTimestamp() },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.error(
      `[Firestore] Gagal menyimpan ${collectionName}/${item.id}:`,
      getUserFriendlyError(err, 'Koneksi Firestore tidak tersedia.')
    );
    return false;
  }
}

/**
 * Menghapus dokumen dari koleksi Cloud Firestore.
 */
export async function removeDocument(
  collectionName: string,
  docId: string
): Promise<boolean> {
  try {
    await deleteDoc(doc(db, collectionName, docId));
    return true;
  } catch (err) {
    console.error(
      `[Firestore] Gagal menghapus ${collectionName}/${docId}:`,
      getUserFriendlyError(err, 'Koneksi Firestore tidak tersedia.')
    );
    return false;
  }
}

/**
 * Mengambil seluruh dokumen dari koleksi Cloud Firestore.
 */
export async function fetchCollection<T>(collectionName: string): Promise<T[] | null> {
  try {
    const snap = await getDocs(collection(db, collectionName));
    if (snap.empty) return [];
    return snap.docs.map((d) => d.data() as T);
  } catch (err) {
    console.error(
      `[Firestore] Gagal memuat koleksi ${collectionName}:`,
      getUserFriendlyError(err, 'Koneksi Firestore tidak tersedia.')
    );
    return null;
  }
}

/**
 * Berlangganan perubahan koleksi Cloud Firestore secara real-time (onSnapshot).
 * Mengembalikan fungsi unsubscribe untuk membersihkan listener saat unmount.
 */
export function subscribeCollection<T>(
  collectionName: string,
  onUpdate: (items: T[]) => void,
  onError?: (message: string) => void
): () => void {
  try {
    return onSnapshot(
      collection(db, collectionName),
      (snap) => {
        const items = snap.docs.map((d) => d.data() as T);
        onUpdate(items);
      },
      (err) => {
        const msg = getUserFriendlyError(err, 'Koneksi real-time Firestore terputus.');
        console.error(`[Firestore] Listener ${collectionName} error:`, msg);
        onError?.(msg);
      }
    );
  } catch (err) {
    const msg = getUserFriendlyError(err, 'Koneksi real-time Firestore tidak tersedia.');
    console.error(`[Firestore] Gagal subscribe ${collectionName}:`, msg);
    onError?.(msg);
    return () => {};
  }
}
