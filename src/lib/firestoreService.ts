import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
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
