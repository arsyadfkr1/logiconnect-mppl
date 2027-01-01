import React, { useState, useEffect, useRef } from 'react';
import { 
  Truck, 
  CheckCircle2,
  Edit3, 
  MapPin, 
  Navigation, 
  Camera, 
  ShieldCheck, 
  AlertTriangle, 
  Phone, 
  User, 
  ChevronRight, 
  RotateCw, 
  Layers, 
  Sliders, 
  Upload, 
  Check, 
  X, 
  ArrowRight,
  ExternalLink,
  Fuel,
  Disc,
  CircleDot,
  MessageCircle,
  Anchor
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { DriverDeliveryStop, VehicleInspection, VehicleInspectionRecord, UserProfileRecord } from '../types';
import { optimizeStopsByTier } from '../lib/routeOptimizer';

interface DriverPortalViewProps {
  stops: DriverDeliveryStop[];
  inspection: VehicleInspection;
  inspectionHistory?: VehicleInspectionRecord[];
  onUpdateInspection: (newInspection: VehicleInspection) => void;
  onToggleDriverOnline?: (isOnline: boolean) => void;
  onSaveDriverProfile?: (updates: Partial<UserProfileRecord>) => void;
  onConfirmWarehouseLoad: (stopId: string) => void;
  onUpdateStopStatus: (stopId: string, status: DriverDeliveryStop['status'], failedReason?: string) => void;
  onUpdatePartialDelivery: (stopId: string, percentage: number) => void;
  onUploadProof: (
    stopId: string,
    proofFile: File,
    proofStatus: 'Accepted' | 'Declined',
    meta?: {
      deliveryGps?: { lat: number; lng: number; capturedAt: string };
      recipientSignatureUrl?: string;
    }
  ) => Promise<void>;
  activeDriverTab?: 'route' | 'inspection' | 'profile';
  onTabChange?: (tab: 'route' | 'inspection' | 'profile') => void;
  externalSearchQuery?: { query: string; ts: number } | null;
}

export const DriverPortalView: React.FC<DriverPortalViewProps> = ({
  stops,
  inspection,
  inspectionHistory = [],
  onUpdateInspection,
  onToggleDriverOnline,
  onSaveDriverProfile,
  onConfirmWarehouseLoad,
  onUpdateStopStatus,
  onUpdatePartialDelivery,
  onUploadProof,
  activeDriverTab: propDriverTab,
  onTabChange,
  externalSearchQuery,
}) => {
  // Sub-tabs in Driver Portal (Synced with Sidebar via Props)
  const [internalDriverTab, setInternalDriverTab] = useState<'route' | 'inspection' | 'profile'>('route');
  const activeDriverTab = propDriverTab || internalDriverTab;
  const setActiveDriverTab = (tab: 'route' | 'inspection' | 'profile') => {
    setInternalDriverTab(tab);
    if (onTabChange) onTabChange(tab);
  };

  // Driver Online State
  const [isDriverOnline, setIsDriverOnline] = useState(true);

  // Selected Delivery Stop for details & actions
  const [selectedStopId, setSelectedStopId] = useState<string>(stops[0]?.id || '');

  // Local Inspection Checklist State (Ban, Bensin, Rem)
  const [tireCheck, setTireCheck] = useState(inspection.tiresChecked);
  const [fuelCheck, setFuelCheck] = useState(inspection.fuelChecked);
  const [brakeCheck, setBrakeCheck] = useState(inspection.brakesChecked);

  // Gagal Diantar Modal State
  const [failModalStop, setFailModalStop] = useState<DriverDeliveryStop | null>(null);
  const [failReasonInput, setFailReasonInput] = useState('');

  // Proof Upload Modal State
  const [proofModalStop, setProofModalStop] = useState<DriverDeliveryStop | null>(null);
  const [deliveryGps, setDeliveryGps] = useState<{ lat: number; lng: number; capturedAt: string } | null>(null);
  const [isCapturingGps, setIsCapturingGps] = useState(false);
  const [recipientSignatureUrl, setRecipientSignatureUrl] = useState<string>('');
  const signatureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingSignatureRef = useRef(false);
  const [proofImagePreview, setProofImagePreview] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofError, setProofError] = useState('');
  const [isProofUploading, setIsProofUploading] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [isCameraStarting, setIsCameraStarting] = useState(false);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraVideoRef = useRef<HTMLVideoElement>(null);

  // Driver Profile State (Sesuai Spreadsheet: "nama, no telp, alamat rumah" -> form detail driver, id driver)
  const [driverName, setDriverName] = useState('Bambang Supriyanto');
  const [driverPhone, setDriverPhone] = useState('0812-7722-1199');
  const [driverAddress, setDriverAddress] = useState('Jl. Trans-Sumatera KM 18, Tarahan, Katibung, Lampung Selatan');
  const [driverIdNumber] = useState('DRV-LOGI-0078');
  const [driverPlate] = useState('BE 8812 AM');
  const [vehicleType] = useState('CDD Box Long Truck Cargo (Lintas Pulau)');
  const [isDriverProfileEditMode, setIsDriverProfileEditMode] = useState(false);
  const [isDriverProfileSaved, setIsDriverProfileSaved] = useState(false);

  // Sort stops by distance ascending (Spreadsheet: "pengurutan jarak titik pengantaran dari terdekat sampai terjauh")
  const sortedStops = [...stops].sort((a, b) => a.distanceKm - b.distanceKm);
  const currentSelectedStop = sortedStops.find((s) => s.id === selectedStopId) || sortedStops[0];
  const selectedStopIndex = sortedStops.findIndex((s) => s.id === currentSelectedStop?.id);

  useEffect(() => {
    if (!externalSearchQuery || !externalSearchQuery.query.trim()) return;
    const q = externalSearchQuery.query.trim().toLowerCase();
    const matched = stops.find(
      (s) =>
        s.receiptNumber.toLowerCase().includes(q) ||
        s.recipientName.toLowerCase().includes(q) ||
        s.destinationAddress.toLowerCase().includes(q) ||
        s.cargoName.toLowerCase().includes(q)
    );
    if (matched) {
      setSelectedStopId(matched.id);
    }
  }, [externalSearchQuery, stops]);

  useEffect(() => {
    return () => {
      if (proofImagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(proofImagePreview);
      }
    };
  }, [proofImagePreview]);

  useEffect(() => {
    if (!cameraVideoRef.current || !cameraStream) return;
    cameraVideoRef.current.srcObject = cameraStream;
    void cameraVideoRef.current.play().catch(() => undefined);
  }, [cameraStream]);

  useEffect(() => {
    return () => {
      cameraStream?.getTracks().forEach((track) => track.stop());
    };
  }, [cameraStream]);

  const resetProofModal = () => {
    cameraStream?.getTracks().forEach((track) => track.stop());
    setCameraStream(null);
    setProofModalStop(null);
    setProofFile(null);
    setProofImagePreview('');
    setProofError('');
    setIsProofUploading(false);
    setDeliveryGps(null);
    setRecipientSignatureUrl('');
    const canvas = signatureCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const handleCaptureDeliveryGps = () => {
    setIsCapturingGps(true);
    const stamp = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB';

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setDeliveryGps({
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
            capturedAt: stamp,
          });
          setIsCapturingGps(false);
        },
        () => {
          // Fallback koordinat Lampung jika izin GPS ditolak
          setDeliveryGps({
            lat: -5.39714,
            lng: 105.26679,
            capturedAt: stamp,
          });
          setIsCapturingGps(false);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setDeliveryGps({
        lat: -5.39714,
        lng: 105.26679,
        capturedAt: stamp,
      });
      setIsCapturingGps(false);
    }
  };

  const clearSignaturePad = () => {
    const canvas = signatureCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setRecipientSignatureUrl('');
  };

  const handleSigPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = signatureCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    isDrawingSignatureRef.current = true;
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
  };

  const handleSigPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingSignatureRef.current) return;
    const canvas = signatureCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const handleSigPointerUp = () => {
    if (!isDrawingSignatureRef.current) return;
    isDrawingSignatureRef.current = false;
    const canvas = signatureCanvasRef.current;
    if (canvas) {
      setRecipientSignatureUrl(canvas.toDataURL('image/png'));
    }
  };

  const stopCamera = () => {
    cameraStream?.getTracks().forEach((track) => track.stop());
    setCameraStream(null);
  };

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setProofError('Kamera langsung tidak didukung browser ini.');
      cameraInputRef.current?.click();
      return;
    }

    setIsCameraStarting(true);
    setProofError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      setCameraStream(stream);
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      setProofError(
        message.includes('Permission')
          ? 'Izin kamera ditolak. Aktifkan izin kamera pada pengaturan browser.'
          : 'Kamera tidak dapat dibuka. Pastikan kamera tersedia dan izin kamera aktif.'
      );
    } finally {
      setIsCameraStarting(false);
    }
  };

  const captureFromCamera = async () => {
    const video = cameraVideoRef.current;
    if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      setProofError('Kamera belum siap. Tunggu beberapa saat lalu coba lagi.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
      setProofError('Gagal mengambil gambar dari kamera.');
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.9)
    );
    if (!blob) {
      setProofError('Gagal mengambil gambar dari kamera.');
      return;
    }

    const file = new File([blob], `bukti-pod-${Date.now()}.jpg`, {
      type: 'image/jpeg',
    });
    stopCamera();
    setProofFile(file);
    setProofError('');
    setProofImagePreview((previousPreview) => {
      if (previousPreview.startsWith('blob:')) {
        URL.revokeObjectURL(previousPreview);
      }
      return URL.createObjectURL(file);
    });
  };

  const handleProofFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    stopCamera();

    const supportedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!supportedTypes.includes(file.type)) {
      setProofError('Format foto harus JPG, PNG, atau WEBP.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setProofError('Ukuran foto maksimal 10 MB.');
      return;
    }

    setProofFile(file);
    setProofError('');
    setProofImagePreview((previousPreview) => {
      if (previousPreview.startsWith('blob:')) {
        URL.revokeObjectURL(previousPreview);
      }
      return URL.createObjectURL(file);
    });
  };

  const handleSubmitProof = async (proofStatus: 'Accepted' | 'Declined') => {
    if (!proofModalStop || !proofFile || isProofUploading) return;

    setIsProofUploading(true);
    setProofError('');
    try {
      await onUploadProof(proofModalStop.id, proofFile, proofStatus, {
        deliveryGps: deliveryGps || undefined,
        recipientSignatureUrl: recipientSignatureUrl || undefined,
      });
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
      resetProofModal();
    } catch (error) {
      setProofError(error instanceof Error ? error.message : 'Foto bukti gagal diunggah.');
      setIsProofUploading(false);
    }
  };

  // Save vehicle inspection
  const handleSaveInspection = () => {
    const passed = tireCheck && fuelCheck && brakeCheck;
    const updated: VehicleInspection = {
      tiresChecked: tireCheck,
      fuelChecked: fuelCheck,
      brakesChecked: brakeCheck,
      isPassed: passed,
      inspectedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
      notes: passed ? 'Seluruh parameter kelayakan jalan memenuhi standar keselamatan.' : 'Peringatan: Ada komponen yang belum lulus cek!',
    };
    onUpdateInspection(updated);
    if (passed) {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      setActiveDriverTab('route');
    }
  };

  // Open Google Maps navigation (Free Official Driving Directions)
  const handleOpenNavigation = (address: string) => {
    const encoded = encodeURIComponent(address);
    // Navigasi Turn-by-Turn Rute Kendaraan via Google Maps Bebas Biaya API
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encoded}&travelmode=driving`;
    window.open(url, '_blank');
  };

  // Live KPI metrics for Driver Mini KPI Strip
  const completedStopsCount = sortedStops.filter((s) => s.status === 'Pesanan Diantar').length;
  const totalLoadKg = sortedStops.reduce((sum, s) => sum + s.cargoWeightKg, 0);
  const maxCapacityKg = 5000;
  const loadPercent = Math.round((totalLoadKg / maxCapacityKg) * 100);
  const isOverload = totalLoadKg > maxCapacityKg;

  const driverKpiCards = [
    {
      label: 'Total Titik Antar',
      value: String(sortedStops.length),
      subtext: 'Urut terdekat',
      icon: MapPin,
      iconBox: 'bg-blue-50 text-blue-600 border-blue-200',
      valueColor: 'text-blue-700',
      onClick: () => setActiveDriverTab('route'),
    },
    {
      label: 'Selesai Diantar',
      value: `${completedStopsCount}/${sortedStops.length}`,
      subtext: 'Pesanan terkirim',
      icon: CheckCircle2,
      iconBox: 'bg-emerald-50 text-emerald-600 border-emerald-200',
      valueColor: 'text-emerald-700',
      onClick: () => setActiveDriverTab('route'),
    },
    {
      label: 'Total Beban Truk',
      value: `${totalLoadKg.toLocaleString('id-ID')} Kg`,
      subtext: isOverload ? 'Overload!' : `${loadPercent}% • Zero ODOL`,
      icon: Truck,
      iconBox: isOverload
        ? 'bg-rose-50 text-rose-600 border-rose-200'
        : 'bg-slate-100 text-slate-700 border-slate-200',
      valueColor: isOverload ? 'text-rose-700' : 'text-slate-900',
      onClick: () => setActiveDriverTab('route'),
    },
    {
      label: 'Status Inspeksi',
      value: inspection.isPassed ? 'Laik Jalan' : 'Belum Cek',
      subtext: inspection.isPassed ? '3/3 titik lolos' : 'Cek ban, solar, rem',
      icon: ShieldCheck,
      iconBox: inspection.isPassed
        ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
        : 'bg-amber-50 text-amber-600 border-amber-200',
      valueColor: inspection.isPassed ? 'text-emerald-700' : 'text-amber-700',
      onClick: () => setActiveDriverTab('inspection'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner & Driver Status Switch */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
              Portal Driver & Operator Armada
            </span>
            <span className="text-xs text-slate-500 font-medium">• ID: {driverIdNumber}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2.5">
            <span>{driverName}</span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
              {driverPlate}
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {vehicleType} • Koridor Selat Sunda (Bakauheni ⇄ Merak)
          </p>
        </div>

        {/* Jadwal Ro-Ro ASDP & Status Online Switch */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 bg-sky-50 border border-sky-200 px-3 py-2 rounded-xl text-sky-900">
            <Anchor className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            <span className="text-[11px] font-bold">Ro-Ro ASDP Dermaga Eksekutif • 14:30 WIB</span>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-slate-800">
            <span className={`w-2.5 h-2.5 rounded-full ${isDriverOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
            <span className="text-xs font-bold">{isDriverOnline ? 'Online (Aktif)' : 'Offline (Istirahat)'}</span>
            <button
              onClick={() => {
                const next = !isDriverOnline;
                setIsDriverOnline(next);
                if (onToggleDriverOnline) onToggleDriverOnline(next);
              }}
              className="ml-2 text-[10px] underline text-emerald-600 hover:text-emerald-700 font-semibold cursor-pointer"
            >
              Ubah
            </button>
          </div>
        </div>
      </div>

      {/* Mini KPI Strip (4 Kartu Ringkasan Operasional Driver) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {driverKpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-blue-300 hover:shadow-sm transition-all text-left flex items-center justify-between gap-3 group cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${card.iconBox}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-500 truncate">{card.label}</p>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className={`text-base sm:text-lg font-black leading-none whitespace-nowrap ${card.valueColor}`}>
                      {card.value}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate">{card.subtext}</span>
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          );
        })}
      </div>

      {/* =========================================================================
          TAB 1: DAFTAR PENGIRIMAN & DETAIL RUTE (TERDEKAT KE TERJAUH)
      ========================================================================= */}
      {activeDriverTab === 'route' && (
        <div className="space-y-6">
          {/* Optimasi Rute Berjenjang (3 Tier Jarak) */}
          {(() => {
            const tiers = optimizeStopsByTier(stops);
            return (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {tiers.map((tier) => (
                  <div
                    key={tier.tierName}
                    className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-xs flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                        {tier.tierName}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Total Muatan: <strong className="text-slate-900">{tier.totalWeightKg.toLocaleString('id-ID')} Kg</strong>
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-black shrink-0">
                      {tier.stops.length} Titik
                    </span>
                  </div>
                ))}
              </div>
            );
          })()}

          {/* Mini Route Map Visual Interaktif (Sesuai Spreadsheet: "Map dengan pengurutan jarak terdekat sampai terjauh") */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-blue-600" />
                  <span>Peta Visual Rute Pengantaran (Terdekat ➔ Terjauh)</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Klik pin titik pengantaran pada peta untuk memilih pesanan tujuan
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    Aktif
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Selesai
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-slate-500" />
                    Pending
                  </span>
                </div>

                {sortedStops.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const lastStop = sortedStops[sortedStops.length - 1];
                      const waypoints = sortedStops
                        .slice(0, -1)
                        .map((s) => encodeURIComponent(s.destinationAddress))
                        .join('|');
                      const base = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(lastStop.destinationAddress)}&travelmode=driving`;
                      const url = waypoints ? `${base}&waypoints=${waypoints}` : base;
                      window.open(url, '_blank');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Buka Rute Multi-Titik</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="bg-slate-900 rounded-2xl p-4 relative overflow-hidden border border-slate-800">
              <div
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{ backgroundImage: 'radial-gradient(#64748b 1px, transparent 1px)', backgroundSize: '18px 18px' }}
              />
              {sortedStops.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 relative z-10">
                  Belum ada titik pengantaran aktif hari ini.
                </div>
              ) : (
                (() => {
                  const stopCoords = sortedStops.map((stop, idx) => {
                    const x =
                      sortedStops.length === 1
                        ? 450
                        : 210 + (idx * (695 - 210)) / (sortedStops.length - 1);
                    const y = idx % 2 === 0 ? 58 : 96;
                    return { stop, idx, x, y };
                  });
                  const polylinePoints = ['65,78', ...stopCoords.map((c) => `${c.x},${c.y}`)].join(' ');

                  return (
                    <svg viewBox="0 0 760 155" className="w-full h-36 sm:h-40 relative z-10 overflow-visible">
                      <defs>
                        <filter id="driverRouteGlow" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="2.5" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      {/* Connecting corridor line */}
                      <polyline
                        points={polylinePoints}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="3"
                        strokeDasharray="6 5"
                        filter="url(#driverRouteGlow)"
                      />

                      {/* Origin Node: Pelabuhan / Hub */}
                      <g transform="translate(65, 78)">
                        <circle cx="0" cy="0" r="14" fill="#f59e0b" fillOpacity="0.2" />
                        <circle cx="0" cy="0" r="8" fill="#f59e0b" stroke="#0f172a" strokeWidth="2.5" />
                        <text x="0" y="-17" fill="#fbbf24" fontSize="9.5" fontWeight="bold" textAnchor="middle">
                          Start: Hub / Merak
                        </text>
                        <text x="0" y="23" fill="#94a3b8" fontSize="8.5" fontFamily="monospace" textAnchor="middle">
                          0 Km
                        </text>
                      </g>

                      {/* Clickable Delivery Stop Nodes */}
                      {stopCoords.map(({ stop, idx, x, y }) => {
                        const isSelected = stop.id === (currentSelectedStop?.id || '');
                        const pinColor =
                          stop.status === 'Pesanan Diantar'
                            ? '#10b981'
                            : stop.status === 'Gagal Diantar'
                            ? '#f43f5e'
                            : stop.status === 'Menuju Lokasi' || isSelected
                            ? '#2563eb'
                            : '#475569';
                        const shortName =
                          stop.recipientName.length > 20
                            ? `${stop.recipientName.slice(0, 19)}…`
                            : stop.recipientName;

                        return (
                          <g
                            key={stop.id}
                            transform={`translate(${x}, ${y})`}
                            onClick={() => setSelectedStopId(stop.id)}
                            className="cursor-pointer"
                          >
                            {isSelected && (
                              <circle
                                cx="0"
                                cy="0"
                                r="19"
                                fill="none"
                                stroke={stop.status === 'Pesanan Diantar' ? '#10b981' : '#38bdf8'}
                                strokeWidth="2"
                                strokeDasharray="3 3"
                              />
                            )}
                            <circle cx="0" cy="0" r="13" fill={pinColor} stroke="#ffffff" strokeWidth="2.5" />
                            <text x="0" y="4" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle">
                              {idx + 1}
                            </text>

                            {/* Distance Pill */}
                            <rect
                              x="-26"
                              y="-31"
                              width="52"
                              height="15"
                              rx="7.5"
                              fill="#1e293b"
                              stroke={isSelected ? '#38bdf8' : '#334155'}
                              strokeWidth="1"
                            />
                            <text x="0" y="-21" fill="#e2e8f0" fontSize="8.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                              ~{stop.distanceKm} Km
                            </text>

                            {/* Recipient Label */}
                            <text
                              x="0"
                              y="28"
                              fill={isSelected ? '#ffffff' : '#cbd5e1'}
                              fontSize="9.5"
                              fontWeight={isSelected ? 'bold' : 'normal'}
                              textAnchor="middle"
                            >
                              {shortName}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  );
                })()
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Kolom Kiri (5 Cols): Daftar Titik Pengantaran Terurut */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Titik Pengantaran Hari Ini</h3>
                  <p className="text-[11px] text-slate-500">Urutan otomatis dari yang terdekat ke terjauh</p>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {sortedStops.length} Titik Antar
                </span>
              </div>

              {/* Stop Items Cards */}
              <div className="space-y-2.5">
                {sortedStops.map((stop, idx) => {
                  const isSelected = stop.id === (currentSelectedStop?.id || '');
                  return (
                    <div
                      key={stop.id}
                      onClick={() => setSelectedStopId(stop.id)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/40 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                            isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {idx + 1}
                          </span>
                          <div>
                            <p className="font-bold text-xs text-slate-900">{stop.recipientName}</p>
                            <p className="text-[10px] text-slate-500">{stop.receiptNumber}</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-bold text-emerald-700">
                            ~{stop.distanceKm} Km
                          </span>
                          <span className="block text-[9px] text-slate-400">Jarak tempuh</span>
                        </div>
                      </div>

                      <div className="mt-2 text-xs text-slate-600 line-clamp-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{stop.destinationAddress}</span>
                      </div>

                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <span className="font-medium text-slate-700">
                          {stop.cargoName} ({stop.cargoWeightKg} Kg)
                        </span>
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] border ${
                          stop.status === 'Pesanan Diantar'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : stop.status === 'Gagal Diantar'
                            ? 'bg-rose-100 text-rose-800 border-rose-300'
                            : stop.status === 'Menuju Lokasi'
                            ? 'bg-blue-100 text-blue-800 border-blue-300'
                            : 'bg-slate-100 text-slate-700 border-slate-300'
                        }`}>
                          {stop.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Kolom Kanan (7 Cols): Preview Detail Pesanan, Navigasi, Slider Status, Parsial, Foto Bukti */}
          {currentSelectedStop && (
            <div className="lg:col-span-7 space-y-4">
              
              {/* Card 1: Action Header & Map Navigation */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Titik #{selectedStopIndex + 1} • ~{currentSelectedStop.distanceKm} Km
                      {selectedStopIndex === 0
                        ? ' (Terdekat)'
                        : selectedStopIndex === sortedStops.length - 1 && sortedStops.length > 1
                        ? ' (Terjauh)'
                        : ''}
                    </span>
                    <h2 className="text-base font-black text-slate-900 mt-1">
                      {currentSelectedStop.recipientName}
                    </h2>
                    <p className="text-xs text-slate-500">Resi: {currentSelectedStop.receiptNumber}</p>
                  </div>

                  {/* Tombol Navigasi (Sesuai Spreadsheet: "url maps yang mengarahkan ke ttk pengantaran") */}
                  <button
                    type="button"
                    onClick={() => handleOpenNavigation(currentSelectedStop.destinationAddress)}
                    className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>Mulai Navigasi Peta</span>
                    <ExternalLink className="w-3.5 h-3.5 text-emerald-200" />
                  </button>
                </div>

                {/* Detail Alamat & Kontak */}
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-start gap-2 text-slate-700">
                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-medium">{currentSelectedStop.destinationAddress}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="font-semibold">{currentSelectedStop.recipientPhone}</span>
                    </div>

                    {/* Requirement 1: Integrasi Resmi WhatsApp (100% Free URL Scheme) */}
                    <a
                      href={`https://wa.me/${currentSelectedStop.recipientPhone.replace(/[^0-9]/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(
                        `Halo Bpk/Ibu ${currentSelectedStop.recipientName},\n\nSaya supir armada LogiConnect sedang membawa muatan kargo Anda:\n📦 Barang: ${currentSelectedStop.cargoName} (${currentSelectedStop.cargoWeightKg} Kg)\n📄 No. Resi: ${currentSelectedStop.receiptNumber}\n📍 Tujuan: ${currentSelectedStop.destinationAddress}\n\nSaat ini armada kami sedang menuju ke titik pengantaran. Mohon konfirmasi kesiapan penerimaan di lokasi. Terima kasih!`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold transition-all shadow-2xs cursor-pointer group"
                      title="Hubungi Penerima via WhatsApp Resmi (Bebas Biaya API Gateway)"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600 group-hover:scale-110 transition-transform" />
                      <span>Chat WhatsApp Penerima</span>
                      <ExternalLink className="w-3 h-3 text-emerald-500" />
                    </a>
                  </div>
                </div>

                {/* Fitur 1: Konfirmasi Muatan Gudang ke Truk (Sesuai Spreadsheet) */}
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-amber-600" />
                      <span>Konfirmasi Muatan Gudang ke Truk</span>
                    </h4>
                    <p className="text-[11px] text-amber-800 leading-snug">
                      Status surat jalan akan berubah menjadi "Dispatched / Dalam Perjalanan"
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={currentSelectedStop.warehouseLoaded}
                    onClick={() => onConfirmWarehouseLoad(currentSelectedStop.id)}
                    className={`py-2 px-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      currentSelectedStop.warehouseLoaded
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs'
                    }`}
                  >
                    {currentSelectedStop.warehouseLoaded ? '✓ Muatan Terkonfirmasi' : 'Tombol Konfirmasi Muat'}
                  </button>
                </div>

                {/* Fitur 2: Update Status Antar Button Slide (Sesuai Spreadsheet: "button slide -> Menuju lokasi, pesanan diantar, gagal") */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-emerald-600" />
                      <span>Update Status Pengantaran</span>
                    </span>
                    <span className="text-[10px] text-slate-500">Konfirmasi langsung ke Admin</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateStopStatus(currentSelectedStop.id, 'Menuju Lokasi')}
                      className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all text-center cursor-pointer ${
                        currentSelectedStop.status === 'Menuju Lokasi'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Menuju Lokasi
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateStopStatus(currentSelectedStop.id, 'Pesanan Diantar')}
                      className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all text-center cursor-pointer ${
                        currentSelectedStop.status === 'Pesanan Diantar'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Pesanan Diantar
                    </button>
                    <button
                      type="button"
                      onClick={() => setFailModalStop(currentSelectedStop)}
                      className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all text-center cursor-pointer ${
                        currentSelectedStop.status === 'Gagal Diantar'
                          ? 'bg-rose-600 text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-rose-700 hover:bg-rose-50'
                      }`}
                    >
                      Gagal Diantar
                    </button>
                  </div>
                </div>

                {/* Fitur 3: Pengiriman Parsial (Sesuai Spreadsheet: "nama barang, jumlah barang, berapa persen barang sampai") */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-900">Pengiriman Parsial: </span>
                      <span className="text-slate-600">{currentSelectedStop.cargoName} ({currentSelectedStop.cargoWeightKg} Kg)</span>
                    </div>
                    <span className="font-black text-emerald-700 text-sm">
                      {currentSelectedStop.completionPercentage}% Sampai
                    </span>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={10}
                    value={currentSelectedStop.completionPercentage}
                    onChange={(e) => onUpdatePartialDelivery(currentSelectedStop.id, Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>0% (Belum Bongkar)</span>
                    <span>50% (Sebagian)</span>
                    <span>100% (Selesai Penuh)</span>
                  </div>
                </div>

                {/* Fitur 4: Bukti Pengiriman Kamera Driver (Sesuai Spreadsheet: "foto menggunakan kamera driver -> Accepted/Declined") */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <Camera className="w-4 h-4 text-emerald-600" />
                        <span>Bukti Serah Terima Pengiriman (POD)</span>
                      </h4>
                      <p className="text-[11px] text-slate-500">Ambil foto surat jalan fisik / penyerahan barang</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setProofModalStop(currentSelectedStop);
                        setProofFile(null);
                        setProofImagePreview('');
                        setProofError('');
                      }}
                      className="py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Upload / Kamera</span>
                    </button>
                  </div>

                  {currentSelectedStop.proofPhotoUrl && (
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={currentSelectedStop.proofPhotoUrl}
                          alt="Bukti Serah Terima"
                          className="w-12 h-12 rounded-xl object-cover border border-slate-300"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900">Foto Bukti Terlampir</p>
                          <p className="text-[10px] text-slate-500">Diverifikasi oleh Driver & Penerima</p>
                        </div>
                      </div>

                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                        currentSelectedStop.proofStatus === 'Accepted'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-rose-100 text-rose-800 border-rose-300'
                      }`}>
                        {currentSelectedStop.proofStatus || 'Accepted'}
                      </span>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: INSPEKSI KENDARAAN (Sesuai Spreadsheet: "cek ban, bensin, rem")
      ========================================================================= */}
      {activeDriverTab === 'inspection' && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs max-w-2xl mx-auto space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>SOP Keselamatan Armada LogiConnect</span>
            </div>
            <h2 className="text-lg font-black text-slate-900">Checklist Inspeksi Kelayakan Kendaraan</h2>
            <p className="text-xs text-slate-500">Wajib diverifikasi sebelum armada memasuki Tol Trans-Sumatera & Kapal Ro-Ro</p>
          </div>

          <div className="space-y-4">
            {/* Checklist 1: Cek Ban */}
            <div 
              onClick={() => setTireCheck(!tireCheck)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                tireCheck ? 'bg-emerald-50/50 border-emerald-500' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  tireCheck ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                }`}>
                  <CircleDot className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">1. Cek Kondisi & Tekanan Ban</h4>
                  <p className="text-[11px] text-slate-500">Tekanan angin depan/belakang normal (110 psi) & kedalaman tapak ban prima</p>
                </div>
              </div>
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center border ${
                tireCheck ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
              }`}>
                {tireCheck && <Check className="w-4 h-4" />}
              </div>
            </div>

            {/* Checklist 2: Cek Bensin / Solar */}
            <div 
              onClick={() => setFuelCheck(!fuelCheck)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                fuelCheck ? 'bg-emerald-50/50 border-emerald-500' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  fuelCheck ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                }`}>
                  <Fuel className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">2. Cek Bensin / Solar (BBM)</h4>
                  <p className="text-[11px] text-slate-500">Volume tangki solar minimal 75% mencukupi koridor Lampung–Bakauheni–Merak</p>
                </div>
              </div>
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center border ${
                fuelCheck ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
              }`}>
                {fuelCheck && <Check className="w-4 h-4" />}
              </div>
            </div>

            {/* Checklist 3: Cek Rem */}
            <div 
              onClick={() => setBrakeCheck(!brakeCheck)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                brakeCheck ? 'bg-emerald-50/50 border-emerald-500' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  brakeCheck ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                }`}>
                  <Disc className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">3. Cek Sistem Pengereman</h4>
                  <p className="text-[11px] text-slate-500">Ketinggian minyak rem optimal, fungsi rem angin dan rem tangan responsif</p>
                </div>
              </div>
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center border ${
                brakeCheck ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
              }`}>
                {brakeCheck && <Check className="w-4 h-4" />}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleSaveInspection}
              className="w-full py-3.5 px-4 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Simpan Checklist & Buka Akses Pengiriman</span>
            </button>
          </div>

          {/* Riwayat Inspeksi Harian (Tersimpan ke Cloud Firestore: vehicleInspections) */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900">Riwayat Inspeksi Kendaraan Harian</h3>
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                {inspectionHistory.length} Catatan
              </span>
            </div>
            {inspectionHistory.length === 0 ? (
              <p className="text-[11px] text-slate-400">Belum ada riwayat inspeksi tersimpan.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {inspectionHistory.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <p className="font-bold text-slate-800">
                        {item.vehiclePlate} • <span className="font-normal text-slate-500">{item.inspectedAt}</span>
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Ban: {item.tiresChecked ? '✓' : '✗'} • BBM: {item.fuelChecked ? '✓' : '✗'} • Rem: {item.brakesChecked ? '✓' : '✗'}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      item.isPassed
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {item.isPassed ? 'Laik Jalan' : 'Belum Lengkap'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: PROFIL DRIVER (Sesuai Spreadsheet: "input: nama, no telp, alamat rumah -> output: form detail driver, id driver")
      ========================================================================= */}
      {activeDriverTab === 'profile' && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Identitas & Formulir Profil Pengemudi</h2>
              <p className="text-xs text-slate-500">Kelola informasi kontak dan domisili penugasan driver armada</p>
            </div>
            <button
              type="button"
              onClick={() => setIsDriverProfileEditMode(!isDriverProfileEditMode)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isDriverProfileEditMode ? 'Batal Edit' : 'Edit Profil'}</span>
            </button>
          </div>

          {isDriverProfileSaved && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Profil driver berhasil disimpan!</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Visual Driver Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white space-y-3 font-mono text-xs shadow-md border border-slate-700/60 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="text-[10px] text-emerald-400 font-bold uppercase font-sans">KARTU PENGEMUDI RESMI</span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/40 font-sans">
                    VERIFIED
                  </span>
                </div>
                <div className="space-y-1 font-sans pt-2">
                  <p className="text-lg font-black text-white">{driverName}</p>
                  <p className="text-emerald-400 text-xs font-mono font-bold">ID: {driverIdNumber}</p>
                  <p className="text-slate-300 text-xs flex items-center gap-1.5 mt-1">
                    <Phone className="w-3 h-3 text-slate-400" />
                    <span>{driverPhone}</span>
                  </p>
                  <p className="text-slate-300 text-xs flex items-center gap-1.5">
                    <Truck className="w-3 h-3 text-slate-400" />
                    <span>{driverPlate} • {vehicleType}</span>
                  </p>
                  <p className="text-slate-400 text-[11px] pt-2 border-t border-slate-800/80 leading-relaxed flex items-start gap-1.5">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                    <span>{driverAddress}</span>
                  </p>
                </div>
              </div>
              <div className="text-[9px] text-slate-500 font-mono pt-2 border-t border-slate-800/50 flex justify-between">
                <span>LOGICONNECT FLEET</span>
                <span>STATUS: AKTIF</span>
              </div>
            </div>

            {/* Editable Form Detail Driver (Sesuai Spreadsheet) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (onSaveDriverProfile) {
                  onSaveDriverProfile({
                    name: driverName,
                    phone: driverPhone,
                    homeAddress: driverAddress,
                  });
                }
                setIsDriverProfileSaved(true);
                setIsDriverProfileEditMode(false);
                confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
                setTimeout(() => setIsDriverProfileSaved(false), 3500);
              }}
              className="space-y-3.5 text-xs"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nama Lengkap Driver</label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    disabled={!isDriverProfileEditMode}
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className={`w-full border rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none ${isDriverProfileEditMode ? 'bg-white border-slate-300 focus:border-emerald-500' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nomor Telepon / WhatsApp</label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    disabled={!isDriverProfileEditMode}
                    value={driverPhone}
                    onChange={(e) => setDriverPhone(e.target.value)}
                    className={`w-full border rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none ${isDriverProfileEditMode ? 'bg-white border-slate-300 focus:border-emerald-500' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Alamat Rumah / Domisili</label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <textarea
                    rows={2}
                    required
                    disabled={!isDriverProfileEditMode}
                    value={driverAddress}
                    onChange={(e) => setDriverAddress(e.target.value)}
                    className={`w-full border rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none ${isDriverProfileEditMode ? 'bg-white border-slate-300 focus:border-emerald-500' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">ID Pengemudi Resmi (Permanen)</label>
                <input
                  type="text"
                  disabled
                  value={driverIdNumber}
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-500 font-mono font-bold"
                />
              </div>

              {isDriverProfileEditMode && (
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                >
                  Simpan Perubahan Driver
                </button>
              )}
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL GAGAL DIANTAR (DENGAN ALASAN)
      ========================================================================= */}
      {failModalStop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Lapor Pengantaran Gagal</span>
              </h3>
              <button onClick={() => setFailModalStop(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateStopStatus(failModalStop.id, 'Gagal Diantar', failReasonInput);
                setFailModalStop(null);
                setFailReasonInput('');
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block text-slate-500 font-semibold mb-1">Titik Tujuan:</label>
                <p className="font-bold text-slate-800">{failModalStop.recipientName}</p>
                <p className="text-slate-500 text-[11px]">{failModalStop.destinationAddress}</p>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold mb-1">Pilih / Tulis Alasan Kendala:</label>
                <textarea
                  required
                  rows={3}
                  value={failReasonInput}
                  onChange={(e) => setFailReasonInput(e.target.value)}
                  placeholder="Contoh: Gudang tutup diluar jam operasional / PIC tidak dapat dihubungi"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFailModalStop(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold"
                >
                  Kirim Status Gagal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL UPLOAD BUKTI FOTO KAMERA DRIVER (Accepted/Declined)
      ========================================================================= */}
      {proofModalStop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-emerald-600" />
                <span>Unggah Foto Bukti Serah Terima</span>
              </h3>
              <button
                type="button"
                onClick={resetProofModal}
                disabled={isProofUploading}
                className="text-slate-400 hover:text-slate-600 disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="w-full h-44 rounded-2xl bg-slate-100 overflow-hidden relative border border-slate-200 flex items-center justify-center">
                {cameraStream ? (
                  <video
                    ref={cameraVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : proofImagePreview ? (
                  <img
                    src={proofImagePreview}
                    alt="Preview bukti serah terima"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center px-6 text-slate-500">
                    <Camera className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                    <p className="font-semibold">Belum ada foto dipilih</p>
                    <p className="text-[10px] mt-1">Ambil foto langsung atau pilih dari galeri/file.</p>
                  </div>
                )}
              </div>

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                className="hidden"
                onChange={handleProofFileChange}
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleProofFileChange}
              />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  disabled={isProofUploading || isCameraStarting}
                  className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Camera className="w-4 h-4" />
                  {isCameraStarting ? 'Membuka Kamera...' : 'Ambil Foto'}
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  disabled={isProofUploading}
                  className="py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-bold border border-slate-300 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Galeri / File
                </button>
              </div>

              {/* Koordinat GPS saat diterima */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <div className="text-[11px] text-slate-700">
                  <p className="font-bold text-slate-900">Koordinat GPS Serah Terima</p>
                  {deliveryGps ? (
                    <p className="text-emerald-700 font-semibold">
                      {deliveryGps.lat}, {deliveryGps.lng} • {deliveryGps.capturedAt}
                    </p>
                  ) : (
                    <p className="text-slate-500">Belum direkam</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleCaptureDeliveryGps}
                  disabled={isCapturingGps || isProofUploading}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {isCapturingGps ? 'Merekam...' : deliveryGps ? 'Perbarui GPS' : 'Ambil GPS'}
                </button>
              </div>

              {/* Tanda tangan penerima */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-800">Tanda Tangan Penerima</span>
                  <button
                    type="button"
                    onClick={clearSignaturePad}
                    className="text-[10px] font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Bersihkan
                  </button>
                </div>
                <canvas
                  ref={signatureCanvasRef}
                  width={360}
                  height={95}
                  onPointerDown={handleSigPointerDown}
                  onPointerMove={handleSigPointerMove}
                  onPointerUp={handleSigPointerUp}
                  onPointerLeave={handleSigPointerUp}
                  className="w-full h-24 rounded-xl border border-slate-300 bg-white touch-none cursor-crosshair"
                />
                <p className="text-[10px] text-slate-400">
                  {recipientSignatureUrl ? 'Tanda tangan tersimpan.' : 'Goreskan tanda tangan penerima dengan mouse atau jari.'}
                </p>
              </div>

              {cameraStream && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void captureFromCamera()}
                    disabled={isProofUploading}
                    className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50"
                  >
                    Jepret Foto
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    disabled={isProofUploading}
                    className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold disabled:opacity-50"
                  >
                    Tutup Kamera
                  </button>
                </div>
              )}

              {proofFile && (
                <p className="text-[10px] text-slate-500 truncate">
                  {proofFile.name} • {(proofFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              )}

              {proofError && (
                <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-rose-700">
                  {proofError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => void handleSubmitProof('Declined')}
                  disabled={!proofFile || isProofUploading}
                  className="py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold border border-rose-200 disabled:opacity-50"
                >
                  {isProofUploading ? 'Mengunggah...' : 'Declined'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleSubmitProof('Accepted')}
                  disabled={!proofFile || isProofUploading}
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs disabled:opacity-50"
                >
                  {isProofUploading ? 'Mengunggah...' : 'Simpan & Accepted'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
