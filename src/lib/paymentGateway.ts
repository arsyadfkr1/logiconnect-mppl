import type { BuyerOrder } from '../types/index.ts';

export type PaymentProvider = 'midtrans' | 'xendit';

export interface PaymentInvoiceRequest {
  orderId: string;
  receiptNumber: string;
  amount: number;
  customerName: string;
  customerPhone: string;
  provider: PaymentProvider;
}

export interface PaymentInvoiceResponse {
  invoiceId: string;
  provider: PaymentProvider;
  paymentUrl: string;
  amount: number;
  status: 'pending' | 'paid' | 'expired';
  expiresAt: string;
}

export interface PaymentWebhookPayload {
  provider: PaymentProvider;
  orderId: string;
  transactionId: string;
  transactionStatus: string;
  grossAmount: number;
  signature?: string;
}

export function buildPaymentInvoice(order: BuyerOrder, provider: PaymentProvider): PaymentInvoiceRequest {
  return {
    orderId: order.id,
    receiptNumber: order.receiptNumber,
    amount: Math.max(0, Math.round(order.totalCost)),
    customerName: order.senderName,
    customerPhone: order.senderPhone,
    provider,
  };
}

export function mapWebhookStatusToPaymentStatus(
  provider: PaymentProvider,
  rawStatus: string
): 'pending' | 'paid' | 'expired' {
  const status = rawStatus.trim().toLowerCase();
  if (provider === 'midtrans') {
    if (status === 'settlement' || status === 'capture') return 'paid';
    if (status === 'expire' || status === 'cancel' || status === 'deny') return 'expired';
    return 'pending';
  }
  // Xendit
  if (status === 'paid' || status === 'settled') return 'paid';
  if (status === 'expired' || status === 'failed') return 'expired';
  return 'pending';
}

export function processPaymentWebhook(
  payload: PaymentWebhookPayload,
  orders: BuyerOrder[]
): { ok: boolean; orderId?: string; paymentStatus?: 'pending' | 'paid' | 'expired'; error?: string } {
  if (!payload.orderId || !payload.transactionId) {
    return { ok: false, error: 'Payload webhook tidak lengkap (orderId/transactionId kosong).' };
  }
  const target = orders.find((o) => o.id === payload.orderId || o.receiptNumber === payload.orderId);
  if (!target) {
    return { ok: false, error: `Pesanan ${payload.orderId} tidak ditemukan.` };
  }
  if (Math.round(payload.grossAmount) !== Math.round(target.totalCost)) {
    return {
      ok: false,
      error: `Nominal webhook (Rp ${payload.grossAmount}) tidak sesuai total pesanan (Rp ${target.totalCost}).`,
    };
  }

  const paymentStatus = mapWebhookStatusToPaymentStatus(payload.provider, payload.transactionStatus);
  return { ok: true, orderId: target.id, paymentStatus };
}
