import type { OrderDeliveryStatus, SharedHubTrip, UserProfileRecord, UserRole } from '../types/index.ts';

export function normalizePhone(value: string): string {
  return value.replace(/[\s\-().]/g, '').replace(/^\+62/, '0');
}

export function authenticateUser(
  identifier: string,
  password: string,
  users: UserProfileRecord[]
): { ok: boolean; user?: UserProfileRecord; role?: UserRole; error?: string } {
  const idLower = identifier.trim().toLowerCase();
  const idPhone = normalizePhone(identifier.trim());
  const matched = users.find(
    (u) =>
      u.password &&
      (u.email.toLowerCase() === idLower || normalizePhone(u.phone) === idPhone) &&
      u.password === password
  );

  if (!matched) {
    return { ok: false, error: 'Email/telepon atau kata sandi salah.' };
  }

  const role: UserRole =
    matched.role === 'driver'
      ? 'Driver Logistik'
      : matched.role === 'admin'
        ? 'Admin SCM & Dispatcher'
        : 'Pelanggan (Buyer)';

  return { ok: true, user: matched, role };
}

export function canAccessPortal(role: UserRole, portal: 'buyer' | 'driver' | 'admin'): boolean {
  if (portal === 'admin') return role === 'Admin SCM & Dispatcher';
  if (portal === 'driver') return role === 'Driver Logistik' || role === 'Admin SCM & Dispatcher';
  return true;
}

export function calculateTariffEstimate(params: {
  distanceKm: number;
  ratePerKm: number;
  weightKg: number;
  extraRatePerKg: number;
  service: 'ltl' | 'express' | 'ftl';
  includeInsurance: boolean;
}) {
  const safeWeight = Math.min(5000, Math.max(100, Number.isFinite(params.weightKg) ? params.weightKg : 100));
  const multiplier = params.service === 'ltl' ? 0.35 : params.service === 'express' ? 0.55 : 1.0;
  const baseFare = Math.round(params.distanceKm * params.ratePerKm * multiplier);
  const weightFare = Math.round(safeWeight * params.extraRatePerKg);
  const insurance = params.includeInsurance ? Math.round((baseFare + weightFare) * 0.015) : 0;
  return {
    safeWeight,
    baseFare,
    weightFare,
    insurance,
    totalEstimate: baseFare + weightFare + insurance,
  };
}

const ALLOWED_ORDER_TRANSITIONS: Record<OrderDeliveryStatus, OrderDeliveryStatus[]> = {
  Pending: ['Dikemas', 'Dispatched', 'Mengajukan Pembatalan', 'Canceled'],
  Dikemas: ['Dispatched', 'Mengajukan Pembatalan', 'Canceled'],
  Dispatched: ['In Transit', 'Canceled'],
  'In Transit': ['Delivered', 'Returned'],
  Delivered: ['Returned'],
  'Mengajukan Pembatalan': ['Canceled', 'Pending', 'Dikemas'],
  Canceled: [],
  Returned: [],
};

export function canTransitionOrderStatus(
  from: OrderDeliveryStatus,
  to: OrderDeliveryStatus
): boolean {
  return ALLOWED_ORDER_TRANSITIONS[from]?.includes(to) ?? false;
}

export function bookSharedHubCapacity(
  trip: SharedHubTrip,
  requestedKg: number
): { ok: boolean; trip?: SharedHubTrip; error?: string } {
  if (requestedKg <= 0) {
    return { ok: false, error: 'Berat booking harus lebih dari 0 Kg.' };
  }
  if (requestedKg > trip.availableCapacityKg) {
    return {
      ok: false,
      error: `Kapasitas tersisa hanya ${trip.availableCapacityKg} Kg.`,
    };
  }
  const bookedCapacityKg = trip.bookedCapacityKg + requestedKg;
  const availableCapacityKg = trip.totalCapacityKg - bookedCapacityKg;
  const ratio = bookedCapacityKg / trip.totalCapacityKg;
  const status: SharedHubTrip['status'] =
    ratio >= 0.9 ? 'Hampir Penuh' : trip.status;

  return {
    ok: true,
    trip: {
      ...trip,
      bookedCapacityKg,
      availableCapacityKg,
      joinedUMKMCount: trip.joinedUMKMCount + 1,
      status,
    },
  };
}

export function validateDeliveryProofRecord(proof: {
  photoUrl?: string;
  gps?: { lat: number; lng: number };
  signatureUrl?: string;
  failedReason?: string;
  status: 'Accepted' | 'Declined';
}): { ok: boolean; error?: string } {
  if (!proof.photoUrl || !proof.photoUrl.trim()) {
    return { ok: false, error: 'Bukti foto pengiriman wajib dilampirkan.' };
  }
  if (proof.status === 'Declined' && (!proof.failedReason || !proof.failedReason.trim())) {
    return { ok: false, error: 'Alasan gagal antar wajib diisi jika pengiriman ditolak.' };
  }
  if (proof.status === 'Accepted' && !proof.gps) {
    return { ok: false, error: 'Koordinat GPS wajib direkam saat serah terima.' };
  }
  return { ok: true };
}
