import React, { useEffect, useState } from 'react';
import { 
  Truck, 
  Bell, 
  Search, 
  ChevronDown, 
  ShieldCheck, 
  Plus, 
  Layers, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Globe, 
  LogOut, 
  ShoppingCart,
  ChevronRight,
  UserCheck,
  User
} from 'lucide-react';
import { UserRole, SystemNotification } from '../types';
import {
  getBrowserNotificationPermission,
  registerNotificationServiceWorker,
  requestBrowserNotificationPermission,
} from '../lib/notificationService';

interface NavbarProps {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  notifications: SystemNotification[];
  onMarkNotificationRead: (id: string) => void;
  onOpenQuickWaybill: () => void;
  onOpenQuickPO?: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onNavigateToProfile?: () => void;
  onQuickSearch?: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  setCurrentRole,
  notifications,
  onMarkNotificationRead,
  onOpenQuickWaybill,
  activeTab,
  setActiveTab,
  onNavigateToProfile,
  onQuickSearch,
}) => {
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationPermission, setNotificationPermission] = useState<
    ReturnType<typeof getBrowserNotificationPermission>
  >(getBrowserNotificationPermission());

  useEffect(() => {
    void registerNotificationServiceWorker();
  }, []);

  const enableNotifications = async () => {
    const permission = await requestBrowserNotificationPermission();
    setNotificationPermission(permission);
  };

  const searchPlaceholder =
    activeTab === 'buyer' || currentRole === 'Pelanggan (Buyer)'
      ? 'Lacak cepat No. Resi Anda (cth: RESI-2026-LMP08)...'
      : activeTab === 'driver' || currentRole === 'Driver Logistik' || currentRole === 'Pengemudi & Kurir Logistik'
      ? 'Cari No. Resi atau alamat penerima tujuan...'
      : 'Cari No. Resi, klien B2B, atau plat armada...';

  // Synchronized active user profile metadata (100% Production Style)
  const getActiveRoleMeta = () => {
    if (activeTab === 'buyer' || currentRole === 'Pelanggan (Buyer)') {
      return {
        role: 'Pelanggan (Buyer)' as UserRole,
        title: 'Toko Busana / FitSport',
        shortTitle: 'Toko Busana / FitSport',
        name: 'Budi Prasetyo',
        badge: 'Pelanggan',
        tabKey: 'buyer',
        initials: 'BP',
        icon: User,
        pillBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        avatarBg: 'bg-emerald-600 text-white',
        desc: 'Pemesanan Kargo & Pelacakan Resi'
      };
    }
    if (activeTab === 'driver' || currentRole === 'Driver Logistik' || currentRole === 'Pengemudi & Kurir Logistik') {
      return {
        role: 'Driver Logistik' as UserRole,
        title: 'Driver BE 8812 AM',
        shortTitle: 'Driver BE 8812 AM',
        name: 'Bambang Supriyanto',
        badge: 'Mitra Driver',
        tabKey: 'driver',
        initials: 'BS',
        icon: Truck,
        pillBg: 'bg-blue-50 text-blue-800 border-blue-200',
        avatarBg: 'bg-blue-600 text-white',
        desc: 'Rute Pengantaran & Inspeksi Armada'
      };
    }
    return {
      role: 'Admin SCM & Dispatcher' as UserRole,
      title: 'Dispatcher SCM',
      shortTitle: 'Dispatcher SCM',
      name: 'Rizky Firmansyah',
      badge: 'Admin SCM',
      tabKey: 'admin',
      initials: 'RF',
      icon: ShieldCheck,
      pillBg: 'bg-amber-50 text-amber-800 border-amber-200',
      avatarBg: 'bg-amber-600 text-white',
      desc: 'Ruang Kendali Dispatcher & Armada'
    };
  };

  const activeMeta = getActiveRoleMeta();

  const handleSelectRole = (role: UserRole) => {
    setCurrentRole(role);
    setShowRoleDropdown(false);
    if (role === 'Pelanggan (Buyer)') {
      setActiveTab('buyer');
    } else if (role === 'Driver Logistik' || role === 'Pengemudi & Kurir Logistik') {
      setActiveTab('driver');
    } else if (role === 'Operator Gudang (WMS)') {
      setActiveTab('inventory');
    } else if (role === 'Manajer Logistik & Rantai Pasok' || role === 'Pemilik UMKM Manufaktur') {
      setActiveTab('dashboard');
    } else {
      setActiveTab('admin');
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-8 py-3 transition-all shadow-xs">
      <div className="flex items-center justify-between gap-4">
        {/* Logo & Brand Title */}
        <div 
          onClick={() => setActiveTab('landing')}
          className="flex items-center gap-3 cursor-pointer group shrink-0"
          title="Buka Landing Page Publik"
        >
          <div className="relative flex items-center justify-center group-hover:scale-105 transition-transform">
            <img src="/logoMPPL.png" alt="Logo LogiConnect" className="h-10 w-auto object-contain" />
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl tracking-tight flex items-center">
                <span className="font-extrabold text-slate-900">Logi</span>
                <span className="font-bold text-emerald-600">Connect</span>
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
                UMKM ENTERPRISE
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              Platform Manajemen Logistik & Rantai Pasok Manufaktur Lokal
            </p>
          </div>
        </div>

        {/* Middle Search Bar - Role-Aware & Interactive */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (searchQuery.trim() && onQuickSearch) {
              onQuickSearch(searchQuery.trim());
            }
          }}
          className="hidden lg:flex items-center flex-1 max-w-md mx-4"
        >
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-slate-100/80 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>
        </form>

        {/* Right Actions & Consolidated Role Profile */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Quick Action Button (Hanya untuk Admin SCM & Dispatcher, sesuai Opsi A) */}
          {currentRole === 'Admin SCM & Dispatcher' && (
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                onClick={onOpenQuickWaybill}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-all cursor-pointer"
                title="Buka Dispatching & Cetak Surat Jalan"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Surat Jalan</span>
              </button>
            </div>
          )}

          {/* Notifications Dropdown */}
          <div className="relative">
            {notificationPermission !== 'granted' && notificationPermission !== 'unsupported' && (
              <button
                onClick={() => void enableNotifications()}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-all"
                title="Aktifkan browser push notification"
              >
                Aktifkan Notifikasi
              </button>
            )}
            <button
              onClick={() => {
                setShowNotifDropdown(!showNotifDropdown);
                setShowRoleDropdown(false);
              }}
              className="relative p-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 hover:text-slate-900 border border-slate-200 transition-all cursor-pointer"
              title="Notifikasi Sistem"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-sm">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifDropdown && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-xs font-bold text-slate-900">Notifikasi Rantai Pasok</h4>
                  </div>
                  <span className="text-[10px] text-slate-500 font-medium">{unreadCount} Belum dibaca</span>
                </div>
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        onMarkNotificationRead(n.id);
                        if (n.linkTab) setActiveTab(n.linkTab);
                        setShowNotifDropdown(false);
                      }}
                      className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                        n.read
                          ? 'bg-slate-50 border-slate-200/60 text-slate-500'
                          : 'bg-emerald-50/70 border-emerald-200 text-slate-800 hover:bg-emerald-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                          {n.type === 'warning' ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 inline shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 inline shrink-0" />
                          )}
                          {n.title}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">{n.timestamp}</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Modern Clean User Profile Dropdown (100% Production SaaS) */}
          <div className="relative">
            <button
              onClick={() => {
                setShowRoleDropdown(!showRoleDropdown);
                setShowNotifDropdown(false);
              }}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 transition-all text-xs cursor-pointer group shadow-2xs"
              title="Profil Pengguna & Akun"
            >
              {/* Avatar dengan Inisial & Indikator Online */}
              <div className={`relative flex items-center justify-center w-8 h-8 rounded-xl ${activeMeta.avatarBg} font-bold text-xs shadow-xs`}>
                <span>{activeMeta.initials}</span>
                <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 border border-white" />
                </span>
              </div>

              {/* Nama Pengguna & Subtitle Perusahaan */}
              <div className="text-left hidden md:block">
                <p className="font-bold text-slate-900 leading-tight truncate max-w-[160px] text-xs">
                  {activeMeta.name}
                </p>
                <p className="text-[10px] text-slate-500 font-medium leading-tight truncate max-w-[160px] mt-0.5">
                  {activeMeta.title}
                </p>
              </div>

              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-transform ${showRoleDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showRoleDropdown && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                {/* Header Kartu Profil */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${activeMeta.avatarBg} flex items-center justify-center font-bold text-sm shadow-xs shrink-0`}>
                      <span>{activeMeta.initials}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{activeMeta.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{activeMeta.title}</p>
                      <span className="inline-block mt-1 text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.2 rounded-full">
                        ● Sedang Aktif
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2 Menu Profesional Standar Industri */}
                <div className="space-y-1">
                  {/* Menu 1: Profil & Pengaturan Akun */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowRoleDropdown(false);
                      if (onNavigateToProfile) {
                        onNavigateToProfile();
                      } else {
                        if (currentRole === 'Pelanggan (Buyer)') {
                          setActiveTab('buyer');
                        } else if (currentRole === 'Driver Logistik' || currentRole === 'Pengemudi & Kurir Logistik') {
                          setActiveTab('driver');
                        } else {
                          setActiveTab('admin');
                        }
                      }
                    }}
                    className="w-full p-2.5 rounded-xl hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer group"
                  >
                    <div className="p-1.5 rounded-lg bg-slate-100 group-hover:bg-slate-200 text-slate-600 transition-colors">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="text-left flex-1 min-w-0">
                      <p className="font-bold text-slate-800 leading-tight">Profil & Pengaturan Akun</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Kelola data pribadi, nomor HP & alamat</p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all" />
                  </button>

                  <div className="border-t border-slate-100 my-1" />

                  {/* Menu 2: Keluar (Logout) */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowRoleDropdown(false);
                      setActiveTab('auth');
                    }}
                    className="w-full p-2.5 rounded-xl hover:bg-rose-50 text-rose-600 text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer group"
                  >
                    <div className="p-1.5 rounded-lg bg-rose-100/60 group-hover:bg-rose-100 text-rose-600 transition-colors">
                      <LogOut className="w-4 h-4" />
                    </div>
                    <div className="text-left flex-1 min-w-0">
                      <p className="font-bold text-rose-700 leading-tight">Keluar (Logout)</p>
                      <p className="text-[10px] text-rose-400 mt-0.5">Akhiri sesi dan kembali ke halaman login</p>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
