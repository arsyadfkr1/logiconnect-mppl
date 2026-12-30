import type { BuyerOrder, DispatchRecord, MasterFleet } from '../types';

export const DISPATCH_SCHEDULE_SLOTS: string[] = [
  '30 Des 2026 • Kloter Pagi (08:00 WIB)',
  '30 Des 2026 • Kloter Siang (14:30 WIB)',
  '31 Des 2026 • Kloter Pagi (08:00 WIB)',
  '31 Des 2026 • Kloter Sore (16:00 WIB)',
];

export const DEFAULT_WAREHOUSES: string[] = [
  'Hub Bandar Lampung (Rajabasa)',
  'Hub Jakarta (Cakung DC)',
  'Hub Palembang (Alang-Alang)',
];

export interface CapacityValidationResult {
  valid: boolean;
  projectedLoadKg: number;
  remainingKg: number;
  reason?: string;
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  fleetConflict: boolean;
  warehouseConflict: boolean;
  reason?: string;
}

export interface AutoAssignResult {
  fleet: MasterFleet | null;
  reason: string;
  score: number;
}

export function inferFleetBaseLocation(fleet: MasterFleet): string {
  if (fleet.baseLocation && fleet.baseLocation.trim()) return fleet.baseLocation;
  const plate = fleet.plateNumber.toUpperCase();
  if (plate.startsWith('BE')) return 'Bandar Lampung';
  if (plate.startsWith('B')) return 'Jakarta';
  if (plate.startsWith('BG')) return 'Palembang';
  if (plate.startsWith('H')) return 'Semarang';
  return 'Bandar Lampung';
}

export function validateVehicleCapacity(
  fleet: MasterFleet,
  cargoWeightKg: number
): CapacityValidationResult {
  const projectedLoadKg = fleet.currentLoadKg + cargoWeightKg;
  const remainingKg = fleet.maxCapacityKg - projectedLoadKg;

  if (fleet.status === 'Maintenance') {
    return {
      valid: false,
      projectedLoadKg,
      remainingKg,
      reason: `Armada ${fleet.plateNumber} sedang Maintenance dan tidak dapat ditugaskan.`,
    };
  }

  if (projectedLoadKg > fleet.maxCapacityKg) {
    return {
      valid: false,
      projectedLoadKg,
      remainingKg,
      reason: `Kapasitas berlebih (Overload): ${projectedLoadKg.toLocaleString('id-ID')} Kg melebihi batas maksimal ${fleet.maxCapacityKg.toLocaleString('id-ID')} Kg.`,
    };
  }

  return { valid: true, projectedLoadKg, remainingKg };
}

export function checkScheduleConflict(
  fleetPlate: string,
  warehouse: string,
  scheduleSlot: string,
  orders: BuyerOrder[],
  dispatchHistory: DispatchRecord[],
  excludeOrderId?: string
): ConflictCheckResult {
  const normalizedSlot = scheduleSlot.trim().toLowerCase();
  const normalizedWarehouse = warehouse.trim().toLowerCase();
  const normalizedPlate = fleetPlate.trim().toUpperCase();

  const fleetOrderConflict = orders.some(
    (o) =>
      o.id !== excludeOrderId &&
      (o.status === 'Dispatched' || o.status === 'In Transit') &&
      (o.assignedFleetPlate || '').toUpperCase() === normalizedPlate &&
      (o.dispatchScheduleSlot || '').trim().toLowerCase() === normalizedSlot
  );

  const fleetHistoryConflict = dispatchHistory.some(
    (h) =>
      h.status === 'Berhasil' &&
      h.orderId !== excludeOrderId &&
      h.fleetPlate.toUpperCase() === normalizedPlate &&
      h.scheduleSlot.trim().toLowerCase() === normalizedSlot
  );

  const warehouseOrderConflict = orders.some(
    (o) =>
      o.id !== excludeOrderId &&
      (o.status === 'Dispatched' || o.status === 'In Transit') &&
      (o.originWarehouse || '').trim().toLowerCase() === normalizedWarehouse &&
      (o.dispatchScheduleSlot || '').trim().toLowerCase() === normalizedSlot &&
      (o.assignedFleetPlate || '').toUpperCase() !== normalizedPlate
  );

  const fleetConflict = fleetOrderConflict || fleetHistoryConflict;
  const warehouseConflict = warehouseOrderConflict;

  if (fleetConflict) {
    return {
      hasConflict: true,
      fleetConflict: true,
      warehouseConflict,
      reason: `Armada ${fleetPlate} sudah dijadwalkan pada "${scheduleSlot}".`,
    };
  }

  if (warehouseConflict) {
    return {
      hasConflict: true,
      fleetConflict: false,
      warehouseConflict: true,
      reason: `Gudang "${warehouse}" sudah dipakai armada lain pada "${scheduleSlot}".`,
    };
  }

  return {
    hasConflict: false,
    fleetConflict: false,
    warehouseConflict: false,
  };
}

export function recommendBestFleet(
  order: BuyerOrder,
  fleets: MasterFleet[],
  scheduleSlot: string,
  warehouse: string,
  orders: BuyerOrder[],
  dispatchHistory: DispatchRecord[]
): AutoAssignResult {
  const originLower = order.originAddress.toLowerCase();
  const candidates: { fleet: MasterFleet; score: number; notes: string[] }[] = [];

  for (const fleet of fleets) {
    const capCheck = validateVehicleCapacity(fleet, order.cargoWeightKg);
    if (!capCheck.valid) continue;

    const driverReady = fleet.isDriverAvailable !== false && fleet.isAvailable !== false;
    if (!driverReady) continue;

    const conflict = checkScheduleConflict(
      fleet.plateNumber,
      warehouse,
      scheduleSlot,
      orders,
      dispatchHistory,
      order.id
    );
    if (conflict.hasConflict) continue;

    let score = 50;
    const notes: string[] = [];

    // 1. Lokasi armada sesuai asal pengiriman
    const baseCity = inferFleetBaseLocation(fleet).toLowerCase();
    if (originLower.includes(baseCity)) {
      score += 30;
      notes.push(`Lokasi dekat (${inferFleetBaseLocation(fleet)})`);
    }

    // 2. Ketersediaan driver & status Standby
    if (fleet.status === 'Standby') {
      score += 15;
      notes.push('Armada Standby');
    } else if (fleet.status === 'Beroperasi') {
      score += 8;
      notes.push('Aktif searah');
    }

    // 3. Efisiensi kapasitas (sisa ruang proporsional)
    const utilizationRatio = (fleet.currentLoadKg + order.cargoWeightKg) / fleet.maxCapacityKg;
    if (utilizationRatio >= 0.5 && utilizationRatio <= 0.9) {
      score += 15;
      notes.push(`Utilisasi ideal (${Math.round(utilizationRatio * 100)}%)`);
    } else {
      score += 5;
      notes.push(`Sisa ${capCheck.remainingKg.toLocaleString('id-ID')} Kg`);
    }

    candidates.push({ fleet, score, notes });
  }

  if (candidates.length === 0) {
    return {
      fleet: null,
      score: 0,
      reason: `Tidak ada armada tersedia tanpa bentrok jadwal untuk "${scheduleSlot}" dan berat ${order.cargoWeightKg.toLocaleString('id-ID')} Kg.`,
    };
  }

  candidates.sort((a, b) => b.score - a.score);
  const best = candidates[0];
  return {
    fleet: best.fleet,
    score: best.score,
    reason: best.notes.join(' • '),
  };
}
