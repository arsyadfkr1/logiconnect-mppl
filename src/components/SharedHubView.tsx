import React, { useState } from 'react';
import { 
  Share2, 
  MapPin, 
  Calendar, 
  Users, 
  Leaf, 
  Sparkles, 
  Plus, 
  CheckCircle2,
  X,
  Search,
  Truck,
  ChevronRight,
  ShieldCheck,
  Clock
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { SharedHubTrip } from '../types';
import { formatIDR, getStatusBadgeColor } from '../utils/formatters';

interface SharedHubViewProps {
  sharedHubs: SharedHubTrip[];
  onBookSpace: (tripId: string, bookedKg: number) => void;
  onAddHubTrip?: (trip: SharedHubTrip) => void;
}

export const SharedHubView: React.FC<SharedHubViewProps> = ({
  sharedHubs,
  onBookSpace,
  onAddHubTrip,
}) => {
  const [selectedTrip, setSelectedTrip] = useState<SharedHubTrip | null>(null);
  const [detailTripModal, setDetailTripModal] = useState<SharedHubTrip | null>(null);
  const [bookingWeightKg, setBookingWeightKg] = useState<number>(300);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrigin, setSelectedOrigin] = useState('Semua');

  // Create New Trip Modal
  const [isCreateTripModalOpen, setIsCreateTripModalOpen] = useState(false);
  const [originCity, setOriginCity] = useState('Jepara');
  const [originHub, setOriginHub] = useState('Hub Mebel Jepara Central');
  const [destCity, setDestCity] = useState('Surabaya');
  const [destHub, setDestHub] = useState('Central Logistics Hub Rungkut');
  const [departureDateTime, setDepartureDateTime] = useState('2026-10-10 20:00');
  const [totalCapacityKg, setTotalCapacityKg] = useState<number>(8000);
  const [pricePerKg, setPricePerKg] = useState<number>(650);
  const [carrier, setCarrier] = useState('Pos Logistik Shared Cargo');
  const [vehicleType, setVehicleType] = useState('Fuso Tronton Wingbox');

  // Calculator State
  const [calcWeight, setCalcWeight] = useState<number>(500);
  const charterTruckCost = 3500000;
  const sharedCost = calcWeight * 650;
  const savings = charterTruckCost - sharedCost;
  const savingsPercent = Math.round((savings / charterTruckCost) * 100);

  const origins = ['Semua', 'Jepara', 'Bandung', 'Semarang', 'Surabaya', 'Sidoarjo'];

  const filteredTrips = sharedHubs.filter((trip) => {
    const matchesOrigin = selectedOrigin === 'Semua' || trip.route.originCity === selectedOrigin;
    const matchesQuery =
      trip.tripCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.route.originCity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.route.destinationCity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.carrier.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesOrigin && matchesQuery;
  });

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrip) return;
    onBookSpace(selectedTrip.id, bookingWeightKg);
    setSelectedTrip(null);
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
  };

  const handleCreateTripSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTrip: SharedHubTrip = {
      id: `hub-trip-${Date.now()}`,
      tripCode: `HUB-${originCity.substring(0, 3).toUpperCase()}-${destCity.substring(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`,
      route: {
        originCity,
        originHub,
        destinationCity: destCity,
        destinationHub: destHub,
      },
      departureDateTime,
      totalCapacityKg,
      bookedCapacityKg: 0,
      availableCapacityKg: totalCapacityKg,
      pricePerKg,
      carrier,
      vehicleType,
      joinedUMKMCount: 1,
      status: 'Buka Booking',
    };

    if (onAddHubTrip) {
      onAddHubTrip(newTrip);
    } else {
      sharedHubs.unshift(newTrip);
    }

    setIsCreateTripModalOpen(false);
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Share2 className="w-6 h-6 text-emerald-600" />
            Bursa LogiShare — Hub Konsolidasi & Freight Sharing (LTL) UMKM
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Pusat konsolidasi muatan & jadwal pengiriman bersama antar UMKM lokal untuk menghemat hingga 40% biaya transport & emisi karbon.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCreateTripModalOpen(true)}
            className="px-4 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Buat Rute Hub Baru</span>
          </button>
        </div>
      </div>

      {/* Savings Calculator Banner */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-lg">
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300">
              Kalkulator Hemat Hub Shared Cargo
            </span>
            <h3 className="text-xl font-black text-slate-900">
              Bandingkan Biaya Carter Truk Sendiri vs Hub Bersama
            </h3>
            <p className="text-xs text-slate-600">
              Masukkan estimasi berat muatan Anda untuk melihat potensi penghematan biaya secara langsung.
            </p>
          </div>

          <div className="w-full md:w-auto p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 min-w-[280px] shadow-md">
            <div>
              <label className="text-[10px] font-bold text-slate-400">Berat Muatan (Kg):</label>
              <input
                type="number"
                min={50}
                step={50}
                value={calcWeight}
                onChange={(e) => setCalcWeight(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white text-xs font-bold mt-1"
              />
            </div>

            <div className="space-y-1 text-xs pt-1 border-t border-slate-800">
              <div className="flex justify-between text-slate-400">
                <span>Carter Truk Tunggal:</span>
                <span className="line-through text-slate-500">{formatIDR(charterTruckCost)}</span>
              </div>
              <div className="flex justify-between text-slate-300 font-semibold">
                <span>Biaya Shared Hub:</span>
                <span className="text-emerald-400">{formatIDR(sharedCost)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-sm text-emerald-400 pt-1 border-t border-slate-800">
                <span>Potensi Penghematan:</span>
                <span>{formatIDR(savings)} ({savingsPercent}%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Filters & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-3 bg-white rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <span className="text-[10px] font-bold uppercase text-slate-500 mr-1">Kota Asal:</span>
          {origins.map((orig) => (
            <button
              key={orig}
              onClick={() => setSelectedOrigin(orig)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedOrigin === orig
                  ? 'bg-slate-900 text-white shadow-xs font-bold'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
              }`}
            >
              {orig}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari Rute, Kode Hub, Kota..."
            className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Available Shared Hub Trips Grid */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
          <span className="text-slate-900 font-extrabold">Jadwal Keberangkatan Konsolidasi Hub ({filteredTrips.length} Rute Aktif)</span>
          <span className="text-[11px] font-medium text-slate-500">Pilih rute untuk booking muatan</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTrips.map((trip) => {
            const statusStyle = getStatusBadgeColor(trip.status);
            const bookedPercentage = Math.round((trip.bookedCapacityKg / trip.totalCapacityKg) * 100);

            return (
              <div key={trip.id} className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md space-y-4 flex flex-col justify-between shadow-xs transition-all">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-slate-900">{trip.tripCode}</span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                      {trip.status}
                    </span>
                  </div>

                  <h4 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                    {trip.route.originCity} → {trip.route.destinationCity}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Hub Asal: <span className="text-slate-800 font-semibold">{trip.route.originHub}</span>
                  </p>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    Jadwal Berangkat: <span className="text-slate-900 font-bold">{trip.departureDateTime}</span>
                  </p>
                </div>

                {/* Capacity Gauge Meter */}
                <div className="space-y-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600 font-medium">Kapasitas Terpakai ({bookedPercentage}%):</span>
                    <span className="font-extrabold text-slate-900">
                      {trip.bookedCapacityKg} / {trip.totalCapacityKg} Kg
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${bookedPercentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-600 pt-0.5">
                    <span>Sisa Slot: <strong className="text-emerald-700 font-bold">{trip.availableCapacityKg} Kg</strong></span>
                    <span>Tarif: <strong className="text-slate-900 font-bold">Rp {trip.pricePerKg}/Kg</strong></span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    onClick={() => setDetailTripModal(trip)}
                    className="text-xs font-semibold text-slate-600 hover:text-emerald-700 underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>Rincian Rute</span>
                  </button>

                  <button
                    disabled={trip.availableCapacityKg <= 0}
                    onClick={() => {
                      setSelectedTrip(trip);
                      setBookingWeightKg(Math.min(300, trip.availableCapacityKg));
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer ${
                      trip.availableCapacityKg > 0
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {trip.availableCapacityKg > 0 ? 'Pesan Ruang Cargo' : 'Kapasitas Penuh'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CREATE NEW HUB TRIP MODAL */}
      {isCreateTripModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-lg bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl p-6 relative animate-in zoom-in-95 my-auto max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsCreateTripModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-400" />
              Buat Rute Jadwal Hub Konsolidasi Baru
            </h3>

            <form onSubmit={handleCreateTripSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400">Kota Asal</label>
                  <input
                    type="text"
                    required
                    value={originCity}
                    onChange={(e) => setOriginCity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400">Kota Tujuan</label>
                  <input
                    type="text"
                    required
                    value={destCity}
                    onChange={(e) => setDestCity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400">Nama Hub Asal & Gudang Tujuan</label>
                <div className="grid grid-cols-2 gap-2 mt-0.5">
                  <input
                    type="text"
                    required
                    value={originHub}
                    onChange={(e) => setOriginHub(e.target.value)}
                    placeholder="Hub Asal..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                  />
                  <input
                    type="text"
                    required
                    value={destHub}
                    onChange={(e) => setDestHub(e.target.value)}
                    placeholder="Hub Tujuan..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400">Jadwal Keberangkatan</label>
                  <input
                    type="text"
                    required
                    value={departureDateTime}
                    onChange={(e) => setDepartureDateTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400">Tarif Per Kg (IDR)</label>
                  <input
                    type="number"
                    required
                    value={pricePerKg}
                    onChange={(e) => setPricePerKg(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400">Total Kapasitas Truk (Kg)</label>
                  <input
                    type="number"
                    required
                    value={totalCapacityKg}
                    onChange={(e) => setTotalCapacityKg(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400">Mitra Carrier & Armada</label>
                  <input
                    type="text"
                    required
                    value={carrier}
                    onChange={(e) => setCarrier(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateTripModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-glow cursor-pointer"
                >
                  Terbitkan Jadwal Rute
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BOOK CARGO SPACE MODAL */}
      {selectedTrip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-md bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl p-6 relative animate-in zoom-in-95">
            <button
              onClick={() => setSelectedTrip(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-1">Pesan Ruang Muatan Shared Hub</h3>
            <p className="text-xs text-emerald-400 font-semibold mb-4">
              Rute {selectedTrip.route.originCity} → {selectedTrip.route.destinationCity} ({selectedTrip.tripCode})
            </p>

            <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-[10px] text-slate-400">Berat Barang Didaftarkan (Kg)</label>
                <input
                  type="number"
                  min={10}
                  max={selectedTrip.availableCapacityKg}
                  required
                  value={bookingWeightKg}
                  onChange={(e) => setBookingWeightKg(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-bold mt-0.5"
                />
                <p className="text-[10px] text-slate-500 mt-1">Sisa kapasitas hub: {selectedTrip.availableCapacityKg} Kg</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1 text-slate-300">
                <div className="flex justify-between">
                  <span>Tarif / Kg:</span>
                  <span>Rp {selectedTrip.pricePerKg}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-800 font-extrabold text-sm text-emerald-400">
                  <span>Total Biaya Kirim:</span>
                  <span>{formatIDR(bookingWeightKg * selectedTrip.pricePerKg)}</span>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTrip(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-sm cursor-pointer"
                >
                  Konfirmasi Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAIL RUTE TRIP MODAL */}
      {detailTripModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-lg bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl p-6 relative animate-in zoom-in-95 space-y-4">
            <button
              onClick={() => setDetailTripModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-bold text-white">Rincian Rute Hub #{detailTripModal.tripCode}</h3>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Rute:</span>
                <span className="font-bold text-white">{detailTripModal.route.originCity} → {detailTripModal.route.destinationCity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Hub Asal:</span>
                <span className="text-slate-200">{detailTripModal.route.originHub}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Hub Tujuan:</span>
                <span className="text-slate-200">{detailTripModal.route.destinationHub}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Armada & Carrier:</span>
                <span className="text-emerald-400 font-semibold">{detailTripModal.carrier} ({detailTripModal.vehicleType})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Jadwal Keberangkatan:</span>
                <span className="font-bold text-brand-300">{detailTripModal.departureDateTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">UMKM Terdaftar:</span>
                <span className="text-amber-300 font-bold">{detailTripModal.joinedUMKMCount} Mitra UMKM</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setDetailTripModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer"
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  setSelectedTrip(detailTripModal);
                  setDetailTripModal(null);
                }}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-glow cursor-pointer"
              >
                Pesan Ruang Muatan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
