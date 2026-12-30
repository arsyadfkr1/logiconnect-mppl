import React from 'react';
import { Printer, X, ShieldCheck, QrCode, CheckCircle2, Truck, Building2, Leaf, BarChart3 } from 'lucide-react';
import { Waybill, PurchaseOrder, Supplier } from '../types';
import { formatIDR } from '../utils/formatters';

interface PrintDocumentModalProps {
  type: 'waybill' | 'po' | 'analytics';
  waybillData?: Waybill | null;
  poData?: PurchaseOrder | null;
  suppliersData?: Supplier[];
  purchaseOrdersData?: PurchaseOrder[];
  onClose: () => void;
}

export const PrintDocumentModal: React.FC<PrintDocumentModalProps> = ({
  type,
  waybillData,
  poData,
  suppliersData = [],
  purchaseOrdersData = [],
  onClose,
}) => {
  const handlePrint = () => {
    window.print();
  };

  const totalMonthlySpend = purchaseOrdersData.reduce((sum, po) => sum + po.grandTotal, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto print:p-0 print:bg-white print:static">
      {/* Floating Action Controls */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-3 print:hidden">
        <button
          onClick={handlePrint}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 text-white font-bold text-xs shadow-glow flex items-center gap-2 transition-all cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak / Simpan PDF</span>
        </button>
        <button
          onClick={onClose}
          className="p-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Printable Sheet */}
      <div className="print-document w-full max-w-4xl bg-white text-slate-900 rounded-xl shadow-2xl p-8 my-auto font-sans print:shadow-none print:w-full print:p-0 print:m-0 print:rounded-none">
        {/* CASE 1: PRINT DIGITAL SURAT JALAN */}
        {type === 'waybill' && waybillData && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-extrabold text-xl">
                  LC
                </div>
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight text-slate-900 uppercase">
                    SURAT JALAN PENGIRIMAN BARANG
                  </h1>
                  <p className="text-xs text-slate-600 font-semibold">
                    LogiConnect Enterprise • Platform Logistik UMKM Manufaktur Lokal
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Dokumen Resmi Tersertifikasi Digital • No. Registrasi Sistem Logistik Nasional
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-bold text-slate-500 uppercase">NO. SURAT JALAN</p>
                <p className="text-lg font-black text-slate-900 font-mono tracking-wide">{waybillData.trackingNumber}</p>
                <p className="text-[11px] text-slate-600">Tanggal: {waybillData.createdAt}</p>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300">
                  SEGALISASI UTUH: {waybillData.logistics.sealNumber}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 text-xs">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-300 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">PENGIRIM (SUPPLIER / UMKM)</p>
                <p className="font-extrabold text-slate-900 text-sm">{waybillData.sender.company}</p>
                <p className="text-slate-700 leading-snug">{waybillData.sender.address}</p>
                <p className="text-slate-600 pt-1 border-t border-slate-200 text-[11px]">
                  Kontak Person: <strong className="text-slate-900">{waybillData.sender.name}</strong> ({waybillData.sender.phone})
                </p>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 border border-slate-300 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">PENERIMA (TUJUAN GUDANG / BUYER)</p>
                <p className="font-extrabold text-slate-900 text-sm">{waybillData.receiver.company}</p>
                <p className="text-slate-700 leading-snug">{waybillData.receiver.address}</p>
                <p className="text-slate-600 pt-1 border-t border-slate-200 text-[11px]">
                  Kontak Person: <strong className="text-slate-900">{waybillData.receiver.name}</strong> ({waybillData.receiver.phone})
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-extrabold uppercase text-slate-800 mb-2">RINCIAN MUATAN BARANG (CARGO MANIFEST)</p>
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white font-bold text-left">
                    <th className="p-2.5 border border-slate-900">No.</th>
                    <th className="p-2.5 border border-slate-900">Deskripsi Barang Muatan</th>
                    <th className="p-2.5 border border-slate-900">Kategori</th>
                    <th className="p-2.5 border border-slate-900 text-center">Jumlah Qty</th>
                    <th className="p-2.5 border border-slate-900 text-center">Berat (Kg)</th>
                    <th className="p-2.5 border border-slate-900 text-right">Nilai Deklarasi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border border-slate-300">
                    <td className="p-2.5 text-center font-bold">1</td>
                    <td className="p-2.5 font-bold text-slate-900">{waybillData.cargo.itemName}</td>
                    <td className="p-2.5 text-slate-600">{waybillData.cargo.category}</td>
                    <td className="p-2.5 text-center font-bold text-slate-900">
                      {waybillData.cargo.quantity} {waybillData.cargo.unit}
                    </td>
                    <td className="p-2.5 text-center font-semibold text-slate-900">{waybillData.cargo.weightKg} Kg</td>
                    <td className="p-2.5 text-right font-bold text-slate-900">{formatIDR(waybillData.cargo.declaredValue)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-4 rounded-lg bg-slate-100 border border-slate-300 grid grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase">LAYANAN & MITRA LOGISTIK</p>
                <p className="font-bold text-slate-900">{waybillData.logistics.carrierName}</p>
                <p className="text-[11px] text-slate-600">{waybillData.logistics.serviceType}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase">PENGEMUDI / DRIVER</p>
                <p className="font-bold text-slate-900">{waybillData.logistics.driverName}</p>
                <p className="text-[11px] text-slate-600">No. HP: {waybillData.logistics.driverPhone}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase">ARMADA KENDARAAN</p>
                <p className="font-bold text-slate-900">Plat: {waybillData.logistics.vehiclePlate}</p>
                <p className="text-[11px] text-slate-600">Tipe: {waybillData.logistics.vehicleType}</p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4 pt-4 border-t-2 border-slate-900 text-center text-xs">
              <div className="flex flex-col items-center justify-center p-2 border border-slate-300 rounded-lg">
                <img src={waybillData.qrCodeUrl} alt="QR Code" className="w-20 h-20" />
                <span className="text-[9px] font-bold text-slate-600 mt-1">SCAN UNTUK VERIFIKASI</span>
              </div>

              <div className="flex flex-col justify-between h-32 p-2 border border-slate-200 rounded-lg">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Pengirim Barang</p>
                <div className="border-b border-slate-400 pb-1">
                  <p className="font-bold text-slate-900">{waybillData.sender.name}</p>
                </div>
                <p className="text-[9px] text-slate-400">Tanda Tangan & Cap</p>
              </div>

              <div className="flex flex-col justify-between h-32 p-2 border border-slate-200 rounded-lg">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Pengemudi / Driver</p>
                <div className="border-b border-slate-400 pb-1">
                  <p className="font-bold text-slate-900">{waybillData.logistics.driverName}</p>
                </div>
                <p className="text-[9px] text-slate-400">Tanda Tangan Serah Terima</p>
              </div>

              <div className="flex flex-col justify-between h-32 p-2 border border-slate-200 rounded-lg">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Penerima Barang</p>
                <div className="border-b border-slate-400 pb-1">
                  <p className="font-bold text-slate-900">{waybillData.receiver.name}</p>
                </div>
                <p className="text-[9px] text-slate-400">Tanda Tangan & Stempel</p>
              </div>
            </div>
          </div>
        )}

        {/* CASE 2: PRINT PURCHASE ORDER (PO) */}
        {type === 'po' && poData && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-extrabold text-xl">
                  PO
                </div>
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight text-slate-900 uppercase">
                    SURAT PESANAN PEMBELIAN (PURCHASE ORDER)
                  </h1>
                  <p className="text-xs text-slate-600 font-semibold">
                    LogiConnect Enterprise • Manajemen Rantai Pasok Manufaktur
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-bold text-slate-500 uppercase">NO. PURCHASE ORDER</p>
                <p className="text-lg font-black text-slate-900 font-mono">{poData.poNumber}</p>
                <p className="text-[11px] text-slate-600">Tgl Order: {poData.orderDate}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 text-xs">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-300">
                <p className="text-[10px] font-bold uppercase text-slate-500">SUPPLIER MITRA</p>
                <p className="font-extrabold text-slate-900 text-sm mt-1">{poData.supplierName}</p>
                <p className="text-slate-600 mt-1">Syarat Pembayaran: <strong className="text-slate-900">{poData.paymentTerms}</strong></p>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 border border-slate-300">
                <p className="text-[10px] font-bold uppercase text-slate-500">ALAMAT PENGIRIMAN</p>
                <p className="font-extrabold text-slate-900 text-sm mt-1">Gudang Konsolidasi LogiConnect</p>
                <p className="text-slate-600 mt-1">Estimasi Tiba: <strong className="text-slate-900">{poData.expectedDeliveryDate}</strong></p>
              </div>
            </div>

            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 text-white font-bold text-left">
                  <th className="p-2.5 border border-slate-900">No.</th>
                  <th className="p-2.5 border border-slate-900">Nama Item Bahan Baku</th>
                  <th className="p-2.5 border border-slate-900 text-center">Jumlah Qty</th>
                  <th className="p-2.5 border border-slate-900 text-right">Harga Satuan</th>
                  <th className="p-2.5 border border-slate-900 text-right">Total Harga</th>
                </tr>
              </thead>
              <tbody>
                {poData.items.map((item, idx) => (
                  <tr key={idx} className="border border-slate-300">
                    <td className="p-2.5 text-center font-bold">{idx + 1}</td>
                    <td className="p-2.5 font-bold text-slate-900">{item.itemName}</td>
                    <td className="p-2.5 text-center font-bold text-slate-900">{item.qty} {item.unit}</td>
                    <td className="p-2.5 text-right font-semibold">{formatIDR(item.unitPrice)}</td>
                    <td className="p-2.5 text-right font-bold text-slate-900">{formatIDR(item.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end text-xs">
              <div className="w-72 space-y-1.5 p-4 rounded-lg bg-slate-100 border border-slate-300">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal Bahan:</span>
                  <span>{formatIDR(poData.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Pajak PPN (11%):</span>
                  <span>{formatIDR(poData.tax)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Ongkos Pengiriman:</span>
                  <span>{formatIDR(poData.freightCost)}</span>
                </div>
                <div className="flex justify-between pt-1 border-t-2 border-slate-900 font-extrabold text-sm text-slate-900">
                  <span>GRAND TOTAL:</span>
                  <span>{formatIDR(poData.grandTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CASE 3: PRINT ANALYTICS & FINANCIAL LOGISTICS REPORT */}
        {type === 'analytics' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-extrabold text-xl">
                  LC
                </div>
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight text-slate-900 uppercase">
                    LAPORAN ANALISIS KEUANGAN LOGISTIK & ESG
                  </h1>
                  <p className="text-xs text-slate-600 font-semibold">
                    LogiConnect Enterprise • Laporan Kinerja Operasional & Rantai Pasok
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Periode: Oktober 2026 • Auditor Internal UMKM Manufaktur
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-bold text-slate-500 uppercase">DITERBITKAN TANGGAL</p>
                <p className="text-sm font-bold text-slate-900">{new Date().toLocaleDateString('id-ID')}</p>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300">
                  REDUKSI EMISI: 1.45 TON CO2e
                </span>
              </div>
            </div>

            {/* Executive Summary Cards */}
            <div className="grid grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-lg bg-slate-100 border border-slate-300">
                <p className="text-[10px] font-bold text-slate-500 uppercase">TOTAL ANGGARAN PO BULANAN</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">{formatIDR(totalMonthlySpend)}</p>
                <p className="text-[10px] text-slate-600">Dari {purchaseOrdersData.length} Purchase Order Resmi</p>
              </div>

              <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-300">
                <p className="text-[10px] font-bold text-emerald-800 uppercase">PENGHEMATAN FREIGHT SHARING</p>
                <p className="text-base font-extrabold text-emerald-900 mt-0.5">38.5% (Rp 4.200.000)</p>
                <p className="text-[10px] text-emerald-700">Konsolidasi Muatan Hub UMKM</p>
              </div>

              <div className="p-3.5 rounded-lg bg-sky-50 border border-sky-300">
                <p className="text-[10px] font-bold text-sky-800 uppercase">KEMITRAAN VENDOR MITRA</p>
                <p className="text-base font-extrabold text-sky-900 mt-0.5">{suppliersData.length} Supplier Tersertifikasi</p>
                <p className="text-[10px] text-sky-700">Rata-rata Lead Time: 3.2 Hari</p>
              </div>
            </div>

            {/* Supplier Performance Table */}
            <div>
              <p className="text-xs font-extrabold uppercase text-slate-800 mb-2">MATRIKS KINERJA SUPPLIER & RATARATA LEAD TIME</p>
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white font-bold text-left">
                    <th className="p-2.5 border border-slate-900">Kode</th>
                    <th className="p-2.5 border border-slate-900">Perusahaan Supplier</th>
                    <th className="p-2.5 border border-slate-900">Kategori & Kota</th>
                    <th className="p-2.5 border border-slate-900 text-center">On-Time Kirim (%)</th>
                    <th className="p-2.5 border border-slate-900 text-center">Skor Kualitas (%)</th>
                    <th className="p-2.5 border border-slate-900 text-center">Lead Time</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliersData.map((s, idx) => (
                    <tr key={idx} className="border border-slate-300">
                      <td className="p-2 text-center font-mono font-bold text-slate-700">{s.code}</td>
                      <td className="p-2 font-bold text-slate-900">{s.companyName}</td>
                      <td className="p-2 text-slate-600">{s.category} ({s.city})</td>
                      <td className="p-2 text-center font-bold text-emerald-800">{s.onTimeDeliveryRate}%</td>
                      <td className="p-2 text-center font-bold text-sky-800">{s.qualityScore}%</td>
                      <td className="p-2 text-center font-semibold text-slate-900">{s.averageLeadTimeDays} Hari</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Official Signatures */}
            <div className="grid grid-cols-2 gap-8 pt-6 border-t-2 border-slate-900 text-center text-xs">
              <div className="flex flex-col justify-between h-32 p-3 border border-slate-300 rounded-lg">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Manajer Keuangan & Analis Logistik</p>
                <div className="border-b border-slate-400 pb-1">
                  <p className="font-bold text-slate-900">Rina Susanti, S.E., M.M.</p>
                </div>
                <p className="text-[9px] text-slate-400">Tanda Tangan & Verifikasi</p>
              </div>

              <div className="flex flex-col justify-between h-32 p-3 border border-slate-300 rounded-lg">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Direktur Utama UMKM Manufaktur</p>
                <div className="border-b border-slate-400 pb-1">
                  <p className="font-bold text-slate-900">H. Bambang Kartiko</p>
                </div>
                <p className="text-[9px] text-slate-400">Tanda Tangan & Stempel Perusahaan</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
