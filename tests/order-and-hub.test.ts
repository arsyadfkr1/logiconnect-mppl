import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canTransitionOrderStatus,
  bookSharedHubCapacity,
} from '../src/lib/domainRules.ts';
import type { SharedHubTrip } from '../src/types/index.ts';

test('order status allows valid forward transitions', () => {
  assert.equal(canTransitionOrderStatus('Pending', 'Dikemas'), true);
  assert.equal(canTransitionOrderStatus('Dikemas', 'Dispatched'), true);
  assert.equal(canTransitionOrderStatus('Dispatched', 'In Transit'), true);
  assert.equal(canTransitionOrderStatus('In Transit', 'Delivered'), true);
});

test('order status rejects invalid backward or terminal transitions', () => {
  assert.equal(canTransitionOrderStatus('Canceled', 'Dispatched'), false);
  assert.equal(canTransitionOrderStatus('Delivered', 'Pending'), false);
  assert.equal(canTransitionOrderStatus('Returned', 'In Transit'), false);
});

test('shared hub booking reduces available capacity and marks nearly full', () => {
  const baseTrip: SharedHubTrip = {
    id: 'trip-1',
    tripCode: 'SH-LMP-JKT-01',
    route: {
      originCity: 'Bandar Lampung',
      originHub: 'Hub Rajabasa',
      destinationCity: 'Jakarta',
      destinationHub: 'Hub Cakung',
    },
    departureDateTime: '2026-12-30 14:30',
    totalCapacityKg: 5000,
    bookedCapacityKg: 4000,
    availableCapacityKg: 1000,
    pricePerKg: 1500,
    carrier: 'LogiConnect Fleet',
    vehicleType: 'CDD Box Long',
    joinedUMKMCount: 3,
    status: 'Buka Booking',
  };

  const res = bookSharedHubCapacity(baseTrip, 600);
  assert.equal(res.ok, true);
  assert.equal(res.trip?.bookedCapacityKg, 4600);
  assert.equal(res.trip?.availableCapacityKg, 400);
  assert.equal(res.trip?.joinedUMKMCount, 4);
  assert.equal(res.trip?.status, 'Hampir Penuh');
});

test('shared hub booking rejects weight exceeding available capacity', () => {
  const baseTrip: SharedHubTrip = {
    id: 'trip-2',
    tripCode: 'SH-LMP-JKT-02',
    route: {
      originCity: 'Bandar Lampung',
      originHub: 'Hub Rajabasa',
      destinationCity: 'Jakarta',
      destinationHub: 'Hub Cakung',
    },
    departureDateTime: '2026-12-30 14:30',
    totalCapacityKg: 5000,
    bookedCapacityKg: 4500,
    availableCapacityKg: 500,
    pricePerKg: 1500,
    carrier: 'LogiConnect Fleet',
    vehicleType: 'CDD Box Long',
    joinedUMKMCount: 4,
    status: 'Hampir Penuh',
  };

  const res = bookSharedHubCapacity(baseTrip, 800);
  assert.equal(res.ok, false);
});
