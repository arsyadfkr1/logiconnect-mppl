import React, { useState, useEffect } from 'react';
import { 
  Package, 
  MapPin, 
  Search, 
  FileText, 
  AlertCircle, 
  CheckCircle2, 
  Truck, 
  Clock, 
  Printer, 
  RotateCcw, 
  MessageSquare, 
  X, 
  Send, 
  Building2, 
  Phone, 
  User, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  Layers,
  ChevronRight,
  Filter,
  CreditCard,
  QrCode,
  Radio,
  Waves,
  Navigation,
  ExternalLink,
  MessageCircle,
  Camera,
  Plus,
  Trash2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { BuyerOrder, ComplaintTicket, OrderDeliveryStatus } from '../types';

interface BuyerPortalViewProps {
  orders: BuyerOrder[];
  complaints: ComplaintTicket[];
  onAddOrder: (newOrder: BuyerOrder) => void;
  onCancelOrder: (orderId: string, reason: string) => void;
  onAddComplaint: (newComplaint: ComplaintTicket) => void;
  onPayOrder?: (orderId: string) => void;
  onSimulateExpirePayment?: (orderId: string) => void;
  activeBuyerTab?: 'order' | 'tracking' | 'history' | 'complaints' | 'profile';
  onTabChange?: (tab: 'order' | 'tracking' | 'history' | 'complaints' | 'profile') => void;
  externalTrackQuery?: { query: string; ts: number } | null;
}

export const BuyerPortalView: React.FC<BuyerPortalViewProps> = ({
  orders,
  complaints,
  onAddOrder,
  onCancelOrder,
  onAddComplaint,
  onPayOrder,
  onSimulateExpirePayment,
  activeBuyerTab: propBuyerTab,
  onTabChange,
  externalTrackQuery,
}) => {
  // Sub-tabs in Buyer Portal (Synced with Sidebar via Props)
  const [internalBuyerTab, setInternalBuyerTab] = useState<'order' | 'tracking' | 'history' | 'complaints' | 'profile'>('order');
  const activeBuyerTab = propBuyerTab || internalBuyerTab;
  const setActiveBuyerTab = (tab: 'order' | 'tracking' | 'history' | 'complaints' | 'profile') => {
    setInternalBuyerTab(tab);
    if (onTabChange) onTabChange(tab);
  };

  // 1. Buat Pesanan Form State (Distributor ke Toko Grosir/Ritel)
  const [senderName, setSenderName] = useState('Distributor Nasional FitSport Indonesia');
  const [senderPhone, setSenderPhone] = useState('0812-7788-9900');
  const [originAddress, setOriginAddress] = useState('Gudang Pusat Distribusi Peralatan Olahraga & Barang Jadi, Pergudangan Sentra Niaga Blok C-8');
  const [destinationAddress, setDestinationAddress] = useState('Toko Grosir Prima Fitness & Sports, Ruko Grand Mall Blok B-12, Jakarta Timur');
  const [receiverName, setReceiverName] = useState('Toko Prima Fitness & Sports');
  const [receiverPhone, setReceiverPhone] = useState('0813-2233-4455');
  const [cargoName, setCargoName] = useState('Paket Treadmill Elektrik Foldable & Sepeda Statis Magnetik (Karton Box Siap Jual)');
  const [cargoWeightKg, setCargoWeightKg] = useState<number>(850);
  const [serviceType, setServiceType] = useState<BuyerOrder['serviceType']>('LTL Freight Sharing');

  // Pop-up Estimasi Harga Modal State
  const [isEstimateModalOpen, setIsEstimateModalOpen] = useState(false);
  const [estimatedCostData, setEstimatedCostData] = useState<{
    distanceKm: number;
    baseFare: number;
    weightFare: number;
    insurance: number;
    total: number;
  } | null>(null);

  // Success Order Popup Modal (Output: No Resi)
  const [createdOrderResi, setCreatedOrderResi] = useState<BuyerOrder | null>(null);

  // 2. Tracking State
  const [searchTrackingInput, setSearchTrackingInput] = useState('RESI-2026-LMP08');
  const [trackedOrder, setTrackedOrder] = useState<BuyerOrder | null>(orders[0] || null);

  useEffect(() => {
    if (!externalTrackQuery || !externalTrackQuery.query.trim()) return;
    const q = externalTrackQuery.query.trim();
    setSearchTrackingInput(q);
    const matched = orders.find(
      (o) =>
        o.receiptNumber.toLowerCase().includes(q.toLowerCase()) ||
        o.cargoName.toLowerCase().includes(q.toLowerCase()) ||
        o.receiverName.toLowerCase().includes(q.toLowerCase())
    );
    if (matched) {
      setTrackedOrder(matched);
    }
  }, [externalTrackQuery, orders]);

  useEffect(() => {
    setTrackedOrder((currentOrder) => {
      if (!currentOrder) return currentOrder;
      return orders.find((order) => order.id === currentOrder.id) || currentOrder;
    });
  }, [orders]);

  // 3. History Filter State
  const [historyStatusFilter, setHistoryStatusFilter] = useState<string>('Semua');
  const [historyDateFilter, setHistoryDateFilter] = useState<string>('');

  // 4. Modal Batal Pesanan State
  const [cancelModalOrder, setCancelModalOrder] = useState<BuyerOrder | null>(null);
  const [cancelReasonInput, setCancelReasonInput] = useState('');

  // 5. Modal Komplain State
  const [complaintModalOrder, setComplaintModalOrder] = useState<BuyerOrder | null>(null);
  const [complaintType, setComplaintType] = useState<ComplaintTicket['complaintType']>('Keterlambatan Muatan');
  const [complaintDetail, setComplaintDetail] = useState('');

  // 6. Modal Cetak Nota State
  const [printModalOrder, setPrintModalOrder] = useState<BuyerOrder | null>(null);

  // 7. Profile State (1 time, can edit)
  const [profileName, setProfileName] = useState('Budi Prasetyo');
  const [profilePhone, setProfilePhone] = useState('0812-7788-9900');
  const [profileOfficeAddress, setProfileOfficeAddress] = useState('Gudang Pusat Distribusi FitSport Indonesia, Pergudangan Sentra Barat Blok C-8');
  const [profileCompany, setProfileCompany] = useState('Distributor Nasional FitSport Indonesia');
  const [isProfileSaved, setIsProfileSaved] = useState(false);

  // 8. Address Book (Daftar Alamat Penerima Tersimpan)
  const [savedAddresses, setSavedAddresses] = useState<
    { id: string; label: string; recipientName: string; phone: string; address: string }[]
  >([
    {
      id: 'addr-1',
      label: 'Cabang Utama',
      recipientName: 'Toko Grosir Prima Fitness & Sports',
      phone: '0813-2233-4455',
      address: 'Ruko Grand Mall Blok B-12, Jakarta Timur',
    },
    {
      id: 'addr-2',
      label: 'Grosir',
      recipientName: 'Toko Busana Nusantara Jaya',
      phone: '0877-8899-0011',
      address: 'Pasar Tanah Abang Blok A Lt. 2 No. 88, Jakarta Pusat',
    },
    {
      id: 'addr-3',
      label: 'Retail',
      recipientName: 'CV Mitra Kuliner Rasa',
      phone: '0819-3322-1100',
      address: 'Supermarket Oleh-Oleh Nusantara BSD, Tangerang Selatan',
    },
  ]);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddrLabel, setNewAddrLabel] = useState('Cabang');
  const [newAddrRecipient, setNewAddrRecipient] = useState('');
  const [newAddrPhone, setNewAddrPhone] = useState('');
  const [newAddrFull, setNewAddrFull] = useState('');

  // Calculate Price Estimation
  const handleCalculateEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    const distanceKm = 265; // Bandar Lampung - Jakarta average via Selat Sunda Ro-Ro
    const baseRatePerKm = serviceType === 'Express Logistics' ? 3800 : serviceType === 'Dedicated Truck' ? 4500 : 3200;
    const extraRatePerKg = 450;
    const baseFare = distanceKm * baseRatePerKm * 0.35; // Shared LTL multiplier
    const weightFare = cargoWeightKg * extraRatePerKg;
    const insurance = Math.round((baseFare + weightFare) * 0.015);
    const total = Math.round(baseFare + weightFare + insurance);

    setEstimatedCostData({
      distanceKm,
      baseFare,
      weightFare,
      insurance,
      total,
    });
    setIsEstimateModalOpen(true);
  };

  // Submit and create order
  const handleConfirmOrder = () => {
    if (!estimatedCostData) return;

    // Requirement 2: Automasi Latar Belakang untuk Auto-Generate Nomor Resi yang Berurutan
    const existingSequences = orders
      .map((o) => {
        const match = o.receiptNumber.match(/\d+$/);
        return match ? parseInt(match[0], 10) : 0;
      })
      .filter((n) => !isNaN(n));
    const nextSeq = existingSequences.length > 0 ? Math.max(...existingSequences) + 1 : orders.length + 1;
    const sequentialResi = `RESI-2026-${String(nextSeq).padStart(4, '0')}`;

    // Batas waktu pembayaran: 10 menit kedaluwarsa (Requirement 2)
    const expiryTime = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const newOrder: BuyerOrder = {
      id: `ord-${Date.now()}`,
      receiptNumber: sequentialResi,
      senderName,
      senderPhone,
      originAddress,
      destinationAddress,
      receiverName,
      receiverPhone,
      cargoName,
      cargoWeightKg,
      serviceType,
      distanceKm: estimatedCostData.distanceKm,
      baseRatePerKm: 3200,
      extraRatePerKg: 450,
      insuranceCost: estimatedCostData.insurance,
      totalCost: estimatedCostData.total,
      status: 'Pending',
      paymentStatus: 'pending',
      paymentExpiresAt: expiryTime,
      createdAt: new Date().toLocaleString('id-ID'),
    };

    onAddOrder(newOrder);
    setIsEstimateModalOpen(false);
    setCreatedOrderResi(newOrder);
    setTrackedOrder(newOrder);
    setSearchTrackingInput(newOrder.receiptNumber);
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
  };

  // Handle Cancel Order Submit
  const handleCancelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelModalOrder || !cancelReasonInput.trim()) return;
    onCancelOrder(cancelModalOrder.id, cancelReasonInput);
    setCancelModalOrder(null);
    setCancelReasonInput('');
  };

  // Handle Complaint Submit
  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintModalOrder || !complaintDetail.trim()) return;
    const newTicket: ComplaintTicket = {
      id: `comp-${Date.now()}`,
      ticketNumber: `TIKET-2026-${Math.floor(100 + Math.random() * 900)}`,
      receiptNumber: complaintModalOrder.receiptNumber,
      complaintType,
      detail: complaintDetail,
      status: 'Diproses',
      createdAt: new Date().toLocaleString('id-ID'),
      adminResponse: 'Keluhan Anda telah dicatat oleh Dispatcher Admin SCM dan sedang dikonfirmasikan ke driver armada terkait.',
    };
    onAddComplaint(newTicket);
    setComplaintModalOrder(null);
    setComplaintDetail('');
    setActiveBuyerTab('complaints');
  };

  // Filtered History Orders
  const filteredOrders = orders.filter((o) => {
    const matchesStatus =
      historyStatusFilter === 'Semua'
        ? true
        : historyStatusFilter === 'Belum Dibayar'
        ? o.paymentStatus === 'pending' || o.status === 'Pending'
        : o.status === historyStatusFilter;
    const matchesDate = !historyDateFilter || o.createdAt.includes(historyDateFilter);
    return matchesStatus && matchesDate;
  });

  const headerMeta: Record<
    'order' | 'tracking' | 'history' | 'complaints' | 'profile',
    { title: string; subtitle: string }
  > = {
    order: {
      title: 'Buat Pesanan Kargo Baru',
      subtitle: 'Pesan slot muatan LTL, cek estimasi tarif instan, dan terbitkan nomor resi resmi.',
    },
    tracking: {
      title: 'Lacak Resi & Posisi Muatan',
      subtitle: 'Pantau status pengiriman 3 tahap, radar satelit Selat Sunda, dan rute Google Maps.',
    },
    history: {
      title: 'Riwayat Pesanan & Nota Digital',
      subtitle: 'Filter transaksi berdasarkan tanggal atau status, cetak nota PDF, dan ajukan pembatalan.',
    },
    complaints: {
      title: 'Pusat Komplain & Tiket Pengaduan',
      subtitle: 'Sampaikan kendala pengiriman dan pantau tindak lanjut langsung dari Dispatcher SCM.',
    },
    profile: {
      title: 'Profil Pelanggan & Alamat Penjemputan',
      subtitle: 'Kelola identitas usaha, titik jemput utama, dan akses cepat riwayat pesanan Anda.',
    },
  };

  const activeHeader = headerMeta[activeBuyerTab];

  // Live KPI metrics for Buyer Mini KPI Strip
  const pendingOrders = orders.filter((o) => o.paymentStatus === 'pending' || o.status === 'Pending');
  const inTransitOrders = orders.filter((o) => o.status === 'In Transit' || o.status === 'Dispatched' || o.status === 'Dikemas');
  const deliveredOrders = orders.filter((o) => o.status === 'Delivered');
  const activeComplaints = complaints.filter((c) => c.status !== 'Selesai');

  const miniKpiCards = [
    {
      label: 'Menunggu Bayar',
      count: pendingOrders.length,
      subtext: 'Perlu konfirmasi',
      icon: Clock,
      iconBox: 'bg-amber-50 text-amber-600 border-amber-200',
      countColor: 'text-amber-700',
      onClick: () => {
        if (pendingOrders[0]) {
          setTrackedOrder(pendingOrders[0]);
          setSearchTrackingInput(pendingOrders[0].receiptNumber);
          setActiveBuyerTab('tracking');
        } else {
          setHistoryStatusFilter('Pending');
          setActiveBuyerTab('history');
        }
      },
    },
    {
      label: 'Dalam Pengiriman',
      count: inTransitOrders.length,
      subtext: 'Lacak posisi live',
      icon: Truck,
      iconBox: 'bg-blue-50 text-blue-600 border-blue-200',
      countColor: 'text-blue-700',
      onClick: () => {
        if (inTransitOrders[0]) {
          setTrackedOrder(inTransitOrders[0]);
          setSearchTrackingInput(inTransitOrders[0].receiptNumber);
        }
        setActiveBuyerTab('tracking');
      },
    },
    {
      label: 'Pesanan Selesai',
      count: deliveredOrders.length,
      subtext: 'Siap cetak nota',
      icon: CheckCircle2,
      iconBox: 'bg-emerald-50 text-emerald-600 border-emerald-200',
      countColor: 'text-emerald-700',
      onClick: () => {
        setHistoryStatusFilter('Delivered');
        setActiveBuyerTab('history');
      },
    },
    {
      label: 'Komplain Aktif',
      count: activeComplaints.length,
      subtext: `Total ${complaints.length} tiket`,
      icon: MessageSquare,
      iconBox: 'bg-rose-50 text-rose-600 border-rose-200',
      countColor: 'text-rose-700',
      onClick: () => setActiveBuyerTab('complaints'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Contextual Top Banner (Navigasi tunggal via Sidebar kiri) */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
              Portal Pelanggan & Buyer
            </span>
            <span className="text-xs text-slate-500">• Koridor Sumatera - Jawa</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {activeHeader.title}
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            {activeHeader.subtitle}
          </p>
        </div>
      </div>

      {/* Mini KPI Strip (4 Kartu Ringkasan Status Interaktif) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {miniKpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-emerald-300 hover:shadow-sm transition-all text-left flex items-center justify-between gap-3 group cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${card.iconBox}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-500 truncate">{card.label}</p>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className={`text-lg font-black leading-none ${card.countColor}`}>{card.count}</span>
                    <span className="text-[10px] text-slate-400 truncate">{card.subtext}</span>
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          );
        })}
      </div>

      {/* =========================================================================
          TAB 1: FORM BUAT PESANAN (BUYER) + POP-UP ESTIMASI HARGA
      ========================================================================= */}
      {activeBuyerTab === 'order' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Order Form */}
          <div className="lg:col-span-8 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Form Pengiriman Barang Baru</h2>
                <p className="text-xs text-slate-500">Isi data muatan dan alamat untuk mendapatkan estimasi harga & nomor resi</p>
              </div>
            </div>

            {/* Template Pengiriman Rutin */}
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Template Pengiriman Rutin</span>
                </span>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  Tersimpan (3)
                </span>
              </div>
              <div className="flex flex-wrap gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setCargoName('Paket Treadmill Elektrik Foldable & Sepeda Statis Magnetik (Karton Box)');
                    setCargoWeightKg(850);
                    setSenderName('Distributor Nasional FitSport Indonesia');
                    setOriginAddress('Gudang Pusat Distribusi Peralatan Olahraga Blok C-8');
                    setReceiverName('Toko Grosir Prima Fitness & Sports');
                    setDestinationAddress('Toko Prima Fitness & Sports, Ruko Grand Mall Blok B-12');
                    setReceiverPhone('0813-2233-4455');
                    setServiceType('LTL Freight Sharing');
                  }}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white hover:bg-emerald-50 text-slate-800 hover:text-emerald-700 border border-slate-200 transition-all cursor-pointer"
                >
                  Toko Prima Fitness — Alat Olahraga (850 Kg)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCargoName('Karton Pakaian Jadi, Kemeja & Busana Muslim Siap Pajang');
                    setCargoWeightKg(350);
                    setSenderName('Distributor Tekstil & Busana Harmoni');
                    setOriginAddress('Sentra Gudang Distribusi Pakaian Jadi, Kawasan Industri Talang');
                    setReceiverName('Toko Busana Nusantara Jaya');
                    setDestinationAddress('Pasar Tanah Abang Blok A Lt. 2 No. 88, Jakarta Pusat');
                    setReceiverPhone('0877-8899-0011');
                    setServiceType('Express Logistics');
                  }}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white hover:bg-emerald-50 text-slate-800 hover:text-emerald-700 border border-slate-200 transition-all cursor-pointer"
                >
                  Pasar Tanah Abang — Busana Jadi (350 Kg)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCargoName('Keripik Pisang Kemasan Pouch Siap Jual (Karton Tebal Retail)');
                    setCargoWeightKg(450);
                    setSenderName('Produsen Makanan Ringan Sentra Keripik PU');
                    setOriginAddress('Sentra Pengemasan Makanan Ringan Gang PU No. 15, Bandar Lampung');
                    setReceiverName('CV Mitra Kuliner Rasa');
                    setDestinationAddress('Supermarket Oleh-Oleh Nusantara BSD, Tangerang Selatan');
                    setReceiverPhone('0819-3322-1100');
                    setServiceType('LTL Freight Sharing');
                  }}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white hover:bg-emerald-50 text-slate-800 hover:text-emerald-700 border border-slate-200 transition-all cursor-pointer"
                >
                  Supermarket BSD — Snack Kemasan (450 Kg)
                </button>
              </div>
            </div>

            <form onSubmit={handleCalculateEstimate} className="space-y-4">
              {/* Asal & Tujuan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Alamat Asal (Pengirim)
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-emerald-600 absolute left-3.5 top-3" />
                    <textarea
                      required
                      rows={2}
                      value={originAddress}
                      onChange={(e) => setOriginAddress(e.target.value)}
                      placeholder="Contoh: Gudang Distribusi FitSport Blok C-8, Jakarta / Pergudangan Sentra"
                      className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Alamat Tujuan (Penerima)
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-rose-500 absolute left-3.5 top-3" />
                    <textarea
                      required
                      rows={2}
                      value={destinationAddress}
                      onChange={(e) => setDestinationAddress(e.target.value)}
                      placeholder="Contoh: Toko Grosir Prima Fitness & Sports, Ruko Grand Mall Blok B-12"
                      className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Data Muatan & Berat */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Barang / Produk Distribusi
                  </label>
                  <input
                    type="text"
                    required
                    value={cargoName}
                    onChange={(e) => setCargoName(e.target.value)}
                    placeholder="Contoh: Paket Treadmill Foldable & Sepeda Statis / Karton Pakaian"
                    className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Berat Barang (Kg)
                  </label>
                  <input
                    type="number"
                    min={50}
                    max={15000}
                    required
                    value={cargoWeightKg}
                    onChange={(e) => setCargoWeightKg(Number(e.target.value))}
                    className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 font-bold"
                  />
                </div>
              </div>

              {/* Jenis Layanan Pengiriman */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Jenis Layanan Logistik
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'LTL Freight Sharing', title: 'LTL Freight Sharing', desc: 'Patungan kargo hemat s.d 40%', tag: 'Paling Populer' },
                    { id: 'Dedicated Truck', title: 'Dedicated Truck', desc: 'Satu truk eksklusif langsung', tag: 'Cepat & Aman' },
                    { id: 'Express Logistics', title: 'Express Logistics', desc: 'Prioritas ferry eksekutif 24 Jam', tag: 'Prioritas' },
                  ].map((srv) => (
                    <div
                      key={srv.id}
                      onClick={() => setServiceType(srv.id as any)}
                      className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                        serviceType === srv.id
                          ? 'border-emerald-500 bg-emerald-50/50 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-900">{srv.title}</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          {srv.tag}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">{srv.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Data Kontak Penerima */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Penerima (PIC Buyer)
                  </label>
                  <input
                    type="text"
                    required
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    No. Telepon Penerima
                  </label>
                  <input
                    type="text"
                    required
                    value={receiverPhone}
                    onChange={(e) => setReceiverPhone(e.target.value)}
                    className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Submit Button to Trigger Pop-up Estimasi */}
              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Hitung Estimasi Harga & Lanjut Pesan</span>
                  <ArrowRight className="w-4 h-4 text-white" />
                </button>
              </div>
            </form>
          </div>

          {/* Quick Guide & Benefit Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4 text-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Standardisasi Kargo LogiConnect</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Setiap muatan yang didaftarkan terhubung langsung dengan:
              </p>
              <ul className="text-xs space-y-2.5 text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong className="text-slate-900">Nomor Resi Resmi:</strong> Terbit seketika saat pemesanan dikonfirmasi.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong className="text-slate-900">Surat Jalan QR:</strong> Dokumen legal untuk tol dan jembatan timbang.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong className="text-slate-900">Proteksi Asuransi:</strong> Menjamin keselamatan kargo barang jadi antar-pulau.</span>
                </li>
              </ul>
            </div>

            {/* Quick Resi Tracker Card */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3">
              <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Search className="w-4 h-4 text-emerald-600" />
                <span>Punya Nomor Resi?</span>
              </h4>
              <p className="text-[11px] text-slate-500">
                Cek status muatan secara instan dari pengemasan hingga sampai tujuan:
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchTrackingInput}
                  onChange={(e) => setSearchTrackingInput(e.target.value)}
                  placeholder="Contoh: RESI-2026-LMP08"
                  className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    const found = orders.find((o) => o.receiptNumber.toLowerCase() === searchTrackingInput.trim().toLowerCase());
                    if (found) {
                      setTrackedOrder(found);
                      setActiveBuyerTab('tracking');
                    } else {
                      alert('Nomor resi tidak ditemukan dalam data aktif.');
                    }
                  }}
                  className="px-3.5 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-all cursor-pointer"
                >
                  Lacak
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          POP-UP ESTIMASI HARGA (Sesuai Spreadsheet: "Pop up notif -> detail harga")
      ========================================================================= */}
      {isEstimateModalOpen && estimatedCostData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <CreditCard className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Rincian Estimasi Biaya</h3>
                  <p className="text-[11px] text-slate-500">Kalkulasi rute & tonase muatan</p>
                </div>
              </div>
              <button
                onClick={() => setIsEstimateModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <div className="flex justify-between text-slate-600">
                <span>Rute Koridor:</span>
                <span className="font-semibold text-slate-900">Lampung ➔ Jakarta (~{estimatedCostData.distanceKm} Km)</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Jenis Layanan:</span>
                <span className="font-semibold text-emerald-700">{serviceType}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Berat Muatan Barang:</span>
                <span className="font-semibold text-slate-900">{cargoWeightKg.toLocaleString()} Kg</span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between text-slate-600">
                <span>Tarif Dasar Armada & Ferry:</span>
                <span className="font-medium text-slate-900">Rp {Math.round(estimatedCostData.baseFare).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Biaya Tonase Muatan:</span>
                <span className="font-medium text-slate-900">Rp {Math.round(estimatedCostData.weightFare).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Premi Asuransi Muatan:</span>
                <span className="font-medium text-slate-900">Rp {Math.round(estimatedCostData.insurance).toLocaleString('id-ID')}</span>
              </div>
              <div className="border-t-2 border-slate-300 pt-2 flex justify-between items-center text-sm font-black">
                <span className="text-slate-900">Total Biaya Kirim:</span>
                <span className="text-emerald-700 text-base">Rp {estimatedCostData.total.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 leading-snug">
              *Harga sudah termasuk biaya tiket Ro-Ro Bakauheni–Merak, tol Trans-Sumatera, dan segel Surat Jalan QR resmi.
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsEstimateModalOpen(false)}
                className="py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmOrder}
                className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-xs flex items-center justify-center gap-1.5"
              >
                <span>Konfirmasi & Bayar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          POP-UP NOTIFIKASI OUTPUT NO RESI SETELAH ORDER BERHASIL DIBUAT
      ========================================================================= */}
      {createdOrderResi && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-2xl text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-black text-slate-900">Pesanan Berhasil Dibuat!</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Muatan Anda telah dijadwalkan ke Bursa Konsolidasi LTL. Simpan nomor resi berikut untuk pelacakan:
            </p>

            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300">
              <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Nomor Resi Pengiriman</p>
              <p className="text-xl font-black text-emerald-700 tracking-wider mt-1">{createdOrderResi.receiptNumber}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => {
                  setCreatedOrderResi(null);
                  setActiveBuyerTab('tracking');
                }}
                className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-all cursor-pointer"
              >
                Lacak di Peta
              </button>
              <button
                onClick={() => {
                  setPrintModalOrder(createdOrderResi);
                  setCreatedOrderResi(null);
                }}
                className="py-2.5 px-4 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Nota</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: PELACAKAN MAP & STATUS RESI (Dikemas / Diantar / Terkirim)
      ========================================================================= */}
      {activeBuyerTab === 'tracking' && trackedOrder && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-slate-500">Nomor Resi:</span>
                <span className="text-base font-black text-slate-900 tracking-wider">{trackedOrder.receiptNumber}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  trackedOrder.status === 'Delivered' 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                    : trackedOrder.status === 'In Transit' || trackedOrder.status === 'Dispatched'
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : trackedOrder.status === 'Dikemas'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-slate-100 text-slate-700 border-slate-300'
                }`}>
                  {trackedOrder.status}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {trackedOrder.cargoName} ({trackedOrder.cargoWeightKg} Kg) • {trackedOrder.serviceType}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPrintModalOrder(trackedOrder)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Nota</span>
              </button>
              {trackedOrder.status !== 'Delivered' && trackedOrder.status !== 'Mengajukan Pembatalan' && (
                <button
                  onClick={() => setCancelModalOrder(trackedOrder)}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Batal Pesanan</span>
                </button>
              )}
            </div>
          </div>

          {/* Requirement 2: Notifikasi Automasi Latar Belakang - Batas Waktu Pembayaran (Auto-Cancel) */}
          {trackedOrder.status === 'Pending' && trackedOrder.paymentStatus === 'pending' && (
            <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-300 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-200">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-amber-500 text-white shadow-xs shrink-0">
                  <Clock className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-amber-950">Menunggu Pelunasan Ongkir Kargo</h4>
                    <span className="text-[10px] font-extrabold text-amber-800 bg-amber-200/90 px-2 py-0.5 rounded-full border border-amber-300">
                      Auto-Cancel Aktif
                    </span>
                  </div>
                  <p className="text-[11.5px] text-amber-900 mt-0.5">
                    Sistem latar belakang (*background worker*) akan <strong>otomatis membatalkan pesanan</strong> jika pembayaran tidak diselesaikan sebelum batas waktu kedaluwarsa.
                  </p>
                  <p className="text-xs font-bold text-slate-800 mt-1">
                    Total Tagihan: <span className="text-emerald-700 font-extrabold">Rp {trackedOrder.totalCost.toLocaleString('id-ID')}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onPayOrder && onPayOrder(trackedOrder.id)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Bayar Sekarang (Lunas)</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSimulateExpirePayment && onSimulateExpirePayment(trackedOrder.id)}
                  className="px-3 py-2 rounded-xl bg-amber-100 hover:bg-rose-100 text-amber-950 hover:text-rose-950 border border-amber-300 hover:border-rose-300 font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Simulasikan background job pembatalan pesanan jika waktu pembayaran kedaluwarsa"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Uji Auto-Cancel</span>
                </button>
              </div>
            </div>
          )}

          {/* Notifikasi Jika Pesanan Telah Dibatalkan Otomatis oleh Sistem */}
          {trackedOrder.status === 'Canceled' && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <div>
                <p className="font-bold text-rose-950">Pesanan Telah Dibatalkan:</p>
                <p className="text-[11.5px] text-rose-700 mt-0.5">
                  {trackedOrder.cancelReason || 'Dibatalkan oleh sistem atau pengguna.'}
                </p>
              </div>
            </div>
          )}

          {/* Stepper Status: Dikemas -> Diantar -> Terkirim */}
          <div className="py-4">
            <div className="relative flex items-center justify-between max-w-2xl mx-auto">
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 z-0" />
              <div 
                className="absolute top-1/2 left-0 h-1 bg-emerald-500 -translate-y-1/2 z-0 transition-all duration-500"
                style={{
                  width: trackedOrder.status === 'Delivered' ? '100%' : trackedOrder.status === 'In Transit' || trackedOrder.status === 'Dispatched' ? '50%' : '15%'
                }}
              />

              {/* Step 1: Dikemas */}
              <div className="relative z-10 flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shadow-sm ${
                  trackedOrder.status === 'Pending' || trackedOrder.status === 'Dikemas' || trackedOrder.status === 'Dispatched' || trackedOrder.status === 'In Transit' || trackedOrder.status === 'Delivered'
                    ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  <Package className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-900 mt-2">1. Dikemas</span>
                <span className="text-[10px] text-slate-500">Sentra Produksi</span>
              </div>

              {/* Step 2: Diantar (In Transit) */}
              <div className="relative z-10 flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shadow-sm ${
                  trackedOrder.status === 'Dispatched' || trackedOrder.status === 'In Transit' || trackedOrder.status === 'Delivered'
                    ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                    : 'bg-slate-200 text-slate-400'
                }`}>
                  <Truck className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-900 mt-2">2. Diantar</span>
                <span className="text-[10px] text-slate-500">Tol & Ferry Ro-Ro</span>
              </div>

              {/* Step 3: Terkirim */}
              <div className="relative z-10 flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shadow-sm ${
                  trackedOrder.status === 'Delivered'
                    ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                    : 'bg-slate-200 text-slate-400'
                }`}>
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-900 mt-2">3. Terkirim</span>
                <span className="text-[10px] text-slate-500">Gudang Penerima</span>
              </div>
            </div>
          </div>

          {trackedOrder.proofPhotoUrl && (
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <img
                src={trackedOrder.proofPhotoUrl}
                alt="Bukti serah terima pengiriman"
                className="w-full sm:w-40 h-28 rounded-xl object-cover border border-emerald-300 bg-white"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-emerald-700" />
                  <h4 className="text-xs font-bold text-slate-900">Bukti Serah Terima Pengiriman</h4>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">
                  Foto bukti telah diterima dari driver untuk pesanan ini.
                </p>
                <span className={`inline-block mt-2 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                  trackedOrder.proofStatus === 'Accepted'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : 'bg-rose-100 text-rose-800 border-rose-300'
                }`}>
                  {trackedOrder.proofStatus || 'Accepted'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => window.open(trackedOrder.proofPhotoUrl, '_blank', 'noopener,noreferrer')}
                className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Lihat Foto
              </button>
            </div>
          )}

          {/* Map Simulation & Rincian Pengiriman */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
            {/* Visual Route Corridor Map - Cockpit Viewport (Hybrid Modern) */}
            <div className="lg:col-span-8 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                  </span>
                  <span className="text-xs font-bold text-slate-900">Live Telemetri Satelit Selat Sunda</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                    <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
                    GPS ACTIVE
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
                    SAT-ID: TELKOM-4
                  </span>
                </div>
              </div>

              {/* Stylized Cockpit Telemetry Radar */}
              <div className="w-full h-52 bg-slate-950 rounded-xl relative overflow-hidden flex flex-col justify-between p-3 border border-slate-800 shadow-inner">
                <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#38bdf8 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
                
                {/* HUD Top Bar */}
                <div className="relative z-10 flex items-center justify-between text-[9px] font-mono text-slate-400">
                  <span className="text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    ONLINE TRACKER
                  </span>
                  <span className="text-cyan-400 font-bold">KORIDOR SUMATERA-JAWA</span>
                </div>

                <div className="relative z-10 flex-1 flex items-center justify-center my-0.5">
                  <svg viewBox="0 0 500 120" className="w-full h-full max-h-36 overflow-visible">
                    <defs>
                      <filter id="buyerGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="2.5" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                    </defs>

                    {/* Road base */}
                    <path d="M 40 90 Q 200 40 320 60 T 460 30" fill="none" stroke="#1e293b" strokeWidth="7" strokeLinecap="round" />

                    {/* Route line */}
                    <path d="M 40 90 Q 200 40 260 50" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray="5 5" className="animate-pulse" />
                    <path d="M 260 50 L 320 60" fill="none" stroke="#0ea5e9" strokeWidth="3.5" strokeDasharray="3 3" filter="url(#buyerGlow)" />
                    <path d="M 320 60 T 460 30" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray="5 5" className="animate-pulse" />
                    
                    {/* Sunda Strait Zone Box */}
                    <rect x="250" y="36" width="75" height="36" rx="6" fill="#0284c7" fillOpacity="0.12" stroke="#0284c7" strokeOpacity="0.3" strokeDasharray="2 2" />
                    <text x="287" y="44" fill="#38bdf8" fontSize="6.5" fontFamily="monospace" textAnchor="middle" fontWeight="bold">ASDP RO-RO</text>

                    {/* Origin Pin */}
                    <g transform="translate(40, 90)">
                      <circle cx="0" cy="0" r="10" fill="#10b981" fillOpacity="0.2" />
                      <circle cx="0" cy="0" r="6" fill="#10b981" filter="url(#buyerGlow)" />
                      <circle cx="0" cy="0" r="2.5" fill="#ffffff" />
                      <text x="0" y="16" fill="#f1f5f9" fontSize="9" textAnchor="middle" fontWeight="bold">Lampung</text>
                    </g>

                    {/* Ferry Crossing Pin */}
                    <g transform="translate(287, 56)">
                      <circle cx="0" cy="0" r="8" fill="#0284c7" stroke="#bae6fd" strokeWidth="1" />
                      <text x="0" y="3" fill="#ffffff" fontSize="7.5" textAnchor="middle">🚢</text>
                    </g>

                    {/* Destination Pin */}
                    <g transform="translate(460, 30)">
                      <circle cx="0" cy="0" r="10" fill="#f43f5e" fillOpacity="0.2" />
                      <circle cx="0" cy="0" r="6" fill="#f43f5e" filter="url(#buyerGlow)" />
                      <circle cx="0" cy="0" r="2.5" fill="#ffffff" />
                      <text x="0" y="-10" fill="#f1f5f9" fontSize="9" textAnchor="middle" fontWeight="bold">Jakarta</text>
                    </g>

                    {/* Moving Truck Icon */}
                    <g transform={trackedOrder.status === 'Delivered' ? 'translate(440, 22)' : 'translate(210, 48)'} className="cursor-pointer">
                      <rect x="-26" y="-12" width="52" height="18" rx="4" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" filter="url(#buyerGlow)" />
                      <text x="0" y="1" fill="#ffffff" fontSize="7.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle">🚚 {trackedOrder.assignedFleetPlate || 'BE 8812'}</text>
                    </g>
                  </svg>
                </div>

                {/* HUD Bottom Bar */}
                <div className="relative z-10 flex items-center justify-between text-[9px] font-mono text-slate-400 border-t border-slate-800/80 pt-1.5">
                  <span className="text-slate-400">RUTE: TOL BAKAUHENI ➔ FERRY ASDP ➔ TOL CIKUPA</span>
                  <span className="text-emerald-400 font-semibold">SIGNAL: EXCELLENT (4G/LTE)</span>
                </div>
              </div>

              {/* Status Counters */}
              <div className="grid grid-cols-3 gap-3 text-center text-xs pt-1">
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase">Armada Pengangkut</p>
                  <p className="font-black text-slate-900 mt-0.5 flex items-center justify-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-blue-600" />
                    <span>{trackedOrder.assignedFleetPlate || 'BE 8812 AM'}</span>
                  </p>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase">Supir / Driver</p>
                  <p className="font-black text-slate-900 mt-0.5">{trackedOrder.assignedDriverName || 'Bambang Supriyanto'}</p>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase">Progres Muatan</p>
                  <p className="font-black text-emerald-700 mt-0.5">{trackedOrder.partialPercentage || 75}% Terkirim</p>
                </div>
              </div>
            </div>

            {/* Destination & Contact Card */}
            <div className="lg:col-span-4 bg-slate-50 rounded-2xl p-5 border border-slate-200/90 space-y-4">
              <h4 className="text-xs font-bold text-slate-900 border-b border-slate-200 pb-2">
                Rincian Titik Pengantaran
              </h4>

              <div className="space-y-3 text-xs">
                <div>
                  <p className="text-[10px] font-semibold text-slate-500 uppercase">Alamat Asal:</p>
                  <p className="text-slate-800 mt-0.5 font-medium">{trackedOrder.originAddress}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-500 uppercase">Alamat Tujuan:</p>
                  <p className="text-slate-800 mt-0.5 font-medium">{trackedOrder.destinationAddress}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-500 uppercase">Penerima (PIC):</p>
                  <p className="text-slate-900 font-bold mt-0.5">{trackedOrder.receiverName}</p>
                  <p className="text-slate-600 text-[11px]">{trackedOrder.receiverPhone}</p>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between">
                  <span className="text-slate-500">Total Ongkir:</span>
                  <span className="font-bold text-emerald-700">Rp {trackedOrder.totalCost.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <button
                onClick={() => setComplaintModalOrder(trackedOrder)}
                className="w-full py-2.5 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-amber-600" />
                <span>Ajukan Kendala / Komplain</span>
              </button>

              {/* Requirement 1: Integrasi Google Maps & WhatsApp Resmi (Free Direct Integration) */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  Integrasi Navigasi & Komunikasi (Free):
                </p>

                {/* Google Maps Route Navigation */}
                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(trackedOrder.originAddress)}&destination=${encodeURIComponent(trackedOrder.destinationAddress)}&travelmode=driving`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                  title="Buka Navigasi Rute Pengiriman di Google Maps Resmi (Bebas Biaya)"
                >
                  <Navigation className="w-3.5 h-3.5 text-blue-600" />
                  <span>Rute Google Maps</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>

                {/* WhatsApp Driver Contact */}
                {trackedOrder.assignedDriverName && (
                  <a
                    href={`https://wa.me/6281377889922?text=${encodeURIComponent(
                      `Halo Pak ${trackedOrder.assignedDriverName},\n\nSaya pemilik kargo No. Resi ${trackedOrder.receiptNumber} (${trackedOrder.cargoName}). Ingin konfirmasi posisi armada dan estimasi tiba di ${trackedOrder.destinationAddress}. Terima kasih!`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer group shadow-2xs"
                    title="Hubungi Driver Armada Langsung via WhatsApp Resmi (Bebas Biaya API)"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600 group-hover:scale-110 transition-transform" />
                    <span>Chat Driver via WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: RIWAYAT PESANAN (HISTORY + FILTER TANGGAL & STATUS)
      ========================================================================= */}
      {activeBuyerTab === 'history' && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Riwayat Transaksi Pesanan</h2>
              <p className="text-xs text-slate-500">Filter berdasarkan status pengiriman atau tanggal</p>
            </div>

            {/* Filter Inputs (Sesuai Spreadsheet: "Input: Filter tanggal / status pesanan") */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={historyStatusFilter}
                  onChange={(e) => setHistoryStatusFilter(e.target.value)}
                  className="bg-transparent text-slate-700 focus:outline-none text-xs cursor-pointer"
                >
                  <option value="Semua">Semua Status</option>
                  <option value="Belum Dibayar">Belum Dibayar (Tagihan)</option>
                  <option value="Pending">Pending</option>
                  <option value="Dikemas">Dikemas</option>
                  <option value="In Transit">In Transit</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Mengajukan Pembatalan">Mengajukan Pembatalan</option>
                </select>
              </div>

              <input
                type="date"
                value={historyDateFilter}
                onChange={(e) => setHistoryDateFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Quick Status Filter Pills (Termasuk Filter Tagihan Belum Dibayar) */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {[
              { id: 'Semua', label: `Semua (${orders.length})`, isUnpaid: false },
              {
                id: 'Belum Dibayar',
                label: `Belum Dibayar (${pendingOrders.length})`,
                isUnpaid: true,
              },
              {
                id: 'In Transit',
                label: `In Transit (${orders.filter((o) => o.status === 'In Transit').length})`,
                isUnpaid: false,
              },
              {
                id: 'Delivered',
                label: `Delivered (${deliveredOrders.length})`,
                isUnpaid: false,
              },
              {
                id: 'Mengajukan Pembatalan',
                label: `Pengajuan Batal (${orders.filter((o) => o.status === 'Mengajukan Pembatalan').length})`,
                isUnpaid: false,
              },
            ].map((pill) => {
              const isSelected = historyStatusFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setHistoryStatusFilter(pill.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                    isSelected
                      ? pill.isUnpaid
                        ? 'bg-amber-500 text-white border-amber-500 shadow-2xs'
                        : 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                      : pill.isUnpaid
                      ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {/* Table History (Output: no resi, berat barang, jenis layanan, alamat asal, alamat tujuan, total cost) */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                  <th className="py-3 px-3">No. Resi</th>
                  <th className="py-3 px-3">Barang & Berat</th>
                  <th className="py-3 px-3">Layanan</th>
                  <th className="py-3 px-3">Rute Asal ➔ Tujuan</th>
                  <th className="py-3 px-3">Total Biaya</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Tidak ada pesanan yang sesuai dengan filter.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                        {ord.receiptNumber}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-slate-800">{ord.cargoName}</p>
                        <p className="text-[10px] text-slate-500">{ord.cargoWeightKg.toLocaleString()} Kg</p>
                      </td>
                      <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                        {ord.serviceType}
                      </td>
                      <td className="py-3 px-3 text-slate-600 max-w-xs truncate">
                        {ord.originAddress.split(',')[0]} ➔ {ord.destinationAddress.split(',')[0]}
                      </td>
                      <td className="py-3 px-3 font-bold text-emerald-700 whitespace-nowrap">
                        Rp {ord.totalCost.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          ord.status === 'Delivered'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : ord.status === 'Mengajukan Pembatalan'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : ord.status === 'In Transit'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {ord.status}
                        </span>
                        {(ord.paymentStatus === 'pending' || ord.status === 'Pending') && (
                          <span className="block text-[9.5px] font-bold text-amber-700 mt-1">
                            Tagihan Pending
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap space-x-1.5">
                        {(ord.paymentStatus === 'pending' || ord.status === 'Pending') && onPayOrder && (
                          <button
                            type="button"
                            onClick={() => {
                              onPayOrder(ord.id);
                              confetti({ particleCount: 55, spread: 60, origin: { y: 0.7 } });
                            }}
                            className="px-2.5 py-1 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors cursor-pointer"
                            title="Lunasi tagihan pesanan sekarang"
                          >
                            Bayar
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setTrackedOrder(ord);
                            setActiveBuyerTab('tracking');
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                        >
                          Lacak
                        </button>
                        <button
                          onClick={() => setPrintModalOrder(ord)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition-colors cursor-pointer"
                        >
                          Cetak Nota
                        </button>
                        <button
                          onClick={() => setComplaintModalOrder(ord)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg transition-colors cursor-pointer"
                          title="Ajukan tiket komplain / pengaduan"
                        >
                          Komplain
                        </button>
                        {ord.status !== 'Delivered' && ord.status !== 'Mengajukan Pembatalan' && (
                          <button
                            onClick={() => setCancelModalOrder(ord)}
                            className="px-2.5 py-1 text-[11px] font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg transition-colors cursor-pointer"
                          >
                            Batal
                          </button>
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
          TAB 4: PENGADUAN & TIKET KOMPLAIN (Sesuai Spreadsheet)
      ========================================================================= */}
      {activeBuyerTab === 'complaints' && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Daftar Tiket Komplain & Pengaduan</h2>
              <p className="text-xs text-slate-500">Pusat penanganan kendala muatan oleh Dispatcher Admin SCM</p>
            </div>
            <span className="p-2 bg-amber-50 text-amber-700 rounded-xl">
              <MessageSquare className="w-5 h-5" />
            </span>
          </div>

          <div className="space-y-4">
            {complaints.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs">
                Belum ada tiket komplain aktif.
              </div>
            ) : (
              complaints.map((c) => (
                <div key={c.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">{c.ticketNumber}</span>
                      <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-semibold">
                        Resi: {c.receiptNumber}
                      </span>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      c.status === 'Selesai'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {c.status}
                    </span>
                  </div>

                  <div className="text-xs">
                    <p className="font-semibold text-slate-800">{c.complaintType}:</p>
                    <p className="text-slate-600 mt-0.5">{c.detail}</p>
                  </div>

                  {c.adminResponse && (
                    <div className="p-3 bg-emerald-50/80 rounded-xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
                      <p className="font-bold flex items-center gap-1.5 text-emerald-800 text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Tanggapan Tim Dispatcher Admin:</span>
                      </p>
                      <p className="text-slate-700">{c.adminResponse}</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 5: PROFIL PELANGGAN (Sesuai Spreadsheet: "1 time, can edit")
      ========================================================================= */}
      {activeBuyerTab === 'profile' && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs max-w-4xl mx-auto space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-slate-900">Profil Pelanggan & Alamat Penjemputan</h2>
            <p className="text-xs text-slate-500">Kelola identitas usaha Anda untuk mempercepat pembuatan pesanan</p>
          </div>

          {isProfileSaved && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Data profil pelanggan berhasil diperbarui!</span>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setIsProfileSaved(true);
              setTimeout(() => setIsProfileSaved(false), 3000);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap / PIC Usaha
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Telepon / WhatsApp
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Sentra / Badan Usaha
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={profileCompany}
                  onChange={(e) => setProfileCompany(e.target.value)}
                  className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Alamat Kantor / Rumah (Titik Penjemputan Utama)
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <textarea
                  rows={3}
                  required
                  value={profileOfficeAddress}
                  onChange={(e) => setProfileOfficeAddress(e.target.value)}
                  className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-xs cursor-pointer"
              >
                Simpan Perubahan Profil
              </button>
            </div>
          </form>

          {/* ============================================================
              DAFTAR ALAMAT PENERIMA TERSIMPAN (ADDRESS BOOK B2B)
          ============================================================ */}
          <div className="border-t border-slate-100 pt-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Daftar Alamat Penerima Tersimpan</h3>
                <p className="text-xs text-slate-500">
                  Simpan alamat toko grosir atau cabang langganan untuk pengisian tujuan 1-klik
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddingAddress(!isAddingAddress)}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-center"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isAddingAddress ? 'Batal' : 'Tambah Alamat'}</span>
              </button>
            </div>

            {isAddingAddress && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Label Alamat</label>
                    <input
                      type="text"
                      value={newAddrLabel}
                      onChange={(e) => setNewAddrLabel(e.target.value)}
                      placeholder="Cth: Cabang Bekasi"
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Nama Toko / Penerima</label>
                    <input
                      type="text"
                      value={newAddrRecipient}
                      onChange={(e) => setNewAddrRecipient(e.target.value)}
                      placeholder="Nama toko penerima"
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">No. Telepon Penerima</label>
                    <input
                      type="text"
                      value={newAddrPhone}
                      onChange={(e) => setNewAddrPhone(e.target.value)}
                      placeholder="08xx-xxxx-xxxx"
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Alamat Lengkap Tujuan</label>
                  <input
                    type="text"
                    value={newAddrFull}
                    onChange={(e) => setNewAddrFull(e.target.value)}
                    placeholder="Jalan, Blok Ruko/Gudang, Kota"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (!newAddrRecipient.trim() || !newAddrPhone.trim() || !newAddrFull.trim()) return;
                      setSavedAddresses((prev) => [
                        ...prev,
                        {
                          id: `addr-${Date.now()}`,
                          label: newAddrLabel.trim() || 'Cabang',
                          recipientName: newAddrRecipient.trim(),
                          phone: newAddrPhone.trim(),
                          address: newAddrFull.trim(),
                        },
                      ]);
                      setNewAddrLabel('Cabang');
                      setNewAddrRecipient('');
                      setNewAddrPhone('');
                      setNewAddrFull('');
                      setIsAddingAddress(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer"
                  >
                    Simpan Alamat Tujuan
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {savedAddresses.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200 flex flex-col justify-between gap-3 hover:border-emerald-300 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {item.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSavedAddresses((prev) => prev.filter((a) => a.id !== item.id))}
                        className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Hapus alamat tersimpan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs font-bold text-slate-900">{item.recipientName}</p>
                    <p className="text-[11px] text-slate-600 flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{item.phone}</span>
                    </p>
                    <p className="text-[11px] text-slate-600 flex items-start gap-1.5 leading-relaxed">
                      <MapPin className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item.address}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setReceiverName(item.recipientName);
                      setReceiverPhone(item.phone);
                      setDestinationAddress(`${item.recipientName}, ${item.address}`);
                      setActiveBuyerTab('order');
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Gunakan untuk Pesan</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* ============================================================
              HISTORY DI DALAM PROFILE (Sesuai Spreadsheet: history di dalam profile)
              Output: no resi, berat barang, jenis layanan, alamat asal, alamat tujuan, total cost
          ============================================================ */}
          <div className="border-t border-slate-100 pt-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Riwayat Pesanan Saya</h3>
                <p className="text-xs text-slate-500">Semua transaksi pengiriman kargo Anda tercatat di sini</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBuyerTab('history')}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Lihat Semua</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs">
                Belum ada riwayat pesanan.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                      <th className="py-2.5 px-3">No. Resi</th>
                      <th className="py-2.5 px-3">Barang & Berat</th>
                      <th className="py-2.5 px-3">Layanan</th>
                      <th className="py-2.5 px-3">Rute</th>
                      <th className="py-2.5 px-3">Total</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.slice().reverse().slice(0, 5).map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-slate-900 whitespace-nowrap text-[11px]">
                          {ord.receiptNumber}
                        </td>
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-slate-800 truncate max-w-[120px]">{ord.cargoName}</p>
                          <p className="text-[10px] text-slate-500">{ord.cargoWeightKg.toLocaleString()} Kg</p>
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap text-[11px]">
                          {ord.serviceType}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 max-w-[140px] text-[11px]">
                          <span className="block truncate">{ord.originAddress.split(',')[0]}</span>
                          <span className="block truncate text-slate-400">➔ {ord.destinationAddress.split(',')[0]}</span>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-emerald-700 whitespace-nowrap text-[11px]">
                          Rp {ord.totalCost.toLocaleString('id-ID')}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            ord.status === 'Delivered'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : ord.status === 'Mengajukan Pembatalan'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : ord.status === 'In Transit'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {ord.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-1">
                          <button
                            type="button"
                            onClick={() => {
                              setTrackedOrder(ord);
                              setSearchTrackingInput(ord.receiptNumber);
                              setActiveBuyerTab('tracking');
                            }}
                            className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors cursor-pointer"
                            title="Lacak rute & posisi satelit kargo"
                          >
                            Lacak
                          </button>
                          <button
                            type="button"
                            onClick={() => setPrintModalOrder(ord)}
                            className="px-2 py-0.5 text-[10px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-md transition-colors cursor-pointer"
                            title="Unduh & cetak nota digital"
                          >
                            Nota
                          </button>
                          <button
                            type="button"
                            onClick={() => setComplaintModalOrder(ord)}
                            className="px-2 py-0.5 text-[10px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-md transition-colors cursor-pointer"
                            title="Ajukan tiket pengaduan / komplain"
                          >
                            Komplain
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL BATAL PESANAN (Sesuai Spreadsheet: "input: nama, no pesanan, alasan")
      ========================================================================= */}
      {cancelModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 text-rose-600" />
                <span>Pengajuan Pembatalan Pesanan</span>
              </h3>
              <button onClick={() => setCancelModalOrder(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCancelSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 font-semibold mb-1">Nomor Resi Pesanan</label>
                <input
                  type="text"
                  disabled
                  value={cancelModalOrder.receiptNumber}
                  className="w-full bg-slate-100 rounded-xl px-3 py-2 text-slate-700 font-bold"
                />
              </div>
              <div>
                <label className="block text-slate-500 font-semibold mb-1">Nama Pemohon</label>
                <input
                  type="text"
                  required
                  defaultValue={cancelModalOrder.senderName}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-slate-500 font-semibold mb-1">Alasan Pembatalan</label>
                <textarea
                  required
                  rows={3}
                  value={cancelReasonInput}
                  onChange={(e) => setCancelReasonInput(e.target.value)}
                  placeholder="Contoh: Kesalahan spesifikasi barang / perubahan jadwal gudang"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCancelModalOrder(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold"
                >
                  Ajukan Pembatalan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL KOMPLAIN (Sesuai Spreadsheet: "no pesanan, jenis komplain, detail")
      ========================================================================= */}
      {complaintModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-amber-600" />
                <span>Ajukan Tiket Pengaduan</span>
              </h3>
              <button onClick={() => setComplaintModalOrder(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleComplaintSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 font-semibold mb-1">Nomor Resi Pesanan</label>
                <input
                  type="text"
                  disabled
                  value={complaintModalOrder.receiptNumber}
                  className="w-full bg-slate-100 rounded-xl px-3 py-2 text-slate-700 font-bold"
                />
              </div>
              <div>
                <label className="block text-slate-500 font-semibold mb-1">Jenis Komplain</label>
                <select
                  value={complaintType}
                  onChange={(e) => setComplaintType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                >
                  <option value="Keterlambatan Muatan">Keterlambatan Muatan</option>
                  <option value="Kerusakan Barang">Kerusakan Barang</option>
                  <option value="Salah Alamat Antar">Salah Alamat Antar</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 font-semibold mb-1">Detail Kendala</label>
                <textarea
                  required
                  rows={3}
                  value={complaintDetail}
                  onChange={(e) => setComplaintDetail(e.target.value)}
                  placeholder="Jelaskan kendala pengiriman secara detail..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setComplaintModalOrder(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold"
                >
                  Kirim Pengaduan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL CETAK NOTA / RESI PENGIRIMAN (Sesuai Spreadsheet: "button Cetak Nota")
      ========================================================================= */}
      {printModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="print-document w-full max-w-lg bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <img src="/logoMPPL.png" alt="LogiConnect" className="w-8 h-8 object-contain" />
                <div>
                  <h3 className="text-sm font-black text-slate-900">NOTA & RESI RESMI LOGICONNECT</h3>
                  <p className="text-[10px] text-slate-500">Bukti Pengiriman Sah Multi-Modal Sumatera–Jawa</p>
                </div>
              </div>
              <button onClick={() => setPrintModalOrder(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Document Body */}
            <div className="p-4 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 space-y-4 text-xs font-mono">
              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <div>
                  <span className="text-[10px] text-slate-500">NO. RESI RESMI</span>
                  <p className="text-base font-black text-slate-900">{printModalOrder.receiptNumber}</p>
                </div>
                <div className="w-16 h-16 bg-white p-1 rounded-lg border border-slate-300 flex items-center justify-center">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(`${window.location.origin}/?track=${encodeURIComponent(printModalOrder.receiptNumber)}`)}`}
                    alt={`QR verifikasi ${printModalOrder.receiptNumber}`}
                    className="h-14 w-14 object-contain"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div>
                  <span className="text-[10px] text-slate-500 font-sans font-bold">PENGIRIM:</span>
                  <p className="font-bold text-slate-800">{printModalOrder.senderName}</p>
                  <p className="text-slate-600 text-[10px]">{printModalOrder.originAddress}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-sans font-bold">PENERIMA:</span>
                  <p className="font-bold text-slate-800">{printModalOrder.receiverName}</p>
                  <p className="text-slate-600 text-[10px]">{printModalOrder.destinationAddress}</p>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-2 text-[11px] space-y-1">
                <div className="flex justify-between">
                  <span>Nama Muatan/Barang:</span>
                  <span className="font-bold">{printModalOrder.cargoName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Berat Bersih:</span>
                  <span className="font-bold">{printModalOrder.cargoWeightKg.toLocaleString()} Kg</span>
                </div>
                <div className="flex justify-between">
                  <span>Layanan:</span>
                  <span className="font-bold">{printModalOrder.serviceType}</span>
                </div>
                <div className="flex justify-between text-emerald-800 font-bold border-t border-slate-300 pt-1 text-xs">
                  <span>TOTAL BIAYA:</span>
                  <span>Rp {printModalOrder.totalCost.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>

            <div className="print-actions flex items-center justify-between gap-3">
              <button
                onClick={() => setPrintModalOrder(null)}
                className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="py-2.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Printer className="w-4 h-4" />
                <span>Unduh / Cetak Dokumen (PDF)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
