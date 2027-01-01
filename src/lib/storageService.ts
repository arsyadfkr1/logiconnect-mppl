import { ref, uploadString, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';
import { getUserFriendlyError } from './asyncError';

/** Mengunggah foto bukti pengiriman ke Firebase Storage. */
export async function uploadDeliveryProof(
  orderId: string,
  fileOrDataUrl: File | string
): Promise<{ url: string; source: 'firebase' | 'local' }> {
  const safeOrderId = orderId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const filePath = `delivery-proofs/${safeOrderId}-${Date.now()}`;

  const storageRef = ref(storage, filePath);
  try {
    if (typeof fileOrDataUrl === 'string') {
      await uploadString(storageRef, fileOrDataUrl, 'data_url');
    } else {
      await uploadBytes(storageRef, fileOrDataUrl, {
        contentType: fileOrDataUrl.type || 'image/jpeg',
      });
    }
    const downloadUrl = await getDownloadURL(storageRef);
    return { url: downloadUrl, source: 'firebase' };
  } catch (error) {
    console.warn(
      '[Firebase Storage] Bucket tidak tersedia, memakai data URL lokal:',
      getUserFriendlyError(error, 'Unggah ke Firebase Storage gagal.')
    );
    const source = typeof fileOrDataUrl === 'string'
      ? fileOrDataUrl
      : await fileToDataUrl(fileOrDataUrl);
    return { url: source, source: 'local' };
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Foto gagal dibaca oleh browser.'));
    reader.readAsDataURL(file);
  });
}
