import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPaymentInvoice,
  mapWebhookStatusToPaymentStatus,
  processPaymentWebhook,
} from '../src/lib/paymentGateway.ts';
import type { BuyerOrder } from '../src/types/index.ts';

const SAMPLE_ORDERS: BuyerOrder[] = [
  {
    id: 'ord-pay-1',
    receiptNumber: 'RESI-PAY-001',
    senderName: '2V Martial Store',
    senderPhone: '085135594714',
    originAddress: 'Sukarame, Bandar Lampung',
    destinationAddress: 'Tanah Abang, Jakarta',
    receiverName: 'Toko Sport',
    receiverPhone: '081300001111',
    cargoName: 'Peralatan Bela Diri',
    cargoWeightKg: 500,
    serviceType: 'LTL Freight Sharing',
    distanceKm: 265,
    baseRatePerKm: 3200,
    extraRatePerKg: 450,
    insuranceCost: 10000,
    totalCost: 689490,
    status: 'Pending',
    paymentStatus: 'pending',
    createdAt: '31/12/2026',
  },
];

test('buildPaymentInvoice prepares Midtrans and Xendit payload accurately', () => {
  const mid = buildPaymentInvoice(SAMPLE_ORDERS[0], 'midtrans');
  assert.equal(mid.provider, 'midtrans');
  assert.equal(mid.amount, 689490);
  const xen = buildPaymentInvoice(SAMPLE_ORDERS[0], 'xendit');
  assert.equal(xen.provider, 'xendit');
  assert.equal(xen.receiptNumber, 'RESI-PAY-001');
});

test('mapWebhookStatusToPaymentStatus handles Midtrans and Xendit statuses', () => {
  assert.equal(mapWebhookStatusToPaymentStatus('midtrans', 'settlement'), 'paid');
  assert.equal(mapWebhookStatusToPaymentStatus('midtrans', 'expire'), 'expired');
  assert.equal(mapWebhookStatusToPaymentStatus('midtrans', 'pending'), 'pending');
  assert.equal(mapWebhookStatusToPaymentStatus('xendit', 'PAID'), 'paid');
  assert.equal(mapWebhookStatusToPaymentStatus('xendit', 'EXPIRED'), 'expired');
});

test('processPaymentWebhook updates valid order and rejects amount mismatch', () => {
  const ok = processPaymentWebhook(
    {
      provider: 'midtrans',
      orderId: 'ord-pay-1',
      transactionId: 'tx-123',
      transactionStatus: 'settlement',
      grossAmount: 689490,
    },
    SAMPLE_ORDERS
  );
  assert.equal(ok.ok, true);
  assert.equal(ok.paymentStatus, 'paid');

  const bad = processPaymentWebhook(
    {
      provider: 'xendit',
      orderId: 'ord-pay-1',
      transactionId: 'tx-999',
      transactionStatus: 'PAID',
      grossAmount: 100000,
    },
    SAMPLE_ORDERS
  );
  assert.equal(bad.ok, false);
});
