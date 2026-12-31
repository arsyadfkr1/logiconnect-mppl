import type { BuyerOrder } from '../types/index.ts';

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildOrdersExcelCsv(orders: BuyerOrder[]): string {
  const headers = [
    'No Resi',
    'Pengirim',
    'Penerima',
    'Muatan',
    'Berat (Kg)',
    'Jarak (Km)',
    'Layanan',
    'Armada',
    'Driver',
    'Total Biaya (Rp)',
    'Status',
    'Tanggal',
  ];
  const rows = orders.map((o) =>
    [
      o.receiptNumber,
      o.senderName,
      o.receiverName,
      o.cargoName,
      o.cargoWeightKg,
      o.distanceKm,
      o.serviceType,
      o.assignedFleetPlate || 'Belum Diplot',
      o.assignedDriverName || '-',
      o.totalCost,
      o.status,
      o.createdAt,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  // UTF-8 BOM so Microsoft Excel opens Indonesian characters cleanly
  return '\uFEFF' + [headers.join(','), ...rows].join('\n');
}

export function downloadOrdersAsExcel(orders: BuyerOrder[], filename = 'Laporan_LogiConnect.csv'): void {
  const csv = buildOrdersExcelCsv(orders);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function openPrintableOrdersPdf(orders: BuyerOrder[], title = 'Laporan Operasional LogiConnect'): void {
  const rowsHtml = orders
    .map(
      (o) => `
      <tr>
        <td>${o.receiptNumber}</td>
        <td>${o.senderName}</td>
        <td>${o.cargoName} (${o.cargoWeightKg} Kg)</td>
        <td>${o.assignedFleetPlate || '-'}</td>
        <td style="text-align:right">Rp ${o.totalCost.toLocaleString('id-ID')}</td>
        <td>${o.status}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8" /><title>${title}</title>
<style>
  body{font-family:'Segoe UI',Arial,sans-serif;padding:24px;color:#0f172a}
  h1{font-size:18px;margin:0 0 12px 0;border-bottom:2px solid #059669;padding-bottom:8px}
  table{width:100%;border-collapse:collapse;font-size:12px}
  th,td{border:1px solid #cbd5e1;padding:8px;text-align:left}
  th{background:#f1f5f9}
</style></head>
<body>
  <h1>${title}</h1>
  <p style="font-size:11px;color:#64748b">Total data: ${orders.length} pesanan</p>
  <table>
    <thead><tr><th>No Resi</th><th>Pengirim</th><th>Muatan</th><th>Armada</th><th>Total Biaya</th><th>Status</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body></html>`;

  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  window.setTimeout(() => win.print(), 250);
}
