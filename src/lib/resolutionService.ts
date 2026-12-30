import type { ComplaintTicket } from '../types/index.ts';

export function getComplaintSlaHours(type: ComplaintTicket['complaintType']): number {
  switch (type) {
    case 'Salah Alamat Antar':
      return 12;
    case 'Kerusakan Barang':
      return 24;
    case 'Keterlambatan Muatan':
      return 24;
    default:
      return 48;
  }
}

export function computeSlaDueAt(fromDate: Date, slaHours: number): string {
  const due = new Date(fromDate.getTime() + slaHours * 60 * 60 * 1000);
  return due.toISOString();
}

export function getComplaintSlaStatus(
  ticket: ComplaintTicket,
  now: Date = new Date()
): { label: string; isOverdue: boolean; tone: 'emerald' | 'amber' | 'rose' } {
  if (ticket.status === 'Selesai') {
    return { label: 'Selesai', isOverdue: false, tone: 'emerald' };
  }
  const slaHours = ticket.slaHours ?? getComplaintSlaHours(ticket.complaintType);
  if (!ticket.slaDueAt) {
    return { label: `SLA ${slaHours} jam`, isOverdue: false, tone: 'amber' };
  }
  const dueMs = new Date(ticket.slaDueAt).getTime();
  if (Number.isNaN(dueMs)) {
    return { label: `SLA ${slaHours} jam`, isOverdue: false, tone: 'amber' };
  }
  const remainingHours = Math.round((dueMs - now.getTime()) / (60 * 60 * 1000));
  if (remainingHours < 0) {
    return {
      label: `Lewat SLA ${Math.abs(remainingHours)}j`,
      isOverdue: true,
      tone: 'rose',
    };
  }
  return {
    label: `Sisa SLA ${remainingHours}j`,
    isOverdue: false,
    tone: remainingHours <= 6 ? 'amber' : 'emerald',
  };
}
