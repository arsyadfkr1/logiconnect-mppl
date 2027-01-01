import type { BuyerOrder } from '../types/index.ts';

/**
 * Menghasilkan hash SHA-256 (hex) menggunakan Web Crypto API.
 * Digunakan agar kata sandi tidak disimpan atau dibandingkan dalam teks biasa.
 */
export async function hashPasswordSha256(plainText: string): Promise<string> {
  const data = new TextEncoder().encode(plainText);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function verifyPasswordSha256(plainText: string, expectedHash: string): Promise<boolean> {
  const actual = await hashPasswordSha256(plainText);
  return actual === expectedHash;
}

/**
 * REQ-SYS-02: Membatalkan otomatis pesanan yang pembayarannya kedaluwarsa.
 */
export function expireOverdueOrders(
  orders: BuyerOrder[],
  now: Date = new Date()
): { updatedOrders: BuyerOrder[]; expiredOrderIds: string[] } {
  const nowMs = now.getTime();
  const expiredOrderIds: string[] = [];

  const updatedOrders = orders.map((order) => {
    if (
      order.status === 'Pending' &&
      order.paymentStatus === 'pending' &&
      order.paymentExpiresAt
    ) {
      const expiresMs = new Date(order.paymentExpiresAt).getTime();
      if (!Number.isNaN(expiresMs) && expiresMs <= nowMs) {
        expiredOrderIds.push(order.id);
        return {
          ...order,
          status: 'Canceled' as const,
          paymentStatus: 'expired' as const,
          cancelReason: 'Dibatalkan otomatis oleh sistem: batas waktu pembayaran telah kedaluwarsa.',
        };
      }
    }
    return order;
  });

  return { updatedOrders, expiredOrderIds };
}
