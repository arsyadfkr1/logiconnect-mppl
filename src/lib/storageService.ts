import { ref, uploadString, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';

/**
 * Mengunggah foto bukti pengiriman ke Firebase Storage.
 * Jika Storage bucket belum diaktifkan / offline, fungsi ini tetap mengembalikan
 * URL lokal agar demo aplikasi tidak berhenti atau error.
 */
export async function uploadDeliveryProof(
  orderId: string,
  fileOrDataUrl: File | string
): Promise<{ url: string; source: 'firebase' | 'local' }> {
  const safeOrderId = orderId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const filePath = `delivery-proofs/${safeOrderId}-${Date.now()}`;

  try {
    const storageRef = ref(storage, filePath);
    if (typeof fileOrDataUrl === 'string') {
      await uploadString(storageRef, fileOrDataUrl, 'data_url');
    } else {
      await uploadBytes(storageRef, fileOrDataUrl, {
        contentType: fileOrDataUrl.type || 'image/jpeg',
      });
    }
    const downloadUrl = await getDownloadURL(storageRef);
    return { url: downloadUrl, source: 'firebase' };
  } catch (err) {
    console.warn('[Firebase Storage] Fallback lokal dipakai karena bucket belum aktif / dibatasi:', err);
    if (typeof fileOrDataUrl === 'string') {
      return { url: fileOrDataUrl, source: 'local' };
    }
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ url: String(reader.result || ''), source: 'local' });
      reader.readAsDataURL(fileOrDataUrl);
    });
  }
}
