import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateVehicleCapacity,
  checkScheduleConflict,
  recommendBestFleet,
} from '../src/lib/dispatchEngine.ts';
import { validateDeliveryProofRecord } from '../src/lib/domainRules.ts';
import type { BuyerOrder, DispatchRecord, MasterFleet } from '../src/types/index.ts';

const FLEETS: MasterFleet[] = [
  {
    id: 'flt-1',
    plateNumber: 'BE 8812 AM',
    vehicleType: 'CDD Box Long',
    driverName: 'Bambang',
    driverPhone: '081277221199',
    maxCapacityKg: 5000,
    currentLoadKg: 2000,
    isAvailable: true,
    isDriverAvailable: true,
    baseLocation: 'Bandar Lampung',
    status: 'Standby',
  },
  {
    id: 'flt-2',
    plateNumber: 'B 9021 TX',
    vehicleType: 'Fuso Box',
    driverName: 'Agus',
    driverPhone: '081233445566',
    maxCapacityKg: 8000,
    currentLoadKg: 7800,
    isAvailable: true,
    isDriverAvailable: true,
    baseLocation: 'Jakarta',
    status: 'Standby',
  },
];

const SAMPLE_ORDER: BuyerOrder = {
  id: 'ord-100',
  receiptNumber: 'RESI-2026-100',
  senderName: '2V Martial Store',
  senderPhone: '085135594714',
  originAddress: 'Sukarame, Bandar Lampung',
  destinationAddress: 'Tanah Abang, Jakarta',
  receiverName: 'Toko Sport',
  receiverPhone: '081300000000',
  cargoName: 'Peralatan Bela Diri',
  cargoWeightKg: 500,
  serviceType: 'LTL Freight Sharing',
  distanceKm: 265,
  baseRatePerKm: 3200,
  extraRatePerKg: 450,
  insuranceCost: 10000,
  totalCost: 500000,
  status: 'Pending',
  createdAt: '30/12/2026',
};

test('validateVehicleCapacity rejects overload', () => {
  const res = validateVehicleCapacity(FLEETS[1], 500);
  assert.equal(res.valid, false);
});

test('checkScheduleConflict detects fleet double booking', () => {
  const history: DispatchRecord[] = [
    {
      id: 'dsp-1',
      orderId: 'ord-other',
      receiptNumber: 'RESI-OTHER',
      fleetId: 'flt-1',
      fleetPlate: 'BE 8812 AM',
      vehicleType: 'CDD Box Long',
      driverName: 'Bambang',
      warehouse: 'Hub Bandar Lampung (Rajabasa)',
      scheduleSlot: '30 Des 2026 • Kloter Pagi (08:00 WIB)',
      cargoWeightKg: 500,
      loadAfterKg: 2500,
      maxCapacityKg: 5000,
      assignmentMode: 'Manual',
      reason: 'ok',
      dispatchedAt: '30/12/2026',
      dispatchedBy: 'Admin',
      status: 'Berhasil',
    },
  ];
  const conflict = checkScheduleConflict(
    'BE 8812 AM',
    'Hub Bandar Lampung (Rajabasa)',
    '30 Des 2026 • Kloter Pagi (08:00 WIB)',
    [],
    history,
    'ord-100'
  );
  assert.equal(conflict.hasConflict, true);
  assert.equal(conflict.fleetConflict, true);
});

test('recommendBestFleet picks nearest available fleet within capacity', () => {
  const rec = recommendBestFleet(
    SAMPLE_ORDER,
    FLEETS,
    '31 Des 2026 • Kloter Pagi (08:00 WIB)',
    'Hub Bandar Lampung (Rajabasa)',
    [],
    []
  );
  assert.equal(rec.fleet?.plateNumber, 'BE 8812 AM');
});

test('validateDeliveryProofRecord enforces photo, GPS on accept, and reason on decline', () => {
  assert.equal(
    validateDeliveryProofRecord({ status: 'Accepted', gps: { lat: -5.4, lng: 105.2 } }).ok,
    false
  );
  assert.equal(
    validateDeliveryProofRecord({ status: 'Accepted', photoUrl: 'https://img/pod.jpg' }).ok,
    false
  );
  assert.equal(
    validateDeliveryProofRecord({
      status: 'Declined',
      photoUrl: 'https://img/pod.jpg',
      failedReason: 'Toko tutup',
    }).ok,
    true
  );
  assert.equal(
    validateDeliveryProofRecord({
      status: 'Accepted',
      photoUrl: 'https://img/pod.jpg',
      gps: { lat: -5.4, lng: 105.2 },
    }).ok,
    true
  );
});
