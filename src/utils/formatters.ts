export const formatIDR = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('id-ID').format(num);
};

export const getStatusBadgeColor = (status: string): { bg: string; text: string; border: string } => {
  switch (status) {
    case 'Tiba di Tujuan':
    case 'Selesai':
    case 'Aman':
    case 'Disetujui':
      return { bg: 'bg-emerald-50', text: 'text-emerald-800 font-semibold', border: 'border-emerald-300' };
    case 'Dalam Pengiriman':
    case 'Dalam Proses':
    case 'Diproduksi':
    case 'Hampir Penuh':
      return { bg: 'bg-amber-50', text: 'text-amber-900 font-semibold', border: 'border-amber-300' };
    case 'Diproses':
    case 'Terkirim':
    case 'Buka Booking':
    case 'Direncanakan':
      return { bg: 'bg-sky-50', text: 'text-sky-800 font-semibold', border: 'border-sky-300' };
    case 'Menipis':
    case 'Tertunda':
      return { bg: 'bg-orange-50', text: 'text-orange-900 font-semibold', border: 'border-orange-300' };
    case 'Habis':
    case 'Critical':
    case 'Terkendala':
    case 'Dibatalkan':
      return { bg: 'bg-rose-50', text: 'text-rose-900 font-semibold', border: 'border-rose-300' };
    default:
      return { bg: 'bg-slate-100', text: 'text-slate-800 font-semibold', border: 'border-slate-300' };
  }
};
