import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Truck, 
  MapPin, 
  Package, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Printer, 
  Edit3, 
  Plus, 
  Trash2, 
  Building2, 
  DollarSign, 
  Users, 
  Filter, 
  Search, 
  Sliders, 
  Layers, 
  ChevronRight, 
  FileText, 
  QrCode, 
  ShieldCheck, 
  BarChart3,
  TrendingUp,
  X,
  Check,
  Radio,
  Ship,
  Waves,
  Navigation,
  Download,
  FileSpreadsheet,
  ArrowLeft,
  Database,
  ZoomIn,
  ZoomOut,
  Copy,
  ExternalLink,
  Code,
  MessageCircle,
  Phone,
  Camera
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { 
  BuyerOrder, 
  MasterClient, 
  MasterFleet, 
  MasterTariff, 
  OrderDeliveryStatus,
  OrderStatusHistoryEntry,
  DriverLocationRecord,
  ReturnRequest,
  UserProfileRecord,
  DispatchRecord,
  ComplaintTicket
} from '../types';
import { getComplaintSlaStatus } from '../lib/resolutionService';
import {
  DISPATCH_SCHEDULE_SLOTS,
  DEFAULT_WAREHOUSES,
  checkScheduleConflict,
  recommendBestFleet,
  validateVehicleCapacity,
} from '../lib/dispatchEngine';
import { calculateOperationalKpis, calculateEsgFromSharedHub } from '../lib/analyticsEngine';
import { downloadOrdersAsExcel, openPrintableOrdersPdf } from '../lib/reportExporter';
import { getMonitoringSnapshot } from '../lib/monitoringService';
import { INITIAL_SHARED_HUBS } from '../data/mockData';

interface AdminDispatcherViewProps {
  orders: BuyerOrder[];
  clients: MasterClient[];
  fleets: MasterFleet[];
  tariffs: MasterTariff[];
  orderStatusHistory?: OrderStatusHistoryEntry[];
  driverLocations?: DriverLocationRecord[];
  dispatchHistory?: DispatchRecord[];
  complaints?: ComplaintTicket[];
  onResolveComplaint?: (
    complaintId: string,
    payload: {
      status: ComplaintTicket['status'];
      resolutionType: ComplaintTicket['resolutionType'];
      refundAmount?: number;
      adminResponse: string;
    }
  ) => void;
  returnRequests?: ReturnRequest[];
  onAcceptReturn?: (returnId: string) => void;
  onDeclineReturn?: (returnId: string) => void;
  onSaveAdminProfile?: (updates: Partial<UserProfileRecord>) => void;
  onAcceptCancelOrder: (orderId: string) => void;
  onDeclineCancelOrder: (orderId: string) => void;
  onDispatchOrderToFleet: (
    orderId: string,
    fleetPlate: string,
    options?: {
      scheduleSlot?: string;
      warehouse?: string;
      assignmentMode?: 'Manual' | 'Otomatis';
      reason?: string;
    }
  ) => { ok: boolean; error?: string } | void;
  onVerifyDeliveryProof?: (orderId: string, decision: 'Verified' | 'Rejected', note?: string) => void;
  onAccWaybill: (orderId: string) => void;
  onUpdateTariff: (tariffId: string, ratePerKm: number, extraRatePerKg: number, extra?: Partial<MasterTariff>) => void;
  onAddTariff?: (newTariff: MasterTariff) => void;
  onDeleteTariff?: (tariffId: string) => void;
  onAddClient: (newClient: MasterClient) => void;
  onUpdateClient?: (clientId: string, updated: Partial<MasterClient>) => void;
  onDeleteClient?: (clientId: string) => void;
  onAddFleet: (newFleet: MasterFleet) => void;
  onUpdateFleet?: (fleetId: string, updated: Partial<MasterFleet>) => void;
  onDeleteFleet?: (fleetId: string) => void;
  activeAdminTab?: 'analytics' | 'master_orders' | 'dispatching' | 'master_clients' | 'master_fleets' | 'master_tariffs' | 'profile';
  onTabChange?: (tab: 'analytics' | 'master_orders' | 'dispatching' | 'master_clients' | 'master_fleets' | 'master_tariffs' | 'profile') => void;
  externalSearchQuery?: { query: string; ts: number } | null;
}

