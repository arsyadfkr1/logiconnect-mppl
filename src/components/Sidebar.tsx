import React from 'react';
import { 
  LayoutDashboard, 
  Truck, 
  Building2, 
  Package, 
  BarChart3,
  ChevronRight,
  ShoppingCart,
  Navigation,
  ShieldCheck,
  Clock,
  MessageSquare,
  User,
  LogOut
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentRole: UserRole;
  setCurrentRole?: (role: UserRole) => void;
  waybillCount?: number;
  lowStockCount?: number;
  buyerOrdersCount?: number;
  buyerComplaintsCount?: number;
  driverStopsCount?: number;
  driverInspectionPassed?: boolean;
  adminCancelRequestCount?: number;
  buyerSubTab?: 'order' | 'tracking' | 'history' | 'complaints' | 'profile';
  onBuyerSubTabChange?: (tab: 'order' | 'tracking' | 'history' | 'complaints' | 'profile') => void;
  driverSubTab?: 'route' | 'inspection' | 'profile';
  onDriverSubTabChange?: (tab: 'route' | 'inspection' | 'profile') => void;
  adminSubTab?: 'analytics' | 'master_orders' | 'dispatching' | 'master_clients' | 'master_fleets' | 'master_tariffs' | 'profile';
  onAdminSubTabChange?: (tab: 'analytics' | 'master_orders' | 'dispatching' | 'master_clients' | 'master_fleets' | 'master_tariffs' | 'profile') => void;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  currentRole,
  buyerOrdersCount = 0,
  buyerComplaintsCount = 0,
  driverStopsCount = 0,
  driverInspectionPassed = false,
  adminCancelRequestCount = 0,
  buyerSubTab = 'order',
  onBuyerSubTabChange,
  driverSubTab = 'route',
  onDriverSubTabChange,
  adminSubTab = 'analytics',
  onAdminSubTabChange,
  onLogout,
}) => {
  const isBuyer = currentRole === 'Pelanggan (Buyer)';
  const isDriver = currentRole === 'Driver Logistik' || currentRole === 'Pengemudi & Kurir Logistik';
  const isAdmin = !isBuyer && !isDriver;

  // 1. Buyer Navigation Items (Sesuai Spreadsheet Tab Pelanggan)
  const buyerNavItems = [
    {
      id: 'order',
      label: 'Buat Pesanan Baru',
      icon: Package,
      badge: 'Baru',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      description: 'Form kargo & estimasi tarif',
    },
    {
      id: 'tracking',
      label: 'Lacak Resi (Map)',
      icon: Navigation,
      badge: 'Live',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      description: 'Radar satelit Selat Sunda',
    },
    {
      id: 'history',
      label: 'Riwayat Pesanan',
      icon: Clock,
      badge: buyerOrdersCount > 0 ? String(buyerOrdersCount) : null,
      badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
      description: 'Filter tanggal & unduh nota',
    },
    {
      id: 'complaints',
      label: 'Pusat Komplain',
      icon: MessageSquare,
      badge: buyerComplaintsCount > 0 ? String(buyerComplaintsCount) : null,
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
      description: 'Tiket pengaduan & solusi SCM',
    },
    {
      id: 'profile',
      label: 'Profil Pelanggan',
      icon: User,
      badge: null,
      description: 'Alamat kantor / gudang pickup',
    },
  ];

  // 2. Driver Navigation Items (Sesuai Spreadsheet Tab Driver)
  const driverNavItems = [
    {
      id: 'route',
      label: 'Rute & Pengiriman',
      icon: Truck,
      badge: driverStopsCount > 0 ? `${driverStopsCount} Titik` : 'Navigasi',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      description: 'Daftar antar & turn-by-turn',
    },
    {
      id: 'inspection',
      label: 'Inspeksi Kendaraan',
      icon: ShieldCheck,
      badge: driverInspectionPassed ? 'Laik ✓' : 'Belum Cek',
      badgeColor: driverInspectionPassed
        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
        : 'bg-amber-100 text-amber-800 border-amber-200',
      description: 'Checklist ban, solar & rem',
    },
    {
      id: 'profile',
      label: 'Profil Pengemudi',
      icon: User,
      badge: null,
      description: 'ID supir & plat armada aktif',
    },
  ];

  // 3. Admin Dispatcher Navigation Items (Menu Murni Spreadsheet Tab Admin + Profil Admin)
  const adminCoreItems = [
    {
      id: 'analytics',
      label: 'Dashboard & Live Map',
      icon: LayoutDashboard,
      badge: 'Radar',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      description: 'Telemetri armada & ESG',
    },
    {
      id: 'master_orders',
      label: 'Master Pengiriman',
      icon: Package,
      badge: adminCancelRequestCount > 0 ? String(adminCancelRequestCount) : null,
      badgeColor: 'bg-rose-100 text-rose-700 border-rose-200',
      description: 'Approval batal & resi aktif',
    },
    {
      id: 'dispatching',
      label: 'Dispatching Armada',
      icon: Truck,
      badge: null,
      description: 'Alokasi armada & muatan',
    },
    {
      id: 'master_clients',
      label: 'Master Klien Rekanan',
      icon: Building2,
      badge: null,
      description: 'Kelola distributor & ritel',
    },
    {
      id: 'master_fleets',
      label: 'Master Armada Truk',
      icon: Truck,
      badge: null,
      description: 'Kapasitas & status jalan',
    },
    {
      id: 'master_tariffs',
      label: 'Master Tarif Logistik',
      icon: BarChart3,
      badge: null,
      description: 'Tarif /Km & /Kg Selat Sunda',
    },
    {
      id: 'profile',
      label: 'Profil Admin',
      icon: User,
      badge: null,
      description: 'ID staf SCM & kontak PIC',
    },
  ];

  return (
    <aside className="w-full lg:w-64 bg-white border-r border-slate-200/80 p-4 shrink-0 flex flex-col justify-between">
      <div className="space-y-6">
        
        {/* ===============================================================
            KASUS 1: ROLE PELANGGAN (BUYER) - RBAC KETAT
            =============================================================== */}
        {isBuyer && (
          <div>
            <div className="flex items-center justify-between px-3 mb-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Menu Pelanggan
              </span>
              <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
                Buyer B2B
              </span>
            </div>

            <nav className="space-y-1.5">
              {buyerNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === 'buyer' && buyerSubTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab('buyer');
                      if (onBuyerSubTabChange) onBuyerSubTabChange(item.id as any);
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs transition-all group cursor-pointer border ${
                      isActive
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-bold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-transparent font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-emerald-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                      <div className="text-left">
                        <p className="leading-tight">{item.label}</p>
                        <p className={`text-[10px] font-normal leading-tight mt-0.5 ${isActive ? 'text-emerald-700/80' : 'text-slate-400'}`}>
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.badge && (
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${item.badgeColor}`}>
                          {item.badge}
                        </span>
                      )}
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isActive ? 'text-emerald-600' : 'text-slate-400 opacity-0 group-hover:opacity-100'}`} />
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {/* ===============================================================
            KASUS 2: ROLE DRIVER LOGISTIK - RBAC KETAT
            =============================================================== */}
        {isDriver && (
          <div>
            <div className="flex items-center justify-between px-3 mb-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Menu Mitra Driver
              </span>
              <span className="text-[9px] bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full font-bold">
                Armada Aktif
              </span>
            </div>

            <nav className="space-y-1.5">
              {driverNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === 'driver' && driverSubTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab('driver');
                      if (onDriverSubTabChange) onDriverSubTabChange(item.id as any);
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs transition-all group cursor-pointer border ${
                      isActive
                        ? 'bg-blue-50 border-blue-200 text-blue-900 font-bold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-transparent font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                      <div className="text-left">
                        <p className="leading-tight">{item.label}</p>
                        <p className={`text-[10px] font-normal leading-tight mt-0.5 ${isActive ? 'text-blue-700/80' : 'text-slate-400'}`}>
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.badge && (
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${item.badgeColor}`}>
                          {item.badge}
                        </span>
                      )}
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isActive ? 'text-blue-600' : 'text-slate-400 opacity-0 group-hover:opacity-100'}`} />
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {/* ===============================================================
            KASUS 3: ROLE ADMIN SCM & DISPATCHER (MENU MURNI SPREADSHEET + PROFIL)
            =============================================================== */}
        {isAdmin && (
          <div>
            <div className="flex items-center justify-between px-3 mb-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Kendali Dispatcher
              </span>
              <span className="text-[9px] bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full font-bold">
                Admin SCM
              </span>
            </div>

            <nav className="space-y-1">
              {adminCoreItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === 'admin' && adminSubTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab('admin');
                      if (onAdminSubTabChange) onAdminSubTabChange(item.id as any);
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-xs transition-all group cursor-pointer border ${
                      isActive
                        ? 'bg-amber-50 border-amber-200 text-amber-900 font-bold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-transparent font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-amber-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                      <div className="text-left">
                        <p className="leading-tight">{item.label}</p>
                        <p className={`text-[10px] font-normal leading-tight mt-0.5 ${isActive ? 'text-amber-700/80' : 'text-slate-400'}`}>
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {item.badge && (
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${item.badgeColor}`}>
                          {item.badge}
                        </span>
                      )}
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isActive ? 'text-amber-600' : 'text-slate-400 opacity-0 group-hover:opacity-100'}`} />
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      {/* Bottom Footer Section: Info Akun & Tombol Logout */}
      <div className="mt-6 pt-4 border-t border-slate-200/80 space-y-3">
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
          <p className="text-[10px] font-bold uppercase text-slate-400">Status Sesi</p>
          <p className="font-bold text-slate-800 truncate mt-0.5">
            {isBuyer ? 'Toko Busana Nusantara Jaya' : isDriver ? 'Bambang (Driver BE 8812 AM)' : 'Pusat Kendali SCM'}
          </p>
          <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Hak Akses: {currentRole}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (onLogout) {
              onLogout();
            } else {
              setActiveTab('auth');
            }
          }}
          className="w-full py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-2xs"
          title="Keluar dari akun dan kembali ke halaman login"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Keluar (Ganti Akun)</span>
        </button>
      </div>
    </aside>
  );
};
