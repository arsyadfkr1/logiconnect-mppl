import type { DriverDeliveryStop } from '../types/index.ts';

export interface RouteTier {
  tierName: 'Prioritas Terdekat (≤ 10 Km)' | 'Menengah (11–50 Km)' | 'Jarak Jauh / Antar Kota (> 50 Km)';
  stops: DriverDeliveryStop[];
  totalWeightKg: number;
}

/**
 * Optimasi rute berjenjang: mengurutkan titik antar dari jarak terdekat ke terjauh
 * lalu mengelompokkannya ke dalam 3 tier pengiriman agar bongkar-muat lebih efisien.
 */
export function optimizeStopsByTier(stops: DriverDeliveryStop[]): RouteTier[] {
  const sorted = [...stops].sort((a, b) => a.distanceKm - b.distanceKm);

  const near = sorted.filter((s) => s.distanceKm <= 10);
  const mid = sorted.filter((s) => s.distanceKm > 10 && s.distanceKm <= 50);
  const far = sorted.filter((s) => s.distanceKm > 50);

  return [
    {
      tierName: 'Prioritas Terdekat (≤ 10 Km)',
      stops: near,
      totalWeightKg: near.reduce((sum, s) => sum + s.cargoWeightKg, 0),
    },
    {
      tierName: 'Menengah (11–50 Km)',
      stops: mid,
      totalWeightKg: mid.reduce((sum, s) => sum + s.cargoWeightKg, 0),
    },
    {
      tierName: 'Jarak Jauh / Antar Kota (> 50 Km)',
      stops: far,
      totalWeightKg: far.reduce((sum, s) => sum + s.cargoWeightKg, 0),
    },
  ];
}
