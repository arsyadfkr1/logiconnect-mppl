import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateOperationalKpis, calculateEsgFromSharedHub } from '../src/lib/analyticsEngine.ts';
import { filterByTenant, createAuditLogEntry } from '../src/lib/tenantAndAudit.ts';
import { optimizeStopsByTier } from '../src/lib/routeOptimizer.ts';
import { buildOrdersExcelCsv } from '../src/lib/reportExporter.ts';
import type { BuyerOrder, DriverDeliveryStop, MasterFleet, SharedHubTrip } from '../src/types/index.ts';

const ORDERS: BuyerOrder[] = [
  {
    id: 'o1',
    receiptNumber: 'RESI-1',
    senderName: '2V Martial Store',
    senderPhone: '085135594714',
    originAddress: 'Bandar Lampung',
    destinationAddress: 'Jakarta',
    receiverName: 'Toko A',
    receiverPhone: '0812',
    cargoName: 'Alat Olahraga',
    cargoWeightKg: 500,
    serviceType: 'LTL Freight Sharing',
    distanceKm: 265,
    baseRatePerKm: 3200,
    extraRatePerKg: 450,
    insuranceCost: 5000,
    totalCost: 530000,
    status: 'Delivered',
    proofVerifiedByAdmin: 'Verified',
    createdAt: '31/12/2026',
  },
];

const FLEETS: MasterFleet[] = [
  {
    id: 'f1',
    plateNumber: 'BE 8812 AM',
    vehicleType: 'CDD Box Long',
    driverName: 'Bambang',
    driverPhone: '0812',
    maxCapacityKg: 5000,
    currentLoadKg: 2500,
    isAvailable: true,
    status: 'Beroperasi',
  },
];

const TRIPS: SharedHubTrip[] = [
  {
    id: 't1',
    tripCode: 'SH-01',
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
    joinedUMKMCount: 4,
    status: 'Buka Booking',
  },
];

test('KPI calculator computes on-time rate, cost/km, utilization, and hub cost', () => {
  const kpi = calculateOperationalKpis(ORDERS, FLEETS, TRIPS);
  assert.equal(kpi.onTimeDeliveryRate, 100);
  assert.equal(kpi.averageCostPerKm, 2000);
  assert.equal(kpi.fleetUtilizationPercent, 50);
  assert.equal(kpi.totalSharedHubCost, 4500000);
});

test('ESG calculator estimates CO2 and cost savings from shared hub consolidation', () => {
  const esg = calculateEsgFromSharedHub(TRIPS, 265);
  assert.ok(esg.emissionSavedKgCo2 > 0);
  assert.equal(esg.emissionSavedPercent, 75);
  assert.ok(esg.estimatedCostSavedRp > 0);
});

test('multi-tenant filter and audit log helper work accurately', () => {
  const rows = [
    { id: '1', tenantId: 'tenant-2v' },
    { id: '2', tenantId: 'tenant-lc' },
  ];
  assert.equal(filterByTenant(rows, 'tenant-2v').length, 1);
  assert.equal(filterByTenant(rows, 'all').length, 2);

  const entry = createAuditLogEntry({
    actor: 'Admin',
    action: 'UPDATE',
    entityType: 'order',
    entityId: 'o1',
    summary: 'Verified POD',
  });
  assert.ok(entry.id.startsWith('aud-'));
});

test('tiered route optimizer groups and orders stops from nearest to farthest', () => {
  const stops: DriverDeliveryStop[] = [
    {
      id: 's1', orderId: 'o1', receiptNumber: 'R1', recipientName: 'A', recipientPhone: '1',
      destinationAddress: 'Jkt', cargoName: 'C1', cargoWeightKg: 500, distanceKm: 200,
      status: 'Pending', completionPercentage: 0, warehouseLoaded: true,
    },
    {
      id: 's2', orderId: 'o2', receiptNumber: 'R2', recipientName: 'B', recipientPhone: '2',
      destinationAddress: 'Lmp', cargoName: 'C2', cargoWeightKg: 300, distanceKm: 5,
      status: 'Pending', completionPercentage: 0, warehouseLoaded: true,
    },
  ];
  const tiers = optimizeStopsByTier(stops);
  assert.equal(tiers[0].stops[0].id, 's2');
  assert.equal(tiers[2].stops[0].id, 's1');
});

test('excel csv exporter emits UTF-8 BOM and receipt number', () => {
  const csv = buildOrdersExcelCsv(ORDERS);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('RESI-1'));
});
