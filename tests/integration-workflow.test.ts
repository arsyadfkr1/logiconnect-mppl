import test from 'node:test';
import assert from 'node:assert/strict';
import {
  authenticateUser,
  canAccessPortal,
  calculateTariffEstimate,
  canTransitionOrderStatus,
  bookSharedHubCapacity,
  validateDeliveryProofRecord,
} from '../src/lib/domainRules.ts';
import {
  validateVehicleCapacity,
  checkScheduleConflict,
  recommendBestFleet,
} from '../src/lib/dispatchEngine.ts';
import {
  getComplaintSlaHours,
  computeSlaDueAt,
  getComplaintSlaStatus,
} from '../src/lib/resolutionService.ts';
import type {
  BuyerOrder,
  ComplaintTicket,
  MasterFleet,
  SharedHubTrip,
  UserProfileRecord,
} from '../src/types/index.ts';

test('end-to-end workflow: auth -> tariff -> hub booking -> dispatch -> status -> POD -> complaint SLA', () => {
  const users: UserProfileRecord[] = [
    {
      id: 'usr-1',
      name: '2V Martial Store',
      email: 'buyer@logiconnect.id',
      phone: '085135594714',
      password: 'buyer123',
      role: 'buyer',
      isOnline: true,
      homeAddress: 'Perumahan Korpri, Sukarame, Bandar Lampung',
    },
  ];

  // 1. Login & Authorization
  const auth = authenticateUser('buyer@logiconnect.id', 'buyer123', users);
  assert.equal(auth.ok, true);
  assert.equal(canAccessPortal(auth.role!, 'buyer'), true);
  assert.equal(canAccessPortal(auth.role!, 'admin'), false);

  // 2. Tariff Calculation
  const tariff = calculateTariffEstimate({
    distanceKm: 265,
    ratePerKm: 3200,
    weightKg: 600,
    extraRatePerKg: 450,
    service: 'ltl',
    includeInsurance: true,
  });
  assert.ok(tariff.totalEstimate > 0);

  // 3. Shared Hub Capacity Booking
  const trip: SharedHubTrip = {
    id: 'trip-int-1',
    tripCode: 'SH-INT-01',
    route: {
      originCity: 'Bandar Lampung',
      originHub: 'Hub Rajabasa',
      destinationCity: 'Jakarta',
      destinationHub: 'Hub Cakung',
    },
    departureDateTime: '2026-12-31 14:30',
    totalCapacityKg: 5000,
    bookedCapacityKg: 3000,
    availableCapacityKg: 2000,
    pricePerKg: 1500,
    carrier: 'LogiConnect',
    vehicleType: 'CDD Box Long',
    joinedUMKMCount: 2,
    status: 'Buka Booking',
  };
  const booked = bookSharedHubCapacity(trip, 600);
  assert.equal(booked.ok, true);
  assert.equal(booked.trip?.availableCapacityKg, 1400);

  // 4. Dispatch & Anti Double-Booking
  const order: BuyerOrder = {
    id: 'ord-int-1',
    receiptNumber: 'RESI-INT-001',
    senderName: '2V Martial Store',
    senderPhone: '085135594714',
    originAddress: 'Sukarame, Bandar Lampung',
    destinationAddress: 'Tanah Abang, Jakarta',
    receiverName: 'Toko Sport Jakarta',
    receiverPhone: '081300001111',
    cargoName: 'Peralatan Bela Diri',
    cargoWeightKg: 600,
    serviceType: 'LTL Freight Sharing',
    distanceKm: 265,
    baseRatePerKm: 3200,
    extraRatePerKg: 450,
    insuranceCost: tariff.insurance,
    totalCost: tariff.totalEstimate,
    status: 'Pending',
    createdAt: '31/12/2026',
  };

  const fleets: MasterFleet[] = [
    {
      id: 'flt-int-1',
      plateNumber: 'BE 8812 AM',
      vehicleType: 'CDD Box Long',
      driverName: 'Bambang',
      driverPhone: '081277221199',
      maxCapacityKg: 5000,
      currentLoadKg: 1500,
      isAvailable: true,
      isDriverAvailable: true,
      baseLocation: 'Bandar Lampung',
      status: 'Standby',
    },
  ];

  const slot = '31 Des 2026 • Kloter Siang (14:30 WIB)';
  const warehouse = 'Hub Bandar Lampung (Rajabasa)';
  const best = recommendBestFleet(order, fleets, slot, warehouse, [], []);
  assert.equal(best.fleet?.plateNumber, 'BE 8812 AM');
  assert.equal(validateVehicleCapacity(best.fleet!, order.cargoWeightKg).valid, true);
  assert.equal(checkScheduleConflict('BE 8812 AM', warehouse, slot, [], [], order.id).hasConflict, false);

  // 5. Status Transitions
  assert.equal(canTransitionOrderStatus('Pending', 'Dispatched'), true);
  assert.equal(canTransitionOrderStatus('Dispatched', 'In Transit'), true);
  assert.equal(canTransitionOrderStatus('In Transit', 'Delivered'), true);

  // 6. Delivery Proof Validation
  const podValid = validateDeliveryProofRecord({
    status: 'Accepted',
    photoUrl: 'https://example.com/pod.jpg',
    gps: { lat: -6.186486, lng: 106.834091 },
    signatureUrl: 'data:image/png;base64,abc',
  });
  assert.equal(podValid.ok, true);

  // 7. Complaint SLA Check
  const now = new Date('2026-12-31T10:00:00.000Z');
  const slaHours = getComplaintSlaHours('Kerusakan Barang');
  const ticket: ComplaintTicket = {
    id: 'cmp-int-1',
    ticketNumber: 'TKT-INT-01',
    receiptNumber: order.receiptNumber,
    orderId: order.id,
    complaintType: 'Kerusakan Barang',
    detail: 'Kardus luar penyok sedikit.',
    status: 'Open',
    createdAt: now.toISOString(),
    slaHours,
    slaDueAt: computeSlaDueAt(now, slaHours),
  };
  const slaStatus = getComplaintSlaStatus(ticket, now);
  assert.equal(slaStatus.isOverdue, false);
  assert.equal(slaStatus.tone, 'emerald');
});
