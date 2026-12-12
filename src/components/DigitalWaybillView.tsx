import React, { useState } from 'react';
import { 
  Truck, 
  Plus, 
  Search, 
  QrCode, 
  Printer, 
  ShieldCheck, 
  ChevronRight,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { Waybill, WaybillStatus, UserRole } from '../types';
import { getStatusBadgeColor } from '../utils/formatters';
import { PrintDocumentModal } from './PrintDocumentModal';

interface DigitalWaybillViewProps {
  waybills: Waybill[];
  onAddWaybill: (waybill: Waybill) => void;
  onUpdateStatus: (waybillId: string, status: WaybillStatus, note: string) => void;
  selectedWaybillModal: Waybill | null;
  setSelectedWaybillModal: (waybill: Waybill | null) => void;
  currentRole: UserRole;
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;
}

export const DigitalWaybillView: React.FC<DigitalWaybillViewProps> = ({
  waybills,
  onAddWaybill,
  onUpdateStatus,
  selectedWaybillModal,
  setSelectedWaybillModal,
  currentRole,
  isCreateModalOpen,
  setIsCreateModalOpen,
}) => {
  const [activeTab, setActiveTab] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [updateStatusNote, setUpdateStatusNote] = useState('');
  const [newStatus, setNewStatus] = useState<WaybillStatus>('Dalam Pengiriman');
  const [printWaybillData, setPrintWaybillData] = useState<Waybill | null>(null);

  // New Waybill Form State
  const [formSenderName, setFormSenderName] = useState('Budi Santoso');
  const [formSenderCompany, setFormSenderCompany] = useState('CV Ukir Jepara Sejahtera');
  const [formSenderCity, setFormSenderCity] = useState('Jepara');
  const [formSenderPhone, setFormSenderPhone] = useState('0812-3456-7890');
  
  const [formReceiverName, setFormReceiverName] = useState('Hendra Gunawan');
  const [formReceiverCompany, setFormReceiverCompany] = useState('PT Mebel Utama Indonesia');
  const [formReceiverCity, setFormReceiverCity] = useState('Surabaya');
  const [formReceiverAddress, setFormReceiverAddress] = useState('Kawasan Industri Rungkut Industri III No. 12, Surabaya');
  const [formReceiverPhone, setFormReceiverPhone] = useState('0818-9876-5432');

  const [formCargoName, setFormCargoName] = useState('Kayu Jati Perhutani Grade A Olahan');
  const [formCargoCategory, setFormCargoCategory] = useState('Bahan Baku');
  const [formCargoQty, setFormCargoQty] = useState<number>(100);
  const [formCargoUnit, setFormCargoUnit] = useState('Batang');
  const [formCargoWeight, setFormCargoWeight] = useState<number>(2000);
  
  const [formCarrier, setFormCarrier] = useState('Konsolidasi Hub UMKM Central Java');
  const [formServiceType, setFormServiceType] = useState<'LTL Freight Sharing' | 'Dedicated Truck' | 'Inter-island Container' | 'Express Logistics'>('LTL Freight Sharing');
  const [formDriverName, setFormDriverName] = useState('Slamet Riyadi');
  const [formDriverPhone, setFormDriverPhone] = useState('0857-1122-3344');
  const [formVehiclePlate, setFormVehiclePlate] = useState('K 8910 AB');

  const filteredWaybills = waybills.filter((w) => {
    const matchesTab = activeTab === 'Semua' || w.status === activeTab;
    const matchesSearch =
      w.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.sender.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.receiver.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.cargo.itemName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleCreateWaybill = (e: React.FormEvent) => {
    e.preventDefault();
    const trackingNo = `LOGI-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newWaybill: Waybill = {
      id: `wb-${Date.now()}`,
      trackingNumber: trackingNo,
      sender: {
        name: formSenderName,
        company: formSenderCompany,
        city: formSenderCity,
        address: `${formSenderCity}, Jawa Tengah`,
        phone: formSenderPhone,
      },
      receiver: {
        name: formReceiverName,
        company: formReceiverCompany,
        city: formReceiverCity,
        address: formReceiverAddress,
        phone: formReceiverPhone,
      },
      cargo: {
        itemName: formCargoName,
        category: formCargoCategory,
        quantity: formCargoQty,
        unit: formCargoUnit,
        weightKg: formCargoWeight,
        volumeM3: parseFloat((formCargoWeight / 500).toFixed(1)),
        declaredValue: formCargoQty * 750000,
      },
      logistics: {
        carrierName: formCarrier,
        serviceType: formServiceType,
        driverName: formDriverName,
        driverPhone: formDriverPhone,
        vehiclePlate: formVehiclePlate,
        vehicleType: 'CDD Long Box 5 Ton',
        sealNumber: `SEAL-${Math.floor(100000 + Math.random() * 900000)}`,
        estimatedDelivery: '2026-10-10 16:00',
        shippingCost: 1850000,
        insuranceCost: 85000,
      },
      status: 'Diproses',
      currentCoordinates: {
        lat: -6.9667,
        lng: 110.4167,
        city: `${formSenderCity} Hub`,
      },
      logs: [
        {
          id: `log-${Date.now()}`,
          timestamp: new Date().toLocaleString('id-ID'),
          status: 'Diproses',
          location: `Gudang ${formSenderCity}`,
          note: 'Surat Jalan Digital berhasil diterbitkan dan disegel.',
          updatedBy: currentRole,
        },
      ],
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${trackingNo}`,
      createdAt: new Date().toLocaleDateString('id-ID'),
    };

    onAddWaybill(newWaybill);
    setIsCreateModalOpen(false);

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const handleApplyStatusUpdate = () => {
    if (!selectedWaybillModal) return;
    onUpdateStatus(selectedWaybillModal.id, newStatus, updateStatusNote || 'Pembaruan status operasional.');
    setUpdateStatusNote('');
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
  };

  return (
    <div className="space-y-6">
      {/* Printable PDF Overlay if active */}
      {printWaybillData && (
        <PrintDocumentModal
          type="waybill"
          waybillData={printWaybillData}
          onClose={() => setPrintWaybillData(null)}
        />
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Truck className="w-6 h-6 text-emerald-600" />
            Surat Jalan Digital & Telemetri Pengiriman
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Manajemen Surat Jalan berstandar QR Code, pelacakan live, & cetak PDF resmi.
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-4 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Terbitkan Surat Jalan Digital</span>
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-3 bg-white rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {['Semua', 'Diproses', 'Dalam Pengiriman', 'Tiba di Tujuan', 'Terkendala'].map((tab) => {
            const count = tab === 'Semua' ? waybills.length : waybills.filter(w => w.status === tab).length;
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs font-bold'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                <span>{tab}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari No. Tracking, Driver, PT..."
            className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Waybills List */}
      <div className="space-y-3">
        {filteredWaybills.map((w) => {
          const statusStyle = getStatusBadgeColor(w.status);
          return (
            <div
              key={w.id}
              onClick={() => setSelectedWaybillModal(w)}
              className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer transition-all shadow-xs"
            >
              <div className="flex items-start gap-3.5">
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono font-bold text-sm text-slate-900">{w.trackingNumber}</span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                      {w.status}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900">{w.cargo.itemName}</h4>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Jumlah: <span className="text-slate-900 font-semibold">{w.cargo.quantity} {w.cargo.unit}</span> ({w.cargo.weightKg} kg)
                  </p>
                </div>
              </div>

              <div className="text-left md:text-center text-xs">
                <p className="text-[10px] uppercase font-bold text-slate-500">Rute & Armada</p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {w.sender.city} → {w.receiver.city}
                </p>
                <p className="text-[11px] text-emerald-700 font-semibold">
                  {w.logistics.carrierName} ({w.logistics.vehiclePlate})
                </p>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-2.5">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setPrintWaybillData(w);
                  }}
                  className="px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak PDF</span>
                </button>

                <button className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl transition-all flex items-center gap-1 cursor-pointer">
                  <span>Detail</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE NEW WAYBILL MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-2xl bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto my-auto animate-in zoom-in-95">
            <button
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <QrCode className="w-5 h-5 text-brand-400" />
              <h3 className="text-base font-bold text-white">Terbitkan Surat Jalan Digital UMKM</h3>
            </div>

            <form onSubmit={handleCreateWaybill} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="space-y-2">
                  <h4 className="font-bold text-brand-400">1. Data Pengirim (Supplier/UMKM)</h4>
                  <div>
                    <label className="text-[10px] text-slate-400">Nama Perusahaan / UMKM</label>
                    <input
                      type="text"
                      required
                      value={formSenderCompany}
                      onChange={(e) => setFormSenderCompany(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400">Kota Asal</label>
                    <input
                      type="text"
                      required
                      value={formSenderCity}
                      onChange={(e) => setFormSenderCity(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-emerald-400">2. Data Penerima (Pembeli/Hub)</h4>
                  <div>
                    <label className="text-[10px] text-slate-400">Nama Perusahaan Tujuan</label>
                    <input
                      type="text"
                      required
                      value={formReceiverCompany}
                      onChange={(e) => setFormReceiverCompany(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400">Kota & Alamat Tujuan</label>
                    <input
                      type="text"
                      required
                      value={formReceiverCity}
                      onChange={(e) => setFormReceiverCity(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                <h4 className="font-bold text-amber-400">3. Spesifikasi Barang Muatan</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-400">Nama Muatan</label>
                    <input
                      type="text"
                      required
                      value={formCargoName}
                      onChange={(e) => setFormCargoName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400">Jumlah & Satuan</label>
                    <div className="flex gap-1.5 mt-0.5">
                      <input
                        type="number"
                        required
                        value={formCargoQty}
                        onChange={(e) => setFormCargoQty(Number(e.target.value))}
                        className="w-2/3 bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                      />
                      <input
                        type="text"
                        required
                        value={formCargoUnit}
                        onChange={(e) => setFormCargoUnit(e.target.value)}
                        className="w-1/3 bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400">Total Berat (Kg)</label>
                    <input
                      type="number"
                      required
                      value={formCargoWeight}
                      onChange={(e) => setFormCargoWeight(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                <h4 className="font-bold text-sky-400">4. Penugasan Armada & Driver</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-400">Layanan Logistik</label>
                    <select
                      value={formServiceType}
                      onChange={(e) => setFormServiceType(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                    >
                      <option value="LTL Freight Sharing">LTL Freight Sharing (Hub Bersama)</option>
                      <option value="Dedicated Truck">Dedicated Truck (Charter Truk)</option>
                      <option value="Inter-island Container">Container Antar-Pulau</option>
                      <option value="Express Logistics">Express Logistics</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400">Nama Pengemudi / Driver</label>
                    <input
                      type="text"
                      required
                      value={formDriverName}
                      onChange={(e) => setFormDriverName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400">Plat Nomor Kendaraan</label>
                    <input
                      type="text"
                      required
                      value={formVehiclePlate}
                      onChange={(e) => setFormVehiclePlate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-sm cursor-pointer"
                >
                  Terbitkan Surat Jalan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAIL SURAT JALAN & VERIFICATION MODAL */}
      {selectedWaybillModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-3xl bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto my-auto animate-in zoom-in-95 space-y-6">
            <button
              onClick={() => setSelectedWaybillModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-brand-500/20 text-brand-400 border border-brand-500/30">
                  <QrCode className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-extrabold text-white">
                      Surat Jalan #{selectedWaybillModal.trackingNumber}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px] border border-emerald-500/30">
                      Tersertifikasi Digital
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Diterbitkan: {selectedWaybillModal.createdAt} • Segel: <span className="font-mono text-amber-300 font-bold">{selectedWaybillModal.logistics.sealNumber}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPrintWaybillData(selectedWaybillModal)}
                  className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 rounded-xl shadow-glow transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Dokumen PDF</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">PENGIRIM</p>
                  <p className="font-extrabold text-white text-sm">{selectedWaybillModal.sender.company}</p>
                  <p className="text-slate-300">{selectedWaybillModal.sender.address}</p>
                  <p className="text-slate-400 text-[11px]">Kontak: {selectedWaybillModal.sender.name} ({selectedWaybillModal.sender.phone})</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">PENERIMA TUJUAN</p>
                  <p className="font-extrabold text-white text-sm">{selectedWaybillModal.receiver.company}</p>
                  <p className="text-slate-300">{selectedWaybillModal.receiver.address}</p>
                  <p className="text-slate-400 text-[11px]">Kontak: {selectedWaybillModal.receiver.name} ({selectedWaybillModal.receiver.phone})</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/90 border border-brand-500/20 flex items-center gap-4">
                  <img
                    src={selectedWaybillModal.qrCodeUrl}
                    alt="QR Verification"
                    className="w-20 h-20 rounded-lg border border-white/20"
                  />
                  <div>
                    <h5 className="font-bold text-white text-xs flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Verifikasi QR Anti-Pemalsuan
                    </h5>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      Scan QR Code ini dengan smartphone driver / penerima untuk mengonfirmasi serah terima fisik barang secara digital.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">DETAIL MUATAN & BIAYA</p>
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Muatan:</span>
                      <span className="font-semibold text-white">{selectedWaybillModal.cargo.itemName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Jumlah & Berat:</span>
                      <span className="font-semibold text-white">{selectedWaybillModal.cargo.quantity} {selectedWaybillModal.cargo.unit} ({selectedWaybillModal.cargo.weightKg} kg)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Layanan & Carrier:</span>
                      <span className="font-semibold text-brand-400">{selectedWaybillModal.logistics.serviceType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Driver & Plat:</span>
                      <span className="font-semibold text-white">{selectedWaybillModal.logistics.driverName} ({selectedWaybillModal.logistics.vehiclePlate})</span>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-brand-500/10 border border-brand-500/30 space-y-2.5">
                  <h5 className="font-bold text-white text-xs">
                    Pembaruan Status Operasional ({currentRole})
                  </h5>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as WaybillStatus)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white text-xs"
                    >
                      <option value="Diproses">Diproses</option>
                      <option value="Dalam Pengiriman">Dalam Pengiriman</option>
                      <option value="Tiba di Tujuan">Tiba di Tujuan</option>
                      <option value="Terkendala">Terkendala</option>
                    </select>
                    <button
                      onClick={handleApplyStatusUpdate}
                      className="px-3 py-2 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-lg text-xs transition-all shadow-glow cursor-pointer"
                    >
                      Simpan Update
                    </button>
                  </div>
                  <input
                    type="text"
                    value={updateStatusNote}
                    onChange={(e) => setUpdateStatusNote(e.target.value)}
                    placeholder="Catatan update..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
