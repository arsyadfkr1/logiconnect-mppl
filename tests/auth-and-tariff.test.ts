import test from 'node:test';
import assert from 'node:assert/strict';
import {
  authenticateUser,
  canAccessPortal,
  calculateTariffEstimate,
} from '../src/lib/domainRules.ts';
import type { UserProfileRecord } from '../src/types/index.ts';

const MOCK_USERS: UserProfileRecord[] = [
  {
    id: 'u1',
    name: 'Budi',
    email: 'buyer@logiconnect.id',
    phone: '0877-8899-0011',
    password: 'buyer123',
    role: 'buyer',
    isOnline: true,
    homeAddress: 'Lampung',
  },
  {
    id: 'u2',
    name: 'Bambang',
    email: 'driver@logiconnect.id',
    phone: '+6281277221199',
    password: 'driver123',
    role: 'driver',
    isOnline: true,
    homeAddress: 'Lampung',
  },
  {
    id: 'u3',
    name: 'Rizky',
    email: 'admin@logiconnect.id',
    phone: '081122446688',
    password: 'admin123',
    role: 'admin',
    isOnline: true,
    homeAddress: 'Lampung',
  },
];

test('login succeeds with email and returns mapped role', () => {
  const res = authenticateUser('buyer@logiconnect.id', 'buyer123', MOCK_USERS);
  assert.equal(res.ok, true);
  assert.equal(res.role, 'Pelanggan (Buyer)');
});

test('login succeeds with normalized +62 phone number', () => {
  const res = authenticateUser('0812-7722-1199', 'driver123', MOCK_USERS);
  assert.equal(res.ok, true);
  assert.equal(res.role, 'Driver Logistik');
});

test('login fails with wrong password', () => {
  const res = authenticateUser('admin@logiconnect.id', 'wrong', MOCK_USERS);
  assert.equal(res.ok, false);
});

test('authorization restricts admin portal to Admin SCM & Dispatcher', () => {
  assert.equal(canAccessPortal('Pelanggan (Buyer)', 'admin'), false);
  assert.equal(canAccessPortal('Driver Logistik', 'admin'), false);
  assert.equal(canAccessPortal('Admin SCM & Dispatcher', 'admin'), true);
});

test('tariff calculation computes LTL estimate with insurance accurately', () => {
  const est = calculateTariffEstimate({
    distanceKm: 265,
    ratePerKm: 3200,
    weightKg: 850,
    extraRatePerKg: 450,
    service: 'ltl',
    includeInsurance: true,
  });
  assert.equal(est.baseFare, 296800);
  assert.equal(est.weightFare, 382500);
  assert.equal(est.insurance, 10190);
  assert.equal(est.totalEstimate, 689490);
});

test('tariff calculation disables insurance when includeInsurance is false', () => {
  const est = calculateTariffEstimate({
    distanceKm: 265,
    ratePerKm: 3200,
    weightKg: 850,
    extraRatePerKg: 450,
    service: 'ltl',
    includeInsurance: false,
  });
  assert.equal(est.insurance, 0);
  assert.equal(est.totalEstimate, est.baseFare + est.weightFare);
});
