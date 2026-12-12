import React, { useState } from 'react';
import { 
  Truck, 
  Building2, 
  TrendingUp, 
  AlertTriangle, 
  MapPin, 
  ArrowUpRight, 
  CheckCircle2, 
  Navigation,
  DollarSign,
  Share2,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import type { Waybill, InventoryItem, Supplier, PurchaseOrder, SharedHubTrip } from '../types';
import { formatIDR } from '../utils/formatters';

interface DashboardViewProps {
  waybills: Waybill[];
  inventory: InventoryItem[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  sharedHubs: SharedHubTrip[];
  onSelectWaybill: (waybill: Waybill) => void;
  onNavigateTab: (tab: string) => void;
  onOpenQuickWaybill: () => void;
  onOpenQuickPO: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  waybills,
  inventory,
  suppliers,
  purchaseOrders,
  onSelectWaybill,
  onNavigateTab,
  onOpenQuickWaybill,
  onOpenQuickPO,
}) => {
  const [selectedMapPin, setSelectedMapPin] = useState<Waybill | null>(waybills[0] || null);

  const activeWaybills = waybills.filter((w) => w.status === 'Dalam Pengiriman' || w.status === 'Diproses');
  const lowStockItems = inventory.filter((i) => i.currentStock <= i.minStock);
  const totalMonthlySpend = purchaseOrders.reduce((sum, po) => sum + po.grandTotal, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner Alert if low stock or delay */}
      {lowStockItems.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-4 flex-wrap shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-amber-900">
                Peringatan Distribusi: {lowStockItems.length} Produk Di Bawah Batas Minimum!
              </h4>
              <p className="text-[11px] text-amber-700">
                Item seperti <span className="font-semibold text-amber-900">{lowStockItems[0]?.name}</span> menipis. Lakukan reorder PO distributor sekarang untuk menjaga ketersediaan pasokan toko ritel.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('inventory')}
            className="px-3.5 py-1.5 text-xs font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-xl transition-all flex items-center gap-1.5"
          >
            <span>Periksa Gudang</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* KPI Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">Pengiriman Aktif</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-extrabold text-slate-900">{activeWaybills.length}</h3>
            <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              98.2% On-Time
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {waybills.filter(w => w.status === 'Tiba di Tujuan').length} Surat Jalan Selesai Bulan Ini
          </p>
        </div>

        {/* KPI 2 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">Total Belanja PO</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-xl font-extrabold text-slate-900">{formatIDR(totalMonthlySpend)}</h3>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Dari {purchaseOrders.length} Purchase Order Terverifikasi
          </p>
        </div>

        {/* KPI 3 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">Penghematan Hub LTL</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Share2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-extrabold text-emerald-600">38.5%</h3>
            <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full">Rp 4.2M Saved</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Efisiensi Konsolidasi Koperasi UMKM
          </p>
        </div>

        {/* KPI 4 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">Kemitraan Supplier</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-extrabold text-slate-900">{suppliers.length}</h3>
            <span className="text-[11px] font-semibold text-emerald-600">100% Verified</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Rata-rata Lead Time: 3.2 Hari
          </p>
        </div>
      </div>

      {/* Main Grid: Interactive GPS Fleet Tracker + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Map Visualizer */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-emerald-600" />
                Live GPS Fleet Telemetry & Koridor Logistik Jawa
              </h3>
              <p className="text-xs text-slate-500">
                Klik pada marker armada untuk melihat telemetry live, driver, dan posisi real-time.
              </p>
            </div>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Live Tracking Active
            </span>
          </div>

          {/* Map Graphic Container */}
          <div className="relative w-full h-80 rounded-xl bg-slate-950 border border-slate-800/80 overflow-hidden p-4 flex flex-col justify-between">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />

            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40" xmlns="http://www.w3.org/2000/svg">
              <path d="M 50 200 Q 180 140 320 180 T 600 150" fill="none" stroke="#0ea5e9" strokeWidth="3" strokeDasharray="6 6" className="animate-pulse" />
              <path d="M 80 100 Q 250 220 450 120 T 700 220" fill="none" stroke="#6366f1" strokeWidth="2" />
            </svg>

            {/* Simulated Interactive Map Pins */}
            <div className="relative z-10 h-full w-full">
              {/* Pin 1: Semarang / Waybill 001 */}
              <div
                onClick={() => setSelectedMapPin(waybills[0])}
                className="absolute top-[38%] left-[45%] group cursor-pointer"
              >
                <div className="relative flex items-center justify-center">
                  <span className="absolute w-8 h-8 rounded-full bg-sky-500/30 animate-ping-slow" />
                  <div className={`p-2 rounded-full border shadow-glow transition-all ${
                    selectedMapPin?.id === waybills[0]?.id
                      ? 'bg-sky-500 border-white scale-125'
                      : 'bg-slate-900 border-sky-400 hover:scale-110'
                  }`}>
                    <Truck className="w-4 h-4 text-white" />
                  </div>
                  <div className="absolute top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-900/90 border border-slate-700 rounded-lg text-[10px] font-bold text-white whitespace-nowrap opacity-90 group-hover:opacity-100 shadow-xl">
                    Semarang (LOGI-8891)
                  </div>
                </div>
              </div>

              {/* Pin 2: Solo / Waybill 002 */}
              <div
                onClick={() => setSelectedMapPin(waybills[1])}
                className="absolute top-[60%] left-[62%] group cursor-pointer"
              >
                <div className="relative flex items-center justify-center">
                  <div className={`p-2 rounded-full border transition-all ${
                    selectedMapPin?.id === waybills[1]?.id
                      ? 'bg-emerald-500 border-white scale-125 shadow-glow-success'
                      : 'bg-slate-900 border-emerald-400 hover:scale-110'
                  }`}>
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <div className="absolute top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-900/90 border border-slate-700 rounded-lg text-[10px] font-bold text-white whitespace-nowrap opacity-90 group-hover:opacity-100 shadow-xl">
                    Surakarta (LOGI-8892)
                  </div>
                </div>
              </div>

              {/* Pin 3: Sidoarjo / Waybill 003 */}
              <div
                onClick={() => setSelectedMapPin(waybills[2])}
                className="absolute top-[45%] left-[80%] group cursor-pointer"
              >
                <div className="relative flex items-center justify-center">
                  <div className={`p-2 rounded-full border transition-all ${
                    selectedMapPin?.id === waybills[2]?.id
                      ? 'bg-sky-500 border-white scale-125 shadow-glow'
                      : 'bg-slate-900 border-sky-400 hover:scale-110'
                  }`}>
                    <Truck className="w-4 h-4 text-white" />
                  </div>
                  <div className="absolute top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-900/90 border border-slate-700 rounded-lg text-[10px] font-bold text-white whitespace-nowrap opacity-90 group-hover:opacity-100 shadow-xl">
                    Sidoarjo (LOGI-8893)
                  </div>
                </div>
              </div>
            </div>

            {/* Selected Pin Info Drawer */}
            {selectedMapPin && (
              <div className="relative z-20 p-3.5 rounded-xl bg-slate-900/95 border border-slate-700/80 flex items-center justify-between gap-4 flex-wrap backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-white">
                        {selectedMapPin.trackingNumber}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                        {selectedMapPin.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      {selectedMapPin.cargo.itemName} ({selectedMapPin.cargo.weightKg} kg)
                    </p>
                    <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-emerald-400" />
                      Lokasi: <span className="text-slate-200 font-semibold">{selectedMapPin.currentCoordinates.city}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right hidden sm:block">
                    <p className="text-[10px] text-slate-400">Driver & Kendaraan</p>
                    <p className="text-xs font-bold text-slate-200">{selectedMapPin.logistics.driverName}</p>
                    <p className="text-[10px] text-emerald-400 font-medium">{selectedMapPin.logistics.vehiclePlate}</p>
                  </div>
                  <button
                    onClick={() => onSelectWaybill(selectedMapPin)}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-all"
                  >
                    Detail Surat Jalan
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Operational Quick Dispatch & Recent Feeds */}
        <div className="space-y-4">
          {/* Quick Control Actions */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3.5 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Aksi Cepat Logistik
            </h3>
            <div className="space-y-2.5">
              <button
                onClick={onOpenQuickWaybill}
                className="w-full p-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-between shadow-sm transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4" />
                  <span>Terbitkan Surat Jalan Baru</span>
                </div>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <button
                onClick={onOpenQuickPO}
                className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-xs flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>Buat PO Produk Jadi Baru</span>
                </div>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigateTab('hub')}
                className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-xs flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <Share2 className="w-4 h-4 text-emerald-600" />
                  <span>Cari Muatan LTL Shared Hub</span>
                </div>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Waybills Summary List */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Pengiriman Berlangsung
              </h3>
              <button
                onClick={() => onNavigateTab('waybill')}
                className="text-[11px] font-semibold text-emerald-600 hover:underline flex items-center gap-0.5"
              >
                Lihat Semua
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {waybills.slice(0, 3).map((w) => (
                <div
                  key={w.id}
                  onClick={() => onSelectWaybill(w)}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-emerald-500/50 hover:bg-emerald-50/30 cursor-pointer transition-all"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-extrabold text-xs text-slate-900">{w.trackingNumber}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      {w.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 font-medium truncate">{w.cargo.itemName}</p>
                  <p className="text-[10px] text-slate-500 mt-1 flex items-center justify-between">
                    <span>{w.sender.city} → {w.receiver.city}</span>
                    <span className="text-slate-500 font-medium">{w.logistics.carrierName}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