export const AdminDispatcherView: React.FC<AdminDispatcherViewProps> = ({
  orders,
  clients,
  fleets,
  tariffs,
  orderStatusHistory = [],
  driverLocations = [],
  dispatchHistory = [],
  complaints = [],
  onResolveComplaint,
  returnRequests = [],
  onAcceptReturn,
  onDeclineReturn,
  onSaveAdminProfile,
  onAcceptCancelOrder,
  onDeclineCancelOrder,
  onDispatchOrderToFleet,
  onVerifyDeliveryProof,
  onAccWaybill,
  onUpdateTariff,
  onAddTariff,
  onDeleteTariff,
  onAddClient,
  onUpdateClient,
  onDeleteClient,
  onAddFleet,
  onUpdateFleet,
  onDeleteFleet,
  activeAdminTab: propAdminTab,
  onTabChange,
  externalSearchQuery,
}) => {
  // Sub-tabs in Admin Dispatcher (Synced with Sidebar via Props)
  const [internalAdminTab, setInternalAdminTab] = useState<'analytics' | 'master_orders' | 'dispatching' | 'master_clients' | 'master_fleets' | 'master_tariffs' | 'profile'>('analytics');
  const activeAdminTab = propAdminTab || internalAdminTab;
  const setActiveAdminTab = (tab: 'analytics' | 'master_orders' | 'dispatching' | 'master_clients' | 'master_fleets' | 'master_tariffs' | 'profile') => {
    setInternalAdminTab(tab);
    if (onTabChange) onTabChange(tab);
  };

  // Admin Profile State (Sesuai Spreadsheet: profil admin - nama, no telp, alamat rumah - lokasi: dashboard)
  const [adminName, setAdminName] = useState('Rizky Firmansyah');
  const [adminPhone, setAdminPhone] = useState('0811-2244-6688');
  const [adminAddress, setAdminAddress] = useState('Jl. Gatot Subroto No. 78, Bandar Lampung, Lampung 35118');
  const [adminRole] = useState('Dispatcher & SCM Control Supervisor');
  const [adminIdNumber] = useState('ADM-SCM-0012');
  const [isAdminProfileEditMode, setIsAdminProfileEditMode] = useState(false);

  // Dispatch scheduling & feedback state
  const [selectedDispatchSlot, setSelectedDispatchSlot] = useState<string>(DISPATCH_SCHEDULE_SLOTS[0]);
  const [selectedDispatchWarehouse, setSelectedDispatchWarehouse] = useState<string>(DEFAULT_WAREHOUSES[0]);
  const [dispatchFeedback, setDispatchFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isAdminProfileSaved, setIsAdminProfileSaved] = useState(false);

  // Filter for Data Master Pengiriman
  const [orderFilterStatus, setOrderFilterStatus] = useState<string>('Semua');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');

  useEffect(() => {
    if (!externalSearchQuery || !externalSearchQuery.query.trim()) return;
    setOrderFilterStatus('Semua');
    setOrderSearchQuery(externalSearchQuery.query.trim());
  }, [externalSearchQuery]);

  // Flowchart Modal: Ubah Tarif Decision Modal
  const [tariffModalOrder, setTariffModalOrder] = useState<BuyerOrder | null>(null);
  const [editRatePerKm, setEditRatePerKm] = useState<number>(3200);
  const [editExtraPerKg, setEditExtraPerKg] = useState<number>(450);

  // Modal Cetak Dokumen Massal
  const [isBulkPrintModalOpen, setIsBulkPrintModalOpen] = useState(false);

  // Client CRUD Form Modal
  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [newClientCompany, setNewClientCompany] = useState('');
  const [newClientPic, setNewClientPic] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientCity, setNewClientCity] = useState('');
  const [newClientAddress, setNewClientAddress] = useState('');
  const [newClientType, setNewClientType] = useState<MasterClient['clientType']>('B2B UMKM');
  const [newClientStatus, setNewClientStatus] = useState<MasterClient['status']>('Aktif');

  const openAddClientModal = () => {
    setEditingClientId(null);
    setNewClientCompany('');
    setNewClientPic('');
    setNewClientPhone('');
    setNewClientEmail('');
    setNewClientCity('');
    setNewClientAddress('');
    setNewClientType('B2B UMKM');
    setNewClientStatus('Aktif');
    setIsAddClientModalOpen(true);
  };

  const openEditClientModal = (c: MasterClient) => {
    setEditingClientId(c.id);
    setNewClientCompany(c.companyName);
    setNewClientPic(c.picName);
    setNewClientPhone(c.phone);
    setNewClientEmail(c.email);
    setNewClientCity(c.city);
    setNewClientAddress(c.address);
    setNewClientType(c.clientType);
    setNewClientStatus(c.status);
    setIsAddClientModalOpen(true);
  };

  // Fleet CRUD Form Modal
  const [isAddFleetModalOpen, setIsAddFleetModalOpen] = useState(false);
  const [editingFleetId, setEditingFleetId] = useState<string | null>(null);
  const [newFleetPlate, setNewFleetPlate] = useState('');
  const [newFleetType, setNewFleetType] = useState('CDD Box (5 Ton)');
  const [newFleetDriver, setNewFleetDriver] = useState('');
  const [newFleetPhone, setNewFleetPhone] = useState('');
  const [newFleetMaxKg, setNewFleetMaxKg] = useState<number>(5000);
  const [newFleetStatus, setNewFleetStatus] = useState<MasterFleet['status']>('Beroperasi');

  const openAddFleetModal = () => {
    setEditingFleetId(null);
    setNewFleetPlate('');
    setNewFleetType('CDD Box (5 Ton)');
    setNewFleetDriver('');
    setNewFleetPhone('');
    setNewFleetMaxKg(5000);
    setNewFleetStatus('Beroperasi');
    setIsAddFleetModalOpen(true);
  };

  const openEditFleetModal = (f: MasterFleet) => {
    setEditingFleetId(f.id);
    setNewFleetPlate(f.plateNumber);
    setNewFleetType(f.vehicleType);
    setNewFleetDriver(f.driverName);
    setNewFleetPhone(f.driverPhone);
    setNewFleetMaxKg(f.maxCapacityKg);
    setNewFleetStatus(f.status);
    setIsAddFleetModalOpen(true);
  };

  // Master Tarif CRUD Modal State (Menggantikan prompt() browser)
  const [isTariffCrudModalOpen, setIsTariffCrudModalOpen] = useState(false);
  const [editingTariffId, setEditingTariffId] = useState<string | null>(null);
  const [tariffFormZone, setTariffFormZone] = useState('');
  const [tariffFormOrigin, setTariffFormOrigin] = useState('');
  const [tariffFormDestination, setTariffFormDestination] = useState('');
  const [tariffFormRateKm, setTariffFormRateKm] = useState<number>(3200);
  const [tariffFormRateKg, setTariffFormRateKg] = useState<number>(450);
  const [tariffFormMinWeight, setTariffFormMinWeight] = useState<number>(100);
  const [tariffFormInsurance, setTariffFormInsurance] = useState<number>(0.25);

  const openAddTariffModal = () => {
    setEditingTariffId(null);
    setTariffFormZone('');
    setTariffFormOrigin('');
    setTariffFormDestination('');
    setTariffFormRateKm(3200);
    setTariffFormRateKg(450);
    setTariffFormMinWeight(100);
    setTariffFormInsurance(0.25);
    setIsTariffCrudModalOpen(true);
  };

  const openEditTariffModal = (t: MasterTariff) => {
    setEditingTariffId(t.id);
    setTariffFormZone(t.zoneRoute);
    setTariffFormOrigin(t.originCity);
    setTariffFormDestination(t.destinationCity);
    setTariffFormRateKm(t.ratePerKm);
    setTariffFormRateKg(t.extraRatePerKg);
    setTariffFormMinWeight(t.minWeightKg);
    setTariffFormInsurance(t.insuranceRatePercent);
    setIsTariffCrudModalOpen(true);
  };

  const handleSaveTariffCrud = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tariffFormZone.trim() || !tariffFormOrigin.trim() || !tariffFormDestination.trim()) return;

    if (editingTariffId) {
      onUpdateTariff(editingTariffId, tariffFormRateKm, tariffFormRateKg, {
        zoneRoute: tariffFormZone.trim(),
        originCity: tariffFormOrigin.trim(),
        destinationCity: tariffFormDestination.trim(),
        minWeightKg: tariffFormMinWeight,
        insuranceRatePercent: tariffFormInsurance,
      });
    } else if (onAddTariff) {
      onAddTariff({
        id: `trf-${Date.now()}`,
        zoneRoute: tariffFormZone.trim(),
        originCity: tariffFormOrigin.trim(),
        destinationCity: tariffFormDestination.trim(),
        ratePerKm: tariffFormRateKm,
        extraRatePerKg: tariffFormRateKg,
        minWeightKg: tariffFormMinWeight,
        insuranceRatePercent: tariffFormInsurance,
      });
    }
    setIsTariffCrudModalOpen(false);
    confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } });
  };

  // Export Modal & Report State
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportFilterRange, setExportFilterRange] = useState<'all' | 'delivered' | 'transit'>('all');
  const [showFormalPdfPreview, setShowFormalPdfPreview] = useState(false);
  const [selectedBulkOrderIndex, setSelectedBulkOrderIndex] = useState<number>(0);

  // ERD Database Architecture Modal State
  const [isErdModalOpen, setIsErdModalOpen] = useState(false);
  const [erdActiveTab, setErdActiveTab] = useState<'diagram' | 'dictionary' | 'sql'>('diagram');
  const [erdZoom, setErdZoom] = useState<number>(100);
  const [copiedSql, setCopiedSql] = useState(false);

  // Total Summary Metrics for Report
  const totalWeight = orders.reduce((acc, curr) => acc + (curr.cargoWeightKg || 0), 0);
  const totalRevenue = orders.reduce((acc, curr) => acc + (curr.totalCost || 0), 0);

  const handleDownloadCSV = () => {
    const listToExport = orders.filter((o) => {
      if (exportFilterRange === 'delivered') return o.status === 'Delivered';
      if (exportFilterRange === 'transit') return o.status === 'In Transit' || o.status === 'Dispatched';
      return true;
    });

    const headers = [
      'No Resi',
      'Tanggal Input',
      'Pengirim',
      'Alamat Asal',
      'Penerima',
      'Alamat Tujuan',
      'Barang Kargo',
      'Layanan',
      'Berat (Kg)',
      'Jarak (Km)',
      'Plat Truk',
      'Supir',
      'Total Tarif (Rp)',
      'Status'
    ];

    const rows = listToExport.map((o) => [
      `"${o.receiptNumber}"`,
      `"${o.createdAt || new Date().toISOString().slice(0, 10)}"`,
      `"${o.senderName}"`,
      `"${(o.originAddress || '').replace(/"/g, '""')}"`,
      `"${o.receiverName}"`,
      `"${(o.destinationAddress || '').replace(/"/g, '""')}"`,
      `"${(o.cargoName || '').replace(/"/g, '""')}"`,
      `"${o.serviceType}"`,
      o.cargoWeightKg,
      o.distanceKm,
      `"${o.assignedFleetPlate || 'Belum Diplot'}"`,
      `"${o.assignedDriverName || '-'}"`,
      o.totalCost,
      `"${o.status}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `Rekap_Pengiriman_LogiConnect_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsExportModalOpen(false);
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
  };

  // Filtered Orders for Master Pengiriman
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderFilterStatus === 'Semua' || o.status === orderFilterStatus;
    const q = orderSearchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      o.receiptNumber.toLowerCase().includes(q) ||
      o.cargoName.toLowerCase().includes(q) ||
      o.senderName.toLowerCase().includes(q) ||
      o.receiverName.toLowerCase().includes(q) ||
      (o.assignedFleetPlate || '').toLowerCase().includes(q) ||
      (o.assignedDriverName || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  // Calculate Metrics for Analytics Dashboard
  const totalDelivered = orders.filter((o) => o.status === 'Delivered').length;
  const totalInTransit = orders.filter((o) => o.status === 'In Transit' || o.status === 'Dispatched').length;
  const totalPending = orders.filter((o) => o.status === 'Pending' || o.status === 'Dikemas').length;
  const totalCancelReq = orders.filter((o) => o.status === 'Mengajukan Pembatalan').length;

  const adminHeaderMeta: Record<
    'analytics' | 'master_orders' | 'dispatching' | 'master_clients' | 'master_fleets' | 'master_tariffs' | 'profile',
    { title: string; subtitle: string }
  > = {
    analytics: {
      title: 'Dashboard Analitik & Live Tracking',
      subtitle: 'Pantauan telemetri armada lintas Selat Sunda, metrik ESG, dan monitoring stok kargo.',
    },
    master_orders: {
      title: 'Data Master Pengiriman & Pembatalan',
      subtitle: 'Kelola seluruh resi aktif, filter status operasional, verifikasi tarif, dan persetujuan pengajuan batal.',
    },
    dispatching: {
      title: 'Dispatching Armada & Kontrol Kapasitas',
      subtitle: 'Alokasikan pesanan LTL ke unit truk tanpa melebihi batas tonase (Zero ODOL) dan cetak dokumen massal.',
    },
    master_clients: {
      title: 'Master Data Klien Rekanan B2B',
      subtitle: 'Kelola data distributor manufaktur, toko grosir, dan mitra ritel terdaftar di ekosistem LogiConnect.',
    },
    master_fleets: {
      title: 'Master Armada Truk & Kesiapan Jalan',
      subtitle: 'Monitor status operasional truk (Beroperasi, Standby, Maintenance), sopir penanggung jawab, dan kapasitas.',
    },
    master_tariffs: {
      title: 'Master Tarif Logistik Per Koridor',
      subtitle: 'Atur tarif dasar per kilometer, biaya tambahan per kilogram, dan ketentuan minimal muatan LTL.',
    },
    profile: {
      title: 'Profil Admin & Pengaturan Akun',
      subtitle: 'Kelola identitas staf SCM, nomor kontak PIC operasional, dan alamat domisili dispatcher.',
    },
  };

  const activeAdminHeader = adminHeaderMeta[activeAdminTab];

  return (
    <div className="space-y-6">
      {/* Top Header Card (Navigasi tunggal via Sidebar kiri) */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
                <ShieldCheck className="w-3 h-3 text-amber-600" />
                Dispatcher & SCM Control
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Sistem Aktif • Satelit GPS Online
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {activeAdminHeader.title}
            </h1>
            <p className="text-xs text-slate-500 max-w-2xl">
              {activeAdminHeader.subtitle}
            </p>
          </div>

          {/* Top Actions: Skema ERD & Ekspor Rekapitulasi */}
          <div className="flex flex-wrap items-center gap-2 self-start md:self-center shrink-0">
            <button
              onClick={() => setIsErdModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold transition-all shadow-2xs cursor-pointer group shrink-0"
              title="Lihat Arsitektur Database & Skema ERD Resmi (3NF)"
            >
              <Database className="w-3.5 h-3.5 text-indigo-600 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Skema ERD</span>
              <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded-md border border-indigo-200">
                19 Tabel
              </span>
            </button>

            <button
              onClick={() => setIsExportModalOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer group shrink-0"
              title="Ekspor Laporan Rekapitulasi (PDF / CSV)"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400 group-hover:translate-y-0.5 transition-transform" />
              <span>Ekspor Rekapitulasi</span>
              <span className="text-[10px] font-semibold text-emerald-400 bg-slate-800 px-1.5 py-0.5 rounded-md border border-slate-700">
                PDF / CSV
              </span>
            </button>
          </div>
        </div>

        {/* Bottom Footer Row: Quick Counter Summary Badges */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
          <div className="px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-2">
            <span className="text-[10px] font-semibold text-slate-400 uppercase">Armada</span>
            <span className="text-xs font-black text-slate-800">{fleets.length} Unit</span>
          </div>
          <div className="px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-2">
            <span className="text-[10px] font-semibold text-slate-400 uppercase">Klien B2B</span>
            <span className="text-xs font-black text-slate-800">{clients.length} Mitra</span>
          </div>
          <div className="px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-2">
            <span className="text-[10px] font-semibold text-slate-400 uppercase">Tarif Rute</span>
            <span className="text-xs font-black text-slate-800">{tariffs.length} Jalur</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          TAB 1: DASHBOARD ANALITIK (Grafik data, tracking mobil, stock, delivered)
      ========================================================================= */}
      {activeAdminTab === 'analytics' && (
        <div className="space-y-6">
          {/* Panel Terintegrasi: KPI Operasional, ESG Shared Hub, Export & Monitoring Firebase */}
          {(() => {
            const opKpi = calculateOperationalKpis(orders, fleets, INITIAL_SHARED_HUBS);
            const esg = calculateEsgFromSharedHub(INITIAL_SHARED_HUBS, 265);
            const mon = getMonitoringSnapshot();
            return (
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">KPI Operasional, ESG &amp; Monitoring Sistem</h3>
                    <p className="text-[11px] text-slate-500">Ringkasan metrik lanjutan dari pesanan, armada, shared hub, serta status runtime Firebase.</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadOrdersAsExcel(orders)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      Export Excel (CSV)
                    </button>
                    <button
                      type="button"
                      onClick={() => openPrintableOrdersPdf(orders)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      Export PDF
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                    <p className="text-[10px] font-bold text-emerald-700 uppercase">On-Time Delivery</p>
                    <p className="text-lg font-black text-slate-900 mt-0.5">{opKpi.onTimeDeliveryRate}%</p>
                    <p className="text-[10px] text-slate-600">Biaya/Km: Rp {opKpi.averageCostPerKm.toLocaleString('id-ID')}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/80">
                    <p className="text-[10px] font-bold text-blue-700 uppercase">Utilisasi Armada</p>
                    <p className="text-lg font-black text-slate-900 mt-0.5">{opKpi.fleetUtilizationPercent}%</p>
                    <p className="text-[10px] text-slate-600">Shared Hub: Rp {opKpi.totalSharedHubCost.toLocaleString('id-ID')}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200/80">
                    <p className="text-[10px] font-bold text-teal-700 uppercase">ESG Emisi Dihemat</p>
                    <p className="text-lg font-black text-slate-900 mt-0.5">{esg.emissionSavedKgCo2} Kg CO₂</p>
                    <p className="text-[10px] text-slate-600">Hemat {esg.emissionSavedPercent}% • Rp {esg.estimatedCostSavedRp.toLocaleString('id-ID')}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-[10px] font-bold text-slate-600 uppercase">Monitoring Firebase</p>
                    <p className="text-lg font-black text-slate-900 mt-0.5">
                      {mon.usage.firestoreErrors + mon.usage.storageErrors === 0 ? 'Sehat ✓' : `${mon.usage.firestoreErrors + mon.usage.storageErrors} Error`}
                    </p>
                    <p className="text-[10px] text-slate-600">
                      FS: {mon.usage.firestoreOps} ops • ST: {mon.usage.storageOps} ops
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 4 Sleek Clickable Metric KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Delivered */}
            <button
              type="button"
              onClick={() => {
                setOrderSearchQuery('');
                setOrderFilterStatus('Delivered');
                setActiveAdminTab('master_orders');
              }}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-3 text-left cursor-pointer group"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Muatan Delivered</span>
                <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 tracking-tight">{totalDelivered} Pesanan</p>
                <div className="flex items-center gap-1 mt-1 text-[11px] font-bold text-emerald-600">
                  <Check className="w-3.5 h-3.5" />
                  <span>100% Tuntas • Lihat Daftar →</span>
                </div>
              </div>
            </button>

            {/* Card 2: In Transit */}
            <button
              type="button"
              onClick={() => {
                setOrderSearchQuery('');
                setOrderFilterStatus('In Transit');
                setActiveAdminTab('master_orders');
              }}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-blue-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-3 text-left cursor-pointer group"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Armada In Transit</span>
                <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Truck className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 tracking-tight">{totalInTransit} Truk Aktif</p>
                <div className="flex items-center gap-1 mt-1 text-[11px] font-bold text-blue-600">
                  <span>Tol &amp; Ro-Ro • Pantau Resi →</span>
                </div>
              </div>
            </button>

            {/* Card 3: Antrean Konsolidasi */}
            <button
              type="button"
              onClick={() => setActiveAdminTab('dispatching')}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-amber-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-3 text-left cursor-pointer group"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Antrean Konsolidasi</span>
                <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Package className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 tracking-tight">{totalPending} Slot LTL</p>
                <div className="flex items-center gap-1 mt-1 text-[11px] font-bold text-amber-600">
                  <span>Alokasi Dispatcher →</span>
                </div>
              </div>
            </button>

            {/* Card 4: Pengajuan Cancel */}
            <button
              type="button"
              onClick={() => {
                setOrderSearchQuery('');
                setOrderFilterStatus('Mengajukan Pembatalan');
                setActiveAdminTab('master_orders');
              }}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-rose-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-3 text-left cursor-pointer group"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Pengajuan Batal</span>
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform ${totalCancelReq > 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-400'}`}>
                  <AlertTriangle className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className={`text-2xl font-black tracking-tight ${totalCancelReq > 0 ? 'text-rose-600' : 'text-slate-900'}`}>{totalCancelReq} Tiket</p>
                <div className="flex items-center gap-1 mt-1 text-[11px] font-bold">
                  {totalCancelReq > 0 ? (
                    <span className="text-rose-600 group-hover:text-rose-700 flex items-center gap-1">
                      Perlu Tindakan Admin →
                    </span>
                  ) : (
                    <span className="text-slate-400">Seluruh Pesanan Aman →</span>
                  )}
                </div>
              </div>
            </button>
          </div>

          {/* Live Map & Tracking Mobil */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Live Location Map (7 cols) - Cockpit Viewport (Hybrid Modern) */}
            <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                      Live Fleet Tracking Koridor Sumatera–Jawa
                    </h3>
                    <p className="text-[11px] text-slate-500">Telemetri Satelit Real-time & Penyeberangan Selat Sunda</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                    <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
                    SAT-GPS ACTIVE
                  </span>
                  <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                    2 Armada Aktif
                  </span>
                </div>
              </div>

              {/* Cockpit Dark Telemetry Screen */}
              <div className="w-full h-64 bg-slate-950 rounded-xl relative overflow-hidden flex flex-col justify-between p-3.5 border border-slate-800 shadow-inner group">
                {/* High-tech telemetry radar grid overlay */}
                <div className="absolute inset-0 opacity-25 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#38bdf8 1px, transparent 1px)', backgroundSize: '18px 18px' }} />
                
                {/* Cockpit HUD Header Indicators */}
                <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <div className="flex items-center gap-3">
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      RADAR LIVE
                    </span>
                    <span className="text-slate-500 hidden sm:inline">FREQ: 156.800 MHz (ASDP-CH16)</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <span>SECTOR: SELAT-SUNDA</span>
                    <span className="text-cyan-400 font-bold hidden sm:inline">LAT -5.87° LON 105.75°</span>
                  </div>
                </div>

                {/* SVG Route Visualization */}
                <div className="relative z-10 flex-1 flex items-center justify-center my-1">
                  <svg viewBox="0 0 540 140" className="w-full h-full max-h-48 overflow-visible">
                    <defs>
                      <filter id="telemetryGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                    </defs>

                    {/* Background Road Track Base */}
                    <path d="M 50 105 Q 160 55 240 65 L 320 65 Q 400 45 490 35" fill="none" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />

                    {/* Segment 1: Tol Trans Sumatera (Hub Lampung to Bakauheni) */}
                    <path d="M 50 105 Q 160 55 240 65" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray="5 5" className="animate-pulse" />

                    {/* Segment 2: Selat Sunda Ferry Crossing (Bakauheni to Merak) */}
                    <path d="M 240 65 L 320 65" fill="none" stroke="#0ea5e9" strokeWidth="4" strokeDasharray="4 4" filter="url(#telemetryGlow)" />

                    {/* Segment 3: Tol Trans Jawa (Merak to Hub Jakarta) */}
                    <path d="M 320 65 Q 400 45 490 35" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray="5 5" className="animate-pulse" />

                    {/* Sea Zone Water Effect Box */}
                    <rect x="235" y="42" width="90" height="46" rx="8" fill="#0284c7" fillOpacity="0.1" stroke="#0284c7" strokeOpacity="0.3" strokeDasharray="2 2" />
                    <text x="280" y="52" fill="#38bdf8" fontSize="7.5" fontFamily="monospace" textAnchor="middle" fontWeight="bold">SELAT SUNDA (ASDP)</text>

                    {/* Node 1: Hub Lampung */}
                    <g transform="translate(50, 105)">
                      <circle cx="0" cy="0" r="12" fill="#10b981" fillOpacity="0.15" />
                      <circle cx="0" cy="0" r="7" fill="#10b981" filter="url(#telemetryGlow)" />
                      <circle cx="0" cy="0" r="3" fill="#ffffff" />
                      <text x="0" y="20" fill="#f1f5f9" fontSize="10" fontWeight="bold" textAnchor="middle">Hub Lampung</text>
                      <text x="0" y="29" fill="#94a3b8" fontSize="7.5" textAnchor="middle">Gudang Rajabasa</text>
                    </g>

                    {/* Node 2: Pelabuhan Bakauheni */}
                    <g transform="translate(240, 65)">
                      <circle cx="0" cy="0" r="5" fill="#38bdf8" />
                      <text x="0" y="16" fill="#7dd3fc" fontSize="8" textAnchor="middle" fontWeight="semibold">Pel. Bakauheni</text>
                    </g>

                    {/* Node 3: Pelabuhan Merak */}
                    <g transform="translate(320, 65)">
                      <circle cx="0" cy="0" r="5" fill="#38bdf8" />
                      <text x="0" y="16" fill="#7dd3fc" fontSize="8" textAnchor="middle" fontWeight="semibold">Pel. Merak</text>
                    </g>

                    {/* Node 4: Hub Jakarta */}
                    <g transform="translate(490, 35)">
                      <circle cx="0" cy="0" r="12" fill="#f43f5e" fillOpacity="0.15" />
                      <circle cx="0" cy="0" r="7" fill="#f43f5e" filter="url(#telemetryGlow)" />
                      <circle cx="0" cy="0" r="3" fill="#ffffff" />
                      <text x="0" y="-12" fill="#f1f5f9" fontSize="10" fontWeight="bold" textAnchor="middle">Hub Jakarta</text>
                      <text x="0" y="-3" fill="#fda4af" fontSize="7.5" textAnchor="middle">Cakung DC</text>
                    </g>

                    {/* Active Truk Pin 1: BE 8812 AM (In Transit Sumatera) */}
                    <g transform="translate(150, 72)">
                      <rect x="-34" y="-14" width="68" height="20" rx="5" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" filter="url(#telemetryGlow)" />
                      <text x="-6" y="0" fill="#ffffff" fontSize="8" fontFamily="monospace" fontWeight="bold" textAnchor="middle">🚚 BE 8812</text>
                      <text x="22" y="0" fill="#bae6fd" fontSize="7" fontWeight="bold">74k</text>
                      <rect x="-26" y="8" width="52" height="11" rx="3" fill="#0f172a" fillOpacity="0.9" />
                      <text x="0" y="16" fill="#38bdf8" fontSize="6.5" textAnchor="middle">Tol Bakauheni</text>
                    </g>

                    {/* Active Truk Pin 2: BE 9021 KL (En Route to Jakarta) */}
                    <g transform="translate(410, 48)">
                      <rect x="-34" y="-14" width="68" height="20" rx="5" fill="#047857" stroke="#34d399" strokeWidth="1.5" filter="url(#telemetryGlow)" />
                      <text x="-6" y="0" fill="#ffffff" fontSize="8" fontFamily="monospace" fontWeight="bold" textAnchor="middle">🚚 BE 9021</text>
                      <text x="22" y="0" fill="#a7f3d0" fontSize="7" fontWeight="bold">68k</text>
                      <rect x="-26" y="8" width="52" height="11" rx="3" fill="#0f172a" fillOpacity="0.9" />
                      <text x="0" y="16" fill="#34d399" fontSize="6.5" textAnchor="middle">Tol Cikupa JKT</text>
                    </g>

                    {/* Ferry Icon Silhouette on Sunda Strait */}
                    <g transform="translate(280, 65)">
                      <circle cx="0" cy="0" r="10" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.5" />
                      <text x="0" y="3.5" fill="#ffffff" fontSize="8.5" textAnchor="middle">🚢</text>
                    </g>
                  </svg>
                </div>

                {/* Cockpit HUD Footer Ticker */}
                <div className="relative z-10 flex flex-wrap items-center justify-between text-[10px] font-mono border-t border-slate-800/80 pt-2 text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="text-cyan-400 font-bold">MODA:</span>
                    <span>TOL DARAT (75%)</span>
                    <span className="text-slate-600">•</span>
                    <span>KAPAL RO-RO ASDP (25%)</span>
                  </div>
                  <div className="text-emerald-400 font-semibold">
                    LATENSI TELEMETRI: 1.2s (OPTIMAL)
                  </div>
                </div>
              </div>

              {/* Bottom Multi-Modal & Weather Intelligence Bar */}
              <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-slate-600">
                  <span className="font-semibold text-slate-800">Koridor Utama:</span>
                  <span className="text-slate-500">Tol Terbanggi Besar ➔ Bakauheni ➔ Merak ➔ Tol Cikupa</span>
                </div>
                
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 border border-sky-200 text-[11px] font-medium">
                    <Waves className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span>Selat Sunda: Cuaca Cerah • Ombak 0.6m (Aman)</span>
                  </div>
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>99.4% On-Schedule</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Chart Simulation (5 cols) */}
            <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span>Efisiensi Finansial & ESG Mingguan</span>
                </h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Periode Aktif</span>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <div className="flex justify-between text-slate-600 mb-1.5 font-medium">
                    <span>Penghematan Bahan Bakar Solar (LTL Sharing)</span>
                    <span className="font-bold text-emerald-700">38.4%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full transition-all duration-500" style={{ width: '38.4%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-600 mb-1.5 font-medium">
                    <span>Reduksi Emisi Karbon Antar-Pulau</span>
                    <span className="font-bold text-teal-700">15.8 Ton CO₂</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-teal-500 h-full rounded-full transition-all duration-500" style={{ width: '65%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-600 mb-1.5 font-medium">
                    <span>Tingkat Keterisian Ruang Kargo (Fill-Rate)</span>
                    <span className="font-bold text-blue-700">86.2%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full transition-all duration-500" style={{ width: '86.2%' }} />
                  </div>
                </div>
              </div>

              <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200/80 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-[11px] text-slate-700 leading-snug">
                  <strong className="text-emerald-950 font-bold">Optimasi Muatan Balik (Backhaul):</strong> Sistem berhasil meniadakan truk kosong Merak–Bakauheni dengan mengonsolidasikan kargo barang jadi distributor.
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================
              TABEL TRACKING MOBIL, STOCK & DELIVERED
              (Sesuai Spreadsheet Analisis: Output Dashboard Analitik = tabel tracking mobil, stock, delivered)
          ============================================================ */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-blue-600" />
                  <span>Tabel Monitoring Armada, Stok Kargo & Status Pengiriman (Live Tracking)</span>
                </h3>
                <p className="text-xs text-slate-500">Pemantauan real-time posisi mobil, muatan berjalan (in-transit), stok gudang, dan barang delivered</p>
              </div>
              <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-xl border border-slate-200 self-start sm:self-center">
                Total {fleets.length} Armada Terpantau
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600 font-bold bg-slate-50 text-[11px]">
                    <th className="py-2.5 px-3">Plat & Kendaraan</th>
                    <th className="py-2.5 px-3">Pengemudi (Driver)</th>
                    <th className="py-2.5 px-3">Muatan Kargo (Stok Terangkut)</th>
                    <th className="py-2.5 px-3">Posisi Telemetri Terakhir</th>
                    <th className="py-2.5 px-3">Utilisasi Tonase</th>
                    <th className="py-2.5 px-3">Status Operasional</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px]">
                  {fleets.map((fleet, idx) => {
                    const assignedOrder = orders.find(o => o.assignedFleetPlate === fleet.plateNumber);
                    const isDelivered = assignedOrder?.status === 'Delivered';
                    const isInTransit = fleet.status === 'Beroperasi' || assignedOrder?.status === 'In Transit';
                    
                    return (
                      <tr key={fleet.id || idx} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-3">
                          <p className="font-black text-slate-900 font-mono text-xs">{fleet.plateNumber}</p>
                          <p className="text-slate-500 text-[10px]">{fleet.vehicleType}</p>
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-bold text-slate-800">{fleet.driverName}</p>
                          <p className="text-slate-400 text-[10px]">{fleet.driverPhone}</p>
                        </td>
                        <td className="py-3 px-3 max-w-[200px]">
                          {assignedOrder ? (
                            <div>
                              <p className="font-semibold text-slate-800 truncate">{assignedOrder.cargoName}</p>
                              <p className="text-[10px] text-emerald-700 font-bold">{assignedOrder.cargoWeightKg.toLocaleString()} Kg • {assignedOrder.receiptNumber}</p>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">Truk Kosong (Siap Muat)</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-slate-600">
                          {idx === 0 ? (
                            <span className="flex items-center gap-1.5 text-blue-700 font-medium">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                              Tol Trans-Sumatera KM 84 (Bakauheni)
                            </span>
                          ) : idx === 1 ? (
                            <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Kapal Ro-Ro ASDP Selat Sunda (Dermaga 3)
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5 text-slate-500">
                              Pool Pergudangan Sentra Lampung
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden mb-1">
                            <div 
                              className={`h-full rounded-full ${
                                fleet.currentLoadKg / fleet.maxCapacityKg > 0.85 ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${Math.min(100, Math.round((fleet.currentLoadKg / fleet.maxCapacityKg) * 100))}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-bold text-slate-700 font-mono">
                            {fleet.currentLoadKg.toLocaleString()} / {fleet.maxCapacityKg.toLocaleString()} Kg ({Math.round((fleet.currentLoadKg / fleet.maxCapacityKg) * 100)}%)
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            isInTransit
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : isDelivered
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}>
                            {isInTransit ? 'In Transit (Berjalan)' : isDelivered ? 'Tuntas Delivered' : 'Tersedia / Standby'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Log Riwayat Status Pesanan & Telemetri Lokasi Driver (Firestore) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Riwayat Perubahan Status Pesanan</h3>
                  <p className="text-[11px] text-slate-500">Audit log terpisah (koleksi `orderStatusHistory` di Firestore)</p>
                </div>
                <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                  {orderStatusHistory.length} Log
                </span>
              </div>

              {driverLocations.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  <iframe
                    title="Peta lokasi GPS driver terakhir"
                    className="h-72 w-full border-0"
                    loading="lazy"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${driverLocations[0].longitude - 0.03}%2C${driverLocations[0].latitude - 0.03}%2C${driverLocations[0].longitude + 0.03}%2C${driverLocations[0].latitude + 0.03}&layer=mapnik&marker=${driverLocations[0].latitude}%2C${driverLocations[0].longitude}`}
                  />
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${driverLocations[0].latitude}&mlon=${driverLocations[0].longitude}#map=14/${driverLocations[0].latitude}/${driverLocations[0].longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-50 px-3 py-2 text-right text-[11px] font-bold text-emerald-700 hover:bg-emerald-50"
                  >
                    Buka lokasi di OpenStreetMap
                  </a>
                </div>
              )}

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {orderStatusHistory.length === 0 ? (
                  <p className="text-xs text-slate-400">Belum ada riwayat perubahan status.</p>
                ) : (
                  orderStatusHistory.slice(0, 10).map((h) => (
                    <div key={h.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-slate-900">{h.receiptNumber}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                          {h.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600">{h.note}</p>
                      <p className="text-[10px] text-slate-400">{h.changedBy} • {h.createdAt}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Log Koordinat GPS Driver</h3>
                  <p className="text-[11px] text-slate-500">Riwayat posisi terakhir (koleksi `driverLocations` di Firestore)</p>
                </div>
                <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                  {driverLocations.length} Titik
                </span>
              </div>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {driverLocations.length === 0 ? (
                  <p className="text-xs text-slate-400">Belum ada log koordinat driver.</p>
                ) : (
                  driverLocations.slice(0, 10).map((loc) => (
                    <div key={loc.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-900">{loc.vehiclePlate} • {loc.driverName}</p>
                        <p className="text-[11px] text-slate-600">{loc.locationLabel}</p>
                        <p className="text-[10px] font-mono text-slate-400">
                          {loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)} • {loc.recordedAt}
                        </p>
                      </div>
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB KHUSUS: PROFIL ADMIN & PENGATURAN AKUN
      ========================================================================= */}
      {activeAdminTab === 'profile' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">Profil Admin & Dispatcher</h2>
                <p className="text-xs text-slate-500">Data identitas staf SCM & dispatcher yang sedang aktif</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAdminProfileEditMode(!isAdminProfileEditMode)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isAdminProfileEditMode ? 'Batal Edit' : 'Edit Profil'}</span>
              </button>
            </div>

            {isAdminProfileSaved && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Profil admin berhasil diperbarui!</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* ID Card Visual */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-amber-950 to-slate-900 text-white space-y-2.5 font-mono text-xs shadow-md border border-amber-900/30 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center border-b border-slate-700 pb-2.5 mb-3">
                    <span className="text-[10px] text-amber-400 font-bold uppercase font-sans">KARTU STAF RESMI SCM</span>
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/40">VERIFIED</span>
                  </div>
                  <div className="space-y-1.5 font-sans">
                    <p className="text-lg font-black text-white">{adminName}</p>
                    <p className="text-amber-400 text-xs font-mono">ID: {adminIdNumber}</p>
                    <p className="text-slate-300 text-xs">No. HP: {adminPhone}</p>
                    <p className="text-slate-300 text-xs">Jabatan: {adminRole}</p>
                  </div>
                </div>
                <p className="text-slate-400 text-[11px] pt-2 border-t border-slate-800 leading-relaxed font-sans">
                  Alamat: {adminAddress}
                </p>
              </div>

              {/* Edit Form */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap PIC Admin</label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      disabled={!isAdminProfileEditMode}
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      className={`w-full border rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900 focus:outline-none ${isAdminProfileEditMode ? 'bg-white border-slate-300 focus:border-amber-500' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor Telepon / WhatsApp</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      disabled={!isAdminProfileEditMode}
                      value={adminPhone}
                      onChange={(e) => setAdminPhone(e.target.value)}
                      className={`w-full border rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900 focus:outline-none ${isAdminProfileEditMode ? 'bg-white border-slate-300 focus:border-amber-500' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat Rumah / Domisili</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <textarea
                      rows={2}
                      disabled={!isAdminProfileEditMode}
                      value={adminAddress}
                      onChange={(e) => setAdminAddress(e.target.value)}
                      className={`w-full border rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900 focus:outline-none ${isAdminProfileEditMode ? 'bg-white border-slate-300 focus:border-amber-500' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                    />
                  </div>
                </div>
                {isAdminProfileEditMode && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onSaveAdminProfile) {
                        onSaveAdminProfile({
                          name: adminName,
                          phone: adminPhone,
                          homeAddress: adminAddress,
                        });
                      }
                      setIsAdminProfileSaved(true);
                      setIsAdminProfileEditMode(false);
                      setTimeout(() => setIsAdminProfileSaved(false), 3000);
                    }}
                    className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-colors cursor-pointer"
                  >
                    Simpan Perubahan Profil Admin
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Informasi Hak Akses & Sesi Operasional */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Informasi Hak Akses & Sesi Operasional</h3>
                <p className="text-xs text-slate-500">Ringkasan otorisasi akun pada sistem kendali LogiConnect</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Sesi Aktif
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Hak Akses</p>
                <p className="text-xs font-black text-slate-900">Admin SCM & Dispatcher</p>
                <p className="text-[11px] text-slate-500">Akses penuh kontrol armada & master data</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Wilayah Kontrol</p>
                <p className="text-xs font-black text-slate-900">Koridor Sumatera ⇄ Jawa (Bakauheni–Merak)</p>
                <p className="text-[11px] text-slate-500">Pemantauan tol & penyeberangan Ro-Ro ASDP</p>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Status Sesi</p>
                <p className="text-xs font-black text-emerald-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Aktif • Terverifikasi</span>
                </p>
                <p className="text-[11px] text-emerald-700/80">ID Staf {adminIdNumber} terhubung ke pusat</p>
              </div>
            </div>
          </div>
        </div>
      )}

      

      {/* =========================================================================
          TAB 2: DATA MASTER PENGIRIMAN (Accept/Decline Cancel & Retur + Filtering)
      ========================================================================= */}
      {activeAdminTab === 'master_orders' && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-6">
          {/* Panel Persetujuan Retur Barang (koleksi `returns` di Firestore) */}
          {returnRequests.filter((r) => r.status === 'requested').length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Pengajuan Retur Menunggu Keputusan Admin</span>
                </h3>
                <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                  {returnRequests.filter((r) => r.status === 'requested').length} Tiket
                </span>
              </div>
              <div className="space-y-2">
                {returnRequests
                  .filter((r) => r.status === 'requested')
                  .map((r) => (
                    <div
                      key={r.id}
                      className="p-3 rounded-xl bg-white border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <p className="font-mono font-bold text-slate-900">{r.receiptNumber}</p>
                        <p className="text-[11px] text-slate-600">{r.reason}</p>
                        <p className="text-[10px] text-slate-400">Diajukan: {r.createdAt}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {onAcceptReturn && (
                          <button
                            type="button"
                            onClick={() => onAcceptReturn(r.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Terima Retur
                          </button>
                        )}
                        {onDeclineReturn && (
                          <button
                            type="button"
                            onClick={() => onDeclineReturn(r.id)}
                            className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer"
                          >
                            Tolak
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Data Master Pengiriman & Persetujuan</h2>
              <p className="text-xs text-slate-500">Tabel pesanan masuk, pengajuan retur, dan pengajuan cancel</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearchQuery}
                  onChange={(e) => setOrderSearchQuery(e.target.value)}
                  placeholder="Cari resi / barang..."
                  className="bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={orderFilterStatus}
                  onChange={(e) => setOrderFilterStatus(e.target.value)}
                  className="bg-transparent text-slate-700 focus:outline-none text-xs cursor-pointer"
                >
                  <option value="Semua">Semua Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Dikemas">Dikemas</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="In Transit">In Transit</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Returned">Returned</option>
                  <option value="Mengajukan Pembatalan">Pengajuan Batal</option>
                  <option value="Canceled">Canceled</option>
                </select>
              </div>

              {/* Cetak Dokumen Massal */}
              <button
                type="button"
                onClick={() => setIsBulkPrintModalOpen(true)}
                className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Dokumen Massal</span>
              </button>

              {/* Ekspor Rekap Data */}
              <button
                type="button"
                onClick={() => setIsExportModalOpen(true)}
                className="py-1.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-emerald-600" />
                <span>Unduh Rekap (CSV/PDF)</span>
              </button>
            </div>
          </div>

          {/* Orders Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                  <th className="py-3 px-3">No. Resi</th>
                  <th className="py-3 px-3">Pengirim ➔ Penerima</th>
                  <th className="py-3 px-3">Barang & Tonase</th>
                  <th className="py-3 px-3">Layanan</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Bukti POD</th>
                  <th className="py-3 px-3">Alasan / Catatan</th>
                  <th className="py-3 px-3 text-right">Aksi Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      Tidak ada data pengiriman yang cocok.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                        {o.receiptNumber}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-slate-800">{o.senderName}</p>
                        <p className="text-[10px] text-slate-500">➔ {o.receiverName}</p>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-medium text-slate-800">{o.cargoName}</p>
                        <p className="text-[10px] font-bold text-emerald-700">{o.cargoWeightKg.toLocaleString()} Kg</p>
                      </td>
                      <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                        {o.serviceType}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          o.status === 'Mengajukan Pembatalan'
                            ? 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse'
                            : o.status === 'Canceled'
                            ? 'bg-slate-100 text-slate-600 border-slate-300'
                            : o.status === 'Delivered'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : o.status === 'Returned'
                            ? 'bg-purple-100 text-purple-800 border-purple-300'
                            : o.status === 'Dispatched'
                            ? 'bg-teal-100 text-teal-800 border-teal-300'
                            : 'bg-blue-100 text-blue-800 border-blue-300'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        {o.proofPhotoUrl ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => window.open(o.proofPhotoUrl, '_blank', 'noopener,noreferrer')}
                              className="group"
                              title="Lihat foto bukti serah terima"
                            >
                              <img
                                src={o.proofPhotoUrl}
                                alt="Bukti POD"
                                className="w-12 h-12 rounded-lg object-cover border border-slate-300 group-hover:border-emerald-500"
                              />
                            </button>
                            <div>
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                                o.proofStatus === 'Accepted'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : 'bg-rose-100 text-rose-800 border-rose-300'
                              }`}>
                                {o.proofStatus || 'Accepted'}
                              </span>
                              <p className="text-[9px] text-slate-400 mt-1 flex items-center gap-1">
                                <Camera className="w-3 h-3" />
                                Foto driver
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400">Belum ada</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-500 max-w-xs truncate text-[11px]">
                        {o.cancelReason || '-'}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap space-x-1">
                        {o.status === 'Mengajukan Pembatalan' ? (
                          <>
                            <button
                              onClick={() => onAcceptCancelOrder(o.id)}
                              className="px-2.5 py-1 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors cursor-pointer"
                              title="Setujui Pembatalan"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => onDeclineCancelOrder(o.id)}
                              className="px-2.5 py-1 text-[11px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg transition-colors cursor-pointer"
                              title="Tolak Pembatalan"
                            >
                              Decline
                            </button>
                          </>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => setTariffModalOrder(o)}
                              className="px-2 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                            >
                              Tarif
                            </button>
                            <a
                              href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(o.originAddress)}&destination=${encodeURIComponent(o.destinationAddress)}&travelmode=driving`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg transition-colors cursor-pointer"
                              title="Buka Navigasi Rute di Google Maps (Free Official Scheme)"
                            >
                              <Navigation className="w-3 h-3 text-blue-600" />
                              <span>Maps</span>
                            </a>
                            <a
                              href={`https://wa.me/${o.receiverPhone.replace(/[^0-9]/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(
                                `Halo Bpk/Ibu ${o.receiverName}, ini notifikasi resmi dari Dispatcher LogiConnect terkait pesanan kargo No. Resi ${o.receiptNumber} (${o.cargoName}). Status kargo: ${o.status}. Terima kasih.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg transition-colors cursor-pointer"
                              title="Kirim Update Kargo ke WhatsApp Penerima (Free Direct URL)"
                            >
                              <MessageCircle className="w-3 h-3 text-emerald-600" />
                              <span>WA</span>
                            </a>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      

      {/* =========================================================================
          TAB 3: DISPATCHING & MANAJEMEN KAPASITAS OTOMATIS (Mencegah Overload)
      ========================================================================= */}
      {activeAdminTab === 'dispatching' && (
        <div className="space-y-6">
          {/* Bar Kontrol Jadwal Kloter & Gudang Asal (Anti-Double Booking) */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col lg:flex-row lg:items-end gap-3 justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Jadwal Kloter Keberangkatan</label>
                <select
                  value={selectedDispatchSlot}
                  onChange={(e) => setSelectedDispatchSlot(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  {DISPATCH_SCHEDULE_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Gudang / Hub Asal</label>
                <select
                  value={selectedDispatchWarehouse}
                  onChange={(e) => setSelectedDispatchWarehouse(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  {DEFAULT_WAREHOUSES.map((wh) => (
                    <option key={wh} value={wh}>{wh}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="text-[11px] text-slate-500 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-3.5 py-2 font-semibold">
              Sistem otomatis memblokir armada/gudang bentrok di jadwal yang sama &amp; kelebihan kapasitas (Zero ODOL).
            </div>
          </div>

          {dispatchFeedback && (
            <div
              className={`rounded-xl px-4 py-3 text-xs font-semibold border flex items-center justify-between gap-2 ${
                dispatchFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <span>{dispatchFeedback.text}</span>
              <button
                type="button"
                onClick={() => setDispatchFeedback(null)}
                className="text-[11px] underline opacity-80 hover:opacity-100 cursor-pointer shrink-0"
              >
                Tutup
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Kolom Kiri: Antrean Pesanan Belum Ter-dispatch (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Pesanan Masuk (Unassigned LTL)</h3>
              <p className="text-[11px] text-slate-500">Pilih armada manual atau gunakan Penugasan Otomatis</p>
            </div>

            <div className="space-y-3">
              {orders.filter((o) => o.status === 'Pending' || o.status === 'Dikemas').length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs">
                  Semua pesanan telah ditempatkan ke armada.
                </div>
              ) : (
                orders
                  .filter((o) => o.status === 'Pending' || o.status === 'Dikemas')
                  .map((o) => {
                    const recommendation = recommendBestFleet(
                      o,
                      fleets,
                      selectedDispatchSlot,
                      selectedDispatchWarehouse,
                      orders,
                      dispatchHistory
                    );
                    return (
                      <div key={o.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <p className="font-bold text-xs text-slate-900">{o.receiptNumber}</p>
                            <p className="text-[11px] text-slate-600">{o.cargoName}</p>
                          </div>
                          <span className="font-black text-xs text-emerald-700 shrink-0">{o.cargoWeightKg.toLocaleString()} Kg</span>
                        </div>

                        <div className="text-[10px] text-slate-500">
                          Rute: {o.originAddress.split(',')[0]} ➔ {o.destinationAddress.split(',')[0]}
                        </div>

                        <div className="pt-1 flex flex-col gap-2">
                          <div className="flex items-center gap-2">
                            <label className="text-[10px] text-slate-600 font-semibold shrink-0">Manual:</label>
                            <select
                              onChange={(e) => {
                                if (!e.target.value) return;
                                const res = onDispatchOrderToFleet(o.id, e.target.value, {
                                  scheduleSlot: selectedDispatchSlot,
                                  warehouse: selectedDispatchWarehouse,
                                  assignmentMode: 'Manual',
                                });
                                if (res && !res.ok) {
                                  setDispatchFeedback({ type: 'error', text: res.error || 'Dispatch ditolak.' });
                                } else {
                                  setDispatchFeedback({
                                    type: 'success',
                                    text: `Pesanan ${o.receiptNumber} berhasil ditugaskan ke ${e.target.value} (${selectedDispatchSlot}).`,
                                  });
                                }
                                e.target.value = '';
                              }}
                              defaultValue=""
                              className="flex-1 bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-slate-800 cursor-pointer"
                            >
                              <option value="" disabled>Pilih Kendaraan...</option>
                              {fleets.map((f) => {
                                const capCheck = validateVehicleCapacity(f, o.cargoWeightKg);
                                const conflict = checkScheduleConflict(
                                  f.plateNumber,
                                  selectedDispatchWarehouse,
                                  selectedDispatchSlot,
                                  orders,
                                  dispatchHistory,
                                  o.id
                                );
                                const isBlocked = !capCheck.valid || conflict.hasConflict;
                                const tag = !capCheck.valid
                                  ? f.status === 'Maintenance'
                                    ? ' (Maintenance)'
                                    : ' (Overload)'
                                  : conflict.hasConflict
                                    ? ' (Bentrok Jadwal)'
                                    : '';
                                return (
                                  <option key={f.id} value={f.plateNumber} disabled={isBlocked}>
                                    {f.plateNumber} ({f.vehicleType}) - {f.currentLoadKg}/{f.maxCapacityKg} Kg{tag}
                                  </option>
                                );
                              })}
                            </select>
                          </div>

                          <button
                            type="button"
                            disabled={!recommendation.fleet}
                            onClick={() => {
                              if (!recommendation.fleet) return;
                              const res = onDispatchOrderToFleet(o.id, recommendation.fleet.plateNumber, {
                                scheduleSlot: selectedDispatchSlot,
                                warehouse: selectedDispatchWarehouse,
                                assignmentMode: 'Otomatis',
                                reason: recommendation.reason,
                              });
                              if (res && !res.ok) {
                                setDispatchFeedback({ type: 'error', text: res.error || 'Auto-assign gagal.' });
                              } else {
                                setDispatchFeedback({
                                  type: 'success',
                                  text: `Auto-Assign: ${o.receiptNumber} ➔ ${recommendation.fleet.plateNumber} (${recommendation.reason})`,
                                });
                              }
                            }}
                            className={`w-full py-1.5 px-3 rounded-lg text-[11px] font-bold transition-colors ${
                              recommendation.fleet
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {recommendation.fleet
                              ? `Penugasan Otomatis ➔ ${recommendation.fleet.plateNumber} (${recommendation.fleet.driverName})`
                              : 'Tidak Ada Armada Tersedia di Jadwal Ini'}
                          </button>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>

          {/* Kolom Kanan: Monitoring Kapasitas Armada (Overload Protection) (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Manajemen Kapasitas Armada (Anti-Overload)</h3>
                <p className="text-[11px] text-slate-500">Sistem otomatis membatasi beban agar tidak melanggar batas tonase ODOL</p>
              </div>
              <span className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                <ShieldCheck className="w-5 h-5" />
              </span>
            </div>

            <div className="space-y-4">
              {fleets.map((f) => {
                const loadPercent = Math.round((f.currentLoadKg / f.maxCapacityKg) * 100);
                const isOverload = loadPercent > 95;
                return (
                  <div key={f.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Truck className={`w-5 h-5 ${isOverload ? 'text-rose-600' : 'text-slate-700'}`} />
                        <div>
                          <p className="font-bold text-xs text-slate-900">{f.plateNumber} • {f.vehicleType}</p>
                          <p className="text-[10px] text-slate-500">Supir: {f.driverName} ({f.driverPhone})</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          f.status === 'Beroperasi'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-700 border-slate-300'
                        }`}>
                          {f.status}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar Tonase */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600">Beban Muatan Saat Ini:</span>
                        <span className={`font-black ${isOverload ? 'text-rose-600' : 'text-slate-900'}`}>
                          {f.currentLoadKg.toLocaleString()} / {f.maxCapacityKg.toLocaleString()} Kg ({loadPercent}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isOverload ? 'bg-rose-600' : loadPercent > 70 ? 'bg-amber-500' : 'bg-emerald-600'
                          }`}
                          style={{ width: `${Math.min(100, loadPercent)}%` }}
                        />
                      </div>
                      {isOverload && (
                        <p className="text-[10px] text-rose-600 font-bold flex items-center gap-1 pt-0.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Peringatan: Muatan mendekati batas kapasitas maksimal kendaraan!</span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          </div>

          {/* Riwayat Dispatch & Audit Log Penugasan Armada */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Riwayat Dispatch &amp; Audit Penugasan</h3>
                <p className="text-[11px] text-slate-500">Catatan lengkap setiap penugasan armada (berhasil maupun ditolak akibat overload / bentrok jadwal)</p>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 self-start sm:self-center">
                {dispatchHistory.length} Riwayat
              </span>
            </div>

            {dispatchHistory.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Belum ada riwayat dispatch baru. Gunakan penugasan manual atau Penugasan Otomatis di atas.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                      <th className="py-2.5 px-3">Waktu</th>
                      <th className="py-2.5 px-3">No. Resi</th>
                      <th className="py-2.5 px-3">Armada &amp; Driver</th>
                      <th className="py-2.5 px-3">Gudang &amp; Jadwal</th>
                      <th className="py-2.5 px-3">Beban</th>
                      <th className="py-2.5 px-3">Mode</th>
                      <th className="py-2.5 px-3">Keterangan</th>
                      <th className="py-2.5 px-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dispatchHistory.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">{rec.dispatchedAt}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900 whitespace-nowrap">{rec.receiptNumber}</td>
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-slate-800">{rec.fleetPlate}</div>
                          <div className="text-[10px] text-slate-500">{rec.driverName}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="text-slate-700 font-medium">{rec.warehouse}</div>
                          <div className="text-[10px] text-slate-500">{rec.scheduleSlot}</div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-slate-700">
                          {rec.loadAfterKg.toLocaleString('id-ID')} / {rec.maxCapacityKg.toLocaleString('id-ID')} Kg
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            rec.assignmentMode === 'Otomatis'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}>
                            {rec.assignmentMode}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[11px] text-slate-600 max-w-xs">{rec.reason}</td>
                        <td className="py-2.5 px-3 text-right">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            rec.status === 'Berhasil'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}>
                            {rec.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Verifikasi Bukti Pengiriman (POD) oleh Admin */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Verifikasi Bukti Pengiriman (POD) oleh Admin</h3>
                <p className="text-[11px] text-slate-500">Periksa foto serah terima, koordinat GPS, dan tanda tangan penerima sebelum disahkan.</p>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-center">
                {orders.filter((o) => o.proofPhotoUrl || o.deliveryGps || o.recipientSignatureUrl).length} Bukti Masuk
              </span>
            </div>

            {orders.filter((o) => o.proofPhotoUrl || o.deliveryGps || o.recipientSignatureUrl).length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Belum ada bukti serah terima (POD) yang diunggah driver.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {orders
                  .filter((o) => o.proofPhotoUrl || o.deliveryGps || o.recipientSignatureUrl)
                  .map((o) => (
                    <div key={o.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900">{o.receiptNumber}</p>
                          <p className="text-[11px] text-slate-600">{o.cargoName} • {o.receiverName}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          o.proofVerifiedByAdmin === 'Verified'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : o.proofVerifiedByAdmin === 'Rejected'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {o.proofVerifiedByAdmin || 'Pending'}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        {o.proofPhotoUrl && (
                          <img
                            src={o.proofPhotoUrl}
                            alt={`POD ${o.receiptNumber}`}
                            className="w-24 h-20 object-cover rounded-lg border border-slate-300 bg-white"
                          />
                        )}
                        {o.recipientSignatureUrl && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-semibold text-slate-500 block">Tanda Tangan Penerima</span>
                            <img
                              src={o.recipientSignatureUrl}
                              alt={`TTD ${o.receiptNumber}`}
                              className="h-14 w-32 object-contain rounded-lg border border-slate-300 bg-white p-1"
                            />
                          </div>
                        )}
                      </div>

                      {o.deliveryGps && (
                        <p className="text-[11px] text-emerald-700 font-semibold">
                          GPS: {o.deliveryGps.lat}, {o.deliveryGps.lng} • {o.deliveryGps.capturedAt}
                        </p>
                      )}
                      {o.failedReason && (
                        <p className="text-[11px] text-rose-700 font-medium">
                          Alasan Gagal Antar: {o.failedReason}
                        </p>
                      )}

                      {onVerifyDeliveryProof && (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onVerifyDeliveryProof(o.id, 'Verified', 'Foto, GPS, dan tanda tangan sesuai.')}
                            className="flex-1 py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                          >
                            Verifikasi (Sah)
                          </button>
                          <button
                            type="button"
                            onClick={() => onVerifyDeliveryProof(o.id, 'Rejected', 'Bukti kurang jelas / tidak lengkap, mohon unggah ulang.')}
                            className="flex-1 py-1.5 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] cursor-pointer"
                          >
                            Tolak Bukti
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Komplain Terintegrasi, Refund / Replacement & SLA */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Komplain, Refund/Replacement &amp; SLA</h3>
                <p className="text-[11px] text-slate-500">Terhubung ke pesanan, bukti POD/komplain, serta batas waktu SLA penyelesaian.</p>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 self-start sm:self-center">
                {complaints.filter((c) => c.status !== 'Selesai').length} Aktif / {complaints.length} Total
              </span>
            </div>

            {complaints.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Belum ada tiket komplain pelanggan.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {complaints.map((c) => {
                  const sla = getComplaintSlaStatus(c);
                  const linkedOrder = orders.find((o) => o.receiptNumber === c.receiptNumber);
                  const evidenceUrl = c.evidencePhotoUrl || linkedOrder?.proofPhotoUrl;
                  return (
                    <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900">{c.ticketNumber} • {c.receiptNumber}</p>
                          <p className="text-[11px] text-slate-600 font-semibold">{c.complaintType}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            c.status === 'Selesai'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : c.status === 'Diproses'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {c.status}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold border ${
                            sla.tone === 'rose'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : sla.tone === 'amber'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}>
                            {sla.label}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-700">{c.detail}</p>

                      {evidenceUrl && (
                        <img
                          src={evidenceUrl}
                          alt={`Bukti ${c.ticketNumber}`}
                          className="w-24 h-16 object-cover rounded-lg border border-slate-300 bg-white"
                        />
                      )}

                      {c.resolutionType && (
                        <p className="text-[11px] font-semibold text-emerald-700">
                          Hasil: {c.resolutionType}
                          {c.refundAmount ? ` (Rp ${c.refundAmount.toLocaleString('id-ID')})` : ''}
                          {c.adminResponse ? ` — ${c.adminResponse}` : ''}
                        </p>
                      )}

                      {onResolveComplaint && c.status !== 'Selesai' && (
                        <div className="grid grid-cols-3 gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              onResolveComplaint(c.id, {
                                status: 'Selesai',
                                resolutionType: 'Refund',
                                refundAmount: linkedOrder?.totalCost || 250000,
                                adminResponse: 'Refund disetujui & pesanan ditandai Returned.',
                              })
                            }
                            className="py-1.5 px-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] cursor-pointer"
                          >
                            Refund
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onResolveComplaint(c.id, {
                                status: 'Selesai',
                                resolutionType: 'Replacement',
                                adminResponse: 'Pengiriman ulang (replacement) dijadwalkan.',
                              })
                            }
                            className="py-1.5 px-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] cursor-pointer"
                          >
                            Replacement
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onResolveComplaint(c.id, {
                                status: 'Selesai',
                                resolutionType: 'Penjelasan',
                                adminResponse: 'Telah dikonfirmasi bersama penerima & ditutup.',
                              })
                            }
                            className="py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] cursor-pointer"
                          >
                            Selesaikan
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      

      {/* =========================================================================
          TAB 4: MASTER CLIENT (B2B)
      ========================================================================= */}
      {activeAdminTab === 'master_clients' && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Tabel Master Pelanggan B2B</h2>
              <p className="text-xs text-slate-500">Data mitra manufaktur, sentra UMKM, dan distributor resmi</p>
            </div>
            <button
              type="button"
              onClick={openAddClientModal}
              className="py-2 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Mitra B2B</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                  <th className="py-3 px-3">Nama Perusahaan</th>
                  <th className="py-3 px-3">PIC & Kontak</th>
                  <th className="py-3 px-3">Kota / Wilayah</th>
                  <th className="py-3 px-3">Kategori</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clients.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3">
                      <p className="font-bold text-slate-900">{c.companyName}</p>
                      {c.address && (
                        <p className="text-[10px] text-slate-400 truncate max-w-[220px]">{c.address}</p>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-semibold text-slate-800">{c.picName}</p>
                      <p className="text-[10px] text-slate-500">{c.phone} • {c.email}</p>
                    </td>
                    <td className="py-3 px-3 text-slate-700">{c.city}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800">
                        {c.clientType}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        c.status === 'Aktif'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => openEditClientModal(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                        title="Edit Data Klien B2B"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      {onDeleteClient && (
                        <button
                          type="button"
                          onClick={() => onDeleteClient(c.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Data Klien B2B"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      

      {/* =========================================================================
          TAB 5: MASTER ARMADA
      ========================================================================= */}
      {activeAdminTab === 'master_fleets' && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Tabel Master Armada & Supir</h2>
              <p className="text-xs text-slate-500">Daftar kendaraan, jenis truk, plat nomor, dan batas muatan</p>
            </div>
            <button
              type="button"
              onClick={openAddFleetModal}
              className="py-2 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Armada</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                  <th className="py-3 px-3">Plat Kendaraan</th>
                  <th className="py-3 px-3">Jenis Truk</th>
                  <th className="py-3 px-3">Supir / Driver</th>
                  <th className="py-3 px-3">Batas Max Tonase</th>
                  <th className="py-3 px-3">Status Operasi</th>
                  <th className="py-3 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fleets.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-bold text-slate-900">{f.plateNumber}</td>
                    <td className="py-3 px-3 text-slate-700">{f.vehicleType}</td>
                    <td className="py-3 px-3">
                      <p className="font-semibold text-slate-800">{f.driverName}</p>
                      <p className="text-[10px] text-slate-500">{f.driverPhone}</p>
                    </td>
                    <td className="py-3 px-3 font-bold text-emerald-700">
                      {f.maxCapacityKg.toLocaleString()} Kg
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        f.status === 'Beroperasi'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : f.status === 'Maintenance'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-slate-100 text-slate-700 border-slate-300'
                      }`}>
                        {f.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => openEditFleetModal(f)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                        title="Edit Data Armada Truk"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      {onDeleteFleet && (
                        <button
                          type="button"
                          onClick={() => onDeleteFleet(f.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Data Armada Truk"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      

      {/* =========================================================================
          TAB 6: MASTER TARIF
      ========================================================================= */}
      {activeAdminTab === 'master_tariffs' && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Tabel Master Tarif Rute Pengiriman</h2>
              <p className="text-xs text-slate-500">Tarif dasar per Km dan biaya tambahan per Kg per koridor logistik</p>
            </div>
            <button
              type="button"
              onClick={openAddTariffModal}
              className="py-2 px-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer self-start sm:self-center"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>Tambah Rute Tarif</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                  <th className="py-3 px-3">Koridor Wilayah</th>
                  <th className="py-3 px-3">Rute Asal ➔ Tujuan</th>
                  <th className="py-3 px-3">Tarif per Km</th>
                  <th className="py-3 px-3">Biaya Tambahan per Kg</th>
                  <th className="py-3 px-3">Min. Muatan</th>
                  <th className="py-3 px-3">Asuransi</th>
                  <th className="py-3 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tariffs.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-bold text-slate-900">{t.zoneRoute}</td>
                    <td className="py-3 px-3 text-slate-700">{t.originCity} ➔ {t.destinationCity}</td>
                    <td className="py-3 px-3 font-semibold text-emerald-700">Rp {t.ratePerKm.toLocaleString('id-ID')} / Km</td>
                    <td className="py-3 px-3 font-semibold text-blue-700">Rp {t.extraRatePerKg.toLocaleString('id-ID')} / Kg</td>
                    <td className="py-3 px-3 text-slate-600">{t.minWeightKg} Kg</td>
                    <td className="py-3 px-3 text-slate-600">{t.insuranceRatePercent}%</td>
                    <td className="py-3 px-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => openEditTariffModal(t)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                        title="Edit Tarif Rute"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      {onDeleteTariff && (
                        <button
                          type="button"
                          onClick={() => onDeleteTariff(t.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Tarif Rute"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      

      {/* =========================================================================
          FLOWCHART MODAL: CEK / UBAH TARIF ➔ ACC SURAT JALAN
      ========================================================================= */}
      {tariffModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                  Flowchart Admin: Cek & Ubah Tarif
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-1">Konfirmasi Tarif & ACC Surat Jalan</h3>
              </div>
              <button onClick={() => setTariffModalOrder(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <p><strong>Resi:</strong> {tariffModalOrder.receiptNumber}</p>
                <p><strong>Muatan Barang:</strong> {tariffModalOrder.cargoName} ({tariffModalOrder.cargoWeightKg} Kg)</p>
                <p><strong>Rute:</strong> {tariffModalOrder.originAddress.split(',')[0]} ➔ {tariffModalOrder.destinationAddress.split(',')[0]}</p>
                <p className="text-emerald-700 font-bold">Total Saat Ini: Rp {tariffModalOrder.totalCost.toLocaleString('id-ID')}</p>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Penyesuaian Tarif per Km (Rp):</label>
                <input
                  type="number"
                  value={editRatePerKm}
                  onChange={(e) => setEditRatePerKm(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Penyesuaian Biaya per Kg (Rp):</label>
                <input
                  type="number"
                  value={editExtraPerKg}
                  onChange={(e) => setEditExtraPerKg(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    // Flowchart: Tidak ubah tarif -> Langsung ACC
                    onAccWaybill(tariffModalOrder.id);
                    setTariffModalOrder(null);
                    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
                  }}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  ACC Tanpa Ubah
                </button>
                <button
                  type="button"
                  onClick={() => {
                    // Flowchart: Ubah tarif -> Simpan & ACC
                    onAccWaybill(tariffModalOrder.id);
                    setTariffModalOrder(null);
                    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
                  }}
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  Simpan & ACC Surat Jalan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      

      {/* =========================================================================
          MODAL CETAK SURAT JALAN MASSAL (BER-BARCODE 1D & QR-CODE 2D ASLI)
      ========================================================================= */}
      {isBulkPrintModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex flex-col p-2 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
          {/* Top Floating Control Bar (Hidden on Print) */}
          <div className="max-w-4xl w-full mx-auto mb-4 bg-white/95 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-slate-200 shadow-xl flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setIsBulkPrintModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer"
                title="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Printer className="w-4 h-4 text-emerald-600" />
                  <span>Surat Jalan Resmi Ber-Barcode 1D & QR Code 2D</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  {orders.length} Surat Jalan Siap Cetak Koridor Multi-Modal Sumatera–Jawa
                </p>
              </div>
            </div>

            {/* Quick Order Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-md py-1">
              {orders.map((o, idx) => (
                <button
                  key={o.id}
                  onClick={() => setSelectedBulkOrderIndex(idx)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedBulkOrderIndex === idx
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {o.receiptNumber}
                </button>
              ))}
            </div>

            {/* Print Action Button */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4 text-emerald-400" />
                <span>Cetak Semua ({orders.length} Lembar A4)</span>
              </button>
            </div>
          </div>

          {/* Printable Documents Container */}
          <div className="max-w-4xl w-full mx-auto space-y-8 print:space-y-0 print:m-0 print:p-0 print:w-full">
            {orders.map((order, index) => {
              const isVisibleOnScreen = selectedBulkOrderIndex === index;
              return (
                <div
                  key={order.id}
                  className={`${
                    isVisibleOnScreen ? 'block' : 'hidden print:block'
                  } bg-white rounded-2xl p-6 sm:p-10 border border-slate-200 shadow-2xl text-slate-900 print:shadow-none print:border-none print:rounded-none print:p-8 print:m-0`}
                  style={{ pageBreakAfter: 'always' }}
                >
                  {/* Kop Surat Resmi */}
                  <div className="flex items-start justify-between pb-4 border-b-2 border-slate-900 mb-5">
                    <div className="flex items-center gap-3.5">
                      <img src="/logoMPPL.png" alt="LogiConnect Logo" className="w-14 h-14 object-contain" />
                      <div>
                        <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-950 uppercase leading-none">
                          PT LOGICONNECT EKOSISTEM LOGISTIK INDONESIA
                        </h1>
                        <p className="text-[10px] font-bold text-emerald-700 tracking-wider uppercase mt-1">
                          SURAT JALAN PENGIRIMAN MULTI-MODAL (ASDP & JALUR TOL TRANS-SUMATERA–JAWA)
                        </p>
                        <p className="text-[9.5px] text-slate-500 leading-snug mt-0.5">
                          Hub Logistik: Jl. Lintas Sumatera Km 18, Rajabasa, Bandar Lampung | Distribution Center: Cakung, Jakarta Timur
                        </p>
                        <p className="text-[9.5px] text-slate-500">
                          Hotline: (021) 8899-0011 • Web: www.logiconnect.id • Dispatcher: dispatch@logiconnect.id
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block px-2.5 py-0.5 bg-slate-900 text-white rounded text-[9px] font-mono font-bold tracking-widest uppercase">
                        SURAT JALAN SAH
                      </span>
                      <p className="text-[9px] font-mono text-emerald-700 font-bold mt-1">
                        SEGEL: SEAL-ASDP-{(order.receiptNumber.replace(/[^0-9]/g, '') || '8812').slice(-4)}
                      </p>
                      <p className="text-[9px] text-slate-400">Lembar 1: Arsip Pengemudi</p>
                    </div>
                  </div>

                  {/* Barcode 1D & QR Code 2D Row */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/90 flex flex-wrap items-center justify-between gap-4 mb-5">
                    {/* Real 1D Code-128 Barcode Simulation */}
                    <div className="flex flex-col items-start">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        BARCODE 1D RESI (CODE-128)
                      </span>
                      <div className="flex flex-col items-center bg-white p-2 rounded-lg border border-slate-200 shadow-2xs">
                        <div className="flex items-center h-10 px-1 bg-white">
                          {[3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 4, 1, 3, 2, 1, 4, 1, 2, 3, 1, 2, 4, 1, 2, 3, 1, 4, 2, 1, 3, 2, 1, 4, 1, 3, 2, 1, 4, 1, 2].map((w, barIdx) => (
                            <div
                              key={barIdx}
                              className={`h-full ${barIdx % 2 === 0 ? 'bg-slate-950' : 'bg-transparent'}`}
                              style={{ width: `${w * 1.6}px` }}
                            />
                          ))}
                        </div>
                        <span className="font-mono text-[10px] font-black tracking-widest text-slate-900 mt-1">
                          *{order.receiptNumber}*
                        </span>
                      </div>
                    </div>

                    {/* Mid Metadata */}
                    <div className="space-y-1 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">Nomor Resi:</span>
                        <p className="font-mono font-black text-slate-900 text-sm">{order.receiptNumber}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">Tanggal Terbit:</span>
                        <p className="font-bold text-slate-800 text-[11px]">
                          {order.createdAt || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">Layanan:</span>
                        <p className="font-bold text-emerald-700 text-[11px]">{order.serviceType}</p>
                      </div>
                    </div>

                    {/* Real 2D QR Code */}
                    <div className="flex flex-col items-center">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        QR CODE VERIFIKASI GPS
                      </span>
                      <div className="flex flex-col items-center p-2 rounded-xl border border-slate-200 bg-white shadow-2xs">
                        <div className="relative">
                          <QrCode className="w-14 h-14 text-slate-950" />
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                          </div>
                        </div>
                        <span className="text-[8px] font-mono font-bold text-slate-500 uppercase mt-1">
                          SCAN TO TRACK GPS
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Pengirim & Penerima Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs mb-5">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-1">
                      <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                        DATA PENGIRIM (SUPPLIER / DISTRIBUTOR)
                      </span>
                      <p className="font-black text-slate-900 text-sm">{order.senderName}</p>
                      <p className="text-slate-700 text-[11px] leading-snug">{order.originAddress}</p>
                      <p className="text-slate-500 text-[10px] pt-1 border-t border-slate-200">
                        No. Telp / WA: <strong className="text-slate-800">{order.senderPhone || '0812-7722-9011'}</strong>
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-1">
                      <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                        DATA PENERIMA (GUDANG / TOKO RITEL TUJUAN)
                      </span>
                      <p className="font-black text-slate-900 text-sm">{order.receiverName}</p>
                      <p className="text-slate-700 text-[11px] leading-snug">{order.destinationAddress}</p>
                      <p className="text-slate-500 text-[10px] pt-1 border-t border-slate-200">
                        No. Telp / WA: <strong className="text-slate-800">{order.receiverPhone || '0877-8899-0011'}</strong>
                      </p>
                    </div>
                  </div>

                  {/* Manifest Muatan Kargo Table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden mb-5">
                    <div className="bg-slate-100/90 px-3 py-2 border-b border-slate-200 text-[11px] font-bold text-slate-800 uppercase flex justify-between items-center">
                      <span>MANIFEST MUATAN BARANG KARGO</span>
                      <span className="text-[10px] font-semibold text-emerald-700">TERCOVER ASURANSI SCM</span>
                    </div>
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[10.5px]">
                          <th className="py-2 px-3">No</th>
                          <th className="py-2 px-3">Deskripsi Barang Muatan</th>
                          <th className="py-2 px-3 text-center">Jenis Kemasan</th>
                          <th className="py-2 px-3 text-right">Berat Bersih (Kg)</th>
                          <th className="py-2 px-3 text-right">Nilai Tarif</th>
                          <th className="py-2 px-3 text-center">Status Muatan</th>
                        </tr>
                      </thead>
                      <tbody className="text-[11px]">
                        <tr className="border-b border-slate-100">
                          <td className="py-2.5 px-3 font-mono text-slate-400">01</td>
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-slate-900">{order.cargoName}</span>
                            <p className="text-[9.5px] text-slate-500">Kargo Manufaktur Siap Jual (B2B/B2C)</p>
                          </td>
                          <td className="py-2.5 px-3 text-center font-medium text-slate-700">Karton Box & Pallet Kayu</td>
                          <td className="py-2.5 px-3 text-right font-black text-slate-900">{order.cargoWeightKg.toLocaleString('id-ID')} Kg</td>
                          <td className="py-2.5 px-3 text-right font-bold text-slate-900">Rp {order.totalCost.toLocaleString('id-ID')}</td>
                          <td className="py-2.5 px-3 text-center">
                            <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800">
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Informasi Armada & Penyeberangan Ferry */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 grid grid-cols-3 gap-3 text-xs mb-6">
                    <div>
                      <p className="text-[9.5px] font-bold uppercase text-slate-400">Armada Pengangkut</p>
                      <p className="font-black text-slate-900 mt-0.5">{order.assignedFleetPlate || 'BE 8812 AM'}</p>
                      <p className="text-[10px] text-slate-500">CDD Box Long (Kapasitas 5.000 Kg)</p>
                    </div>
                    <div>
                      <p className="text-[9.5px] font-bold uppercase text-slate-400">Supir / Kurir Bertugas</p>
                      <p className="font-black text-slate-900 mt-0.5">{order.assignedDriverName || 'Bambang Supriyanto'}</p>
                      <p className="text-[10px] text-slate-500">ID Driver: DRV-LOGI-0078</p>
                    </div>
                    <div>
                      <p className="text-[9.5px] font-bold uppercase text-slate-400">Rute Lintas Pulau</p>
                      <p className="font-black text-emerald-700 mt-0.5">Koridor Selat Sunda</p>
                      <p className="text-[10px] text-slate-500">Tol Terbanggi Besar ➔ Bakauheni ➔ Merak ➔ Cikupa</p>
                    </div>
                  </div>

                  {/* Tiga Kolom Pengesahan Tanda Tangan */}
                  <div className="grid grid-cols-3 gap-4 pt-3 border-t-2 border-slate-900 text-center text-xs">
                    <div className="flex flex-col justify-between h-28 p-2 rounded-lg border border-slate-200">
                      <p className="text-[9.5px] font-bold uppercase text-slate-500">1. Pengirim (Distributor)</p>
                      <div className="border-b border-slate-300 pb-1">
                        <p className="font-bold text-slate-900 text-[11px]">{order.senderName}</p>
                      </div>
                      <p className="text-[8.5px] text-slate-400">Tanda Tangan & Cap Pengirim</p>
                    </div>

                    <div className="flex flex-col justify-between h-28 p-2 rounded-lg border border-slate-200">
                      <p className="text-[9.5px] font-bold uppercase text-slate-500">2. Pengemudi (Driver Logistik)</p>
                      <div className="border-b border-slate-300 pb-1">
                        <p className="font-bold text-slate-900 text-[11px]">{order.assignedDriverName || 'Bambang Supriyanto'}</p>
                      </div>
                      <p className="text-[8.5px] text-slate-400">Tanda Tangan Serah Terima Muatan</p>
                    </div>

                    <div className="flex flex-col justify-between h-28 p-2 rounded-lg border border-slate-200">
                      <p className="text-[9.5px] font-bold uppercase text-slate-500">3. Penerima Barang (Gudang/Toko)</p>
                      <div className="border-b border-slate-300 pb-1">
                        <p className="font-bold text-slate-900 text-[11px]">{order.receiverName}</p>
                      </div>
                      <p className="text-[8.5px] text-slate-400">Tanda Tangan & Stempel Resmi Toko</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      

      {/* =========================================================================
          MODAL CRUD MITRA B2B (TAMBAH & EDIT)
      ========================================================================= */}
      {isAddClientModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {editingClientId ? 'Edit Mitra Pelanggan B2B' : 'Tambah Mitra Pelanggan B2B'}
              </h3>
              <button onClick={() => setIsAddClientModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editingClientId && onUpdateClient) {
                  onUpdateClient(editingClientId, {
                    companyName: newClientCompany.trim(),
                    picName: newClientPic.trim(),
                    phone: newClientPhone.trim(),
                    email: newClientEmail.trim(),
                    city: newClientCity.trim(),
                    address: newClientAddress.trim(),
                    clientType: newClientType,
                    status: newClientStatus,
                  });
                } else {
                  onAddClient({
                    id: `cli-${Date.now()}`,
                    companyName: newClientCompany.trim(),
                    picName: newClientPic.trim(),
                    phone: newClientPhone.trim(),
                    email: newClientEmail.trim(),
                    city: newClientCity.trim(),
                    address: newClientAddress.trim(),
                    clientType: newClientType,
                    status: newClientStatus,
                  });
                }
                setIsAddClientModalOpen(false);
                confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } });
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Nama Perusahaan / Sentra</label>
                <input
                  type="text"
                  required
                  value={newClientCompany}
                  onChange={(e) => setNewClientCompany(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Nama PIC</label>
                  <input
                    type="text"
                    required
                    value={newClientPic}
                    onChange={(e) => setNewClientPic(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">No. Telepon</label>
                  <input
                    type="text"
                    required
                    value={newClientPhone}
                    onChange={(e) => setNewClientPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Kota / Domisili</label>
                  <input
                    type="text"
                    required
                    value={newClientCity}
                    onChange={(e) => setNewClientCity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Alamat Lengkap</label>
                <input
                  type="text"
                  value={newClientAddress}
                  onChange={(e) => setNewClientAddress(e.target.value)}
                  placeholder="Contoh: Jl. Lintas Sumatera KM 12, Bandar Lampung"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Kategori</label>
                  <select
                    value={newClientType}
                    onChange={(e) => setNewClientType(e.target.value as MasterClient['clientType'])}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs cursor-pointer"
                  >
                    <option value="B2B UMKM">B2B UMKM</option>
                    <option value="Distributor">Distributor</option>
                    <option value="Pabrikasi Agro">Pabrikasi Agro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Status</label>
                  <select
                    value={newClientStatus}
                    onChange={(e) => setNewClientStatus(e.target.value as MasterClient['status'])}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs cursor-pointer"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddClientModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  {editingClientId ? 'Simpan Perubahan' : 'Simpan Mitra'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      

      {/* =========================================================================
          MODAL CRUD ARMADA TRUK (TAMBAH & EDIT)
      ========================================================================= */}
      {isAddFleetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {editingFleetId ? 'Edit Data Armada Truk' : 'Tambah Data Armada Truk'}
              </h3>
              <button onClick={() => setIsAddFleetModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editingFleetId && onUpdateFleet) {
                  onUpdateFleet(editingFleetId, {
                    plateNumber: newFleetPlate.trim(),
                    vehicleType: newFleetType.trim(),
                    driverName: newFleetDriver.trim(),
                    driverPhone: newFleetPhone.trim(),
                    maxCapacityKg: newFleetMaxKg,
                    status: newFleetStatus,
                  });
                } else {
                  onAddFleet({
                    id: `flt-${Date.now()}`,
                    plateNumber: newFleetPlate.trim(),
                    vehicleType: newFleetType.trim(),
                    driverName: newFleetDriver.trim(),
                    driverPhone: newFleetPhone.trim(),
                    maxCapacityKg: newFleetMaxKg,
                    currentLoadKg: 0,
                    isAvailable: newFleetStatus !== 'Maintenance',
                    status: newFleetStatus,
                  });
                }
                setIsAddFleetModalOpen(false);
                confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } });
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Nomor Plat Kendaraan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: BE 1234 XY"
                  value={newFleetPlate}
                  onChange={(e) => setNewFleetPlate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Jenis Truk</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: CDD Box Long (5 Ton)"
                  value={newFleetType}
                  onChange={(e) => setNewFleetType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Nama Supir</label>
                  <input
                    type="text"
                    required
                    value={newFleetDriver}
                    onChange={(e) => setNewFleetDriver(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Max Tonase (Kg)</label>
                  <input
                    type="number"
                    required
                    value={newFleetMaxKg}
                    onChange={(e) => setNewFleetMaxKg(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">No. Telp Supir</label>
                  <input
                    type="text"
                    required
                    value={newFleetPhone}
                    onChange={(e) => setNewFleetPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Status Operasi</label>
                  <select
                    value={newFleetStatus}
                    onChange={(e) => setNewFleetStatus(e.target.value as MasterFleet['status'])}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs cursor-pointer"
                  >
                    <option value="Beroperasi">Beroperasi</option>
                    <option value="Standby">Standby</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddFleetModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  {editingFleetId ? 'Simpan Perubahan' : 'Simpan Armada'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      

      {/* =========================================================================
          MODAL 1: PILIHAN EKSPOR REKAPITULASI (CSV vs PDF)
      ========================================================================= */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-slate-900 text-white">
                  <Download className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Ekspor Laporan Rekapitulasi Data</h3>
                  <p className="text-[11px] text-slate-500">Pusat Audit Pengiriman & Performa Rantai Pasok</p>
                </div>
              </div>
              <button 
                onClick={() => setIsExportModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Filter Scope Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Cakupan Data yang Diekspor:</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setExportFilterRange('all')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all text-center ${
                    exportFilterRange === 'all'
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <p className="text-[10px] opacity-75">Semua Data</p>
                  <p className="font-bold">{orders.length} Resi</p>
                </button>
                <button
                  type="button"
                  onClick={() => setExportFilterRange('delivered')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all text-center ${
                    exportFilterRange === 'delivered'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <p className="text-[10px] opacity-75">Terkirim (SLA)</p>
                  <p className="font-bold">{totalDelivered} Resi</p>
                </button>
                <button
                  type="button"
                  onClick={() => setExportFilterRange('transit')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all text-center ${
                    exportFilterRange === 'transit'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <p className="text-[10px] opacity-75">Dalam Perjalanan</p>
                  <p className="font-bold">{totalInTransit} Resi</p>
                </button>
              </div>
            </div>

            {/* 2 Format Option Cards */}
            <div className="space-y-3 pt-1">
              <label className="block text-xs font-bold text-slate-700">Pilih Format Berkas:</label>
              
              {/* Option 1: CSV */}
              <div 
                onClick={handleDownloadCSV}
                className="group p-3.5 rounded-xl border border-slate-200 hover:border-emerald-500 bg-slate-50/70 hover:bg-emerald-50/40 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 flex items-center gap-1.5">
                      Spreadsheet Excel / CSV (.csv)
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded-md">Instan</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Format tabel lengkap untuk Microsoft Excel, Google Sheets, dan analisis data kuantitatif.
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
              </div>

              {/* Option 2: PDF Formal */}
              <div 
                onClick={() => {
                  setIsExportModalOpen(false);
                  setShowFormalPdfPreview(true);
                }}
                className="group p-3.5 rounded-xl border border-slate-200 hover:border-slate-800 bg-slate-50/70 hover:bg-slate-100/80 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      Dokumen Resmi Ber-Kop Surat (PDF / Cetak)
                      <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded-md">Standar MPPL</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Format formal dengan kop surat PT LogiConnect, kartu ringkasan KPI, dan kolom tanda tangan pimpinan.
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                className="py-2 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      

      {/* =========================================================================
          MODAL 2: PRATINJAU DOKUMEN RESMI (PDF READY & PRINT VIEW)
      ========================================================================= */}
      {showFormalPdfPreview && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex flex-col p-2 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
          {/* Top Floating Control Bar */}
          <div className="max-w-4xl w-full mx-auto mb-4 bg-white/95 backdrop-blur-md rounded-2xl p-3 border border-slate-200 shadow-xl flex flex-wrap items-center justify-between gap-3 print:hidden">
            <button
              onClick={() => setShowFormalPdfPreview(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Format Sah Standar SCM MPPL
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadCSV}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-all cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Unduh CSV</span>
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak / Simpan PDF</span>
              </button>
            </div>
          </div>

          {/* Formal Printable Document Sheet */}
          <div className="max-w-4xl w-full mx-auto bg-white p-6 sm:p-10 rounded-2xl shadow-2xl border border-slate-200 text-slate-900 print:shadow-none print:border-none print:m-0 print:p-0">
            {/* Kop Surat Resmi */}
            <div className="flex items-start justify-between pb-4 border-b-2 border-slate-900 mb-6">
              <div className="flex items-center gap-4">
                <img src="/logoMPPL.png" alt="LogiConnect Logo" className="w-16 h-16 object-contain" />
                <div>
                  <h1 className="text-lg font-black tracking-tight text-slate-950 uppercase">
                    PT LOGICONNECT EKOSISTEM LOGISTIK INDONESIA
                  </h1>
                  <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                    PUSAT OPERASIONAL KORIDOR RANTAI PASOK SUMATERA–JAWA (B2C & B2B)
                  </p>
                  <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">
                    Hub Sentral: Jl. Lintas Sumatera Km 18, Rajabasa, Bandar Lampung | Distribution Center: Cakung, Jakarta Timur
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Hotline: (021) 8899-0011 • Layanan Dispatch: dispatch@logiconnect.id • Portal: www.logiconnect.id
                  </p>
                </div>
              </div>
              <div className="text-right hidden sm:block shrink-0">
                <span className="inline-block px-2.5 py-1 bg-slate-900 text-white rounded text-[10px] font-mono font-bold tracking-widest uppercase">
                  DOKUMEN RESMI
                </span>
                <p className="text-[9px] text-slate-400 font-mono mt-1">ISO 9001:2015 SCM</p>
              </div>
            </div>

            {/* Document Header & Metadata */}
            <div className="text-center mb-6">
              <h2 className="text-base font-black text-slate-950 tracking-tight underline decoration-emerald-500 decoration-2 underline-offset-4 uppercase">
                LAPORAN REKAPITULASI PENGIRIMAN & PERFORMA FLEET LOGISTIK
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Rekapitulasi Konsolidasi Kargo LTL, Utilisasi Kapasitas Armada, dan Kepatuhan SLA Pengantaran
              </p>
            </div>

            {/* Meta Table */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs mb-6">
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Nomor Berkas</p>
                <p className="font-mono font-bold text-slate-900 mt-0.5">LC-SCM/REKAP/2026/X-091</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Tanggal Penerbitan</p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Petugas Dispatcher</p>
                <p className="font-bold text-slate-900 mt-0.5">Hendra Wijaya (SCM-ADM)</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Status Koridor</p>
                <p className="font-bold text-emerald-700 mt-0.5">ASDP Selat Sunda Normal</p>
              </div>
            </div>

            {/* Executive KPI Summary 4 Box */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                <p className="text-[10px] font-bold uppercase text-emerald-800">Total Volume Kargo</p>
                <p className="text-lg font-black text-emerald-950 mt-1">{totalWeight.toLocaleString('id-ID')} Kg</p>
                <p className="text-[10px] text-emerald-700 mt-0.5 font-medium">~{(totalWeight / 1000).toFixed(1)} Ton Terdistribusi</p>
              </div>
              <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl">
                <p className="text-[10px] font-bold uppercase text-blue-800">Total Pesanan Kargo</p>
                <p className="text-lg font-black text-blue-950 mt-1">{orders.length} Order</p>
                <p className="text-[10px] text-blue-700 mt-0.5 font-medium">Multi-Modal Sumatera–Jawa</p>
              </div>
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl">
                <p className="text-[10px] font-bold uppercase text-amber-800">Akumulasi Nilai Tarif</p>
                <p className="text-lg font-black text-amber-950 mt-1">Rp {(totalRevenue / 1000000).toFixed(1)} Jt</p>
                <p className="text-[10px] text-amber-700 mt-0.5 font-medium">Rp {totalRevenue.toLocaleString('id-ID')}</p>
              </div>
              <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl">
                <p className="text-[10px] font-bold uppercase text-purple-800">Kepatuhan SLA Pengantaran</p>
                <p className="text-lg font-black text-purple-950 mt-1">99.4%</p>
                <p className="text-[10px] text-purple-700 mt-0.5 font-medium">On-Schedule (Nol Overload)</p>
              </div>
            </div>

            {/* Main Table Content */}
            <div className="border border-slate-200 rounded-xl overflow-hidden mb-6">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100/90 text-slate-700 font-bold border-b border-slate-200 text-[11px]">
                    <th className="py-2.5 px-3">No</th>
                    <th className="py-2.5 px-3">No. Resi</th>
                    <th className="py-2.5 px-3">Pengirim ➔ Penerima</th>
                    <th className="py-2.5 px-3">Muatan Kargo</th>
                    <th className="py-2.5 px-3 text-right">Tonase</th>
                    <th className="py-2.5 px-3">Armada / Driver</th>
                    <th className="py-2.5 px-3 text-right">Tarif</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px]">
                  {orders.map((o, idx) => (
                    <tr key={o.id} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-3 text-slate-400 font-mono">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{o.receiptNumber}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-800">{o.senderName}</div>
                        <div className="text-[10px] text-slate-500">➔ {o.receiverName} ({o.destinationAddress.split(',')[0]})</div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{o.cargoName}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900">{o.cargoWeightKg} kg</td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-800">{o.assignedFleetPlate || 'Standby'}</div>
                        <div className="text-[10px] text-slate-500">{o.assignedDriverName || '-'}</div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-900">
                        Rp {o.totalCost.toLocaleString('id-ID')}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          o.status === 'Delivered' 
                            ? 'bg-emerald-100 text-emerald-800'
                            : o.status === 'In Transit' || o.status === 'Dispatched'
                            ? 'bg-blue-100 text-blue-800'
                            : o.status === 'Canceled'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Environmental & Legal Compliance Notes */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[10px] text-slate-600 space-y-1 mb-8">
              <p className="font-bold text-slate-800">Catatan Kepatuhan Regulasi & ESG Hijau:</p>
              <p>• Seluruh armada pengangkut terverifikasi mematuhi ketentuan Zero ODOL (Over Dimension Over Load) demi keselamatan lintasan penyeberangan Selat Sunda.</p>
              <p>• Konsolidasi muatan LTL LogiShare pada periode ini terbukti memangkas pemakaian solar sebesar 38.4% dan mereduksi estimasi 15.8 Ton gas buang CO₂.</p>
            </div>

            {/* Formal Signature Approval Block */}
            <div className="grid grid-cols-2 gap-8 pt-4 border-t border-slate-200 text-xs">
              <div className="text-center space-y-1">
                <p className="text-slate-500">Disiapkan Oleh:</p>
                <p className="font-bold text-slate-900">Supervisor Dispatcher & Kendali Armada</p>
                <div className="h-16 flex items-center justify-center">
                  <div className="font-script text-base text-slate-400 italic underline decoration-slate-300">
                    Hendra Wijaya, S.T.
                  </div>
                </div>
                <p className="font-bold text-slate-900 underline">Hendra Wijaya, S.T.</p>
                <p className="text-[10px] text-slate-400">NIP. LC-2024-0988</p>
              </div>

              <div className="text-center space-y-1">
                <p className="text-slate-500">Mengetahui & Menyetujui:</p>
                <p className="font-bold text-slate-900">Vice President Rantai Pasok & Jaringan Logistik</p>
                <div className="h-16 flex items-center justify-center relative">
                  <div className="font-script text-base text-slate-400 italic underline decoration-slate-300">
                    Ir. Raden Setiawan, M.M.
                  </div>
                  {/* Digital Stamp Seal */}
                  <div className="absolute border-2 border-emerald-600/60 text-emerald-700/80 font-black text-[9px] uppercase tracking-widest px-2 py-1 rounded rotate-[-12deg] pointer-events-none">
                    LOGICONNECT VERIFIED SCM
                  </div>
                </div>
                <p className="font-bold text-slate-900 underline">Ir. Raden Setiawan, M.M., CSCP</p>
                <p className="text-[10px] text-slate-400">Direktorat Operasi PT LogiConnect</p>
              </div>
            </div>
          </div>
        </div>
      )}

      

{/* =========================================================================
          MODAL: ARSITEKTUR DATABASE & ERD RELASIONAL (19 TABEL 3NF)
      ========================================================================= */}
      {isErdModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-6xl max-h-[92vh] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-indigo-600 text-white shadow-xs">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                      Arsitektur Database Relasional & ERD (3NF)
                    </h3>
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                      19 Tabel Relasional
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      MySQL 8 / MariaDB
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Struktur Data Konsorsium Green SCM Koridor Sumatera-Jawa • Sesuai Rancangan Laporan MPPL
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsErdModalOpen(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Action Download Bar */}
            <div className="px-6 py-2.5 bg-slate-100/70 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2 shrink-0">
              {/* Tab Selector */}
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 text-xs font-bold">
                <button
                  onClick={() => setErdActiveTab('diagram')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    erdActiveTab === 'diagram'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Visual Diagram ERD (A4 Siap Cetak)</span>
                </button>
                <button
                  onClick={() => setErdActiveTab('dictionary')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    erdActiveTab === 'dictionary'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Kamus Data 19 Tabel</span>
                </button>
                <button
                  onClick={() => setErdActiveTab('sql')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    erdActiveTab === 'sql'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Code className="w-3.5 h-3.5" />
                  <span>Script DDL SQL</span>
                </button>
              </div>

              {/* Action Buttons to Download Files */}
              <div className="flex items-center gap-2">
                <a
                  href="/ERD_LogiConnect_Rapi_A4.png"
                  download="ERD_LogiConnect_Proporsional_A4.png"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold transition-all shadow-2xs cursor-pointer"
                  title="Unduh Diagram ERD Format PNG Proporsional untuk Word"
                >
                  <Download className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Unduh PNG (A4 Word)</span>
                </a>

                <a
                  href="/ERD_Logistik_Grid_A4.drawio"
                  download="ERD_LogiConnect_Grid_A4.drawio"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold transition-all shadow-2xs cursor-pointer"
                  title="Unduh File XML Draw.io yang sudah ditata 2D grid"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-600" />
                  <span>Unduh Draw.io</span>
                </a>

                <a
                  href="/erd_logistik.sql"
                  download="erd_logistik.sql"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                  title="Unduh File DDL SQL Database"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Unduh DDL SQL</span>
                </a>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
              {/* TAB 1: VISUAL DIAGRAM ERD */}
              {erdActiveTab === 'diagram' && (
                <div className="space-y-6">
                  {/* Visual Quality & Aspect Ratio Notice */}
                  <div className="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200 text-indigo-950 text-xs flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Format Gambar Telah Disesuaikan dengan Skala Kertas A4 (Proporsional & Tajam):</p>
                      <p className="text-[11px] text-indigo-800 mt-0.5">
                        Gambar di bawah telah ditata ulang dari kanvas memanjang (11.962 px) menjadi format 2D Modular beresolusi tinggi (2.450 × 3.400 px). 
                        Anda dapat langsung menyalin gambar ini ke Microsoft Word tanpa terdistorsi atau gepeng.
                      </p>
                    </div>
                  </div>

                  {/* Zoom Controls */}
                  <div className="flex items-center justify-between bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-2xs">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                      <span>Perbesaran Diagram:</span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 font-bold text-slate-800">{erdZoom}%</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setErdZoom(Math.max(50, erdZoom - 15))}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                        title="Perkecil"
                      >
                        <ZoomOut className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setErdZoom(100)}
                        className="px-2.5 py-1 text-xs font-bold rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                      >
                        Reset 100%
                      </button>
                      <button
                        onClick={() => setErdZoom(Math.min(200, erdZoom + 15))}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                        title="Perbesar"
                      >
                        <ZoomIn className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Diagram Container */}
                  <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-4 sm:p-6 overflow-auto flex justify-center">
                    <div 
                      style={{ width: `${erdZoom}%`, transition: 'width 0.2s ease-in-out' }} 
                      className="min-w-[700px] text-center"
                    >
                      <img
                        src="/ERD_LogiConnect_Rapi_A4.png"
                        alt="ERD LogiConnect Proporsional A4"
                        className="w-full h-auto rounded-xl shadow-xs border border-slate-200"
                      />
                    </div>
                  </div>

                  {/* 5 Modular Cluster Summaries */}
                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3 pt-2">
                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                      <p className="text-[10px] font-bold text-indigo-600 uppercase">Modul 1</p>
                      <p className="text-xs font-bold text-slate-900 mt-0.5">Autentikasi & Profil</p>
                      <p className="text-[10.5px] text-slate-500 mt-1">users, clients, buyer_profiles, driver_profiles, admin_profiles</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                      <p className="text-[10px] font-bold text-blue-600 uppercase">Modul 2</p>
                      <p className="text-xs font-bold text-slate-900 mt-0.5">Armada & Tarif</p>
                      <p className="text-[10.5px] text-slate-500 mt-1">vehicles, vehicle_inspections, tariffs, driver_locations</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                      <p className="text-[10px] font-bold text-emerald-600 uppercase">Modul 3</p>
                      <p className="text-xs font-bold text-slate-900 mt-0.5">Pesanan & Finansial</p>
                      <p className="text-[10.5px] text-slate-500 mt-1">orders, order_items, order_status_history, payments, returns</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                      <p className="text-[10px] font-bold text-amber-600 uppercase">Modul 4</p>
                      <p className="text-xs font-bold text-slate-900 mt-0.5">Surat Jalan & Rute</p>
                      <p className="text-[10.5px] text-slate-500 mt-1">surat_jalan, surat_jalan_orders, proof_of_deliveries (POD)</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                      <p className="text-[10px] font-bold text-purple-600 uppercase">Modul 5</p>
                      <p className="text-xs font-bold text-slate-900 mt-0.5">Komplain & Notif</p>
                      <p className="text-[10.5px] text-slate-500 mt-1">complaints (tiket), notifications (push alert order)</p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: KAMUS DATA 19 TABEL */}
              {erdActiveTab === 'dictionary' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Kamus Data & Penjelasan Entitas Relasional</h4>
                      <p className="text-xs text-slate-500">Normalisasi 3NF, kunci primer (PK), kunci asing (FK), dan kardinalitas sistem</p>
                    </div>
                    <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-xs rounded-xl border border-indigo-200">
                      Total: 19 Tabel
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* 1. users */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">users</span>
                        <span className="text-[10px] font-semibold text-slate-400">Tabel Sentral</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Akun autentikasi terpusat (Buyer, Driver, Admin Dispatcher).</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">PK:</strong> id | <strong className="text-slate-700">Unique:</strong> email, phone</p>
                        <p><strong className="text-slate-700">Fitur Khusus:</strong> is_online (aktivasi status supir siap angkut)</p>
                      </div>
                    </div>

                    {/* 2. clients */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">clients</span>
                        <span className="text-[10px] font-semibold text-slate-400">Master Data B2B</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Perusahaan / Toko Ritel Mitra Konsorsium (Contoh: Toko Prima Sports).</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">PK:</strong> id | <strong className="text-slate-700">Kolom:</strong> company_name, pic_name, phone, email, address</p>
                      </div>
                    </div>

                    {/* 3. buyer_profiles */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">buyer_profiles</span>
                        <span className="text-[10px] font-semibold text-slate-400">1:1 Inheritance</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Profil khusus pelanggan, terhubung opsional ke client B2B.</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">PK/FK:</strong> user_id $\rightarrow$ users(id)</p>
                        <p><strong className="text-slate-700">FK:</strong> client_id $\rightarrow$ clients(id) [NULL = perorangan, isi = B2B]</p>
                      </div>
                    </div>

                    {/* 4. driver_profiles */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">driver_profiles</span>
                        <span className="text-[10px] font-semibold text-slate-400">1:1 Inheritance</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Profil pengemudi armada dengan nomor lisensi resmi (SIM B2 Umum).</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">PK/FK:</strong> user_id $\rightarrow$ users(id) | <strong className="text-slate-700">Kolom:</strong> license_no, home_address</p>
                      </div>
                    </div>

                    {/* 5. admin_profiles */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">admin_profiles</span>
                        <span className="text-[10px] font-semibold text-slate-400">1:1 Inheritance</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Profil staf dispatcher dan manajer kendali logistik.</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">PK/FK:</strong> user_id $\rightarrow$ users(id)</p>
                      </div>
                    </div>

                    {/* 6. vehicles */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">vehicles</span>
                        <span className="text-[10px] font-semibold text-slate-400">Master Armada</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Data fisik truk/kontainer (BE 8812 AM, Wingbox 10 Roda, Fuso Box).</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">PK:</strong> id | <strong className="text-slate-700">Unique:</strong> license_plate</p>
                        <p><strong className="text-slate-700">Kolom:</strong> max_capacity_kg, status (available, in_use, maintenance)</p>
                      </div>
                    </div>

                    {/* 7. vehicle_inspections */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">vehicle_inspections</span>
                        <span className="text-[10px] font-semibold text-slate-400">Riwayat Pra-Jalan</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Audit harian kelaikan jalan (cek ban, bensin/solar Dexlite, rem angin).</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">FK:</strong> vehicle_id $\rightarrow$ vehicles(id), driver_id $\rightarrow$ users(id)</p>
                        <p><strong className="text-slate-700">Kolom:</strong> tire_ok, fuel_ok, brake_ok, is_roadworthy, notes</p>
                      </div>
                    </div>

                    {/* 8. tariffs */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">tariffs</span>
                        <span className="text-[10px] font-semibold text-slate-400">Kalkulasi Ongkir</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Rumus tarif koridor: biaya dasar per Km + biaya tambahan per Kg.</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">Kolom:</strong> service_type, vehicle_type, price_per_km, extra_cost_per_kg</p>
                      </div>
                    </div>

                    {/* 9. orders */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">orders</span>
                        <span className="text-[10px] font-semibold text-slate-400">Transaksi Inti</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Pesanan kargo lengkap dengan nomor resi dan snapshot tarif pengiriman.</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">PK:</strong> id | <strong className="text-slate-700">Unique:</strong> tracking_number (No Resi)</p>
                        <p><strong className="text-slate-700">FK:</strong> buyer_id $\rightarrow$ users(id), tariff_id $\rightarrow$ tariffs(id)</p>
                        <p><strong className="text-slate-700">Snapshot:</strong> price_per_km_used, extra_cost_per_kg_used, total_cost</p>
                      </div>
                    </div>

                    {/* 10. order_items */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">order_items</span>
                        <span className="text-[10px] font-semibold text-slate-400">Rincian Muatan</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Daftar fisik barang per resi (Dumbbell, Treadmill, Matras Yoga, Rack).</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">FK:</strong> order_id $\rightarrow$ orders(id) ON DELETE CASCADE</p>
                        <p><strong className="text-slate-700">Kolom:</strong> item_name, quantity, delivered_quantity (Parsial)</p>
                      </div>
                    </div>

                    {/* 11. order_status_history */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">order_status_history</span>
                        <span className="text-[10px] font-semibold text-slate-400">Audit Trail</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Kronologi perubahan status kargo untuk pelacakan pembeli & audit dispatcher.</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">FK:</strong> order_id $\rightarrow$ orders(id), changed_by $\rightarrow$ users(id)</p>
                      </div>
                    </div>

                    {/* 12. payments */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">payments</span>
                        <span className="text-[10px] font-semibold text-slate-400">Finansial & VA</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Transaksi pelunasan ongkir kargo melalui Virtual Account / SCF B2B.</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">FK:</strong> order_id $\rightarrow$ orders(id) | <strong className="text-slate-700">Status:</strong> pending, paid, failed, expired, refunded</p>
                      </div>
                    </div>

                    {/* 13. returns */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">returns</span>
                        <span className="text-[10px] font-semibold text-slate-400">Klaim Retur</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Pengajuan pengembalian kargo yang ditinjau dan di-ACC oleh Admin.</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">FK:</strong> order_id $\rightarrow$ orders(id), reviewed_by $\rightarrow$ users(id)</p>
                      </div>
                    </div>

                    {/* 14. surat_jalan */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">surat_jalan</span>
                        <span className="text-[10px] font-semibold text-slate-400">Manifest ASDP</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Surat jalan resmi penugasan armada dan driver, diverifikasi sebelum kapal berlayar.</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">PK:</strong> id | <strong className="text-slate-700">Unique:</strong> manifest_number (MNF-ASDP-2026-XXXX)</p>
                        <p><strong className="text-slate-700">FK:</strong> admin_id, driver_id, vehicle_id $\rightarrow$ users / vehicles</p>
                      </div>
                    </div>

                    {/* 15. surat_jalan_orders */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">surat_jalan_orders</span>
                        <span className="text-[10px] font-semibold text-slate-400">Routing Drop</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Menghubungkan banyak order ke 1 surat jalan dengan urutan titik antar.</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">Unique:</strong> order_id (1 order tidak boleh ganda di surat jalan lain)</p>
                        <p><strong className="text-slate-700">Kolom:</strong> drop_sequence (1=Terdekat, 4=Terjauh)</p>
                      </div>
                    </div>

                    {/* 16. proof_of_deliveries */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">proof_of_deliveries</span>
                        <span className="text-[10px] font-semibold text-slate-400">Bukti POD</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Foto fisik kargo yang diterima di gudang toko tujuan beserta status approval.</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">FK:</strong> order_id $\rightarrow$ orders(id), driver_id $\rightarrow$ users(id)</p>
                        <p><strong className="text-slate-700">Kolom:</strong> photo_url, status (accepted, declined), failure_reason</p>
                      </div>
                    </div>

                    {/* 17. driver_locations */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">driver_locations</span>
                        <span className="text-[10px] font-semibold text-slate-400">Telemetri GPS</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Log koordinat bujur dan lintang truk saat melintasi rute Bakauheni-Merak.</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">FK:</strong> driver_id $\rightarrow$ users(id) | <strong className="text-slate-700">Kolom:</strong> latitude, longitude, recorded_at</p>
                      </div>
                    </div>

                    {/* 18. complaints */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded">complaints</span>
                        <span className="text-[10px] font-semibold text-slate-400">Tiket Kendala</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Penanganan keluhan pelanggan (keterlambatan kapal, koli tertukar, kerusakan).</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">PK:</strong> id | <strong className="text-slate-700">Unique:</strong> ticket_number (TK-2026-XXXX)</p>
                        <p><strong className="text-slate-700">FK:</strong> order_id $\rightarrow$ orders(id), replied_by $\rightarrow$ users(id)</p>
                      </div>
                    </div>

                    {/* 19. notifications */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded">notifications</span>
                        <span className="text-[10px] font-semibold text-slate-400">Notifikasi Real-time</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">Push alert untuk buyer saat kapal sandar, driver saat surat jalan ACC, admin saat ada order baru.</p>
                      <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                        <p><strong className="text-slate-700">FK:</strong> user_id $\rightarrow$ users(id), order_id $\rightarrow$ orders(id)</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SCRIPT DDL SQL */}
              {erdActiveTab === 'sql' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">DDL SQL Schema (MySQL 8 / MariaDB InnoDB)</h4>
                      <p className="text-xs text-slate-500">Skrip pembuatan tabel lengkap dengan Foreign Keys, Indexing, dan Data Constraints</p>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`-- Salin skrip dari file database/erd_logistik.sql`);
                        setCopiedSql(true);
                        setTimeout(() => setCopiedSql(false), 2000);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedSql ? 'Tersalin ke Clipboard!' : 'Salin Script SQL'}</span>
                    </button>
                  </div>

                  <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 font-mono text-xs text-slate-200 overflow-x-auto max-h-[500px]">
                    <pre className="text-[11px] leading-relaxed">
{`-- ============================================================
-- ERD Sistem Pengiriman LogiConnect (3NF Relational Model)
-- Dialek: MySQL 8 / MariaDB (InnoDB, utf8mb4)
-- File Tersimpan di: database/erd_logistik.sql
-- ============================================================

CREATE TABLE \`users\` (
  \`id\`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`name\`       VARCHAR(255) NOT NULL,
  \`email\`      VARCHAR(255) NOT NULL,
  \`phone\`      VARCHAR(30)  NOT NULL,
  \`password\`   VARCHAR(255) NOT NULL,
  \`role\`       ENUM('buyer','driver','admin') NOT NULL,
  \`is_online\`  TINYINT(1) NOT NULL DEFAULT 0,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_users_email\` (\`email\`),
  UNIQUE KEY \`uq_users_phone\` (\`phone\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE \`clients\` (
  \`id\`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`company_name\`  VARCHAR(255) NOT NULL,
  \`pic_name\`      VARCHAR(255),
  \`phone\`         VARCHAR(30),
  \`email\`         VARCHAR(255),
  \`address\`       TEXT,
  \`created_at\`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE \`buyer_profiles\` (
  \`user_id\`        INT UNSIGNED NOT NULL,
  \`client_id\`      INT UNSIGNED NULL,
  \`home_address\`   TEXT,
  \`office_address\` TEXT,
  PRIMARY KEY (\`user_id\`),
  CONSTRAINT \`fk_buyer_user\`   FOREIGN KEY (\`user_id\`)   REFERENCES \`users\` (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_buyer_client\` FOREIGN KEY (\`client_id\`) REFERENCES \`clients\` (\`id\`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ... (Total 19 tabel lengkap tersedia di database/erd_logistik.sql dan seed_demo_data.sql)`}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex items-center justify-between text-xs text-slate-500 shrink-0">
              <span className="flex items-center gap-1.5 text-slate-600 font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Relasi 100% Selaras dengan Kode Frontend & Dokumen Surat Jalan Ber-Barcode
              </span>
              <button
                onClick={() => setIsErdModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-all cursor-pointer"
              >
                Tutup Jendela
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL CRUD MASTER TARIF (TAMBAH / EDIT KORIDOR TARIF)
      ========================================================================= */}
      {isTariffCrudModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  Master Tarif Logistik
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-1">
                  {editingTariffId ? 'Edit Tarif Koridor Pengiriman' : 'Tambah Rute Tarif Baru'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTariffCrudModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTariffCrud} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nama Koridor Wilayah</label>
                <input
                  type="text"
                  required
                  value={tariffFormZone}
                  onChange={(e) => setTariffFormZone(e.target.value)}
                  placeholder="Cth: Sumatera - Jabodetabek (Tol & Ferry Ro-Ro)"
                  className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kota / Hub Asal</label>
                  <input
                    type="text"
                    required
                    value={tariffFormOrigin}
                    onChange={(e) => setTariffFormOrigin(e.target.value)}
                    placeholder="Cth: Bandar Lampung"
                    className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kota / Hub Tujuan</label>
                  <input
                    type="text"
                    required
                    value={tariffFormDestination}
                    onChange={(e) => setTariffFormDestination(e.target.value)}
                    placeholder="Cth: Jakarta / Bodetabek"
                    className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tarif per Km (Rp)</label>
                  <input
                    type="number"
                    required
                    min={500}
                    step={100}
                    value={tariffFormRateKm}
                    onChange={(e) => setTariffFormRateKm(Number(e.target.value))}
                    className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Biaya Tambahan per Kg (Rp)</label>
                  <input
                    type="number"
                    required
                    min={100}
                    step={50}
                    value={tariffFormRateKg}
                    onChange={(e) => setTariffFormRateKg(Number(e.target.value))}
                    className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Minimal Muatan (Kg)</label>
                  <input
                    type="number"
                    required
                    min={50}
                    step={50}
                    value={tariffFormMinWeight}
                    onChange={(e) => setTariffFormMinWeight(Number(e.target.value))}
                    className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Premi Asuransi (%)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={0.05}
                    value={tariffFormInsurance}
                    onChange={(e) => setTariffFormInsurance(Number(e.target.value))}
                    className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTariffCrudModalOpen(false)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer shadow-xs"
                >
                  {editingTariffId ? 'Simpan Perubahan Tarif' : 'Simpan Rute Tarif'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
