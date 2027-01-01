import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPasswordSha256,
  verifyPasswordSha256,
  expireOverdueOrders,
} from '../src/lib/security.ts';
import type { BuyerOrder } from '../src/types/index.ts';

test('hashPasswordSha256 produces deterministic 64-char hex digest and verifies', async () => {
  const hash1 = await hashPasswordSha256('buyer123');
  const hash2 = await hashPasswordSha256('buyer123');
  assert.equal(hash1.length, 64);
  assert.equal(hash1, hash2);
  assert.equal(await verifyPasswordSha256('buyer123', hash1), true);
  assert.equal(await verifyPasswordSha256('wrong', hash1), false);
});

test('expireOverdueOrders auto-cancels only overdue pending unpaid orders (REQ-SYS-02)', () => {
  const now = new Date('2027-01-01T12:00:00.000Z');
  const orders: BuyerOrder[] = [
    {
      id: 'ord-exp',
      receiptNumber: 'RESI-EXP',
      senderName: '2V Martial Store',
      senderPhone: '0851',
      originAddress: 'Lampung',
      destinationAddress: 'Jakarta',
      receiverName: 'A',
      receiverPhone: '0812',
      cargoName: 'Alat Olahraga',
      cargoWeightKg: 500,
      serviceType: 'LTL Freight Sharing',
      distanceKm: 265,
      baseRatePerKm: 3200,
      extraRatePerKg: 450,
      insuranceCost: 5000,
      totalCost: 500000,
      status: 'Pending',
      paymentStatus: 'pending',
      paymentExpiresAt: '2027-01-01T10:00:00.000Z',
      createdAt: '01/01/2027',
    },
    {
      id: 'ord-ok',
      receiptNumber: 'RESI-OK',
      senderName: '2V Martial Store',
      senderPhone: '0851',
      originAddress: 'Lampung',
      destinationAddress: 'Jakarta',
      receiverName: 'B',
      receiverPhone: '0813',
      cargoName: 'Dobok',
      cargoWeightKg: 200,
      serviceType: 'LTL Freight Sharing',
      distanceKm: 265,
      baseRatePerKm: 3200,
      extraRatePerKg: 450,
      insuranceCost: 3000,
      totalCost: 300000,
      status: 'Pending',
      paymentStatus: 'pending',
      paymentExpiresAt: '2027-01-01T18:00:00.000Z',
      createdAt: '01/01/2027',
    },
  ];

  const { updatedOrders, expiredOrderIds } = expireOverdueOrders(orders, now);
  assert.deepEqual(expiredOrderIds, ['ord-exp']);
  assert.equal(updatedOrders[0].status, 'Canceled');
  assert.equal(updatedOrders[0].paymentStatus, 'expired');
  assert.equal(updatedOrders[1].status, 'Pending');
  assert.equal(updatedOrders[1].paymentStatus, 'pending');
});
