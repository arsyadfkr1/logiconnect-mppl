import type { BuyerOrder, MasterFleet, SharedHubTrip } from '../types/index.ts';

export interface OperationalKpis {
  onTimeDeliveryRate: number;
  averageCostPerKm: number;
  fleetUtilizationPercent: number;
  totalSharedHubCost: number;
  totalOrders: number;
  deliveredOrders: number;
}

export interface EsgMetrics {
  baselineEmissionKgCo2: number;
  sharedHubEmissionKgCo2: number;
  emissionSavedKgCo2: number;
  emissionSavedPercent: number;
  estimatedCostSavedRp: number;
}

// Faktor emisi rata-rata truk CDD diesel: ~0.62 kg CO2 per km
const TRUCK_EMISSION_KG_PER_KM = 0.62;

export function calculateOperationalKpis(
  orders: BuyerOrder[],
  fleets: MasterFleet[],
  sharedTrips: SharedHubTrip[] = []
): OperationalKpis {
  const totalOrders = orders.length;
  const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;
  const onTimeCount = orders.filter(
    (o) => o.status === 'Delivered' && o.proofVerifiedByAdmin !== 'Rejected'
  ).length;

  const onTimeDeliveryRate =
    deliveredOrders > 0 ? Math.round((onTimeCount / deliveredOrders) * 1000) / 10 : 100;

  const totalDistance = orders.reduce((sum, o) => sum + (o.distanceKm || 0), 0);
  const totalCost = orders.reduce((sum, o) => sum + (o.totalCost || 0), 0);
  const averageCostPerKm = totalDistance > 0 ? Math.round(totalCost / totalDistance) : 0;

  const totalCapacity = fleets.reduce((sum, f) => sum + (f.maxCapacityKg || 0), 0);
  const totalLoad = fleets.reduce((sum, f) => sum + (f.currentLoadKg || 0), 0);
  const fleetUtilizationPercent =
    totalCapacity > 0 ? Math.round((totalLoad / totalCapacity) * 1000) / 10 : 0;

  const totalSharedHubCost = sharedTrips.reduce(
    (sum, t) => sum + t.bookedCapacityKg * t.pricePerKg,
    0
  );

  return {
    onTimeDeliveryRate,
    averageCostPerKm,
    fleetUtilizationPercent,
    totalSharedHubCost,
    totalOrders,
    deliveredOrders,
  };
}

export function calculateEsgFromSharedHub(
  sharedTrips: SharedHubTrip[],
  averageCorridorKm: number = 265
): EsgMetrics {
  const totalShippers = sharedTrips.reduce((sum, t) => sum + Math.max(1, t.joinedUMKMCount), 0);
  const tripCount = Math.max(0, sharedTrips.length);

  // Jika tiap UMKM menyewa 1 truk sendiri (FTL) vs konsolidasi Shared Hub (LTL)
  const baselineKm = totalShippers * averageCorridorKm;
  const sharedHubKm = tripCount * averageCorridorKm;

  const baselineEmissionKgCo2 = Math.round(baselineKm * TRUCK_EMISSION_KG_PER_KM * 10) / 10;
  const sharedHubEmissionKgCo2 = Math.round(sharedHubKm * TRUCK_EMISSION_KG_PER_KM * 10) / 10;
  const emissionSavedKgCo2 = Math.max(
    0,
    Math.round((baselineEmissionKgCo2 - sharedHubEmissionKgCo2) * 10) / 10
  );
  const emissionSavedPercent =
    baselineEmissionKgCo2 > 0
      ? Math.round((emissionSavedKgCo2 / baselineEmissionKgCo2) * 1000) / 10
      : 0;

  // Estimasi penghematan biaya operasional ~Rp 3.200/km yang dihemat dari trip kosong/terpisah
  const estimatedCostSavedRp = Math.max(0, (baselineKm - sharedHubKm) * 3200);

  return {
    baselineEmissionKgCo2,
    sharedHubEmissionKgCo2,
    emissionSavedKgCo2,
    emissionSavedPercent,
    estimatedCostSavedRp,
  };
}
