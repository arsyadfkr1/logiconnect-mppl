import React, { useState } from 'react';
import {
  BarChart3,
  Leaf,
  DollarSign,
  Download,
  Building2,
  Printer,
  FileSpreadsheet,
  X,
  CheckCircle2
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import type { PurchaseOrder, Supplier, Waybill } from '../types';
import { formatIDR } from '../utils/formatters';
import { PrintDocumentModal } from './PrintDocumentModal';

interface AnalyticsViewProps {
  purchaseOrders: PurchaseOrder[];
  suppliers: Supplier[];
  waybills: Waybill[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  purchaseOrders,
  suppliers,
  waybills,
}) => {
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [showPdfPrint, setShowPdfPrint] = useState(false);

  const monthlyCostData = [
    { month: 'Mei', cost: 42000000, budget: 50000000 },
    { month: 'Jun', cost: 48000000, budget: 50000000 },
    { month: 'Jul', cost: 52000000, budget: 55000000 },
    { month: 'Agu', cost: 41000000, budget: 55000000 },
    { month: 'Sep', cost: 68000000, budget: 70000000 },
    { month: 'Okt', cost: 85100000, budget: 90000000 },
  ];

  const supplierPerformanceData = suppliers.map((s) => ({
    name: s.companyName.split(' ')[1] || s.companyName,
    onTime: s.onTimeDeliveryRate,
    quality: s.qualityScore,
  }));

  const esgData = [
    { name: 'Emisi Terkurangi (LTL Hub)', value: 65, color: '#10b981' },
    { name: 'Emisi Regulasi Standar', value: 35, color: '#334155' },
  ];

  // CSV Export Trigger
  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';

    // Section 1: Financial & Logistics Spend
    csvContent += 'LAPORAN KELEMBAGAAN DAN LOGISTIK LOGICONNECT UMKM\n';
    csvContent += 'Bulan,Pengeluaran PO (IDR),Anggaran (IDR)\n';
    monthlyCostData.forEach((row) => {
      csvContent += `${row.month},${row.cost},${row.budget}\n`;
    });

    csvContent += '\nMATRIKS KINERJA SUPPLIER MITRA\n';
    csvContent += 'Kode,Nama Supplier,Kategori,Kota,On-Time Rate (%),Skor Kualitas (%),Lead Time (Hari)\n';
    suppliers.forEach((s) => {
      csvContent += `${s.code},"${s.companyName}",${s.category},${s.city},${s.onTimeDeliveryRate},${s.qualityScore},${s.averageLeadTimeDays}\n`;
    });

    csvContent += '\nSURAT JALAN DAN TERKIRIM\n';
    csvContent += 'No. Tracking,Pengirim,Penerima,Kategori,Status,Carrier\n';
    waybills.forEach((w) => {
      csvContent += `${w.trackingNumber},"${w.sender.company}","${w.receiver.company}",${w.cargo.category},${w.status},"${w.logistics.carrierName}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Keuangan_dan_Logistik_LogiConnect_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setIsExportModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Printable PDF Modal Overlay */}
      {showPdfPrint && (
        <PrintDocumentModal
          type="analytics"
          suppliersData={suppliers}
          purchaseOrdersData={purchaseOrders}
          onClose={() => setShowPdfPrint(false)}
        />
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-emerald-600" />
            Analisis Keuangan Logistik & Indeks ESG Carbon Footprint
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Laporan efisiensi anggaran pengiriman, evaluasi performa vendor, & pengurangan jejak karbon UMKM.
          </p>
        </div>

        <button
          onClick={() => setIsExportModalOpen(true)}
          className="px-4 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Ekspor Laporan PDF / CSV</span>
        </button>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Monthly Cost vs Budget */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                Tren Biaya Logistik & Rantai Pasok Bulanan
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Realisasi pengeluaran PO & pengiriman vs Anggaran (Angka dalam IDR)</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyCostData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0c94eb" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#0c94eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={10} tickFormatter={(val) => `${val / 1000000}M`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '11px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  formatter={(value: any) => [formatIDR(Number(value)), 'Jumlah']}
                />
                <Area type="monotone" dataKey="cost" stroke="#0284c7" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCost)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Supplier Performance Matrix */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-600" />
                Matriks Ketepatan Waktu & Kualitas Supplier (%)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Tingkat kepatuhan lead time vendor mitra</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={supplierPerformanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={10} domain={[80, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '11px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="onTime" name="On-Time Rate (%)" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="quality" name="Skor Kualitas (%)" fill="#0284c7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Green Logistics ESG Index */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="md:col-span-2 space-y-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300">
            Sertifikasi Green Logistics UMKM
          </span>
          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Leaf className="w-5 h-5 text-emerald-600" />
            Reduksi Emisi Karbon (CO2e) sebesar 1.45 Ton Bulan Ini
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Dengan memanfaatkan Hub Shared Cargo (LTL Freight Sharing), bisnis UMKM Anda berhasil mengonsolidasi muatan truk dan mengurangi perjalanan truk kosong hingga 65%.
          </p>
        </div>

        <div className="flex items-center justify-center h-44">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={esgData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={65}
                paddingAngle={5}
                dataKey="value"
              >
                {esgData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', fontSize: '11px', borderRadius: '0.5rem' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* EXPORT OPTIONS MODAL */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-md bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl p-6 relative animate-in zoom-in-95 space-y-4">
            <button
              onClick={() => setIsExportModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <Download className="w-5 h-5 text-brand-400" />
              <h3 className="text-base font-bold text-white">Ekspor Laporan Keuangan & Logistik</h3>
            </div>
            <p className="text-xs text-slate-400">Pilih format berkas ekspor yang Anda butuhkan:</p>

            <div className="space-y-3 pt-2">
              {/* Option 1: PDF */}
              <button
                onClick={() => {
                  setIsExportModalOpen(false);
                  setShowPdfPrint(true);
                }}
                className="w-full p-4 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-700 text-left flex items-start gap-3.5 group transition-all cursor-pointer"
              >
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 group-hover:scale-105 transition-transform">
                  <Printer className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-xs text-white">Ekspor Dokumen PDF Resmi</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Laporan Eksekutif A4 dengan Kop Perusahaan, Matriks Supplier, & Kolom Tanda Tangan Otorisasi.
                  </p>
                </div>
              </button>

              {/* Option 2: CSV */}
              <button
                onClick={handleExportCSV}
                className="w-full p-4 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-700 text-left flex items-start gap-3.5 group transition-all cursor-pointer"
              >
                <div className="p-2.5 rounded-xl bg-brand-500/20 text-brand-400 border border-brand-500/30 group-hover:scale-105 transition-transform">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-xs text-white">Unduh Data Spreadsheet CSV</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Berkas mentah format `.csv` untuk diolah di Microsoft Excel / Google Sheets.
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
