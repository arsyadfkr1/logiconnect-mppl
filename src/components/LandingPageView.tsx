import React, { useState, useRef } from 'react';
import { 
  Truck, 
  Leaf, 
  ShieldCheck, 
  TrendingDown, 
  Building2, 
  ArrowRight, 
  CheckCircle2, 
  MapPin, 
  Package, 
  ChevronRight,
  Clock,
  Flame,
  Award,
  Search,
  Route,
  Anchor,
  Coffee,
  Factory,
  Lock,
  Sparkles,
  ChevronDown,
  HelpCircle,
  MessageCircleQuestion,
  Dumbbell,
  Shirt,
  ShoppingBag,
  Store,
  Calculator,
  Menu,
  X,
  Home,
  Users,
  Phone,
  Layers,
  Copy,
  FileDown,
  Check,
  Ruler,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';

type LandingSubPage = 'tentang' | 'solusi' | 'jenis-kargo' | 'cara-kerja' | 'cek-tarif' | 'faq';

interface LandingPageViewProps {
  onEnterApp: (targetTab?: string) => void;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({ onEnterApp }) => {
  // Multi-page Public Navigation State (Tentang = Halaman Utama/Beranda)
  const [activePage, setActivePage] = useState<LandingSubPage>('tentang');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [faqSearchQuery, setFaqSearchQuery] = useState<string>('');

  const navMenuItems: { id: LandingSubPage; label: string }[] = [
    { id: 'tentang', label: 'Tentang' },
    { id: 'solusi', label: 'Solusi' },
    { id: 'jenis-kargo', label: 'Jenis Kargo' },
    { id: 'cara-kerja', label: 'Cara Kerja' },
    { id: 'cek-tarif', label: 'Cek Tarif' },
    { id: 'faq', label: 'FAQ' },
  ];

  const navigatePage = (page: LandingSubPage) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Quick Search & Route Widget States (Koridor Sumatera - Jawa)
  const [quickCheckTab, setQuickCheckTab] = useState<'track' | 'route'>('track');
  const [trackingInput, setTrackingInput] = useState<string>('SJ-2026-LMP08');
  const [trackingResult, setTrackingResult] = useState<any | null>(null);

  const [routeOrigin, setRouteOrigin] = useState<string>('Bandar Lampung');
  const [routeDestination, setRouteDestination] = useState<string>('Jakarta Hub');
  const [routeSearchResult, setRouteSearchResult] = useState<string | null>(null);

  // State for Cluster Showcase Tabs & Dynamic Spec Bar
  const [activeClusterTab, setActiveClusterTab] = useState<'sports' | 'fashion' | 'fmcg' | 'retail'>('sports');

  const cargoTechnicalSpecs: Record<
    'sports' | 'fashion' | 'fmcg' | 'retail',
    { rate: string; minWeight: string; packaging: string; handling: string }
  > = {
    sports: {
      rate: 'Mulai Rp 1.800/kg',
      minWeight: '100 Kg',
      packaging: 'Palet / Karton Tebal',
      handling: 'Anti-Benturan & Kargo Berat',
    },
    fashion: {
      rate: 'Mulai Rp 1.500/kg',
      minWeight: '100 Kg',
      packaging: 'Karton Box / Bal Vakum',
      handling: 'Kering & Sekat Bebas Debu',
    },
    fmcg: {
      rate: 'Mulai Rp 1.650/kg',
      minWeight: '100 Kg',
      packaging: 'Karton Double-Wall',
      handling: 'Anti-Tumpuk & Suhu Stabil',
    },
    retail: {
      rate: 'Mulai Rp 1.750/kg',
      minWeight: '150 Kg',
      packaging: 'Bubble Wrap / Crate Kayu',
      handling: 'Anti-Gores & Parsial (%)',
    },
  };
  const activeCargoSpec = cargoTechnicalSpecs[activeClusterTab];

  // State for Interactive FAQ Accordion
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(1);
  const [faqCategoryFilter, setFaqCategoryFilter] = useState<string>('all');
  const [faqFeedback, setFaqFeedback] = useState<Record<number, 'up' | 'down'>>({});

  const renderHighlightedFaqText = (text: string, rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return text;
    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, idx) =>
      part.toLowerCase() === trimmed.toLowerCase() ? (
        <mark
          key={idx}
          className="bg-amber-200/85 text-slate-900 rounded px-0.5 font-semibold"
        >
          {part}
        </mark>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  // State for Interactive Tariff Calculator (#cek-tarif)
  const [calcCargoCategory, setCalcCargoCategory] = useState<'sports' | 'fashion' | 'fmcg' | 'retail'>('sports');
  const [calcCorridorId, setCalcCorridorId] = useState<'lmp-jkt' | 'jkt-lmp' | 'plm-bdg' | 'smg-sby'>('lmp-jkt');
  const [calcWeightKg, setCalcWeightKg] = useState<number>(850);
  const [calcService, setCalcService] = useState<'ltl' | 'express' | 'ftl'>('ltl');
  const [showRouteFormulaInfo, setShowRouteFormulaInfo] = useState<boolean>(false);
  const [calcIncludeInsurance, setCalcIncludeInsurance] = useState<boolean>(true);
  const [showVolumetricCalc, setShowVolumetricCalc] = useState<boolean>(false);
  const [volLengthCm, setVolLengthCm] = useState<number>(120);
  const [volWidthCm, setVolWidthCm] = useState<number>(80);
  const [volHeightCm, setVolHeightCm] = useState<number>(100);
  const [volQtyBox, setVolQtyBox] = useState<number>(10);
  const [copiedQuoteSummary, setCopiedQuoteSummary] = useState<boolean>(false);
  const [highlightResultCard, setHighlightResultCard] = useState<boolean>(false);
  const tariffCalculatorRef = useRef<HTMLDivElement | null>(null);
  const highlightTimeoutRef = useRef<number | null>(null);

  const cargoCategoryLabels: Record<'sports' | 'fashion' | 'fmcg' | 'retail', string> = {
    sports: 'Alat Olahraga',
    fashion: 'Pakaian Jadi',
    fmcg: 'Makanan Kemasan',
    retail: 'Display Ritel',
  };

  const serviceLabels: Record<'ltl' | 'express' | 'ftl', string> = {
    ltl: 'LTL Freight Sharing',
    express: 'Express Logistics',
    ftl: 'Dedicated Truck (1 Truk Penuh)',
  };

  const handleSimulateCategoryTariff = (category: 'sports' | 'fashion' | 'fmcg' | 'retail') => {
    const defaultWeights: Record<'sports' | 'fashion' | 'fmcg' | 'retail', number> = {
      sports: 850,
      fashion: 450,
      fmcg: 400,
      retail: 600,
    };
    setCalcCargoCategory(category);
    setCalcWeightKg(defaultWeights[category]);
    setCalcService('ltl');
    navigatePage('cek-tarif');
  };

  // Interactive Live Monitor Truck Bay State & Solusi Preview Modals
  const [hoveredBay, setHoveredBay] = useState<'fitsport' | 'busana' | 'kuliner' | 'empty' | null>(null);
  const [solusiPreviewModal, setSolusiPreviewModal] = useState<'waybill' | 'esg' | null>(null);

  const truckBayDetails: Record<
    'fitsport' | 'busana' | 'kuliner' | 'empty',
    {
      title: string;
      weight: string;
      cargoType: string;
      sealStatus: string;
      eta: string;
      badgeColor: string;
    }
  > = {
    fitsport: {
      title: 'FitSport Equipment',
      weight: '1.800 Kg',
      cargoType: 'Alat Olahraga & Treadmill Box',
      sealStatus: 'Tersegel QR #LC-881A • Aman',
      eta: 'Tiba ~17:15 WIB (Jakarta Timur)',
      badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
    },
    busana: {
      title: 'Busana Harmoni',
      weight: '1.200 Kg',
      cargoType: 'Karton Pakaian Jadi & Tekstil',
      sealStatus: 'Tersegel QR #LC-882B • Sekat Kering',
      eta: 'Tiba ~17:45 WIB (Tanah Abang)',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    },
    kuliner: {
      title: 'Kuliner Rasa (Snack Box)',
      weight: '900 Kg',
      cargoType: 'Makanan Ringan Kemasan Kering',
      sealStatus: 'Tersegel QR #LC-883C • Suhu 18.4°C',
      eta: 'Tiba ~18:10 WIB (BSD Tangerang)',
      badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
    },
    empty: {
      title: 'Slot Kosong Tersedia',
      weight: '2.100 Kg • 35%',
      cargoType: 'Rute Bandar Lampung ➔ Jakarta Hub',
      sealStatus: 'Jadwal Ro-Ro Eksekutif 14:30 WIB',
      eta: 'Klik untuk simulasi tarif & booking',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    },
  };

  const handleBookRemainingSlot = () => {
    setCalcCorridorId('lmp-jkt');
    setCalcWeightKg(1000);
    setCalcService('ltl');
    navigatePage('cek-tarif');
  };

  const corridorTariffs: Record<
    'lmp-jkt' | 'jkt-lmp' | 'plm-bdg' | 'smg-sby',
    { label: string; distanceKm: number; ratePerKm: number; extraRatePerKg: number; eta: string }
  > = {
    'lmp-jkt': {
      label: 'Bandar Lampung ➔ Jakarta / Bodetabek',
      distanceKm: 265,
      ratePerKm: 3200,
      extraRatePerKg: 450,
      eta: '12–16 Jam (via Ferry Ro-Ro ASDP)',
    },
    'jkt-lmp': {
      label: 'Jakarta / Bodetabek ➔ Bandar Lampung (Arus Balik)',
      distanceKm: 265,
      ratePerKm: 2900,
      extraRatePerKg: 400,
      eta: '12–16 Jam (Diskon Backhaul)',
    },
    'plm-bdg': {
      label: 'Palembang ➔ Bandung / Cimahi',
      distanceKm: 580,
      ratePerKm: 4200,
      extraRatePerKg: 550,
      eta: '24–30 Jam (Tol Trans-Sumatera & Ferry)',
    },
    'smg-sby': {
      label: 'Semarang / Jepara ➔ Surabaya / Sidoarjo',
      distanceKm: 315,
      ratePerKm: 2800,
      extraRatePerKg: 400,
      eta: '8–12 Jam (Tol Trans-Jawa)',
    },
  };

  const activeCorridor = corridorTariffs[calcCorridorId];
  const safeCalcWeight = Math.min(5000, Math.max(100, Number.isFinite(calcWeightKg) ? calcWeightKg : 100));
  const serviceMultiplier = calcService === 'ltl' ? 0.35 : calcService === 'express' ? 0.55 : 1.0;
  const calcBaseFare = Math.round(activeCorridor.distanceKm * activeCorridor.ratePerKm * serviceMultiplier);
  const calcWeightFare = Math.round(safeCalcWeight * activeCorridor.extraRatePerKg);
  const calcInsurance = calcIncludeInsurance ? Math.round((calcBaseFare + calcWeightFare) * 0.015) : 0;
  const calcTotalEstimate = calcBaseFare + calcWeightFare + calcInsurance;

  const ftlBaseFare = Math.round(activeCorridor.distanceKm * activeCorridor.ratePerKm);
  const ftlInsurance = calcIncludeInsurance ? Math.round((ftlBaseFare + calcWeightFare) * 0.015) : 0;
  const ftlComparisonTotal = ftlBaseFare + calcWeightFare + ftlInsurance;
  const calcSavingsAmount = Math.max(0, ftlComparisonTotal - calcTotalEstimate);
  const calcSavingsPercent = ftlComparisonTotal > 0 ? Math.round((calcSavingsAmount / ftlComparisonTotal) * 100) : 0;

  const safeVolL = Math.max(0, Number.isFinite(volLengthCm) ? volLengthCm : 0);
  const safeVolW = Math.max(0, Number.isFinite(volWidthCm) ? volWidthCm : 0);
  const safeVolH = Math.max(0, Number.isFinite(volHeightCm) ? volHeightCm : 0);
  const safeVolQty = Math.max(1, Number.isFinite(volQtyBox) ? volQtyBox : 1);
  const volumetricTotalKg = Math.round(((safeVolL * safeVolW * safeVolH) / 4000) * safeVolQty);
  const clampedVolumetricKg = Math.min(5000, Math.max(100, volumetricTotalKg));
  const calcOccupancyPercent = Math.min(100, Math.round((safeCalcWeight / 5000) * 100));

  const handleCopyQuoteWhatsApp = async () => {
    const insuranceLine = calcIncludeInsurance
      ? `Rp ${calcInsurance.toLocaleString('id-ID')} (Aktif 1,5%)`
      : 'Rp 0 (Nonaktif / Opsional)';
    const savingsLine =
      calcService !== 'ftl' && calcSavingsAmount > 0
        ? `\n• *Penghematan:* Hemat Rp ${calcSavingsAmount.toLocaleString('id-ID')} (${calcSavingsPercent}%) vs 1 Truk Penuh`
        : '';

    const summaryText = [
      '*PENAWARAN ESTIMASI TARIF — LOGICONNECT*',
      '',
      `• *Kategori Kargo:* ${cargoCategoryLabels[calcCargoCategory]} (${cargoTechnicalSpecs[calcCargoCategory].handling})`,
      `• *Koridor Rute:* ${activeCorridor.label} (${activeCorridor.distanceKm} Km)`,
      `• *Berat Muatan:* ${safeCalcWeight.toLocaleString('id-ID')} Kg (~${calcOccupancyPercent}% kapasitas CDD Box Long)`,
      `• *Layanan Armada:* ${serviceLabels[calcService]}`,
      '',
      '*Rincian Estimasi Biaya:*',
      `- Biaya Rute & Armada: Rp ${calcBaseFare.toLocaleString('id-ID')}`,
      `- Biaya Berat Muatan: Rp ${calcWeightFare.toLocaleString('id-ID')}`,
      `- Proteksi Asuransi Kargo: ${insuranceLine}`,
      `*TOTAL ESTIMASI: Rp ${calcTotalEstimate.toLocaleString('id-ID')}*${savingsLine}`,
      `• *Estimasi Tiba (ETA):* ${activeCorridor.eta}`,
      '',
      '_Simulasi resmi dari portal LogiConnect SCM (Tarif dapat dikonfirmasi ulang di menu Buat Pesanan)._',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
    } catch {
      const tempTextarea = document.createElement('textarea');
      tempTextarea.value = summaryText;
      tempTextarea.style.position = 'fixed';
      tempTextarea.style.opacity = '0';
      document.body.appendChild(tempTextarea);
      tempTextarea.focus();
      tempTextarea.select();
      document.execCommand('copy');
      document.body.removeChild(tempTextarea);
    }

    setCopiedQuoteSummary(true);
    window.setTimeout(() => setCopiedQuoteSummary(false), 2500);
  };

  const handleDownloadQuotePdf = () => {
    const quoteId = `QT-LC-${Date.now().toString().slice(-6)}`;
    const todayFormatted = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    const quoteHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Penawaran Estimasi Tarif LogiConnect - ${quoteId}</title>
  <style>
    * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; }
    body { margin: 0; padding: 32px; color: #0f172a; background: #ffffff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #10b981; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 20px; font-weight: 800; color: #0f172a; }
    .brand span { color: #10b981; }
    .sub { font-size: 12px; color: #64748b; margin-top: 4px; }
    .meta { text-align: right; font-size: 12px; color: #475569; }
    .meta strong { color: #0f172a; display: block; font-size: 13px; }
    .title { font-size: 16px; font-weight: 800; letter-spacing: 0.4px; margin-bottom: 16px; color: #0f172a; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 24px; }
    .box { border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px; background: #f8fafc; }
    .box-label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 4px; }
    .box-value { font-size: 13px; font-weight: 700; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    th, td { padding: 11px 14px; border-bottom: 1px solid #e2e8f0; font-size: 13px; text-align: left; }
    th { background: #f1f5f9; color: #475569; font-size: 11px; text-transform: uppercase; }
    td.num, th.num { text-align: right; }
    .total-row td { background: #0f172a; color: #ffffff; font-weight: 800; font-size: 15px; border-bottom: none; }
    .total-row td.num { color: #34d399; }
    .savings { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; padding: 12px 14px; border-radius: 10px; font-size: 12px; font-weight: 600; margin-bottom: 20px; }
    .note { font-size: 11px; color: #64748b; line-height: 1.6; border-top: 1px dashed #cbd5e1; padding-top: 14px; }
    @media print { body { padding: 16px; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">Logi<span>Connect</span></div>
      <div class="sub">Platform Konsolidasi Logistik Multimodal B2B Sumatera–Jawa</div>
    </div>
    <div class="meta">
      <strong>No. Penawaran: ${quoteId}</strong>
      Tanggal Cetak: ${todayFormatted}
    </div>
  </div>
  <div class="title">PENAWARAN ESTIMASI TARIF PENGIRIMAN (QUOTATION)</div>
  <div class="grid">
    <div class="box">
      <div class="box-label">Koridor Rute</div>
      <div class="box-value">${activeCorridor.label} (${activeCorridor.distanceKm} Km)</div>
    </div>
    <div class="box">
      <div class="box-label">Kategori Kargo &amp; Handling</div>
      <div class="box-value">${cargoCategoryLabels[calcCargoCategory]} • ${cargoTechnicalSpecs[calcCargoCategory].handling}</div>
    </div>
    <div class="box">
      <div class="box-label">Berat Muatan &amp; Okupansi</div>
      <div class="box-value">${safeCalcWeight.toLocaleString('id-ID')} Kg (~${calcOccupancyPercent}% dari CDD Box Long 5.000 Kg)</div>
    </div>
    <div class="box">
      <div class="box-label">Layanan &amp; Estimasi Tiba</div>
      <div class="box-value">${serviceLabels[calcService]} • ${activeCorridor.eta}</div>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Komponen Biaya</th>
        <th>Keterangan</th>
        <th class="num">Nominal</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Biaya Rute &amp; Armada</td>
        <td>Proporsi ${Math.round(serviceMultiplier * 100)}% dari tarif 1 truk penuh (${activeCorridor.distanceKm} Km)</td>
        <td class="num">Rp ${calcBaseFare.toLocaleString('id-ID')}</td>
      </tr>
      <tr>
        <td>Biaya Berat Muatan</td>
        <td>${safeCalcWeight.toLocaleString('id-ID')} Kg × Rp ${activeCorridor.extraRatePerKg.toLocaleString('id-ID')}/Kg</td>
        <td class="num">Rp ${calcWeightFare.toLocaleString('id-ID')}</td>
      </tr>
      <tr>
        <td>Proteksi Asuransi Kargo (1,5%)</td>
        <td>${calcIncludeInsurance ? 'Polis perlindungan kargo multimodal darat & ferry aktif' : 'Tidak diaktifkan oleh pengguna (opsional)'}</td>
        <td class="num">${calcIncludeInsurance ? `Rp ${calcInsurance.toLocaleString('id-ID')}` : 'Rp 0 (Nonaktif)'}</td>
      </tr>
      <tr class="total-row">
        <td colspan="2">ESTIMASI TOTAL BIAYA PENGIRIMAN</td>
        <td class="num">Rp ${calcTotalEstimate.toLocaleString('id-ID')}</td>
      </tr>
    </tbody>
  </table>
  ${
    calcService !== 'ftl' && calcSavingsAmount > 0
      ? `<div class="savings">Efisiensi Biaya Patungan (LTL): Hemat <strong>Rp ${calcSavingsAmount.toLocaleString('id-ID')} (${calcSavingsPercent}%)</strong> dibandingkan sewa 1 truk penuh senilai Rp ${ftlComparisonTotal.toLocaleString('id-ID')}.</div>`
      : ''
  }
  <div class="note">
    Catatan: Dokumen ini merupakan estimasi penawaran biaya resmi dari kalkulator publik LogiConnect untuk keperluan persetujuan internal/purchasing B2B. Tarif final dan penerbitan e-Surat Jalan ber-QR dikonfirmasi saat pembuatan pesanan di Portal Pelanggan.
  </div>
</body>
</html>`;

    const printWindow = window.open('', '_blank', 'width=860,height=760');
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(quoteHtml);
      printWindow.document.close();
      printWindow.focus();
      window.setTimeout(() => {
        printWindow.print();
      }, 250);
    } else {
      const blob = new Blob([quoteHtml], { type: 'text/html;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const downloadLink = document.createElement('a');
      downloadLink.href = blobUrl;
      downloadLink.download = `Penawaran-Tarif-LogiConnect-${quoteId}.html`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(blobUrl);
    }
  };

  const handleSimulateCorridorFromTable = (id: 'lmp-jkt' | 'jkt-lmp' | 'plm-bdg' | 'smg-sby') => {
    setCalcCorridorId(id);
    if (tariffCalculatorRef.current) {
      tariffCalculatorRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (highlightTimeoutRef.current !== null) {
      window.clearTimeout(highlightTimeoutRef.current);
    }
    setHighlightResultCard(true);
    highlightTimeoutRef.current = window.setTimeout(() => {
      setHighlightResultCard(false);
      highlightTimeoutRef.current = null;
    }, 1600);
  };

  const faqData: {
    id: number;
    category: string;
    categoryLabel: string;
    question: string;
    answer: string;
    highlights: string[];
    action?: {
      label: string;
      onClick: () => void;
    };
  }[] = [
    {
      id: 1,
      category: 'ltl',
      categoryLabel: 'Bursa LTL & Tarif',
      question: 'Bagaimana cara distributor / toko grosir dengan muatan parsial (< 1.000 Kg) bergabung di bursa muatan LTL?',
      answer: 'Di bursa LogiShare, sistem secara otomatis mengonsolidasikan pesanan barang jadi berdasarkan volume dan berat kargo (misal: peralatan fitness berat & box kemasan dipisahkan dengan kargo busana). Anda cukup memilih rute tujuan (cth: Jakarta ➔ Lampung / Palembang), menentukan tonase, dan memesan slot tanpa perlu menyewa 1 armada truk penuh (FTL). Biaya dihitung proporsional per kilogram.',
      highlights: ['Bisa kirim mulai dari 100 Kg', 'Hemat biaya pengiriman s.d 40%', 'Pemisahan kargo aman & higienis'],
      action: {
        label: 'Simulasikan Tarif LTL',
        onClick: () => {
          setCalcService('ltl');
          navigatePage('cek-tarif');
        },
      },
    },
    {
      id: 2,
      category: 'security',
      categoryLabel: 'Surat Jalan & Keamanan',
      question: 'Apakah kargo barang jadi kami diasuransikan selama penyeberangan kapal ferry di Selat Sunda?',
      answer: 'Ya, 100% terlindungi. Setiap Surat Jalan digital yang diterbitkan melalui platform LogiConnect sudah terintegrasi dengan polis proteksi kargo multimodal (darat & penyeberangan laut). Barang jadi Anda terlindungi dari risiko kerusakan di perjalanan darat, cuaca pelabuhan Bakauheni/Merak, hingga serah terima di toko ritel/grosir tujuan.',
      highlights: ['Kompensasi klaim kerusakan', 'Proteksi penyeberangan laut terdaftar', 'Segel barcode anti-manipulasi'],
    },
    {
      id: 3,
      category: 'security',
      categoryLabel: 'Surat Jalan & Keamanan',
      question: 'Bagaimana cara verifikasi Surat Jalan digital di pos timbang atau pemeriksaan pelabuhan?',
      answer: 'Setiap Surat Jalan digital dilengkapi dengan Secure QR-Code berstandar kriptografi dan stempel timbangan digital resmi. Petugas jembatan timbang atau pengemudi cukup memindai QR code via kamera smartphone untuk melihat status manifes, berat kotor/bersih, ID pengemudi, dan nomor segel kontainer secara instan tanpa perlu berkas fisik kertas yang rentan hilang atau rusak.',
      highlights: ['Scan QR instan tanpa kertas fisik', 'Tervalidasi jembatan timbang resmi', 'Riwayat GPS & log waktu transparan'],
      action: {
        label: 'Lihat Alur Kerja Sistem',
        onClick: () => navigatePage('cara-kerja'),
      },
    },
    {
      id: 4,
      category: 'billing',
      categoryLabel: 'Biaya & Kerjasama',
      question: 'Berapa biaya langganan untuk menggunakan platform LogiConnect?',
      answer: 'Bebas biaya pendaftaran dan gratis untuk seluruh distributor barang jadi, toko grosir, dan mitra ritel koridor Jawa–Sumatera. LogiConnect menerapkan model efisiensi transparan berbasis komisi minimal yang dihitung dari total penghematan ongkos kirim saat memesan slot bursa bersama.',
      highlights: ['Bebas biaya langganan bulanan', 'Akses penuh modul Portal Pelanggan, Driver, & Dispatcher', 'Skema efisiensi tarif transparan'],
    },
    {
      id: 5,
      category: 'route',
      categoryLabel: 'Koridor & Penyeberangan',
      question: 'Bagaimana sistem memastikan keamanan fisik kargo box tertutup selama perjalanan?',
      answer: 'Armada CDD Box Long di ekosistem kami dilengkapi modul sensor IoT telemetri nirkabel. Data GPS live tracking, guncangan suspensi, dan waktu tempuh dikirimkan secara berkala ke cloud dan dapat dipantau langsung di kartu Live Monitor Dashboard oleh pengirim maupun toko penerima secara real-time.',
      highlights: ['Sensor GPS live via satelit', 'Notifikasi status perjalanan otomatis', 'Aman untuk peralatan olahraga & barang jadi ritel'],
    },
    {
      id: 6,
      category: 'route',
      categoryLabel: 'Koridor & Penyeberangan',
      question: 'Apakah LogiConnect melayani rute arus balik (Backhaul) dari Sumatera kembali ke Jawa?',
      answer: 'Tentu saja. Salah satu fitur unggulan kami adalah optimalisasi muatan balik (Backhaul Optimization). Truk yang telah membongkar kargo barang jadi di Sumatera dapat diisi kembali dengan produk manufaktur, tekstil, atau kemasan lokal untuk dibawa kembali ke Jabodetabek dengan potongan tarif s.d. 45%.',
      highlights: ['Diskon muatan balik s.d 45%', 'Mendukung distribusi ritel dua arah', 'Mengurangi truk berjalan kosong (zero empty trips)'],
      action: {
        label: 'Lihat Rute Koridor',
        onClick: () => {
          setCalcCorridorId('jkt-lmp');
          setCalcService('ltl');
          navigatePage('cek-tarif');
        },
      },
    },
    {
      id: 7,
      category: 'security',
      categoryLabel: 'Surat Jalan & Keamanan',
      question: 'Bagaimana alur klaim jika terjadi kerusakan kargo atau selisih jumlah saat serah terima (POD)?',
      answer: 'Jika ditemukan kerusakan kemasan, barang kurang, atau segel terbuka saat serah terima, catat temuan di berita acara Proof of Delivery (POD) bersama driver lalu ajukan tiket melalui menu Pusat Komplain di Portal Pelanggan maksimal 1×24 jam dengan melampirkan foto barang dan nomor resi. Tim Dispatcher dan asuransi akan memverifikasi bukti POD untuk proses penggantian sesuai polis aktif.',
      highlights: ['Pengajuan langsung via Pusat Komplain', 'Batas pelaporan 1×24 jam pasca-POD', 'Tervalidasi foto & stempel waktu digital'],
      action: {
        label: 'Buka Portal Pelanggan',
        onClick: () => onEnterApp('auth_login'),
      },
    },
    {
      id: 8,
      category: 'ltl',
      categoryLabel: 'Bursa LTL & Tarif',
      question: 'Kapan batas maksimal pemesanan slot LTL (cut-off time) sebelum truk berangkat dari Hub?',
      answer: 'Untuk keberangkatan armada CDD Box Long reguler dari Hub Lampung maupun Hub Jakarta (jadwal penyeberangan Ferry Ro-Ro sore), batas maksimal konfirmasi pesanan dan penyerahan kargo (cut-off time) adalah pukul 11:00 WIB pada hari keberangkatan yang sama. Pesanan yang masuk setelah pukul 11:00 WIB akan otomatis dijadwalkan pada kloter armada berikutnya keesokan hari.',
      highlights: ['Cut-off time reguler 11:00 WIB', 'Jadwal ferry eksekutif sore hari', 'Antrean otomatis ke kloter berikutnya'],
      action: {
        label: 'Cek Estimasi & Slot',
        onClick: () => {
          setCalcService('ltl');
          navigatePage('cek-tarif');
        },
      },
    },
    {
      id: 9,
      category: 'billing',
      categoryLabel: 'Biaya & Kerjasama',
      question: 'Apakah LogiConnect menyediakan invoice resmi / faktur untuk kebutuhan pembukuan toko dan distributor?',
      answer: 'Ya. Setiap pesanan yang telah diverifikasi otomatis menerbitkan ringkasan penawaran, e-Surat Jalan ber-QR, dan invoice/faktur tagihan resmi lengkap dengan rincian biaya rute, berat kargo, serta proteksi asuransi (jika diaktifkan). Dokumen siap diunduh dari Riwayat Pesanan atau diekspor sebagai PDF untuk keperluan pembukuan dan persetujuan purchasing B2B.',
      highlights: ['Invoice & faktur resmi per pengiriman', 'Rincian transparan rute, berat, & asuransi', 'Siap cetak PDF untuk pembukuan B2B'],
      action: {
        label: 'Coba Unduh Contoh Penawaran',
        onClick: () => navigatePage('cek-tarif'),
      },
    },
  ];

  // Handler for Quick Waybill Search
  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingInput.trim()) return;

    setTrackingResult({
      code: trackingInput.trim().toUpperCase(),
      status: 'Dalam Pengiriman (Lintas Selat Sunda)',
      carrier: 'Armada CDD Box Long #04',
      currentLocation: 'Tol Bakauheni KM 87 (Dermaga Eksekutif)',
      eta: 'Hari ini, 17:30 WIB (Ferry Ro-Ro ➔ Jakarta)',
      cargoType: 'Konsolidasi LTL (Alat Olahraga & Pakaian Jadi)',
    });
  };

  // Handler for Quick Route Search
  const handleRouteSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setRouteSearchResult(`Tersedia: Rute ${routeOrigin} ➔ ${routeDestination} (Armada CDD Box Long via Ferry Eksekutif, sisa 2.100 Kg)`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-blue-600 selection:text-white">
      {/* =========================================================================
          1. HEADER NAVBAR: LIGHT GLASSMORPHISM (MODERN SAAS)
      ========================================================================= */}
      <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-8 py-3.5 transition-all shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo & Platform Name */}
          <div 
            className="flex items-center gap-3 cursor-pointer group" 
            onClick={() => navigatePage('tentang')}
            title="Kembali ke Halaman Utama (Tentang)"
          >
            <img 
              src="/logoMPPL.png" 
              alt="Logo LogiConnect" 
              className="h-12 w-auto object-contain group-hover:scale-105 transition-transform drop-shadow-2xs" 
            />
            <div className="flex items-center gap-2.5">
              <span className="text-2xl tracking-tight text-slate-900 flex items-center">
                <span className="font-extrabold text-slate-900">Logi</span>
                <span className="font-semibold text-emerald-600">Connect</span>
              </span>
            </div>
          </div>

          {/* Nav Links: 6 Menu Halaman Penuh + Teks Hijau Saat Aktif */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-xs">
            {navMenuItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigatePage(item.id)}
                  className={`transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'text-emerald-600 font-bold'
                      : 'text-slate-600 hover:text-emerald-600 font-semibold'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Action CTAs: Masuk, Daftar Mitra & Mobile Menu Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* 1. Tombol Masuk */}
            <button
              onClick={() => onEnterApp('auth_login')}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
              title="Masuk ke Akun Mitra yang Sudah Terdaftar"
            >
              Masuk
            </button>

            {/* 2. Tombol Daftar Mitra */}
            <button
              onClick={() => onEnterApp('auth_register')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all shadow-sm cursor-pointer"
              title="Daftarkan Bengkel / Sentra UMKM Anda"
            >
              <span>Daftar Mitra</span>
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </button>

            {/* 3. Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              aria-label="Toggle Menu Navigasi"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pt-3 border-t border-slate-200/80 max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-3 gap-2 animate-in fade-in slide-in-from-top-2 duration-150">
            {navMenuItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigatePage(item.id)}
                  className={`px-3 py-2 rounded-xl text-xs text-left border cursor-pointer ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 font-bold'
                      : 'bg-slate-50 text-slate-700 border-slate-200/70 font-semibold'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Shared Breadcrumb Bar for Dedicated Sub-pages */}
        {activePage !== 'tentang' && (
          <div className="bg-white border-b border-slate-200/80 px-4 lg:px-8 py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2 text-slate-500">
                <button
                  type="button"
                  onClick={() => navigatePage('tentang')}
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-emerald-600 transition-colors cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Tentang</span>
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-bold text-emerald-700">
                  {navMenuItems.find((item) => item.id === activePage)?.label}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigatePage('tentang')}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] transition-colors cursor-pointer"
              >
                ← Kembali ke Halaman Utama
              </button>
            </div>
          </div>
        )}

        {/* =====================================================================
            HALAMAN UTAMA: TENTANG LOGICONNECT (HERO + KEUNGGULAN + SEKILAS + HUB)
        ===================================================================== */}
        {activePage === 'tentang' && (
          <>

      {/* =========================================================================
          2. HERO SECTION: KORIDOR SUMATERA – JAWA (SELAT SUNDA MULTIMODAL)
      ========================================================================= */}
      <section className="relative pt-8 pb-16 px-4 lg:px-8 overflow-hidden bg-[#F8FAFC] border-b border-slate-200">
        
        {/* 1. Pattern Titik-Titik Halus (Dot Matrix) di seluruh latar */}
        <div 
          className="absolute inset-0 z-0 opacity-40 pointer-events-none" 
          style={{ backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)', backgroundSize: '24px 24px' }}
        />

        {/* 2. Semburat Cahaya Hijau & Biru Sangat Samar di Kanan (Belakang Truk) */}
        <div className="absolute -top-24 right-0 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* 3. Garis Rute Kurva SVG Mengalir Halus di Latar (Tanpa label teks yang bertabrakan dengan kartu) */}
        <svg 
          className="absolute inset-0 w-full h-full z-0 pointer-events-none opacity-30" 
          viewBox="0 0 1440 800" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="routeGradientGreen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#059669" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0.7" />
            </linearGradient>
            <linearGradient id="routeGradientAmber" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.3" />
              <stop offset="60%" stopColor="#D97706" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.6" />
            </linearGradient>
            <filter id="glowGreen" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* RUTE 1 (PRIMARY): Koridor Trans-Sumatera -> Selat Sunda -> Jabodetabek */}
          <path 
            d="M 120 540 Q 420 380 660 410 Q 810 425 960 380 T 1420 310" 
            stroke="#10B981" 
            strokeWidth="3" 
            strokeOpacity="0.15" 
          />
          <path 
            d="M 120 540 Q 420 380 660 410 Q 810 425 960 380 T 1420 310" 
            stroke="url(#routeGradientGreen)" 
            strokeWidth="2.5" 
            strokeDasharray="8 8" 
            className="animate-flow-route"
            filter="url(#glowGreen)"
          />

          {/* RUTE 2 (FEEDER AGRO): Sentra Palembang & Metro -> Hub Penyeberangan */}
          <path 
            d="M 180 260 Q 450 320 660 410 Q 810 425 960 380 T 1360 480" 
            stroke="#F59E0B" 
            strokeWidth="2" 
            strokeOpacity="0.15" 
          />
          <path 
            d="M 180 260 Q 450 320 660 410 Q 810 425 960 380 T 1360 480" 
            stroke="url(#routeGradientAmber)" 
            strokeWidth="2" 
            strokeDasharray="6 6" 
            className="animate-flow-route-rev" 
          />

          {/* BEACON 1: Partikel Kargo Bergerak di Rute Utama (Sumatera -> Jawa) */}
          <g>
            <circle r="4" fill="#059669" />
            <circle r="9" fill="#10B981" opacity="0.3">
              <animate attributeName="r" values="6;12;6" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.5;0.1;0.5" dur="2s" repeatCount="indefinite" />
            </circle>
            <animateMotion
              path="M 120 540 Q 420 380 660 410 Q 810 425 960 380 T 1420 310"
              dur="16s"
              repeatCount="indefinite"
            />
          </g>

          {/* BEACON 2: Partikel Kapal Ferry Ro-Ro Menyeberang Selat Sunda (Bakauheni <-> Merak) */}
          <g>
            <circle r="4" fill="#D97706" />
            <circle r="8" fill="#F59E0B" opacity="0.4">
              <animate attributeName="r" values="5;10;5" dur="1.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.6;0.15;0.6" dur="1.5s" repeatCount="indefinite" />
            </circle>
            <animateMotion
              path="M 660 410 Q 810 425 960 380"
              dur="7s"
              repeatCount="indefinite"
            />
          </g>

          {/* Titik simpul dekoratif halus tanpa label teks bertabrakan */}
          <circle cx="360" cy="420" r="5" fill="#10B981" opacity="0.45" />
          <circle cx="660" cy="410" r="5" fill="#059669" opacity="0.45" />
          <circle cx="960" cy="380" r="5" fill="#F59E0B" opacity="0.45" />
          <circle cx="1220" cy="335" r="5" fill="#0284C7" opacity="0.45" />
        </svg>

        <div className="max-w-7xl mx-auto relative z-10 space-y-6">
          
          {/* Main 2-Column Hero Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            
            {/* ================= LEFT COLUMN ================= */}
            <div className="lg:col-span-7 space-y-5">
              
              {/* Badge Informasi Komersial Koridor Lintas Sumatera - Jawa */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-300 text-xs font-semibold text-amber-900 shadow-xs">
                <span className="text-amber-600 font-bold">🚚 Info Rute:</span>
                <span>Layanan Muatan Bersama (LTL) Koridor Sumatera ⇄ Jawa Aktif Hari Ini</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-black tracking-tight text-slate-900 leading-[1.18]">
                Kirim Muatan Antar-Pulau Lebih Hemat,{' '}
                <span className="text-[#059669] underline decoration-[#10b981] decoration-4 underline-offset-8">
                  Tanpa Harus Sewa Satu Truk Penuh.
                </span>
              </h1>

              {/* Sub-headline Praktis & Masuk Akal */}
              <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed max-w-2xl">
                Punya muatan <strong className="text-slate-900 font-bold">500 kg sampai 2 ton</strong> tapi berat di ongkos kalau harus sewa satu truk sendiri? 
                LogiConnect menggabungkan kargo Anda dengan sesama pelaku usaha yang rutenya searah. 
                Bayar hanya untuk ruang yang Anda pakai, barang tetap aman tersekat, dan perjalanan armada terpantau langsung hingga gudang tujuan.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => onEnterApp('auth_login')}
                  className="px-5 py-3 rounded-xl text-xs sm:text-sm font-bold text-slate-950 bg-[#00c48c] hover:bg-[#00b07d] shadow-sm flex items-center gap-2 transition-all cursor-pointer"
                  title="Masuk Menggunakan Akun Bisnis Mitra Terdaftar"
                >
                  <Lock className="w-4 h-4 text-slate-950" />
                  <span>Masuk Akun Mitra</span>
                  <ArrowRight className="w-4 h-4 text-slate-950" />
                </button>
                <button
                  type="button"
                  onClick={() => navigatePage('cek-tarif')}
                  className="px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                  title="Hitung Estimasi Tarif Pengiriman LTL"
                >
                  <Calculator className="w-4 h-4 text-emerald-600" />
                  <span>Simulasi Cek Tarif</span>
                </button>
              </div>

              {/* ================= PANEL "CEPAT CEK & RUTE" (SISTEM TAB RINGKAS) ================= */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-md space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="text-xs font-bold text-slate-900 tracking-wide flex items-center gap-1.5">
                    <Route className="w-4 h-4 text-blue-600" />
                    <span>Cepat Cek Logistik Lintas Pulau</span>
                  </div>

                  <div className="p-1 bg-slate-100 rounded-xl flex items-center gap-1 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setQuickCheckTab('track')}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        quickCheckTab === 'track'
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Lacak Surat Jalan
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickCheckTab('route')}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        quickCheckTab === 'route'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Cek Rute Patungan
                    </button>
                  </div>
                </div>

                {quickCheckTab === 'track' ? (
                  <div className="space-y-2.5">
                    <form onSubmit={handleTrackSubmit} className="space-y-1.5">
                      <label className="block text-[9.5px] text-slate-500 font-bold uppercase">
                        Nomor Resi / Surat Jalan
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="text"
                          value={trackingInput}
                          onChange={(e) => setTrackingInput(e.target.value)}
                          placeholder="Contoh: SJ-2026-LMP08"
                          className="flex-1 h-10 bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl px-3.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#00c48c]"
                        />
                        <button
                          type="submit"
                          className="h-10 px-5 bg-[#00c48c] hover:bg-[#00b07d] text-slate-950 font-bold text-xs rounded-xl shrink-0 whitespace-nowrap transition-colors shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Search className="w-3.5 h-3.5 text-slate-950" />
                          <span>Lacak Posisi Truk</span>
                        </button>
                      </div>
                    </form>

                    {trackingResult && (
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 font-semibold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>
                          {trackingResult.carrier} • {trackingResult.currentLocation} (ETA: {trackingResult.eta})
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <form onSubmit={handleRouteSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                      <div className="sm:col-span-4">
                        <label className="block text-[9.5px] text-slate-500 font-bold uppercase mb-1">Asal</label>
                        <select
                          value={routeOrigin}
                          onChange={(e) => setRouteOrigin(e.target.value)}
                          className="w-full h-10 bg-slate-50 hover:bg-white border border-slate-300 rounded-xl px-3 text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-500 cursor-pointer"
                        >
                          <option>Bandar Lampung</option>
                          <option>Metro Hub</option>
                          <option>Palembang Hub</option>
                          <option>Kotabumi</option>
                        </select>
                      </div>
                      <div className="sm:col-span-5">
                        <label className="block text-[9.5px] text-slate-500 font-bold uppercase mb-1">Tujuan</label>
                        <select
                          value={routeDestination}
                          onChange={(e) => setRouteDestination(e.target.value)}
                          className="w-full h-10 bg-slate-50 hover:bg-white border border-slate-300 rounded-xl px-3 text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-500 cursor-pointer"
                        >
                          <option>Jakarta Hub</option>
                          <option>Tangerang Hub</option>
                          <option>Bandung Hub</option>
                          <option>Palembang Hub</option>
                        </select>
                      </div>
                      <div className="sm:col-span-3">
                        <button
                          type="submit"
                          className="w-full h-10 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors shadow-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Search className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Cari Rute</span>
                        </button>
                      </div>
                    </form>

                    {routeSearchResult && (
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 font-semibold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{routeSearchResult}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>

            {/* ================= RIGHT COLUMN: LIVE MONITOR DISTRIBUSI BARANG JADI ================= */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xl space-y-4">
                
                {/* Header Kartu */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <img 
                      src="/logoMPPL.png" 
                      alt="Logo LogiConnect" 
                      className="w-8 h-8 object-contain shrink-0" 
                    />
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <span>Live Shared Trip Monitor</span>
                      </h3>
                      <p className="text-[10px] text-slate-500 flex items-center gap-1">
                        <span>Rute Lintas Selat Sunda Aktif Hari Ini</span>
                        <span className="text-[#059669] text-xs">📶</span>
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold text-[#059669] bg-emerald-50 border border-emerald-300 flex items-center gap-1.5 whitespace-nowrap">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
                    </span>
                    Buka Booking
                  </span>
                </div>

                {/* Milestone Transit Timeline: Lampung -> Bakauheni -> Jakarta */}
                <div className="space-y-1.5 text-center bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 px-1">
                    <span className="flex items-center gap-1.5 text-emerald-700">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                      Status: Melaju di Tol KM 87
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      🚢 Jadwal Ro-Ro: 14:30 WIB
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs px-2 pt-1">
                    <div className="flex items-center gap-1">
                      <span className="text-slate-800 font-bold">Bandar Lampung</span>
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                    </div>
                    <div className="flex-1 mx-3 flex items-center justify-center relative">
                      <div className="w-full border-t-2 border-dashed border-emerald-400" />
                      {/* Live GPS Truck Indicator on Route */}
                      <div className="absolute left-[38%] -top-3 flex flex-col items-center">
                        <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-emerald-400 text-[9px] font-black text-emerald-300 shadow-md flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                          TRK-87
                        </span>
                      </div>
                      <div className="absolute px-1 bg-slate-50 text-[9px] text-slate-500 flex items-center gap-0.5 mt-4">
                        <span>Selat Sunda</span>
                        <MapPin className="w-3 h-3 text-slate-400" />
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#059669]" />
                      <span className="text-slate-800 font-bold">Jakarta Hub</span>
                    </div>
                  </div>
                </div>

                {/* ================= THE TRUCK CONTAINER: MUATAN KONSOLIDASI BARANG JADI ================= */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span>CDD Box Long Truck Cargo (Lintas Pulau)</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    </span>
                    <button
                      type="button"
                      onClick={handleBookRemainingSlot}
                      className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-all shadow-sm hover:shadow-md cursor-pointer flex items-center gap-1 whitespace-nowrap"
                      title="Simulasikan tarif & booking sisa slot 2.100 Kg rute Bandar Lampung – Jakarta"
                    >
                      <span>Booking Slot Sisa</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  {/* SVG TRUCK GRAFIK LENGKAP DENGAN TOOLTIP HOVER INTERAKTIF */}
                  <div className="relative">
                    {hoveredBay && (
                      <div className="absolute -top-2 -translate-y-full left-1/2 -translate-x-1/2 z-30 w-72 max-w-[94%] bg-slate-950/95 backdrop-blur-md text-white rounded-xl p-3 border border-slate-700 shadow-2xl pointer-events-none animate-in fade-in duration-150">
                        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-800">
                          <span className="text-xs font-bold text-white truncate">
                            {truckBayDetails[hoveredBay].title}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0 ${truckBayDetails[hoveredBay].badgeColor}`}>
                            {truckBayDetails[hoveredBay].weight}
                          </span>
                        </div>
                        <div className="pt-1.5 space-y-1 text-[11px]">
                          <p className="text-slate-200 font-medium">{truckBayDetails[hoveredBay].cargoType}</p>
                          <p className="text-emerald-400 font-semibold text-[10.5px]">{truckBayDetails[hoveredBay].sealStatus}</p>
                          <p className="text-slate-400 text-[10px]">{truckBayDetails[hoveredBay].eta}</p>
                        </div>
                      </div>
                    )}

                  <div className="w-full bg-slate-900 rounded-2xl p-2.5 border border-slate-800 relative overflow-hidden shadow-inner">
                    <svg viewBox="0 0 520 162" className="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
                      <defs>
                        <radialGradient id="wheelRim" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#94a3b8" />
                          <stop offset="60%" stopColor="#475569" />
                          <stop offset="100%" stopColor="#1e293b" />
                        </radialGradient>
                        <linearGradient id="cabinGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#475569" />
                          <stop offset="60%" stopColor="#64748b" />
                          <stop offset="100%" stopColor="#94a3b8" />
                        </linearGradient>
                        {/* Sorot Lampu Depan Truk (Headlight Beam) */}
                        <linearGradient id="headlightBeam" x1="100%" y1="50%" x2="0%" y2="50%">
                          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.75" />
                          <stop offset="50%" stopColor="#fef9c3" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
                        </linearGradient>
                      </defs>

                      {/* --- HEADLIGHT BEAM CONE (SOROT LAMPU DEPAN KE KIRI) --- */}
                      <polygon points="23,90 0,60 0,130 23,104" fill="url(#headlightBeam)" />

                      {/* --- MOVING HIGHWAY ROAD MARKINGS (ASPAL TOL BERGERAK) --- */}
                      <line x1="0" y1="146" x2="520" y2="146" stroke="#334155" strokeWidth="4" />
                      <line 
                        x1="-60" 
                        y1="146" 
                        x2="580" 
                        y2="146" 
                        stroke="#10b981" 
                        strokeWidth="2.5" 
                        strokeDasharray="30 22" 
                        className="animate-road-move" 
                        strokeOpacity="0.85" 
                      />

                      {/* --- TRUCK BODY WRAPPER DENGAN SUSPENSI GETARAN HALUS (CHASSIS BOUNCE) --- */}
                      <g className="animate-truck-bounce">
                        {/* Chassis Frame */}
                        <rect x="70" y="112" width="430" height="12" rx="3" fill="#0f172a" stroke="#334155" strokeWidth="1" />

                        {/* Truck Cabin (Menghadap ke Kiri) */}
                        <path 
                          d="M 68 115 
                             L 30 115 
                             A 6 6 0 0 1 24 109 
                             L 24 65 
                             C 24 50, 32 40, 50 38 
                             L 72 38 
                             A 4 4 0 0 1 76 42 
                             L 76 115 Z" 
                          fill="url(#cabinGrad)" 
                          stroke="#334155" 
                          strokeWidth="1.5" 
                        />
                        
                        {/* Cabin Windshield */}
                        <path 
                          d="M 28 65 
                             C 28 54, 34 46, 48 44 
                             L 66 44 
                             L 66 65 Z" 
                          fill="#0f172a" 
                          stroke="#0284c7" 
                          strokeWidth="1" 
                        />

                        {/* Side Door Window */}
                        <path 
                          d="M 68 46 
                             L 72 46 
                             L 72 65 
                             L 68 65 Z" 
                          fill="#1e293b" 
                        />

                        {/* Front Headlight Bulbs */}
                        <rect x="23" y="90" width="4" height="10" rx="1.5" fill="#fef08a" className="animate-pulse" />
                        
                        {/* Front Bumper */}
                        <rect x="21" y="102" width="7" height="12" rx="2" fill="#1e293b" />
                        <line x1="28" y1="80" x2="72" y2="80" stroke="#475569" strokeWidth="1" />

                        {/* Cabin Side Mirror */}
                        <rect x="19" y="52" width="4" height="13" rx="1" fill="#334155" />

                        {/* --- CARGO BOX CONTAINER (ON CHASSIS) --- */}
                        <rect x="76" y="24" width="428" height="90" rx="6" fill="#020617" stroke="#475569" strokeWidth="1.5" />

                        {/* BAY 1: FitSport Equipment (Blue - Interactive Hover) */}
                        <g
                          onMouseEnter={() => setHoveredBay('fitsport')}
                          onMouseLeave={() => setHoveredBay(null)}
                          className="cursor-pointer"
                        >
                          <rect
                            x="82"
                            y="28"
                            width="96"
                            height="82"
                            rx="4"
                            fill="#0284c7"
                            fillOpacity={hoveredBay === 'fitsport' ? 1 : 0.9}
                            stroke="#ffffff"
                            strokeWidth={hoveredBay === 'fitsport' ? 2 : 0}
                          />
                          <text x="130" y="56" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">FitSport</text>
                          <text x="130" y="70" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">Equipment</text>
                          <text x="130" y="86" fill="#bae6fd" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">🏋️ 1.800 Kg</text>
                        </g>

                        {/* BAY 2: Busana Harmoni (Green - Interactive Hover) */}
                        <g
                          onMouseEnter={() => setHoveredBay('busana')}
                          onMouseLeave={() => setHoveredBay(null)}
                          className="cursor-pointer"
                        >
                          <rect
                            x="184"
                            y="28"
                            width="96"
                            height="82"
                            rx="4"
                            fill="#10b981"
                            fillOpacity={hoveredBay === 'busana' ? 1 : 0.9}
                            stroke="#ffffff"
                            strokeWidth={hoveredBay === 'busana' ? 2 : 0}
                          />
                          <text x="232" y="56" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">Busana</text>
                          <text x="232" y="70" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">Harmoni</text>
                          <text x="232" y="86" fill="#a7f3d0" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">👕 1.200 Kg</text>
                        </g>

                        {/* BAY 3: Mitra Kuliner Rasa (Orange - Interactive Hover) */}
                        <g
                          onMouseEnter={() => setHoveredBay('kuliner')}
                          onMouseLeave={() => setHoveredBay(null)}
                          className="cursor-pointer"
                        >
                          <rect
                            x="286"
                            y="28"
                            width="96"
                            height="82"
                            rx="4"
                            fill="#f97316"
                            fillOpacity={hoveredBay === 'kuliner' ? 1 : 0.9}
                            stroke="#ffffff"
                            strokeWidth={hoveredBay === 'kuliner' ? 2 : 0}
                          />
                          <text x="334" y="56" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">Kuliner Rasa</text>
                          <text x="334" y="70" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">(Snack Box)</text>
                          <text x="334" y="86" fill="#fed7aa" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">📦 900 Kg</text>
                        </g>

                        {/* BAY 4: Sisa 35% (Interactive Click -> Pre-filled Cek Tarif) */}
                        <g
                          onMouseEnter={() => setHoveredBay('empty')}
                          onMouseLeave={() => setHoveredBay(null)}
                          onClick={handleBookRemainingSlot}
                          className="cursor-pointer"
                        >
                          <rect 
                            x="388" 
                            y="28" 
                            width="110" 
                            height="82" 
                            rx="4" 
                            fill="#78350f" 
                            fillOpacity={hoveredBay === 'empty' ? 0.85 : 0.6} 
                            stroke={hoveredBay === 'empty' ? '#fef08a' : '#f59e0b'} 
                            strokeWidth={hoveredBay === 'empty' ? 3 : 2.5} 
                            strokeDasharray="8 5" 
                            className="animate-flow-route"
                          />
                          <text x="443" y="56" fill="#fde68a" fontSize="12" fontWeight="black" textAnchor="middle" fontFamily="sans-serif">Sisa 35%</text>
                          <text x="443" y="72" fill="#fef08a" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">2.100 Kg Slot</text>
                          <rect
                            x="404"
                            y="81"
                            width="78"
                            height="20"
                            rx="5"
                            fill={hoveredBay === 'empty' ? '#fef08a' : '#fbbf24'}
                            stroke="#ffffff"
                            strokeWidth={hoveredBay === 'empty' ? 1.5 : 0}
                          />
                          <text x="443" y="94.5" fill="#0f172a" fontSize="8.5" fontWeight="black" textAnchor="middle" fontFamily="sans-serif">BOOKING →</text>
                        </g>

                        {/* --- IOT TELEMETRY SCANLINE (LASER PEMINDAI KAPASITAS & SUHU) --- */}
                        <g>
                          <line x1="82" y1="26" x2="82" y2="112" stroke="#38bdf8" strokeWidth="2.5" strokeOpacity="0.85">
                            <animate attributeName="x1" values="84;496;84" dur="4.2s" repeatCount="indefinite" />
                            <animate attributeName="x2" values="84;496;84" dur="4.2s" repeatCount="indefinite" />
                            <animate attributeName="strokeOpacity" values="0.9;0.35;0.9" dur="4.2s" repeatCount="indefinite" />
                          </line>
                        </g>
                      </g>

                      {/* --- 4 WHEELS DENGAN ANIMASI ROTASI DINAMIS (COUNTER-CLOCKWISE SPIN) --- */}
                      {/* Roda Depan (x=48) */}
                      <g transform="translate(48, 124)">
                        <path d="M -22 -2 A 22 22 0 0 1 22 -2" fill="none" stroke="#334155" strokeWidth="3" />
                        <circle cx="0" cy="0" r="16" fill="#020617" stroke="#334155" strokeWidth="1.5" />
                        <circle cx="0" cy="0" r="10" fill="url(#wheelRim)" />
                        {/* Spoke Ruji Berputar Cepat */}
                        <g>
                          <line x1="-9" y1="0" x2="9" y2="0" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
                          <line x1="0" y1="-9" x2="0" y2="9" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
                          <animateTransform 
                            attributeName="transform" 
                            type="rotate" 
                            from="0 0 0" 
                            to="-360 0 0" 
                            dur="0.85s" 
                            repeatCount="indefinite" 
                          />
                        </g>
                        <circle cx="0" cy="0" r="4" fill="#cbd5e1" />
                      </g>

                      {/* Roda Tengah Depan (x=130) */}
                      <g transform="translate(130, 124)">
                        <circle cx="0" cy="0" r="16" fill="#020617" stroke="#334155" strokeWidth="1.5" />
                        <circle cx="0" cy="0" r="10" fill="url(#wheelRim)" />
                        <g>
                          <line x1="-9" y1="0" x2="9" y2="0" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
                          <line x1="0" y1="-9" x2="0" y2="9" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
                          <animateTransform 
                            attributeName="transform" 
                            type="rotate" 
                            from="0 0 0" 
                            to="-360 0 0" 
                            dur="0.85s" 
                            repeatCount="indefinite" 
                          />
                        </g>
                        <circle cx="0" cy="0" r="4" fill="#cbd5e1" />
                      </g>

                      {/* Roda Belakang 1 (x=430) */}
                      <g transform="translate(430, 124)">
                        <circle cx="0" cy="0" r="16" fill="#020617" stroke="#334155" strokeWidth="1.5" />
                        <circle cx="0" cy="0" r="10" fill="url(#wheelRim)" />
                        <g>
                          <line x1="-9" y1="0" x2="9" y2="0" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
                          <line x1="0" y1="-9" x2="0" y2="9" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
                          <animateTransform 
                            attributeName="transform" 
                            type="rotate" 
                            from="0 0 0" 
                            to="-360 0 0" 
                            dur="0.85s" 
                            repeatCount="indefinite" 
                          />
                        </g>
                        <circle cx="0" cy="0" r="4" fill="#cbd5e1" />
                      </g>

                      {/* Roda Belakang 2 (x=470) */}
                      <g transform="translate(470, 124)">
                        <circle cx="0" cy="0" r="16" fill="#020617" stroke="#334155" strokeWidth="1.5" />
                        <circle cx="0" cy="0" r="10" fill="url(#wheelRim)" />
                        <g>
                          <line x1="-9" y1="0" x2="9" y2="0" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
                          <line x1="0" y1="-9" x2="0" y2="9" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
                          <animateTransform 
                            attributeName="transform" 
                            type="rotate" 
                            from="0 0 0" 
                            to="-360 0 0" 
                            dur="0.85s" 
                            repeatCount="indefinite" 
                          />
                        </g>
                        <circle cx="0" cy="0" r="4" fill="#cbd5e1" />
                      </g>
                    </svg>
                  </div>
                  </div>

                  {/* HUD Telemetri Live Truk & Sensor Real-Time */}
                  <div className="grid grid-cols-3 gap-1.5 pt-1 text-[10px]">
                    <div className="px-2 py-1.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-center gap-1 whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                      <span className="text-slate-500">Laju:</span>
                      <span className="font-bold text-slate-800 whitespace-nowrap">68 km/h</span>
                    </div>
                    <div className="px-2 py-1.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-center gap-1 whitespace-nowrap">
                      <span className="text-sky-500 text-[11px] shrink-0">❄️</span>
                      <span className="text-slate-500">Suhu:</span>
                      <span className="font-bold text-slate-800 whitespace-nowrap">18.4°C</span>
                    </div>
                    <div className="px-2 py-1.5 bg-amber-50 rounded-lg border border-amber-200 flex items-center justify-center gap-1 whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping shrink-0" />
                      <span className="text-amber-800 font-bold whitespace-nowrap">Slot 35% Sisa</span>
                    </div>
                  </div>

                  {/* Keterangan Tambahan Rute di bawah Truk */}
                  <div className="flex items-center justify-between text-[11px] text-slate-600 font-medium px-1">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>Tol Trans-Sumatera KM 87 menuju Bakauheni Port</span>
                    </span>
                    <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1.5 whitespace-nowrap">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
                      </span>
                      GPS Satelit Aktif
                    </span>
                  </div>
                </div>

                {/* Bottom Full-Width Action Button */}
                <button
                  onClick={() => onEnterApp('hub')}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-all"
                >
                  <span>Lihat Seluruh Jadwal di Bursa LogiShare</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

              </div>
            </div>

          </div>

          {/* ================= BARIS PENUH (12-KOLOM): MITRA LOKAL SUMATERA & METRIK ================= */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2">
            {/* Local Distribution & Retail Partners (5 cols) */}
            <div className="sm:col-span-5 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-center space-y-1.5">
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                Jaringan Mitra Distributor & Toko Ritel/Grosir
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-800">
                <span className="flex items-center gap-1.5">
                  <span className="text-amber-700">🏋️</span> FitSport Equipment
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-blue-600">🧵</span> Busana Nusantara
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-amber-500">🍪</span> Mitra Kuliner Rasa
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-emerald-600">🏸</span> Prima Sports
                </span>
              </div>
            </div>

            {/* 3 Metric Pills (7 cols) */}
            <div className="sm:col-span-7 grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-xs text-center flex flex-col justify-center">
                <p className="text-base font-black text-[#059669]">~38%</p>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-tight font-medium">Penghematan Ongkos</p>
              </div>
              <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-xs text-center flex flex-col justify-center">
                <p className="text-base font-black text-[#059669]">15.8 Ton</p>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-tight font-medium">CO₂ Diredam Bulanan</p>
              </div>
              <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-xs text-center flex flex-col justify-center">
                <p className="text-base font-black text-[#0284c7]">99.4%</p>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-tight font-medium">Pengiriman Tepat Waktu</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* =========================================================================
          2.1. FULL-WIDTH ROUTE CORRIDOR TICKER BAR
      ========================================================================= */}
      <div className="bg-slate-900 border-b border-slate-800 text-white py-3 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 font-semibold">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Hub Lampung
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="inline-flex items-center gap-1 text-slate-200">
              <span>⚓ Bakauheni Port</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/30 font-bold">
              <span>🚢 Selat Sunda (Ro-Ro ASDP)</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="inline-flex items-center gap-1 text-slate-200">
              <span>⚓ Merak Port</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-300 border border-blue-500/30">
              <MapPin className="w-3 h-3 text-blue-400" />
              Distribusi Jakarta
            </span>
          </div>

          <div className="inline-flex items-center gap-2 text-[11px] font-bold text-emerald-400 bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700 whitespace-nowrap">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>Koridor Aktif • Estimasi 12–16 Jam</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2.2. MENGAPA HARUS LOGICONNECT? (KOMPACK-INSPIRED 4-PILLAR VALUE CARDS)
      ========================================================================= */}
      <section id="mengapa-logiconnect" className="py-16 sm:py-20 px-4 lg:px-8 max-w-7xl mx-auto border-b border-slate-200/80 bg-white">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Mengapa Harus LogiConnect?
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
            Kami mengerti kebutuhan pengiriman logistikmu dan menyediakan layanan yang cocok untuk pengembangan bisnismu
          </p>
        </div>

        {/* 4 Cards Grid (Kompack-Style with 3D Isometric Visuals) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12 sm:mt-14 max-w-6xl mx-auto">
          
          {/* Card 1: Praktis */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_36px_rgba(0,0,0,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col items-center text-center group cursor-pointer">
            <div className="w-full h-44 sm:h-48 flex items-center justify-center relative mb-3 select-none">
              <svg viewBox="0 0 240 180" className="w-full h-full max-h-48" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <radialGradient id="podiumGradPraktis" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#1e293b" />
                    <stop offset="85%" stopColor="#0f172a" />
                    <stop offset="100%" stopColor="#020617" />
                  </radialGradient>
                  <linearGradient id="phoneScreenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0284c7" />
                    <stop offset="100%" stopColor="#0f766e" />
                  </linearGradient>
                  <linearGradient id="boxFaceTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                </defs>

                {/* Base Oval Shadow & Dark Podium */}
                <ellipse cx="120" cy="132" rx="98" ry="36" fill="#000000" fillOpacity="0.08" />
                <ellipse cx="120" cy="122" rx="92" ry="34" fill="url(#podiumGradPraktis)" stroke="#334155" strokeWidth="1" />
                <ellipse cx="120" cy="120" rx="88" ry="31" fill="#0f172a" />

                {/* Isometric Smartphone Lying on Base */}
                <path d="M 52 118 L 122 78 L 176 108 L 106 148 Z" fill="#020617" opacity="0.6" />
                <path d="M 50 114 L 120 74 L 174 104 L 104 144 Z" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <path d="M 50 114 L 104 144 L 104 149 L 50 119 Z" fill="#0f172a" />
                <path d="M 104 144 L 174 104 L 174 109 L 104 149 Z" fill="#090d16" />
                {/* Phone Glass Screen */}
                <path d="M 56 112 L 118 78 L 168 104 L 106 138 Z" fill="url(#phoneScreenGrad)" />
                {/* Screen App UI & Status Badge */}
                <path d="M 68 110 L 110 86 L 126 95 L 84 119 Z" fill="#ffffff" fillOpacity="0.25" />
                <circle cx="140" cy="112" r="6" fill="#10b981" />
                <path d="M 137 112 L 139 114 L 143 110" stroke="#ffffff" strokeWidth="1.5" fill="none" strokeLinecap="round" />

                {/* Isometric Cardboard Package resting on screen */}
                <g transform="translate(62, 42)">
                  <path d="M 40 18 L 68 34 L 40 50 L 12 34 Z" fill="url(#boxFaceTopGrad)" />
                  <path d="M 12 34 L 40 50 L 40 82 L 12 66 Z" fill="#b45309" />
                  <path d="M 40 50 L 68 34 L 68 66 L 40 82 Z" fill="#d97706" />
                  {/* Sealing Tape */}
                  <path d="M 36 20 L 44 24 L 44 48 L 36 44 Z" fill="#fde68a" fillOpacity="0.85" />
                  <path d="M 36 44 L 44 48 L 44 64 L 36 60 Z" fill="#fde68a" fillOpacity="0.85" />
                  {/* Waybill / QR Sticker */}
                  <rect x="46" y="52" width="14" height="9" rx="1" fill="#ffffff" transform="skewY(-15)" />
                  <line x1="48" y1="55" x2="48" y2="59" stroke="#1e293b" strokeWidth="1" transform="skewY(-15)" />
                  <line x1="51" y1="55" x2="51" y2="59" stroke="#1e293b" strokeWidth="1.5" transform="skewY(-15)" />
                  <line x1="55" y1="55" x2="55" y2="59" stroke="#1e293b" strokeWidth="1" transform="skewY(-15)" />
                </g>

                {/* Hand Tapping Smartphone */}
                <g transform="translate(138, 92)">
                  <path d="M 16 38 C 10 32 6 22 10 14 C 14 6 24 4 32 10 L 46 20 L 32 46 Z" fill="#fed7aa" />
                  <path d="M 8 16 C 4 14 -4 8 -10 12 C -15 16 -8 24 0 24 L 14 26 Z" fill="#fcd34d" stroke="#f59e0b" strokeWidth="1" />
                  <path d="M 32 42 L 50 24 L 56 30 L 38 48 Z" fill="#0284c7" />
                </g>

                {/* Floating Fast 24/7 Clock Badge */}
                <g transform="translate(150, 42)">
                  <circle cx="16" cy="16" r="16" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.15))" />
                  <circle cx="16" cy="16" r="12" fill="none" stroke="#ffffff" strokeWidth="1.5" />
                  <polyline points="16,10 16,16 20,18" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
                </g>
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
              Praktis
            </h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Pesan slot kargo patungan dan terbitkan Surat Jalan QR resmi langsung dari HP atau laptop Anda.
            </p>
          </div>

          {/* Card 2: Hemat */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_36px_rgba(0,0,0,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col items-center text-center group cursor-pointer">
            <div className="w-full h-44 sm:h-48 flex items-center justify-center relative mb-3 select-none">
              <svg viewBox="0 0 240 180" className="w-full h-full max-h-48" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <radialGradient id="podiumGradHemat" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#1e293b" />
                    <stop offset="85%" stopColor="#0f172a" />
                    <stop offset="100%" stopColor="#020617" />
                  </radialGradient>
                  <linearGradient id="goldCoinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="50%" stopColor="#eab308" />
                    <stop offset="100%" stopColor="#ca8a04" />
                  </linearGradient>
                  <linearGradient id="rupiahNoteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>

                {/* Base Oval Shadow & Dark Podium */}
                <ellipse cx="120" cy="132" rx="98" ry="36" fill="#000000" fillOpacity="0.08" />
                <ellipse cx="120" cy="122" rx="92" ry="34" fill="url(#podiumGradHemat)" stroke="#334155" strokeWidth="1" />
                <ellipse cx="120" cy="120" rx="88" ry="31" fill="#0f172a" />

                {/* Cash Register / POS Terminal in Warm Orange */}
                <g transform="translate(48, 64)">
                  <path d="M 10 38 L 46 18 L 84 38 L 48 58 Z" fill="#ea580c" />
                  <path d="M 10 38 L 48 58 L 48 68 L 10 48 Z" fill="#c2410c" />
                  <path d="M 48 58 L 84 38 L 84 48 L 48 68 Z" fill="#9a3412" />
                  {/* Slanted Keypad */}
                  <path d="M 14 36 L 46 19 L 78 36 L 46 53 Z" fill="#f97316" />
                  <circle cx="34" cy="38" r="2.5" fill="#ffedd5" />
                  <circle cx="44" cy="38" r="2.5" fill="#ffedd5" />
                  <circle cx="54" cy="38" r="2.5" fill="#ffedd5" />
                  <circle cx="38" cy="44" r="2.5" fill="#ffedd5" />
                  <circle cx="48" cy="44" r="2.5" fill="#10b981" />
                  {/* Display Screen */}
                  <path d="M 28 20 L 58 8 L 68 14 L 38 26 Z" fill="#1e293b" />
                  <path d="M 32 19 L 56 9 L 62 13 L 38 23 Z" fill="#10b981" fillOpacity="0.8" />
                  {/* Printed Receipt Tape */}
                  <path d="M 52 8 Q 58 -2 66 4 T 76 0" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
                </g>

                {/* Leather Wallet Packed with Banknotes */}
                <g transform="translate(108, 38)">
                  <path d="M 12 44 C 12 36 28 24 50 24 C 72 24 84 36 84 46 L 84 74 L 12 74 Z" fill="#78350f" />
                  {/* Banknotes Fanning Out */}
                  <path d="M 22 28 L 66 12 L 74 36 L 30 52 Z" fill="url(#rupiahNoteGrad)" stroke="#10b981" strokeWidth="1" />
                  <circle cx="48" cy="32" r="5" fill="#ffffff" fillOpacity="0.4" />
                  <path d="M 28 32 L 72 18 L 80 42 L 36 56 Z" fill="#0284c7" stroke="#38bdf8" strokeWidth="1" />
                  <circle cx="54" cy="37" r="5" fill="#ffffff" fillOpacity="0.4" />
                  <path d="M 18 36 L 62 24 L 70 48 L 26 60 Z" fill="url(#rupiahNoteGrad)" stroke="#10b981" strokeWidth="1" />
                  <circle cx="44" cy="42" r="5" fill="#ffffff" fillOpacity="0.4" />
                  {/* Front Flap */}
                  <path d="M 10 46 C 10 42 22 36 44 36 C 66 36 86 42 86 48 L 86 78 C 86 82 72 88 48 88 C 24 88 10 82 10 78 Z" fill="#92400e" stroke="#78350f" strokeWidth="1.5" />
                  <path d="M 40 54 L 56 54 L 56 64 L 40 64 Z" fill="#b45309" />
                  <circle cx="48" cy="59" r="2.5" fill="#facc15" />
                </g>

                {/* Gold Coin Stacks at Foreground */}
                <g transform="translate(152, 98)">
                  <ellipse cx="14" cy="30" rx="12" ry="5" fill="#ca8a04" />
                  <path d="M 2 30 L 2 34 A 12 5 0 0 0 26 34 L 26 30 Z" fill="#a16207" />
                  <ellipse cx="14" cy="26" rx="12" ry="5" fill="#ca8a04" />
                  <path d="M 2 26 L 2 30 A 12 5 0 0 0 26 30 L 26 26 Z" fill="#a16207" />
                  <ellipse cx="14" cy="22" rx="12" ry="5" fill="url(#goldCoinGrad)" stroke="#fef08a" strokeWidth="0.8" />
                  <text x="14" y="24" fontSize="7" fontWeight="bold" fill="#713f12" textAnchor="middle">Rp</text>

                  {/* Coin Stack 2 (Taller) */}
                  <g transform="translate(18, -10)">
                    <ellipse cx="14" cy="30" rx="11" ry="4.5" fill="#ca8a04" />
                    <path d="M 3 30 L 3 34 A 11 4.5 0 0 0 25 34 L 25 30 Z" fill="#a16207" />
                    <ellipse cx="14" cy="25" rx="11" ry="4.5" fill="#ca8a04" />
                    <path d="M 3 25 L 3 29 A 11 4.5 0 0 0 25 29 L 25 25 Z" fill="#a16207" />
                    <ellipse cx="14" cy="20" rx="11" ry="4.5" fill="#ca8a04" />
                    <path d="M 3 20 L 3 24 A 11 4.5 0 0 0 25 24 L 25 20 Z" fill="#a16207" />
                    <ellipse cx="14" cy="15" rx="11" ry="4.5" fill="url(#goldCoinGrad)" stroke="#fef08a" strokeWidth="0.8" />
                    <text x="14" y="17" fontSize="6.5" fontWeight="bold" fill="#713f12" textAnchor="middle">Rp</text>
                  </g>
                </g>

                {/* Floating Card */}
                <g transform="translate(182, 60)">
                  <rect x="0" y="0" width="34" height="22" rx="4" fill="#f43f5e" transform="rotate(-15)" stroke="#ffffff" strokeWidth="1.5" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.15))" />
                  <rect x="4" y="6" width="6" height="5" rx="1" fill="#facc15" transform="rotate(-15)" />
                  <line x1="14" y1="8" x2="28" y2="8" stroke="#ffffff" strokeWidth="1.5" transform="rotate(-15)" />
                </g>
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
              Hemat
            </h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Bayar hanya ruang kargo yang Anda pakai tanpa harus menanggung biaya sewa satu truk penuh.
            </p>
          </div>

          {/* Card 3: Mudah */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_36px_rgba(0,0,0,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col items-center text-center group cursor-pointer">
            <div className="w-full h-44 sm:h-48 flex items-center justify-center relative mb-3 select-none">
              <svg viewBox="0 0 240 180" className="w-full h-full max-h-48" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <radialGradient id="podiumGradMudah" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#1e293b" />
                    <stop offset="85%" stopColor="#0f172a" />
                    <stop offset="100%" stopColor="#020617" />
                  </radialGradient>
                </defs>

                {/* Base Oval Shadow & Dark Podium */}
                <ellipse cx="120" cy="132" rx="98" ry="36" fill="#000000" fillOpacity="0.08" />
                <ellipse cx="120" cy="122" rx="92" ry="34" fill="url(#podiumGradMudah)" stroke="#334155" strokeWidth="1" />
                <ellipse cx="120" cy="120" rx="88" ry="31" fill="#0f172a" />

                {/* Mini Isometric City Map Base Grid */}
                <g transform="translate(56, 68)">
                  <path d="M 14 36 L 64 12 L 114 36 L 64 60 Z" fill="#047857" stroke="#10b981" strokeWidth="1" />
                  <path d="M 24 36 L 50 24 L 64 30 L 38 42 Z" fill="#10b981" />
                  {/* Highway Ribbon Road */}
                  <path d="M 20 48 Q 64 44 68 28 T 106 20" fill="none" stroke="#475569" strokeWidth="12" strokeLinecap="round" />
                  <path d="M 20 48 Q 64 44 68 28 T 106 20" fill="none" stroke="#1e293b" strokeWidth="10" strokeLinecap="round" />
                  <path d="M 22 47 Q 64 43 68 28 T 104 21" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 4" />
                </g>

                {/* Isometric Warehouse Hub */}
                <g transform="translate(58, 62)">
                  <path d="M 16 10 L 34 2 L 44 12 L 26 20 Z" fill="#0284c7" />
                  <path d="M 16 10 L 26 20 L 26 36 L 16 26 Z" fill="#0369a1" />
                  <path d="M 26 20 L 44 12 L 44 28 L 26 36 Z" fill="#075985" />
                  <rect x="29" y="24" width="8" height="9" fill="#38bdf8" transform="skewY(-28)" />
                </g>

                {/* Modern Tower Center */}
                <g transform="translate(108, 44)">
                  <path d="M 16 8 L 30 2 L 40 10 L 26 16 Z" fill="#ffffff" />
                  <path d="M 16 8 L 26 16 L 26 44 L 16 36 Z" fill="#cbd5e1" />
                  <path d="M 26 16 L 40 10 L 40 38 L 26 44 Z" fill="#94a3b8" />
                  <rect x="19" y="14" width="4" height="4" fill="#38bdf8" transform="skewY(35)" />
                  <rect x="19" y="22" width="4" height="4" fill="#38bdf8" transform="skewY(35)" />
                  <rect x="19" y="30" width="4" height="4" fill="#38bdf8" transform="skewY(35)" />
                  <rect x="29" y="16" width="4" height="4" fill="#38bdf8" transform="skewY(-25)" />
                  <rect x="29" y="24" width="4" height="4" fill="#38bdf8" transform="skewY(-25)" />
                  <rect x="29" y="32" width="4" height="4" fill="#38bdf8" transform="skewY(-25)" />
                </g>

                {/* Mini Cargo Truck Moving */}
                <g transform="translate(104, 88)">
                  <path d="M 8 10 L 22 4 L 32 10 L 18 16 Z" fill="#10b981" />
                  <path d="M 8 10 L 18 16 L 18 24 L 8 18 Z" fill="#059669" />
                  <path d="M 18 16 L 32 10 L 32 18 L 18 24 Z" fill="#047857" />
                  <path d="M 18 17 L 24 14 L 28 17 L 22 20 Z" fill="#ffffff" />
                  <path d="M 22 20 L 28 17 L 28 22 L 22 25 Z" fill="#cbd5e1" />
                  <circle cx="12" cy="22" r="2.5" fill="#0f172a" />
                  <circle cx="24" cy="24" r="2.5" fill="#0f172a" />
                </g>

                {/* Tall Location Pin Marker with Pulse Ring */}
                <g transform="translate(150, 48)">
                  <ellipse cx="14" cy="46" rx="16" ry="6" fill="none" stroke="#ef4444" strokeWidth="1.5" opacity="0.6" />
                  <ellipse cx="14" cy="46" rx="8" ry="3" fill="#ef4444" opacity="0.4" />
                  <path d="M 14 46 L 7 24 C 4 18 6 8 14 8 C 22 8 24 18 21 24 Z" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.2))" />
                  <circle cx="14" cy="18" r="4" fill="#ffffff" />
                </g>
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
              Mudah
            </h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Rute terpadu Tol Trans-Sumatera & Ro-Ro Selat Sunda dengan jadwal keberangkatan teratur.
            </p>
          </div>

          {/* Card 4: Fleksibel */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_36px_rgba(0,0,0,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col items-center text-center group cursor-pointer">
            <div className="w-full h-44 sm:h-48 flex items-center justify-center relative mb-3 select-none">
              <svg viewBox="0 0 240 180" className="w-full h-full max-h-48" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <radialGradient id="podiumGradFleksibel" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#1e293b" />
                    <stop offset="85%" stopColor="#0f172a" />
                    <stop offset="100%" stopColor="#020617" />
                  </radialGradient>
                  <linearGradient id="arrowFlexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#ea580c" />
                  </linearGradient>
                </defs>

                {/* Base Oval Shadow & Dark Podium */}
                <ellipse cx="120" cy="132" rx="98" ry="36" fill="#000000" fillOpacity="0.08" />
                <ellipse cx="120" cy="122" rx="92" ry="34" fill="url(#podiumGradFleksibel)" stroke="#334155" strokeWidth="1" />
                <ellipse cx="120" cy="120" rx="88" ry="31" fill="#0f172a" />

                {/* Warehouse High-Bay Steel Shelving Rack */}
                <g transform="translate(60, 40)">
                  <line x1="50" y1="12" x2="50" y2="72" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
                  <line x1="88" y1="30" x2="88" y2="90" stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round" />
                  <path d="M 12 30 L 50 12 L 88 30 L 50 48 Z" fill="#93c5fd" fillOpacity="0.4" stroke="#3b82f6" strokeWidth="1.5" />
                  <path d="M 12 52 L 50 34 L 88 52 L 50 70 Z" fill="#93c5fd" fillOpacity="0.4" stroke="#3b82f6" strokeWidth="1.5" />
                  <line x1="12" y1="30" x2="12" y2="90" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
                  <line x1="50" y1="48" x2="50" y2="108" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />

                  {/* Middle Shelf Modular Cartons */}
                  <path d="M 22 44 L 38 36 L 50 44 L 34 52 Z" fill="#f59e0b" />
                  <path d="M 22 44 L 34 52 L 34 62 L 22 54 Z" fill="#b45309" />
                  <path d="M 34 52 L 50 44 L 50 54 L 34 62 Z" fill="#d97706" />

                  <path d="M 54 38 L 66 32 L 76 38 L 64 44 Z" fill="#38bdf8" />
                  <path d="M 54 38 L 64 44 L 64 52 L 54 46 Z" fill="#0284c7" />
                  <path d="M 64 44 L 76 38 L 76 46 L 64 52 Z" fill="#0369a1" />

                  {/* Top Shelf Items */}
                  <path d="M 28 22 L 40 16 L 48 22 L 36 28 Z" fill="#10b981" />
                  <path d="M 28 22 L 36 28 L 36 34 L 28 28 Z" fill="#047857" />
                  <path d="M 36 28 L 48 22 L 48 28 L 36 34 Z" fill="#059669" />

                  <path d="M 52 18 L 64 12 L 72 18 L 60 24 Z" fill="#f43f5e" />
                  <path d="M 52 18 L 60 24 L 60 30 L 52 24 Z" fill="#be123c" />
                  <path d="M 60 24 L 72 18 L 72 24 L 60 30 Z" fill="#e11d48" />
                </g>

                {/* Dynamic 180° Curved Conveyor Arrow */}
                <g transform="translate(112, 82)">
                  <path 
                    d="M 64 16 C 68 36 50 54 18 56 C -14 58 -46 44 -52 30" 
                    fill="none" 
                    stroke="url(#arrowFlexGrad)" 
                    strokeWidth="10" 
                    strokeLinecap="round" 
                  />
                  <polygon points="68,6 80,24 60,22" fill="#ea580c" />
                  <path 
                    d="M 64 16 C 68 36 50 54 18 56 C -14 58 -46 44 -52 30" 
                    fill="none" 
                    stroke="#ffffff" 
                    strokeWidth="2" 
                    strokeDasharray="4 4" 
                    strokeLinecap="round" 
                  />
                </g>

                {/* Modular Box: Kirim Mulai 500 Kg */}
                <g transform="translate(138, 92)">
                  <path d="M 14 18 L 28 10 L 40 18 L 26 26 Z" fill="#f59e0b" />
                  <path d="M 14 18 L 26 26 L 26 36 L 14 28 Z" fill="#b45309" />
                  <path d="M 26 26 L 40 18 L 40 28 L 26 36 Z" fill="#d97706" />
                  <text x="27" y="32" fontSize="6" fontWeight="bold" fill="#ffffff" textAnchor="middle">500 Kg+</text>
                </g>
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
              Fleksibel
            </h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Bebas kirim muatan mulai 500 Kg hingga beberapa ton sesuai jadwal pengiriman stok toko, distributor, dan kapasitas produksi UMKM.
            </p>
          </div>

        </div>
      </section>

      {/* =========================================================================
          2.5. SEKILAS LOGICONNECT (OVERVIEW & PENGENALAN PLATFORM 2-KOLOM SPLIT)
      ========================================================================= */}
      <section id="tentang" className="py-16 px-4 lg:px-8 max-w-7xl mx-auto border-b border-slate-200/80">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* ================= KOLOM KIRI: NARASI & IDENTITAS PLATFORM (7 COLS) ================= */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-800 shadow-2xs">
              <Building2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>SEKILAS LOGICONNECT</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              Menghubungkan Gudang Distributor Langsung ke Jaringan Toko Grosir & Ritel.
            </h2>

            <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              <p>
                <strong className="text-slate-900 font-semibold">LogiConnect</strong> adalah platform orkestrasi rantai pasok dan kargo bersama (<span className="text-emerald-700 font-semibold">LTL / Less-than-Truckload</span>) terpadu yang dirancang untuk mempercepat distribusi barang jadi antar-kota dan antar-pulau. Kami mempertemukan distributor produk manufaktur (seperti Toko Alat Olahraga & Fitness, Busana Muslim, serta Makanan Olahan Kemasan) dengan toko-toko grosir dan ritel melalui jaringan armada logistik efisien koridor Jawa–Sumatera.
              </p>
              <p>
                Bukan sekadar ekspedisi biasa, platform ini mengintegrasikan seluruh siklus operasional: mulai dari pembuatan pesanan distribusi oleh buyer, kalkulasi otomatis estimasi tarif per Kg/Km, penerbitan Surat Jalan ber-QR resmi, hingga pemantauan posisi muatan dan serah terima toko secara transparan dan real-time.
              </p>
            </div>

            {/* Checklist Poin Kunci Kepercayaan */}
            <div className="pt-2 space-y-2.5">
              <div className="flex items-start gap-2.5 text-xs text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Bukan Makelar Truk:</strong> Sistem konsolidasi berbasis kuota kargo riil dengan harga transparan per kilogram.</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Legalitas & Keamanan:</strong> Terintegrasi Surat Jalan digital terenkripsi QR dan stempel jembatan timbang resmi.</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Optimalisasi Dua Arah (Backhaul):</strong> Menjamin armada tidak berjalan kosong saat kembali ke Sumatera.</span>
              </div>
            </div>

            {/* Quick Action Button */}
            <div className="pt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigatePage('cara-kerja')}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-xs cursor-pointer"
              >
                <span>Lihat Alur Kerja Sistem</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
              </button>
              <button
                type="button"
                onClick={() => navigatePage('solusi')}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
              >
                Pelajari 4 Pilar Solusi
              </button>
            </div>
          </div>

          {/* ================= KOLOM KANAN: 3 KARTU NILAI TAMBAH UTAMA (5 COLS) ================= */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Kartu 1: LogiShare (Kargo Bersama) */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all space-y-2.5 group">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Truck className="w-5 h-5 text-emerald-600" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Konsolidasi LTL
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Patungan Ruang Kargo yang Tersekat
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Muatan dikelompokkan berdasarkan kompatibilitas jenis barang. Pangan dan kriya tetap higienis, pengusaha hanya membayar kapasitas yang digunakan tanpa menanggung biaya sewa truk kosong.
              </p>
            </div>

            {/* Kartu 2: Multimodal Selat Sunda */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:border-blue-300 hover:shadow-md transition-all space-y-2.5 group">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Anchor className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                  Multimodal Koridor
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Konektivitas Darat & Ro-Ro Selat Sunda
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sinkronisasi jadwal perjalanan Tol Trans-Sumatera dengan keberangkatan kapal ferry dermaga eksekutif Bakauheni ⇄ Merak, memastikan kepastian jam tiba di Jabodetabek.
              </p>
            </div>

            {/* Kartu 3: Efisiensi Karbon & Green SCM */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:border-amber-300 hover:shadow-md transition-all space-y-2.5 group">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Leaf className="w-5 h-5 text-amber-600" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  Green SCM & ESG
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Logistik Hijau yang Terukur
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dengan menekan angka truk berjalan kosong (*empty backhaul*), emisi karbon dipangkas hingga 15,8 Ton CO₂ per bulan, mendukung standar keberlanjutan industri UMKM masa depan.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* Jaringan Hub Operasional & Dampak Terukur */}
      <section className="py-14 px-4 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { value: 'Hemat s.d. 40%', label: 'Efisiensi Ongkos Kirim LTL', accent: 'text-emerald-700' },
            { value: '100% Terasuransi', label: 'Proteksi Darat & Penyeberangan Laut', accent: 'text-blue-700' },
            { value: 'Zero ODOL', label: 'Patuh Standar Jembatan Timbang', accent: 'text-amber-700' },
            { value: '15,8 Ton CO₂/Bln', label: 'Reduksi Emisi Green SCM', accent: 'text-emerald-700' },
          ].map((stat, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs text-center space-y-1">
              <p className={`text-lg sm:text-xl font-black ${stat.accent}`}>{stat.value}</p>
              <p className="text-[11px] font-medium text-slate-600">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Visualisasi Peta Mini Koridor Trans-Sumatera – Selat Sunda – Jabodetabek */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Peta Koridor Multimodal Sumatera – Selat Sunda – Jawa
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Jalur utama Tol Trans-Sumatera, penyeberangan kapal Ro-Ro ASDP, hingga distribusi Jabodetabek
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-bold">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                ~265 Km
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-200">
                Ferry Ro-Ro 24 Jam
              </span>
            </div>
          </div>

          <div className="w-full rounded-xl bg-slate-50 border border-slate-200/80 p-3 sm:p-4 overflow-hidden">
            <svg viewBox="0 0 920 175" className="w-full h-auto max-h-48 select-none" xmlns="http://www.w3.org/2000/svg">
              {/* 3 Geographic Zones */}
              <rect x="16" y="18" width="356" height="138" rx="14" fill="#ecfdf5" stroke="#a7f3d0" strokeWidth="1.2" />
              <text x="34" y="38" fill="#047857" fontSize="10" fontWeight="bold" fontFamily="sans-serif">PULAU SUMATERA (TOL TRANS-SUMATERA)</text>

              <rect x="386" y="18" width="148" height="138" rx="14" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="1.2" strokeDasharray="5 4" />
              <text x="460" y="38" fill="#0369a1" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">SELAT SUNDA (ASDP)</text>

              <rect x="548" y="18" width="356" height="138" rx="14" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="1.2" />
              <text x="886" y="38" fill="#1d4ed8" fontSize="10" fontWeight="bold" textAnchor="end" fontFamily="sans-serif">PULAU JAWA (TOL JABODETABEK)</text>

              {/* Connecting Multimodal Track */}
              <path d="M 110 92 Q 240 68 345 92 L 575 92 Q 685 72 810 92" fill="none" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" />
              <path d="M 110 92 Q 240 68 345 92" fill="none" stroke="#10b981" strokeWidth="3.5" strokeDasharray="7 5" className="animate-flow-route" />
              <path d="M 345 92 L 575 92" fill="none" stroke="#0284c7" strokeWidth="4" strokeDasharray="5 5" className="animate-flow-route" />
              <path d="M 575 92 Q 685 72 810 92" fill="none" stroke="#2563eb" strokeWidth="3.5" strokeDasharray="7 5" className="animate-flow-route" />

              {/* Ferry Badge in Sunda Strait */}
              <rect x="415" y="64" width="90" height="18" rx="9" fill="#0284c7" />
              <text x="460" y="76" fill="#ffffff" fontSize="8.5" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">🚢 Kapal Ro-Ro</text>

              {/* Node 1: Hub Bandar Lampung */}
              <g transform="translate(110, 92)">
                <circle cx="0" cy="0" r="14" fill="#10b981" fillOpacity="0.2" />
                <circle cx="0" cy="0" r="8" fill="#059669" stroke="#ffffff" strokeWidth="2.5" />
                <text x="0" y="25" fill="#0f172a" fontSize="10.5" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">Hub Bandar Lampung</text>
                <text x="0" y="38" fill="#64748b" fontSize="9" textAnchor="middle" fontFamily="sans-serif">(Rajabasa Sentra Barat)</text>
              </g>

              {/* Node 2: Pelabuhan Bakauheni */}
              <g transform="translate(345, 92)">
                <circle cx="0" cy="0" r="7" fill="#0d9488" stroke="#ffffff" strokeWidth="2" />
                <text x="-8" y="25" fill="#0f172a" fontSize="10" fontWeight="bold" textAnchor="end" fontFamily="sans-serif">Pel. Bakauheni</text>
                <text x="-8" y="37" fill="#64748b" fontSize="8.5" textAnchor="end" fontFamily="sans-serif">Dermaga Eksekutif</text>
              </g>

              {/* Node 3: Pelabuhan Merak */}
              <g transform="translate(575, 92)">
                <circle cx="0" cy="0" r="7" fill="#0284c7" stroke="#ffffff" strokeWidth="2" />
                <text x="8" y="25" fill="#0f172a" fontSize="10" fontWeight="bold" textAnchor="start" fontFamily="sans-serif">Pel. Merak</text>
                <text x="8" y="37" fill="#64748b" fontSize="8.5" textAnchor="start" fontFamily="sans-serif">Banten Gateway</text>
              </g>

              {/* Node 4: Hub Jakarta */}
              <g transform="translate(810, 92)">
                <circle cx="0" cy="0" r="14" fill="#2563eb" fillOpacity="0.2" />
                <circle cx="0" cy="0" r="8" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.5" />
                <text x="0" y="25" fill="#0f172a" fontSize="10.5" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">Hub Jakarta</text>
                <text x="0" y="38" fill="#64748b" fontSize="9" textAnchor="middle" fontFamily="sans-serif">(Cakung DC &amp; Tanah Abang)</text>
              </g>
            </svg>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700 uppercase">
                Hub Sumatera
              </span>
              <span className="text-[11px] font-semibold text-slate-500">Senin – Sabtu, 07:00 – 21:00 WIB</span>
            </div>
            <h3 className="text-base font-bold text-slate-900">Hub Bandar Lampung (Rajabasa &amp; Akses Tol Bakauheni)</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Pusat konsolidasi muatan UMKM dan distributor wilayah Lampung &amp; Sumatera Selatan sebelum masuk penyeberangan ferry Ro-Ro Selat Sunda.
            </p>
            <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-700">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Kawasan Pergudangan Sentra Barat Blok C-8, Bandar Lampung</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[10px] font-bold text-blue-700 uppercase">
                Hub Jawa
              </span>
              <span className="text-[11px] font-semibold text-slate-500">Senin – Sabtu, 07:00 – 22:00 WIB</span>
            </div>
            <h3 className="text-base font-bold text-slate-900">Hub Jakarta &amp; Jabodetabek (Cikupa – Jakarta Timur)</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Titik distribusi akhir untuk jaringan toko grosir, Tanah Abang, pasar modern Jabodetabek, sekaligus pengumpulan kargo arus balik menuju Sumatera.
            </p>
            <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-700">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Sentra Distribusi Niaga Timur Blok B-12, Jakarta Timur</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Strip ke Halaman Layanan */}
      <section className="pb-12 px-4 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => navigatePage('jenis-kargo')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all text-left flex items-center justify-between gap-4 group cursor-pointer"
          >
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Katalog Muatan</span>
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">Lihat Jenis Kargo</h3>
              <p className="text-[11px] text-slate-500">Alat olahraga, busana jadi, snack, &amp; display ritel.</p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => navigatePage('cek-tarif')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all text-left flex items-center justify-between gap-4 group cursor-pointer"
          >
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Kalkulator Ongkir</span>
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">Simulasi Cek Tarif LTL</h3>
              <p className="text-[11px] text-slate-500">Hitung estimasi biaya antar-pulau dalam hitungan detik.</p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => navigatePage('cara-kerja')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all text-left flex items-center justify-between gap-4 group cursor-pointer"
          >
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Alur Sistem</span>
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">Pelajari Cara Kerja</h3>
              <p className="text-[11px] text-slate-500">Kolaborasi Pelanggan, Dispatcher Admin, &amp; Driver.</p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all shrink-0" />
          </button>
        </div>
      </section>
          </>
        )}

        {/* =====================================================================
            HALAMAN 2: SOLUSI SCM MULTIMODAL
        ===================================================================== */}
        {activePage === 'solusi' && (
          <>
      {/* =========================================================================
          4. PILAR SOLUSI UTAMA (THE 4 CORE PILLARS)
      ========================================================================= */}
      <section id="solusi" className="py-14 px-4 lg:px-8 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-bold text-blue-700 uppercase tracking-wider">
            Solusi Menyeluruh SCM
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Transformasi Rantai Pasok Multimodal Sumatera–Jawa
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Kami menghubungkan transportasi darat jalan tol dengan penyeberangan kapal ferry terintegrasi, standardisasi Surat Jalan digital, dan pelaporan ESG.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Kartu 1: LogiShare */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between h-full group">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                  <Truck className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 whitespace-nowrap">
                  Hemat s.d. 40%
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                LogiShare (Bursa Muatan Bersama)
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mt-2">
                Konsolidasi muatan LTL penyeberangan Selat Sunda. Bayar sesuai kubikasi dan berat barang tanpa memikul biaya penuh sewa truk kosong.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={handleBookRemainingSlot}
                className="w-full py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Buka Bursa Muatan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Kartu 2: Jaringan Mitra & Distribusi Terstandar */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between h-full group">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200 whitespace-nowrap">
                  4 Kategori Kargo
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Jaringan Mitra &amp; Distribusi Terstandar
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mt-2">
                Hubungkan pengiriman barang jadi dan kebutuhan operasional ritel (karton kemasan standar ekspor, perlengkapan display gerai, bahan konveksi, hingga material packing industri) dalam satu dokumen pengiriman terintegrasi.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => navigatePage('jenis-kargo')}
                className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Jelajahi Katalog Kargo</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
              </button>
            </div>
          </div>

          {/* Kartu 3: Surat Jalan Digital & QR Code */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between h-full group">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 whitespace-nowrap">
                  100% Paperless
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Surat Jalan Digital &amp; QR Code
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mt-2">
                Surat Jalan terstandarisasi resmi dengan stempel digital. Terintegrasi pelacakan manifest pelabuhan penyeberangan Bakauheni–Merak secara real-time.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSolusiPreviewModal('waybill')}
                className="w-full py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Lihat Contoh Surat Jalan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Kartu 4: Eco-Supply Chain Index */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between h-full group">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                  <Leaf className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200 whitespace-nowrap">
                  -15,8 Ton CO₂/Bln
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Eco-Supply Chain Index
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mt-2">
                Pantau emisi karbon rute darat &amp; laut. Buktikan komitmen hijau UMKM lokal guna memenuhi sertifikasi ekspor dan buyer industri hilir nasional.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSolusiPreviewModal('esg')}
                className="w-full py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Lihat Metrik ESG</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Diagram Alur Multimodal Ringkas (Darat + Laut) */}
      <section className="pb-12 px-4 lg:px-8 max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                Alur Perjalanan Nyata (Darat + Laut)
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-0.5">
                Bagaimana Keempat Fitur Bekerja dalam Satu Pengiriman Multimodal
              </h3>
            </div>
            <div className="flex items-center gap-2 text-[10.5px] font-bold shrink-0">
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Jalur Darat (Tol)
              </span>
              <ArrowRight className="w-3 h-3 text-slate-400" />
              <span className="px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                Jalur Laut (Ro-Ro ASDP)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 relative">
            {[
              {
                step: '01',
                mode: 'Darat • Hub Asal',
                title: 'Hub Lampung',
                feature: 'Konsolidasi LTL',
                desc: 'Kargo barang jadi & UMKM digabung ke sekat truk CDD Box sesuai rute searah tanpa overload.',
                icon: Package,
                badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                iconClass: 'bg-emerald-100 text-emerald-700',
              },
              {
                step: '02',
                mode: 'Darat • Tol Sumatera',
                title: 'Tol Trans-Sumatera',
                feature: 'GPS Live',
                desc: 'Telemetri posisi armada, kecepatan, dan suhu box terpantau real-time menuju pelabuhan.',
                icon: Truck,
                badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
                iconClass: 'bg-teal-100 text-teal-700',
              },
              {
                step: '03',
                mode: 'Laut • Selat Sunda',
                title: 'Pelabuhan Bakauheni–Merak',
                feature: 'Manifest QR',
                desc: 'Verifikasi cepat di jembatan timbang & dermaga ferry Ro-Ro ASDP memakai Surat Jalan QR.',
                icon: Anchor,
                badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
                iconClass: 'bg-sky-100 text-sky-700',
              },
              {
                step: '04',
                mode: 'Darat • Tujuan Akhir',
                title: 'Hub Jakarta & Ritel',
                feature: 'Bukti Terima Digital',
                desc: 'Serah terima barang ke toko grosir/ritel dilengkapi foto POD digital & kalkulasi ESG.',
                icon: CheckCircle2,
                badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
                iconClass: 'bg-blue-100 text-blue-700',
              },
            ].map((stage, idx) => {
              const Icon = stage.icon;
              return (
                <div key={stage.step} className="relative flex flex-col justify-between p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-slate-300 transition-all">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${stage.iconClass}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-black font-mono text-slate-400">STEP {stage.step}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold border whitespace-nowrap ${stage.badgeClass}`}>
                        {stage.mode}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900">{stage.title}</h4>
                    <p className="text-[11px] font-bold text-emerald-700 mt-0.5">{stage.feature}</p>
                    <p className="text-xs text-slate-600 leading-relaxed mt-2">{stage.desc}</p>
                  </div>

                  {idx < 3 && (
                    <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-white border border-slate-200 shadow-xs items-center justify-center text-slate-500">
                      <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tabel Perbandingan LTL Patungan vs Sewa Truk Penuh */}
      <section className="pb-16 px-4 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Analisis Efisiensi</span>
              <h3 className="text-lg font-black text-slate-900 mt-0.5">
                Perbandingan LTL Patungan LogiConnect vs Sewa Truk Penuh
              </h3>
            </div>
            <button
              type="button"
              onClick={() => navigatePage('cek-tarif')}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs shrink-0 cursor-pointer"
            >
              <span>Hitung Penghematan di Cek Tarif</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <th className="py-4 px-5">Aspek Operasional</th>
                  <th className="py-4 px-5 text-emerald-900 bg-emerald-50 border-x border-t-2 border-t-emerald-500 border-x-emerald-200">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>LogiConnect (LTL Patungan)</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold tracking-wide whitespace-nowrap shadow-2xs">
                        Lebih Efisien
                      </span>
                    </div>
                  </th>
                  <th className="py-4 px-5 text-slate-600">Sewa Truk Penuh (Konvensional)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  {
                    aspect: 'Skema Biaya Kirim',
                    logiconnect: 'Bayar sesuai berat/slot terpakai (hemat s.d. 40%)',
                    conventional: 'Bayar penuh 1 bak truk meski muatan hanya 30–50%',
                  },
                  {
                    aspect: 'Minimal Muatan',
                    logiconnect: 'Mulai dari 100 Kg / pengiriman parsial',
                    conventional: 'Harus menyewa kapasitas minimal 2–5 ton penuh',
                  },
                  {
                    aspect: 'Pemantauan GPS & Status',
                    logiconnect: 'Live Radar Selat Sunda & stepper 3 tahap real-time',
                    conventional: 'Konfirmasi manual lewat telepon/WA sopir',
                  },
                  {
                    aspect: 'Dokumen Surat Jalan',
                    logiconnect: 'Surat Jalan Digital ber-QR & Barcode Code-128 resmi',
                    conventional: 'Kertas fisik rentan hilang atau rusak di perjalanan',
                  },
                  {
                    aspect: 'Muatan Balik (Backhaul)',
                    logiconnect: 'Diskon rute arus balik Jakarta ➔ Lampung s.d. 45%',
                    conventional: 'Truk sering pulang kosong tanpa konsolidasi',
                  },
                ].map((row, idx, arr) => (
                  <tr key={row.aspect} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-5 font-semibold text-slate-900">{row.aspect}</td>
                    <td
                      className={`py-3.5 px-5 text-emerald-900 font-semibold bg-emerald-50/70 border-x border-emerald-200 ${
                        idx === arr.length - 1 ? 'border-b border-b-emerald-200' : ''
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{row.logiconnect}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-slate-500">
                      <div className="flex items-start gap-2">
                        <X className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <span>{row.conventional}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
          </>
        )}

        {/* =====================================================================
            HALAMAN 3: JENIS KARGO & SEKTOR DISTRIBUSI
        ===================================================================== */}
        {activePage === 'jenis-kargo' && (
          <>
      {/* =========================================================================
          5. JENIS KARGO & SEKTOR DISTRIBUSI SUMATERA–JAWA
      ========================================================================= */}
      <section id="jenis-kargo" className="py-14 px-4 lg:px-8 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-800 uppercase tracking-wider">
              Jenis Kargo & Distribusi
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Kategori Produk Barang Jadi & Distribusi Ritel
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Menjembatani pengiriman barang siap jual dari gudang pemasok besar langsung ke jaringan toko ritel dan grosir.
            </p>
          </div>

          {/* Cluster Selector Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-w-5xl mx-auto">
            {[
              { id: 'sports', label: 'Alat Olahraga & Fitness', location: 'Distributor ➔ Toko Grosir/Ritel Olahraga', tag: 'Heavy Cargo' },
              { id: 'fashion', label: 'Pakaian Jadi & Busana', location: 'Pusat Tekstil ➔ Grosir Tanah Abang', tag: 'Anti-Lembap' },
              { id: 'fmcg', label: 'Makanan Kemasan & Snack', location: 'Distributor Snack ➔ Pusat Ritel', tag: 'Suhu Ruang / Kering' },
              { id: 'retail', label: 'Perlengkapan & Display Ritel', location: 'Pabrikan Rak ➔ Toko Cabang', tag: 'Anti-Gores / Fragile' },
            ].map((tab) => {
              const isActive = activeClusterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveClusterTab(tab.id as any)}
                  className={`p-3.5 rounded-xl text-left transition-all border cursor-pointer flex flex-col justify-between gap-2 ${
                    isActive
                      ? 'bg-[#00c48c] text-slate-950 border-emerald-500 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold leading-snug">{tab.label}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold whitespace-nowrap shrink-0 border ${
                        isActive
                          ? 'bg-slate-950/15 text-slate-950 border-slate-950/20'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {tab.tag}
                    </span>
                  </div>
                  <span className={`block text-[10px] font-normal leading-snug ${isActive ? 'text-slate-900/90' : 'text-slate-500'}`}>
                    {tab.location}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Tab Detail Display */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm max-w-4xl mx-auto">
            {/* Dynamic Spec Bar Teknis B2B */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6 pb-6 border-b border-slate-100">
              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-0.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Estimasi Tarif</p>
                <p className="text-xs sm:text-sm font-black text-emerald-950">{activeCargoSpec.rate}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-0.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Min. Muatan</p>
                <p className="text-xs sm:text-sm font-black text-slate-900">{activeCargoSpec.minWeight}</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200/80 space-y-0.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Kemasan Standar</p>
                <p className="text-xs sm:text-sm font-bold text-slate-900">{activeCargoSpec.packaging}</p>
              </div>
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-0.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Handling</p>
                <p className="text-xs sm:text-sm font-bold text-slate-900">{activeCargoSpec.handling}</p>
              </div>
            </div>

            {activeClusterTab === 'sports' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-300 text-xs text-blue-800 font-semibold">
                    <Dumbbell className="w-3.5 h-3.5 text-blue-600" />
                    <span>Use Case Utama: Fitness & Heavy Sports Equipment</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Distribusi Peralatan Olahraga Siap Jual</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Pengiriman treadmill elektrik foldable, sepeda statis magnetik, dumbbell set, dan barbel dari distributor FitSport ke toko cabang grosir tanpa risiko barang rusak.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Proteksi kargo berat dan karton box bersegel aman</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Pelacakan 3 tahap: Dikemas ➔ Diantar ➔ Terkirim</span>
                    </li>
                  </ul>
                </div>
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                  <p className="font-bold text-slate-900 border-b border-slate-200 pb-2">Alur Distribusi Alat Olahraga:</p>
                  <div className="space-y-2 text-slate-600">
                    <p>1. Buat pesanan paket treadmill & sepeda statis (850 Kg) via Portal Pelanggan.</p>
                    <p>2. Dapatkan estimasi tarif instan dan terbitkan Surat Jalan resmi ber-QR.</p>
                    <p>3. Driver antar langsung ke Toko Grosir Prima Fitness & Sports.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onEnterApp('auth_login')}
                      className="w-full py-2 px-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold shadow-xs cursor-pointer"
                    >
                      Buka Portal Pelanggan →
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSimulateCategoryTariff('sports')}
                      className="w-full py-2 px-3 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Calculator className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Cek Tarif Kategori Ini</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeClusterTab === 'fashion' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 border border-purple-300 text-xs text-purple-800 font-semibold">
                    <Shirt className="w-3.5 h-3.5 text-purple-600" />
                    <span>Kategori: Fashion & Apparel Siap Pajang</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Distribusi Pakaian Jadi & Busana Muslim</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Pengiriman karton pakaian jadi kemeja, gamis, dan jersey olahraga dari sentra gudang konveksi menuju grosir Pasar Tanah Abang dan ruko cabang daerah.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Armada box tertutup rapat bebas debu dan cipratan air hujan</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Verifikasi muatan tanpa overload melalui Dispatcher SCM</span>
                    </li>
                  </ul>
                </div>
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                  <p className="font-bold text-slate-900 border-b border-slate-200 pb-2">Jadwal Pengiriman Busana Harmoni:</p>
                  <p className="text-slate-600">Rute distribusi harian melayani koridor Jabodetabek dan antar pulau Jawa–Sumatera.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onEnterApp('auth_login')}
                      className="w-full py-2 px-3 rounded-lg bg-purple-600 text-white hover:bg-purple-700 text-xs font-semibold shadow-xs cursor-pointer"
                    >
                      Buka Portal Dispatcher →
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSimulateCategoryTariff('fashion')}
                      className="w-full py-2 px-3 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Calculator className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Cek Tarif Kategori Ini</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeClusterTab === 'fmcg' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-xs text-amber-800 font-semibold">
                    <ShoppingBag className="w-3.5 h-3.5 text-amber-600" />
                    <span>Kategori: Makanan Kemasan & Snack Pouch</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Distribusi Makanan Olahan & Keripik Kemasan</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Pengiriman karton snack siap konsumsi (aneka keripik pisang cokelat, kue kering kemasan) ke CV Mitra Kuliner Rasa dan pusat oleh-oleh modern.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Penataan muatan bertingkat agar snack pouch tidak hancur</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Fitur tiket komplain pengaduan resmi terintegrasi admin</span>
                    </li>
                  </ul>
                </div>
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                  <p className="font-bold text-slate-900 border-b border-slate-200 pb-2">Alur Driver Mitra Kuliner:</p>
                  <p className="text-slate-600">Daftar rute terurut terdekat-terjauh dengan navigasi Google Maps dan upload foto bukti serah terima.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onEnterApp('auth_login')}
                      className="w-full py-2 px-3 rounded-lg bg-amber-600 text-white hover:bg-amber-700 text-xs font-semibold shadow-xs cursor-pointer"
                    >
                      Buka Portal Driver →
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSimulateCategoryTariff('fmcg')}
                      className="w-full py-2 px-3 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Calculator className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Cek Tarif Kategori Ini</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeClusterTab === 'retail' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-xs text-emerald-800 font-semibold">
                    <Store className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Kategori: Rak Display & Perlengkapan Gerai</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Distribusi Rak & Perlengkapan Toko Ritel</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Pengiriman rak display toko olahraga, hanger gantung, dan meja kasir untuk ekspansi toko baru atau restock gerai cabang ritel.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Optimasi kapasitas kontainer LTL (Less-than-Truckload)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Pilihan pengiriman bertahap (parsial %) berstempel resmi</span>
                    </li>
                  </ul>
                </div>
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                  <p className="font-bold text-slate-900 border-b border-slate-200 pb-2">Kapasitas Muatan Gabungan:</p>
                  <p className="text-slate-600">Gabungkan pengiriman rak ritel dengan sisa kuota truk untuk hemat biaya hingga 40%.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onEnterApp('auth_login')}
                      className="w-full py-2 px-3 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold shadow-xs cursor-pointer"
                    >
                      Buka Portal Pelanggan →
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSimulateCategoryTariff('retail')}
                      className="w-full py-2 px-3 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Calculator className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Cek Tarif Kategori Ini</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Standar Armada & Keamanan Muatan (3-Card Grid Visual) */}
          <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {/* Kartu 1: Dimensi Nyata Armada */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                    <Truck className="w-4 h-4" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                    Kapasitas ±23 CBM
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">Armada CDD Box Long (Maks. 5.000 Kg)</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Ruang box aluminium tertutup rapat dan tahan cuaca ekstrem saat penyeberangan laut di atas kapal ferry Selat Sunda.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Dimensi Ruang Box</p>
                <div className="flex items-center justify-between gap-2 text-xs font-mono font-bold text-slate-800">
                  <span>P 5,3m × L 2,0m × T 2,2m</span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-sans font-bold">
                    ±23 CBM
                  </span>
                </div>
              </div>
            </div>

            {/* Kartu 2: Ilustrasi Mini Penyekatan Kargo (3 Zona Warna) */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[10px] font-bold text-blue-700">
                    3 Sekat Terpisah
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">Penyekatan Kargo &amp; Pemisahan Kategori</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Kargo berat alat olahraga disekat terpisah dari karton busana dan makanan kemasan sehingga barang tetap bersih dan utuh.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex h-3 w-full rounded-full overflow-hidden gap-0.5 bg-slate-200 p-0.5">
                  <div className="w-[38%] rounded-l-full bg-blue-600" title="Zona 1: Alat Berat (Depan/Bawah)" />
                  <div className="w-[34%] bg-emerald-500" title="Zona 2: Karton Busana (Tengah)" />
                  <div className="w-[28%] rounded-r-full bg-orange-500" title="Zona 3: Makanan Kemasan (Belakang/Atas)" />
                </div>
                <div className="grid grid-cols-3 gap-1 text-[9.5px] font-semibold text-slate-600 leading-tight">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                    Zona 1: Alat Berat
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    Zona 2: Busana
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
                    Zona 3: Snack
                  </span>
                </div>
              </div>
            </div>

            {/* Kartu 3: Kepatuhan Zero ODOL & Segel Barcode */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-800">
                    QR Seal Verified
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">Kepatuhan Zero ODOL &amp; Segel Barcode</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Setiap slot muatan divalidasi kapasitas tonasenya oleh Dispatcher dan disegel QR/Barcode anti-manipulasi sebelum berangkat.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="text-slate-500 uppercase">Kontrol Beban Aman</span>
                  <span className="text-emerald-700">3.900 / 5.000 Kg (78%)</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '78%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
          </>
        )}

        {/* =====================================================================
            HALAMAN 4: CARA KERJA & ALUR 3 AKTOR
        ===================================================================== */}
        {activePage === 'cara-kerja' && (
          <>
      {/* =========================================================================
          6. ALUR 3 LANGKAH (CARA KERJA)
      ========================================================================= */}
      <section id="alur" className="py-14 px-4 lg:px-8 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-bold text-blue-700 uppercase tracking-wider">
            Alur Implementasi Cepat
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Mulai Efisiensi dalam 3 Langkah Sederhana
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Mudah diakses dari gudang, sentra pengolahan, hingga di perjalanan penyeberangan Selat Sunda.
          </p>
        </div>

        <div className="relative">
          {/* Garis Konektor Horizontal (Desktop) */}
          <div className="hidden md:block absolute top-11 left-[16%] right-[16%] border-t-2 border-dashed border-slate-300 z-0 pointer-events-none" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            {/* Langkah 1 */}
            <div className="relative bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#0284c7] text-white flex items-center justify-center font-bold text-base shadow-xs ring-4 ring-white">
                    1
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                    Tahap Pemesanan
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">Input Pesanan &amp; Rute Distribusi</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Tentukan jenis barang jadi Anda (alat olahraga &amp; fitness, pakaian jadi, makanan kemasan) dan masukkan alamat tujuan toko ritel/grosir untuk kalkulasi tarif instan.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Output Sistem</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-[11px] font-bold">
                  <Calculator className="w-3.5 h-3.5 text-blue-600" />
                  <span>Estimasi Tarif Instan</span>
                </span>
              </div>

              {/* Panah Konektor Desktop ke Langkah 2 */}
              <div className="hidden md:flex absolute -right-4 top-8 z-20 w-7 h-7 rounded-full bg-white border border-slate-200 shadow-xs items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              {/* Konektor Vertikal Mobile */}
              <div className="md:hidden flex justify-center -mb-8 pt-2">
                <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center">
                  <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
                </div>
              </div>
            </div>

            {/* Langkah 2 */}
            <div className="relative bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#00c48c] text-slate-950 flex items-center justify-center font-black text-base shadow-xs ring-4 ring-white">
                    2
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    Tahap Dispatch
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">Penjadwalan Armada &amp; Surat Jalan</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Dispatcher mengalokasikan kuota muatan truk tanpa risiko overload, sementara driver mengonfirmasi inspeksi kendaraan dan siap berangkat.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Output Sistem</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Surat Jalan QR Terbit</span>
                </span>
              </div>

              {/* Panah Konektor Desktop ke Langkah 3 */}
              <div className="hidden md:flex absolute -right-4 top-8 z-20 w-7 h-7 rounded-full bg-white border border-slate-200 shadow-xs items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              {/* Konektor Vertikal Mobile */}
              <div className="md:hidden flex justify-center -mb-8 pt-2">
                <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center">
                  <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
                </div>
              </div>
            </div>

            {/* Langkah 3 */}
            <div className="relative bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#f59e0b] text-slate-950 flex items-center justify-center font-black text-base shadow-xs ring-4 ring-white">
                    3
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                    Tahap Pengantaran
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">Lacak &amp; Serah Terima Toko</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Pantau status pengiriman 3 tahap (Dikemas ➔ Diantar ➔ Terkirim) secara transparan hingga serah terima barang selesai dengan bukti foto kamera driver.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Status Live</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-[10.5px] font-bold whitespace-nowrap">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span>Dikemas ➔ Diantar ➔ Terkirim</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Alur Kolaborasi 3 Aktor Utama (Sesuai Flowchart MPPL) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mb-1.5">
                <Users className="w-3 h-3" />
                <span>Ekosistem 3 Aktor Terintegrasi</span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900">
                Alur Kolaborasi Pelanggan, Admin Dispatcher, &amp; Mitra Driver
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onEnterApp('auth_login')}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs shrink-0 cursor-pointer"
            >
              <span>Coba Simulasi Portal 3 Aktor</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs relative">
            {/* Aktor 1: Pelanggan (Buyer) — Emerald */}
            <div className="relative p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                    1. Pelanggan (Buyer)
                  </span>
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                </div>
                <h4 className="text-sm font-bold text-slate-900">Pesan, Bayar, &amp; Lacak Resi</h4>
                <ol className="space-y-1.5 text-slate-600 list-decimal list-inside leading-relaxed">
                  <li>Login via No. Telp / Email</li>
                  <li>Buat pesanan &amp; cek estimasi harga</li>
                  <li>Konfirmasi pembayaran resi</li>
                  <li>Pantau status, riwayat &amp; cetak nota PDF</li>
                </ol>
              </div>
              <div className="pt-3 border-t border-emerald-200/70">
                <button
                  type="button"
                  onClick={() => onEnterApp('auth_login')}
                  className="w-full py-2 px-3 rounded-xl bg-white hover:bg-emerald-600 text-emerald-800 hover:text-white border border-emerald-300 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>Coba Akun Buyer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="hidden md:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-white border border-slate-200 shadow-xs items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5 text-indigo-600" />
              </div>
            </div>

            {/* Aktor 2: Admin SCM & Dispatcher — Indigo */}
            <div className="relative p-5 rounded-2xl bg-indigo-50/60 border border-indigo-200 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold">
                    2. Admin SCM &amp; Dispatcher
                  </span>
                  <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 border border-indigo-200 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </div>
                <h4 className="text-sm font-bold text-slate-900">Validasi, Dispatch, &amp; ACC</h4>
                <ol className="space-y-1.5 text-slate-600 list-decimal list-inside leading-relaxed">
                  <li>Cek data pengiriman &amp; approval batal</li>
                  <li>Cek kesiapan armada &amp; batas tonase</li>
                  <li>Alokasikan muatan ke truk (Dispatch)</li>
                  <li>Cek/ubah tarif &amp; ACC Surat Jalan ber-QR</li>
                </ol>
              </div>
              <div className="pt-3 border-t border-indigo-200/70">
                <button
                  type="button"
                  onClick={() => onEnterApp('auth_login')}
                  className="w-full py-2 px-3 rounded-xl bg-white hover:bg-indigo-600 text-indigo-800 hover:text-white border border-indigo-300 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>Coba Akun Dispatcher</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="hidden md:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-white border border-slate-200 shadow-xs items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
              </div>
            </div>

            {/* Aktor 3: Mitra Driver — Amber/Orange */}
            <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-bold">
                    3. Mitra Driver
                  </span>
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 border border-amber-200 flex items-center justify-center shrink-0">
                    <Truck className="w-4 h-4" />
                  </div>
                </div>
                <h4 className="text-sm font-bold text-slate-900">Inspeksi, Antar, &amp; Bukti POD</h4>
                <ol className="space-y-1.5 text-slate-600 list-decimal list-inside leading-relaxed">
                  <li>Inspeksi 3 titik (Ban, Solar, Rem)</li>
                  <li>Konfirmasi penerimaan muatan gudang</li>
                  <li>Navigasi rute Google Maps terdekat–terjauh</li>
                  <li>Unggah foto bukti serah terima (POD)</li>
                </ol>
              </div>
              <div className="pt-3 border-t border-amber-200/70">
                <button
                  type="button"
                  onClick={() => onEnterApp('auth_login')}
                  className="w-full py-2 px-3 rounded-xl bg-white hover:bg-amber-600 text-amber-900 hover:text-white border border-amber-300 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>Coba Akun Driver</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Titik Serah-Terima Data (Closed-Loop Data Handoff) */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Titik Serah-Terima Data (Data Handoff Antar Aktor)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between gap-2">
                <span className="font-bold text-emerald-700">Pelanggan ➔ Admin</span>
                <span className="text-[11px] font-semibold text-slate-700">Order &amp; Bukti Bayar</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between gap-2">
                <span className="font-bold text-indigo-700">Admin ➔ Driver</span>
                <span className="text-[11px] font-semibold text-slate-700">Alokasi Truk &amp; QR Surat Jalan</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between gap-2">
                <span className="font-bold text-amber-700">Driver ➔ Pelanggan</span>
                <span className="text-[11px] font-semibold text-slate-700">Live Tracking &amp; Foto POD</span>
              </div>
            </div>
          </div>
        </div>

        {/* Mini-Showcase Bukti Operasional (3 Kartu Mockup Mini Output Sistem) */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Output Nyata di Dalam Portal
              </span>
              <h3 className="text-base sm:text-lg font-black text-slate-900">
                Mini-Showcase Bukti Operasional Sistem
              </h3>
            </div>
            <span className="text-[11px] text-slate-500 font-medium">
              Tersimpan otomatis ke database cloud real-time
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
            {/* Mockup 1: Checklist Inspeksi Driver */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <p className="text-[10px] font-bold uppercase text-amber-700">Inspeksi Pra-Jalan</p>
                  <p className="font-bold text-slate-900">Unit BE 8812 AM</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                  Laik Jalan ✓
                </span>
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Kondisi & Tekanan Ban (110 psi)', ok: true },
                  { label: 'Volume Solar / BBM (>75%)', ok: true },
                  { label: 'Sistem Pengereman & Rem Angin', ok: true },
                ].map((chk) => (
                  <div
                    key={chk.label}
                    className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-200/70 flex items-center justify-between gap-2"
                  >
                    <span className="text-[11px] font-semibold text-slate-700">{chk.label}</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  </div>
                ))}
              </div>
            </div>

            {/* Mockup 2: Kartu Surat Jalan Digital QR */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between gap-3.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <p className="text-[10px] font-bold uppercase text-indigo-700">Surat Jalan Digital</p>
                  <p className="font-mono font-black text-slate-900">SJ-2026-LMP08</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-bold">
                  ACC Dispatcher ✓
                </span>
              </div>
              <div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="p-1.5 bg-white rounded-lg border border-slate-200 shrink-0">
                  <svg viewBox="0 0 48 48" className="w-12 h-12">
                    <rect x="3" y="3" width="14" height="14" rx="2" fill="none" stroke="#0f172a" strokeWidth="3" />
                    <rect x="7" y="7" width="6" height="6" fill="#0f172a" />
                    <rect x="31" y="3" width="14" height="14" rx="2" fill="none" stroke="#0f172a" strokeWidth="3" />
                    <rect x="35" y="7" width="6" height="6" fill="#0f172a" />
                    <rect x="3" y="31" width="14" height="14" rx="2" fill="none" stroke="#0f172a" strokeWidth="3" />
                    <rect x="7" y="35" width="6" height="6" fill="#0f172a" />
                    <rect x="21" y="5" width="6" height="6" fill="#0f172a" />
                    <rect x="20" y="20" width="8" height="8" fill="#059669" />
                    <rect x="5" y="21" width="10" height="5" fill="#0f172a" />
                    <rect x="33" y="21" width="10" height="6" fill="#0f172a" />
                    <rect x="22" y="33" width="6" height="10" fill="#0f172a" />
                    <rect x="33" y="33" width="10" height="10" fill="#0f172a" />
                  </svg>
                </div>
                <div className="space-y-1 text-[11px]">
                  <p className="font-bold text-slate-900">Lampung ➔ Jakarta Timur</p>
                  <p className="text-slate-600">Konsolidasi LTL • 3.900 Kg</p>
                  <p className="text-emerald-700 font-semibold">Segel Barcode Code-128 Aktif</p>
                </div>
              </div>
            </div>

            {/* Mockup 3: Kartu Bukti Terima (POD) */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between gap-3.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <p className="text-[10px] font-bold uppercase text-emerald-700">Proof of Delivery (POD)</p>
                  <p className="font-bold text-slate-900">Toko Busana Nusantara Jaya</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[10px] font-bold">
                  ACCEPTED
                </span>
              </div>
              <div className="rounded-xl bg-slate-900 p-3 text-white space-y-2 relative overflow-hidden">
                <div className="flex items-center justify-between text-[10px] text-slate-300">
                  <span className="font-mono text-emerald-400 font-bold">📷 POD-IMG-8812.JPG</span>
                  <span>12 Des 2026 • 17:18 WIB</span>
                </div>
                <div className="h-14 rounded-lg bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 border border-slate-600/80 flex items-center justify-center gap-2 px-3">
                  <Package className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span className="text-[11px] font-semibold text-slate-200">
                    Karton Tersegel Diterima Utuh (100%)
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
                  <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="truncate">Pasar Tanah Abang Blok A, Jakarta Pusat</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
          </>
        )}

        {/* =====================================================================
            HALAMAN 5: CEK TARIF & DAFTAR TARIF KORIDOR
        ===================================================================== */}
        {activePage === 'cek-tarif' && (
          <>
      {/* =========================================================================
          6B. SIMULASI CEK TARIF & ESTIMASI BIAYA LTL (#cek-tarif)
      ========================================================================= */}
      <section id="cek-tarif" className="py-14 px-4 lg:px-8 bg-white border-y border-slate-200/80">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-800 shadow-2xs">
              <Calculator className="w-3.5 h-3.5 text-emerald-600" />
              <span>SIMULASI TARIF TRANSPARAN</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Hitung Estimasi Ongkos Kirim Kargo
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Bandingkan langsung efisiensi biaya pengiriman patungan (LTL) dibandingkan menyewa satu armada truk penuh di koridor Sumatera–Jawa.
            </p>
          </div>

          <div ref={tariffCalculatorRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24">
            {/* Left Column: Controls (7 cols) */}
            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-5 flex flex-col justify-between">
              {/* 0. Kategori Barang Jadi (Pre-selected dari Jenis Kargo) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Kategori Kargo Barang Jadi
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'sports', label: 'Alat Olahraga' },
                    { id: 'fashion', label: 'Pakaian Jadi' },
                    { id: 'fmcg', label: 'Makanan Kemasan' },
                    { id: 'retail', label: 'Display Ritel' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCalcCargoCategory(cat.id as 'sports' | 'fashion' | 'fmcg' | 'retail')}
                      className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                        calcCargoCategory === cat.id
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 1. Koridor Pengiriman */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  1. Pilih Koridor Rute Pengiriman
                </label>
                <select
                  value={calcCorridorId}
                  onChange={(e) => setCalcCorridorId(e.target.value as 'lmp-jkt' | 'jkt-lmp' | 'plm-bdg' | 'smg-sby')}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                >
                  {Object.entries(corridorTariffs).map(([key, item]) => (
                    <option key={key} value={key}>
                      {item.label} ({item.distanceKm} Km)
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. Berat Muatan */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <label className="text-xs font-bold text-slate-700">
                    2. Estimasi Berat Muatan (Kg)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={100}
                      max={5000}
                      step={50}
                      value={calcWeightKg}
                      onChange={(e) => setCalcWeightKg(Number(e.target.value))}
                      className="w-24 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-900 text-right focus:outline-none focus:border-emerald-500"
                    />
                    <span className="text-xs font-semibold text-slate-500">Kg</span>
                  </div>
                </div>

                <input
                  type="range"
                  min={100}
                  max={5000}
                  step={50}
                  value={safeCalcWeight}
                  onChange={(e) => setCalcWeightKg(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />

                <div className="flex flex-wrap items-center gap-1.5">
                  {[250, 500, 850, 1500, 2500].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCalcWeightKg(preset)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                        safeCalcWeight === preset
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      {preset.toLocaleString('id-ID')} Kg
                    </button>
                  ))}
                </div>

                <div className="mt-2.5 rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] mb-1.5">
                    <span className="font-bold text-slate-600">Okupansi Truk</span>
                    <span className="font-semibold text-slate-700">
                      <strong className="text-emerald-700">~{calcOccupancyPercent}%</strong> dari kapasitas CDD Box Long (5.000 Kg)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        calcOccupancyPercent >= 85 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${calcOccupancyPercent}%` }}
                    />
                  </div>
                </div>

                {/* Kalkulator Volumetrik Collapsible */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowVolumetricCalc((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-slate-300 bg-white hover:border-emerald-400 hover:bg-emerald-50/40 text-[11px] font-bold text-slate-700 transition-all cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      {showVolumetricCalc
                        ? 'Tutup Kalkulator Volumetrik'
                        : '+ Hitung Berat Volumetrik (P × L × T)'}
                    </span>
                    <span className="text-[9.5px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                      Pakaian / Display
                    </span>
                  </button>

                  {showVolumetricCalc && (
                    <div className="mt-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-1">Panjang (cm)</label>
                          <input
                            type="number"
                            min={1}
                            value={volLengthCm}
                            onChange={(e) => setVolLengthCm(Number(e.target.value))}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-1">Lebar (cm)</label>
                          <input
                            type="number"
                            min={1}
                            value={volWidthCm}
                            onChange={(e) => setVolWidthCm(Number(e.target.value))}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-1">Tinggi (cm)</label>
                          <input
                            type="number"
                            min={1}
                            value={volHeightCm}
                            onChange={(e) => setVolHeightCm(Number(e.target.value))}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-1">Jml Koli / Box</label>
                          <input
                            type="number"
                            min={1}
                            value={volQtyBox}
                            onChange={(e) => setVolQtyBox(Number(e.target.value))}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
                        <div className="text-[11px] text-slate-600">
                          <span>Berat Volumetrik: </span>
                          <strong className="text-slate-900">
                            {volumetricTotalKg.toLocaleString('id-ID')} Kg
                          </strong>
                          <span className="text-[10px] text-slate-500 ml-1">((P × L × T) ÷ 4.000 × Koli)</span>
                          {volumetricTotalKg > safeCalcWeight && (
                            <p className="text-[10px] font-semibold text-amber-700 mt-0.5">
                              Berat volumetrik &gt; berat aktual; disarankan pakai berat volumetrik.
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setCalcWeightKg(clampedVolumetricKg)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                        >
                          Terapkan {clampedVolumetricKg.toLocaleString('id-ID')} Kg ke Kalkulator
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Pilihan Layanan */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  3. Pilih Jenis Layanan Armada
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    {
                      id: 'ltl' as const,
                      title: 'LTL Freight Sharing',
                      badge: 'Hemat s.d. 40%',
                      desc: 'Patungan slot kargo terpisah',
                    },
                    {
                      id: 'express' as const,
                      title: 'Express Logistics',
                      badge: 'Ferry Prioritas',
                      desc: 'Pengiriman cepat lintas selat',
                    },
                    {
                      id: 'ftl' as const,
                      title: 'Dedicated Truck',
                      badge: '1 Truk Penuh',
                      desc: 'Eksklusif tanpa gabung kargo',
                    },
                  ].map((svc) => {
                    const isSelected = calcService === svc.id;
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => setCalcService(svc.id)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500 shadow-2xs'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full mb-1.5 ${
                            isSelected
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {svc.badge}
                        </span>
                        <p className="text-xs font-bold text-slate-900">{svc.title}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">{svc.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Result Card (5 cols) */}
            <div
              className={`lg:col-span-5 bg-slate-900 text-white rounded-2xl p-6 flex flex-col justify-between space-y-5 transition-all duration-300 ${
                highlightResultCard
                  ? 'ring-2 ring-emerald-400 shadow-[0_0_32px_rgba(16,185,129,0.35)] scale-[1.01]'
                  : 'ring-1 ring-slate-800 shadow-lg'
              }`}
            >
              <div className="space-y-4">
                <div className="border-b border-slate-800 pb-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Estimasi Total Biaya
                        </p>
                        {highlightResultCard && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-[9.5px] font-bold text-emerald-300 animate-pulse">
                            Tarif Diperbarui
                          </span>
                        )}
                      </div>
                      {calcService !== 'ftl' && calcSavingsAmount > 0 && (
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-xs sm:text-sm font-semibold text-slate-400 line-through decoration-rose-400/80">
                            Rp {ftlComparisonTotal.toLocaleString('id-ID')}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-[10px] font-black text-emerald-300">
                            Hemat {calcSavingsPercent}%
                          </span>
                        </div>
                      )}
                      <p className="text-3xl font-black text-emerald-400 mt-0.5">
                        Rp {calcTotalEstimate.toLocaleString('id-ID')}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-800 text-emerald-300 border border-slate-700 shrink-0">
                      {safeCalcWeight.toLocaleString('id-ID')} Kg
                    </span>
                  </div>
                  <div className="inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700/80 text-[11px] font-semibold text-slate-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                    <span>
                      {cargoCategoryLabels[calcCargoCategory]} • {cargoTechnicalSpecs[calcCargoCategory].handling}
                    </span>
                  </div>
                </div>

                {calcService !== 'ftl' && calcSavingsAmount > 0 && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      Hemat <strong>Rp {calcSavingsAmount.toLocaleString('id-ID')}</strong> ({calcSavingsPercent}%) dibanding sewa 1 truk penuh.
                    </span>
                  </div>
                )}

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Jarak Koridor</span>
                    <span className="font-semibold text-white">{activeCorridor.distanceKm} Km</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-slate-300">
                      <span className="inline-flex items-center gap-1.5 relative group">
                        <span>Biaya Rute &amp; Armada</span>
                        <button
                          type="button"
                          onClick={() => setShowRouteFormulaInfo((prev) => !prev)}
                          className="text-slate-400 hover:text-emerald-300 transition-colors cursor-pointer"
                          aria-label="Lihat rincian rumus biaya rute"
                          title={`Proporsi ${Math.round(serviceMultiplier * 100)}% dari tarif truk penuh (Rp ${ftlBaseFare.toLocaleString('id-ID')})`}
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                        </button>
                        <div className="hidden group-hover:block absolute left-0 bottom-full mb-2 w-64 p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-[10.5px] text-slate-200 shadow-xl z-20 pointer-events-none leading-relaxed">
                          Proporsi layanan <strong>{Math.round(serviceMultiplier * 100)}%</strong> dari tarif 1 truk penuh ({activeCorridor.distanceKm} Km × Rp {activeCorridor.ratePerKm.toLocaleString('id-ID')}/Km = Rp {ftlBaseFare.toLocaleString('id-ID')}).
                        </div>
                      </span>
                      <span className="font-semibold text-white">Rp {calcBaseFare.toLocaleString('id-ID')}</span>
                    </div>
                    {showRouteFormulaInfo && (
                      <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700 text-[10.5px] text-slate-300 leading-relaxed">
                        Rumus transparan: <span className="text-white font-semibold">{activeCorridor.distanceKm} Km × Rp {activeCorridor.ratePerKm.toLocaleString('id-ID')}/Km</span> = Rp {ftlBaseFare.toLocaleString('id-ID')} (1 truk penuh) × <span className="text-emerald-300 font-bold">{Math.round(serviceMultiplier * 100)}%</span> porsi layanan = <strong className="text-emerald-300">Rp {calcBaseFare.toLocaleString('id-ID')}</strong>.
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Biaya Berat ({safeCalcWeight.toLocaleString('id-ID')} Kg × Rp {activeCorridor.extraRatePerKg.toLocaleString('id-ID')})</span>
                    <span className="font-semibold text-white">Rp {calcWeightFare.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={calcIncludeInsurance}
                        onChange={(e) => setCalcIncludeInsurance(e.target.checked)}
                        className="w-3.5 h-3.5 rounded accent-emerald-500 cursor-pointer"
                      />
                      <span className="hover:text-white transition-colors">
                        Proteksi Asuransi Kargo (1,5%)
                      </span>
                    </label>
                    {calcIncludeInsurance ? (
                      <span className="font-semibold text-white">
                        Rp {calcInsurance.toLocaleString('id-ID')}
                      </span>
                    ) : (
                      <span className="font-medium text-slate-400 italic">
                        Rp 0 (Nonaktif)
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center pt-2.5 border-t border-slate-800 text-slate-300">
                    <span>Estimasi Tiba (ETA)</span>
                    <span className="font-bold text-amber-300 text-right">{activeCorridor.eta}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => onEnterApp('auth_login')}
                  className="w-full py-3 px-4 rounded-xl bg-[#00c48c] hover:bg-[#00b07d] text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
                >
                  <span>Pesan Slot &amp; Buat Resi</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopyQuoteWhatsApp}
                    className={`py-2 px-3 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      copiedQuoteSummary
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700 text-slate-200 hover:text-white'
                    }`}
                  >
                    {copiedQuoteSummary ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Tersalin untuk WA!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Salin Ringkasan (WhatsApp)</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadQuotePdf}
                    className="py-2 px-3 rounded-xl border border-slate-700 bg-slate-800/60 hover:bg-slate-800 text-slate-200 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5 text-sky-400" />
                    <span>Unduh Penawaran (PDF)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Tabel Referensi Tarif Resmi Koridor Utama */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Tabel Referensi Tarif Resmi Koridor Utama
                </h3>
                <p className="text-xs text-slate-500">
                  Tarif dasar terstandarisasi sesuai Master Tarif LogiConnect (minimal muatan LTL 100 Kg)
                </p>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-center">
                Asuransi Kargo 1,5%
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse bg-white">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                    <th className="py-3 px-4">Koridor Rute</th>
                    <th className="py-3 px-4">Jarak</th>
                    <th className="py-3 px-4">Tarif Dasar / Km</th>
                    <th className="py-3 px-4">Biaya Tambahan / Kg</th>
                    <th className="py-3 px-4">Estimasi Tiba</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(Object.entries(corridorTariffs) as ['lmp-jkt' | 'jkt-lmp' | 'plm-bdg' | 'smg-sby', typeof activeCorridor][]).map(
                    ([id, row]) => (
                      <tr
                        key={id}
                        className={`transition-colors ${
                          calcCorridorId === id ? 'bg-emerald-50/50' : 'hover:bg-slate-50/80'
                        }`}
                      >
                        <td className="py-3 px-4 font-bold text-slate-900">{row.label}</td>
                        <td className="py-3 px-4 text-slate-600">{row.distanceKm} Km</td>
                        <td className="py-3 px-4 font-semibold text-emerald-700">
                          Rp {row.ratePerKm.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-4 font-semibold text-blue-700">
                          Rp {row.extraRatePerKg.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{row.eta}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleSimulateCorridorFromTable(id)}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                              calcCorridorId === id
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700'
                            }`}
                          >
                            {calcCorridorId === id ? 'Sedang Dipilih' : 'Simulasikan'}
                          </button>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
          </>
        )}

        {/* =====================================================================
            HALAMAN 6: FAQ & PUSAT BANTUAN
        ===================================================================== */}
        {activePage === 'faq' && (
          <>
      {/* =========================================================================
          7. FAQ INTERAKTIF (FREQUENTLY ASKED QUESTIONS ACCORDION)
      ========================================================================= */}
      <section id="faq" className="py-14 px-4 lg:px-8 max-w-5xl mx-auto space-y-10">
        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-800 shadow-2xs">
            <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>TANYA JAWAB UMUM (FAQ)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Semua Hal yang Perlu Anda Ketahui Tentang LogiConnect
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Jawaban transparan seputar bursa muatan bersama (LTL), legalitas surat jalan digital, asuransi penyeberangan Selat Sunda, dan efisiensi rantai pasok UMKM.
          </p>
        </div>

        {/* Search Box & Filter Kategori FAQ Tabs */}
        <div className="space-y-4 pt-1">
          <div className="relative max-w-lg mx-auto">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={faqSearchQuery}
              onChange={(e) => setFaqSearchQuery(e.target.value)}
              placeholder="Cari pertanyaan seputar LTL, Surat Jalan QR, asuransi, atau arus balik..."
              className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 shadow-2xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { id: 'all', label: 'Semua Pertanyaan' },
              { id: 'ltl', label: 'Bursa LTL & Tarif' },
              { id: 'security', label: 'Surat Jalan & Keamanan' },
              { id: 'route', label: 'Koridor & Penyeberangan' },
              { id: 'billing', label: 'Biaya & Kerjasama' },
            ].map((cat) => {
              const count =
                cat.id === 'all'
                  ? faqData.length
                  : faqData.filter((item) => item.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => setFaqCategoryFilter(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    faqCategoryFilter === cat.id
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Accordion List */}
        <div className="space-y-3.5">
          {(() => {
            const q = faqSearchQuery.trim().toLowerCase();
            const filteredFaq = faqData.filter((item) => {
              const matchCat = faqCategoryFilter === 'all' || item.category === faqCategoryFilter;
              const matchQuery =
                !q ||
                item.question.toLowerCase().includes(q) ||
                item.answer.toLowerCase().includes(q) ||
                item.categoryLabel.toLowerCase().includes(q);
              return matchCat && matchQuery;
            });

            if (filteredFaq.length === 0) {
              const trimmedQuery = faqSearchQuery.trim();
              const waEmptyUrl = `https://wa.me/6281122446688?text=${encodeURIComponent(
                `Halo Admin LogiConnect, saya ingin bertanya tentang: "${trimmedQuery}"`
              )}`;
              return (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-400">
                    <MessageCircleQuestion className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-sm sm:text-base font-bold text-slate-900">
                      Belum ada jawaban untuk &quot;{trimmedQuery}&quot;
                    </p>
                    <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                      Coba kata kunci lain atau tanyakan langsung ke tim CS / Dispatcher kami—pesan WhatsApp akan otomatis terisi dengan kata kunci Anda.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <a
                      href={waEmptyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Tanyakan ke CS WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setFaqSearchQuery('');
                        setFaqCategoryFilter('all');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Reset Pencarian
                    </button>
                  </div>
                </div>
              );
            }

            return filteredFaq.map((item) => {
              const isOpen = Boolean(q) || openFaqIndex === item.id;
              const feedback = faqFeedback[item.id];
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl transition-all duration-200 border overflow-hidden ${
                    isOpen 
                      ? 'bg-white border-emerald-400 shadow-md ring-2 ring-emerald-500/10' 
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen && !q ? null : item.id)}
                    className="w-full py-4.5 px-5 sm:px-6 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 transition-colors ${
                        isOpen 
                          ? 'bg-emerald-600 text-white' 
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        Q{item.id}
                      </span>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block mb-0.5">
                          {renderHighlightedFaqText(item.categoryLabel, faqSearchQuery)}
                        </span>
                        <h3 className={`text-sm sm:text-base font-bold transition-colors ${
                          isOpen ? 'text-slate-900' : 'text-slate-800'
                        }`}>
                          {renderHighlightedFaqText(item.question, faqSearchQuery)}
                        </h3>
                      </div>
                    </div>

                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isOpen ? 'bg-emerald-50 text-emerald-700 rotate-180' : 'bg-slate-100 text-slate-500'
                    }`}>
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {/* Accordion Expandable Content */}
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-1 border-t border-slate-100 space-y-3 text-slate-600">
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                        {renderHighlightedFaqText(item.answer, faqSearchQuery)}
                      </p>

                      {/* Highlights Key Takeaways */}
                      {item.highlights && (
                        <div className="pt-2.5 border-t border-dashed border-slate-200 flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                            Poin Kunci:
                          </span>
                          {item.highlights.map((h, i) => (
                            <span 
                              key={i} 
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800"
                            >
                              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span>{h}</span>
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Contextual Action Link & Micro-Feedback Row */}
                      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div>
                          {item.action && (
                            <button
                              type="button"
                              onClick={item.action.onClick}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                            >
                              <span>{item.action.label}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="flex flex-col sm:items-end gap-1">
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                            <span>Apakah ini membantu?</span>
                            <button
                              type="button"
                              onClick={() =>
                                setFaqFeedback((prev) => ({
                                  ...prev,
                                  [item.id]: prev[item.id] === 'up' ? 'up' : 'up',
                                }))
                              }
                              aria-label="Jawaban membantu"
                              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                feedback === 'up'
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                                  : 'bg-white border-slate-200 text-slate-500 hover:border-emerald-300 hover:text-emerald-700'
                              }`}
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setFaqFeedback((prev) => ({
                                  ...prev,
                                  [item.id]: 'down',
                                }))
                              }
                              aria-label="Jawaban kurang membantu"
                              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                feedback === 'down'
                                  ? 'bg-rose-50 border-rose-300 text-rose-700'
                                  : 'bg-white border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-700'
                              }`}
                            >
                              <ThumbsDown className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {feedback === 'up' && (
                            <span className="text-[10.5px] font-semibold text-emerald-700">
                              Terima kasih atas masukan Anda!
                            </span>
                          )}
                          {feedback === 'down' && (
                            <a
                              href={`https://wa.me/6281122446688?text=${encodeURIComponent(
                                `Halo Tim Dispatch LogiConnect, saya butuh penjelasan lebih lanjut terkait: "${item.question}"`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10.5px] font-bold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 underline underline-offset-2"
                            >
                              <span>Hubungi Tim Dispatch via WhatsApp</span>
                              <ArrowRight className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            });
          })()}
        </div>

        {/* Bottom Help Banner */}
        <div className="p-5 sm:p-6 rounded-2xl bg-slate-100 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-600 shrink-0 shadow-2xs">
              <MessageCircleQuestion className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                Masih memiliki pertanyaan khusus seputar muatan Anda?
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Konsultasikan kebutuhan tonase &amp; jadwal penyeberangan ferry dengan tim dispatch kami.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
            <a
              href="https://wa.me/6281122446688?text=Halo%20Admin%20LogiConnect%2C%20saya%20ingin%20konsultasi%20pengiriman%20kargo%20LTL."
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Chat CS WhatsApp</span>
            </a>
            <button
              onClick={() => onEnterApp('hub')}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <span>Buka Bursa LogiShare</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
            </button>
          </div>
        </div>
      </section>
          </>
        )}

      {/* =========================================================================
          8. CALL TO ACTION BANNER (PORTAL ACCESS)
      ========================================================================= */}
      <section className="py-16 px-4 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="rounded-3xl bg-gradient-to-br from-[#0d192b] via-[#13263a] to-[#0a1c28] text-white p-8 sm:p-12 border border-emerald-400/40 ring-1 ring-emerald-400/20 text-center relative overflow-hidden shadow-[0_24px_60px_-15px_rgba(16,185,129,0.28)]">
          {/* Luminous Top Highlight Border + Architectural Grid + Corner Radial Glow */}
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent pointer-events-none" />
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(rgba(16, 185, 129, 0.38) 1px, transparent 1px)',
              backgroundSize: '22px 22px',
            }}
          />
          <div className="absolute -top-24 -right-20 w-80 h-80 rounded-full bg-emerald-400/25 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-20 w-80 h-80 rounded-full bg-cyan-400/20 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              Siap Kelola Pengiriman Barang Jadi &amp; UMKM Anda Lebih Hemat?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Akses portal lengkap LogiConnect sekarang: Pemesanan Kargo LTL, Pelacakan Resi Real-Time, Surat Jalan Digital Ber-QR, dan Ruang Kendali Dispatcher.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => onEnterApp('auth_login')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-bold text-slate-950 bg-[#00c48c] hover:bg-[#00b07d] shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>Masuk ke Portal LogiConnect</span>
                <ArrowRight className="w-4 h-4 text-slate-950" />
              </button>
              <button
                onClick={() => onEnterApp('auth_register')}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Daftar Pelanggan / Mitra Driver</span>
              </button>
            </div>
          </div>
        </div>
      </section>
      </main>

      {/* =========================================================================
          9. COMPREHENSIVE FOOTER DENGAN LOGO MPPL (DARK NAVY ANCHOR)
      ========================================================================= */}
      <footer className="mt-auto bg-[#0f172a] text-slate-300 border-t border-slate-800 px-4 lg:px-8 py-10 text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <div
              onClick={() => navigatePage('tentang')}
              className="inline-flex items-center gap-2.5 cursor-pointer group"
              title="Kembali ke Halaman Utama (Tentang)"
            >
              <img src="/logoMPPL.png" alt="Logo LogiConnect" className="h-8 w-auto object-contain group-hover:scale-105 transition-transform" />
              <span className="text-base tracking-tight text-white flex items-center">
                <span className="font-extrabold text-white">Logi</span>
                <span className="font-semibold text-emerald-400">Connect</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Platform Manajemen Pengiriman &amp; Distribusi Barang Jadi (Alat Olahraga, Busana, Makanan Kemasan &amp; Ritel) Koridor Sumatera–Jawa.
            </p>
            <p className="text-[10px] text-emerald-400 font-medium">
              🌿 Mendukung SDGs No. 9 (Industri & Inovasi) & No. 12 (Konsumsi Bertanggung Jawab).
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Modul Sistem</h4>
            <ul className="space-y-2 text-[11px] text-slate-400">
              <li><button onClick={() => onEnterApp('auth_login')} className="hover:text-white transition-colors cursor-pointer">Portal Pelanggan &amp; Pemesanan</button></li>
              <li><button onClick={() => onEnterApp('auth_login')} className="hover:text-white transition-colors cursor-pointer">Portal Mitra Driver &amp; Rute</button></li>
              <li><button onClick={() => onEnterApp('auth_login')} className="hover:text-white transition-colors cursor-pointer">Dashboard Admin &amp; Live Map</button></li>
              <li><button onClick={() => navigatePage('cek-tarif')} className="hover:text-white transition-colors cursor-pointer">Simulasi Cek Tarif LTL</button></li>
              <li><button onClick={() => navigatePage('jenis-kargo')} className="hover:text-white transition-colors cursor-pointer">Katalog Jenis Kargo</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Kategori Produk Distribusi</h4>
            <ul className="space-y-2 text-[11px] text-slate-400">
              <li>Peralatan Fitness & Olahraga (Toko Prima Sports)</li>
              <li>Pakaian Jadi & Busana Muslim (Toko Busana Harmoni)</li>
              <li>Makanan Kemasan & Snack (CV Mitra Kuliner)</li>
              <li>Perlengkapan Ritel & Display Gerai</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Keterangan Akademik</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed mb-2">
              Proyek Mata Kuliah:
            </p>
            <p className="text-[11px] font-semibold text-white">
              Manajemen Proyek Perangkat Lunak (MPPL)
            </p>
            <p className="text-[10px] text-slate-400 mt-1">
              Topik: Sistem Informasi Manajemen Pengiriman Barang Berbasis Web untuk Toko Alat Olahraga & Distribusi Barang Jadi.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© 2026 LogiConnect Platform. Seluruh Hak Cipta Dilindungi.</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-slate-300 cursor-pointer">Kebijakan Privasi</span>
            <span className="hover:text-slate-300 cursor-pointer">Syarat & Ketentuan</span>
            <span className="hover:text-slate-300 cursor-pointer">Dokumentasi API</span>
          </div>
        </div>
      </footer>

      {/* =========================================================================
          MODAL PREVIEW SOLUSI: CONTOH SURAT JALAN QR CODE & METRIK ESG
      ========================================================================= */}
      {solusiPreviewModal === 'waybill' && (
        <div
          onClick={() => setSolusiPreviewModal(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden text-slate-900"
          >
            <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-bold">Contoh Surat Jalan Digital Ber-QR</h3>
                  <p className="text-[10.5px] text-slate-400">100% Paperless • Tervalidasi Jembatan Timbang &amp; Pelabuhan</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSolusiPreviewModal(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Nomor Surat Jalan</p>
                  <p className="text-base font-black font-mono text-slate-900">SJ-2026-LMP08</p>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                    <CheckCircle2 className="w-3 h-3" /> TERVERIFIKASI ZERO ODOL
                  </span>
                </div>

                {/* Inline Crisp SVG QR Code Preview */}
                <div className="p-2 bg-white rounded-xl border border-slate-200 shadow-2xs shrink-0">
                  <svg viewBox="0 0 64 64" className="w-16 h-16">
                    <rect x="4" y="4" width="18" height="18" rx="2" fill="none" stroke="#0f172a" strokeWidth="3.5" />
                    <rect x="9" y="9" width="8" height="8" fill="#0f172a" />
                    <rect x="42" y="4" width="18" height="18" rx="2" fill="none" stroke="#0f172a" strokeWidth="3.5" />
                    <rect x="47" y="9" width="8" height="8" fill="#0f172a" />
                    <rect x="4" y="42" width="18" height="18" rx="2" fill="none" stroke="#0f172a" strokeWidth="3.5" />
                    <rect x="9" y="47" width="8" height="8" fill="#0f172a" />
                    <rect x="27" y="6" width="5" height="5" fill="#0f172a" />
                    <rect x="34" y="12" width="4" height="8" fill="#0f172a" />
                    <rect x="27" y="25" width="10" height="10" fill="#059669" />
                    <rect x="6" y="28" width="8" height="5" fill="#0f172a" />
                    <rect x="17" y="30" width="6" height="6" fill="#0f172a" />
                    <rect x="42" y="28" width="6" height="6" fill="#0f172a" />
                    <rect x="52" y="28" width="8" height="10" fill="#0f172a" />
                    <rect x="28" y="42" width="8" height="6" fill="#0f172a" />
                    <rect x="40" y="44" width="6" height="12" fill="#0f172a" />
                    <rect x="50" y="44" width="10" height="6" fill="#0f172a" />
                    <rect x="50" y="54" width="10" height="6" fill="#0f172a" />
                    <rect x="28" y="52" width="8" height="8" fill="#0f172a" />
                  </svg>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-0.5">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Rute Lintas Pulau</p>
                  <p className="font-bold text-slate-900">Hub Bandar Lampung ➔ Jakarta Timur</p>
                  <p className="text-[10.5px] text-slate-500">via Ferry Ro-Ro Bakauheni–Merak</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-0.5">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Armada &amp; Muatan</p>
                  <p className="font-bold text-slate-900">BE 8812 AM • CDD Box Long</p>
                  <p className="text-[10.5px] text-slate-500">Konsolidasi LTL • 3.900 / 5.000 Kg</p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSolusiPreviewModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSolusiPreviewModal(null);
                    onEnterApp('auth_login');
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Masuk untuk Cetak Resi</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {solusiPreviewModal === 'esg' && (
        <div
          onClick={() => setSolusiPreviewModal(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden text-slate-900"
          >
            <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Leaf className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-bold">Ringkasan Metrik ESG &amp; Green SCM</h3>
                  <p className="text-[10.5px] text-slate-400">Dampak efisiensi karbon koridor Sumatera–Jawa</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSolusiPreviewModal(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-700">Penghematan Bahan Bakar Solar (LTL Sharing)</span>
                    <span className="text-emerald-700">38,4%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '38.4%' }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-700">Reduksi Emisi Karbon Antar-Pulau</span>
                    <span className="text-blue-700">15,8 Ton CO₂ / Bln</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: '76%' }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-700">Tingkat Keterisian Ruang Kargo (Fill-Rate)</span>
                    <span className="text-amber-700">86,2%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: '86.2%' }} />
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] flex items-center gap-2">
                <Leaf className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Mendukung SDGs No. 9 (Industri &amp; Inovasi) &amp; SDGs No. 12 (Distribusi Berkelanjutan).</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSolusiPreviewModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
