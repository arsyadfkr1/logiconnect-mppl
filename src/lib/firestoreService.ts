import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { getUserFriendlyError } from './asyncError';
import { bookSharedHubCapacity } from './domainRules';
import type { SharedHubTrip } from '../types';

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

/**
 * Memesan kapasitas Shared Hub secara atomik menggunakan Firestore Transaction
 * untuk mencegah race condition saat dua pengguna booking slot secara bersamaan.
 */
export async function bookSharedHubTripWithTransaction(
  tripId: string,
  requestedKg: number
): Promise<{ ok: boolean; trip?: SharedHubTrip; error?: string }> {
  try {
    const tripRef = doc(db, 'sharedHubTrips', tripId);
    const result = await runTransaction(db, async (tx) => {
      const snap = await tx.get(tripRef);
      if (!snap.exists()) {
        return { ok: false as const, error: `Trip shared hub ${tripId} tidak ditemukan.` };
      }

      const currentTrip = snap.data() as SharedHubTrip;
      const booking = bookSharedHubCapacity(currentTrip, requestedKg);
      if (!booking.ok || !booking.trip) {
        return { ok: false as const, error: booking.error || 'Booking kapasitas ditolak.' };
      }

      const cleanTrip = JSON.parse(JSON.stringify(booking.trip)) as SharedHubTrip;
      tx.update(tripRef, { ...cleanTrip, updatedAt: serverTimestamp() });
      return { ok: true as const, trip: cleanTrip };
    });

    return result;
  } catch (err) {
    const msg = getUserFriendlyError(err, 'Transaksi booking shared hub gagal.');
    console.error(`[Firestore] Transaction booking sharedHubTrips/${tripId} gagal:`, msg);
    return { ok: false, error: msg };
  }
}
