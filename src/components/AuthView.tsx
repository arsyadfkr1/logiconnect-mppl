import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Building2, 
  MapPin, 
  User, 
  Phone, 
  Leaf,
  ShoppingCart,
  CreditCard,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { UserRole, UserProfileRecord } from '../types';

interface AuthViewProps {
  onLoginSuccess: (role: UserRole, targetTab?: string) => void;
  onRegisterUser?: (newUser: UserProfileRecord) => void;
  registeredUsers?: UserProfileRecord[];
  onBackToLanding: () => void;
  initialMode?: 'login' | 'register';
}

const normalizePhone = (value: string) =>
  value.replace(/[\s\-().]/g, '').replace(/^\+62/, '0');

const BUILTIN_ACCOUNTS: {
  email: string;
  phone: string;
  passwords: string[];
  role: UserRole;
  targetTab: 'buyer' | 'driver' | 'admin';
  label: string;
}[] = [
  {
    email: 'buyer@logiconnect.id',
    phone: '087788990011',
    passwords: ['buyer123', 'demo-enterprise-2026'],
    role: 'Pelanggan (Buyer)',
    targetTab: 'buyer',
    label: 'Portal Pelanggan B2B (Budi Prasetyo)',
  },
  {
    email: 'driver@logiconnect.id',
    phone: '081277221199',
    passwords: ['driver123', 'demo-enterprise-2026'],
    role: 'Driver Logistik',
    targetTab: 'driver',
    label: 'Portal Mitra Driver (Bambang Supriyanto)',
  },
  {
    email: 'admin@logiconnect.id',
    phone: '081122446688',
    passwords: ['admin123', 'demo-enterprise-2026'],
    role: 'Admin SCM & Dispatcher',
    targetTab: 'admin',
    label: 'Ruang Kendali Admin SCM (Rizky Firmansyah)',
  },
];

export const AuthView: React.FC<AuthViewProps> = ({
  onLoginSuccess,
  onRegisterUser,
  registeredUsers = [],
  onBackToLanding,
  initialMode = 'login',
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setInfoNotice(null);
    setErrorNotice(null);
  }, [initialMode]);

  // Login form state - clean standard credentials
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Register form state (Pelanggan B2B vs Mitra Driver — Admin tidak bisa daftar publik)
  const [registerRole, setRegisterRole] = useState<'buyer' | 'driver'>('buyer');
  const [companyName, setCompanyName] = useState('');
  const [picName, setPicName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [driverPlate, setDriverPlate] = useState('');
  const [driverVehicleType, setDriverVehicleType] = useState('CDD Box Long (5 Ton)');
  const [driverLicenseNo, setDriverLicenseNo] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Feedback notice & loading indicator
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Validated Login (Email / No. Telepon + Kata Sandi)
  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorNotice(null);
    setInfoNotice(null);
    setIsLoading(true);

    const identifierRaw = loginEmail.trim();
    const identifierLower = identifierRaw.toLowerCase();
    const identifierPhone = normalizePhone(identifierRaw);
    const password = loginPassword;

    // 1. Check Official Built-in Accounts
    const matchedBuiltin = BUILTIN_ACCOUNTS.find(
      (acc) =>
        (acc.email === identifierLower || acc.phone === identifierPhone) &&
        acc.passwords.includes(password)
    );

    if (matchedBuiltin) {
      setInfoNotice(`Autentikasi berhasil! Mengalihkan ke ${matchedBuiltin.label}...`);
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
      setTimeout(() => {
        setIsLoading(false);
        onLoginSuccess(matchedBuiltin.role, matchedBuiltin.targetTab);
      }, 450);
      return;
    }

    // 2. Check Newly Registered Users (from Firestore `users`)
    const matchedRegistered = registeredUsers.find(
      (u) =>
        u.password &&
        (u.email.toLowerCase() === identifierLower ||
          normalizePhone(u.phone) === identifierPhone) &&
        u.password === password
    );

    if (matchedRegistered) {
      const role: UserRole =
        matchedRegistered.role === 'driver'
          ? 'Driver Logistik'
          : matchedRegistered.role === 'admin'
          ? 'Admin SCM & Dispatcher'
          : 'Pelanggan (Buyer)';
      const targetTab = matchedRegistered.role;

      setInfoNotice(`Autentikasi berhasil! Selamat datang, ${matchedRegistered.name}...`);
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
      setTimeout(() => {
        setIsLoading(false);
        onLoginSuccess(role, targetTab);
      }, 450);
      return;
    }

    // 3. Invalid Credentials
    setTimeout(() => {
      setIsLoading(false);
      setErrorNotice('Email / No. Telepon atau Kata Sandi tidak sesuai. Silakan periksa kembali.');
    }, 250);
  };

  // Register Submit (Pelanggan B2B or Mitra Driver) + Persist to Firestore `users`
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorNotice(null);

    if (!agreeTerms) {
      setErrorNotice('Harap centang persetujuan ketentuan layanan LogiConnect untuk melanjutkan.');
      return;
    }

    setIsLoading(true);
    const isDriverReg = registerRole === 'driver';
    const displayName = isDriverReg ? picName.trim() : (companyName.trim() || picName.trim());

    if (onRegisterUser) {
      onRegisterUser({
        id: `usr-${registerRole}-${Date.now()}`,
        name: picName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim(),
        password: regPassword,
        role: registerRole,
        isOnline: true,
        homeAddress: regAddress.trim() || 'Bandar Lampung',
        officeAddress: isDriverReg ? undefined : `${companyName.trim()} — ${regAddress.trim()}`,
        vehiclePlate: isDriverReg ? driverPlate.trim().toUpperCase() : undefined,
        licenseNo: isDriverReg ? driverLicenseNo.trim().toUpperCase() : undefined,
        staffCode: isDriverReg ? `DRV-LOGI-${Math.floor(1000 + Math.random() * 9000)}` : undefined,
        updatedAt: new Date().toLocaleString('id-ID'),
      });
    }

    const assignedRole: UserRole = isDriverReg ? 'Driver Logistik' : 'Pelanggan (Buyer)';
    const targetTab = isDriverReg ? 'driver' : 'buyer';

    setInfoNotice(
      isDriverReg
        ? `Pendaftaran Mitra Driver "${displayName}" (${driverPlate.toUpperCase()}) berhasil! Membuka Portal Driver...`
        : `Pendaftaran Akun Pelanggan "${displayName}" berhasil! Membuka Portal Pelanggan...`
    );
    confetti({ particleCount: 70, spread: 75, origin: { y: 0.6 } });

    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess(assignedRole, targetTab);
    }, 700);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col justify-between py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-emerald-600 selection:text-white">
      {/* Background Dot Matrix Pattern & Ambient Glow */}
      <div 
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar Header */}
      <div className={`w-full ${mode === 'login' ? 'max-w-md' : 'max-w-xl'} mx-auto flex items-center justify-between mb-6 relative z-10 transition-all`}>
        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-xl shadow-2xs transition-all cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
          <span>Kembali ke Beranda</span>
        </button>

        <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full flex items-center gap-1 shadow-2xs">
          <Leaf className="w-3 h-3 text-emerald-600" /> GREEN SCM
        </span>
      </div>

      {/* =========================================================================
          HALAMAN 1: MASUK KE AKUN (CLEAN PRODUCTION SINGLE LOGIN)
      ========================================================================= */}
      {mode === 'login' ? (
        <div className="w-full max-w-md mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 relative z-10 animate-in fade-in zoom-in-95 duration-200">
          {/* Brand Header */}
          <div className="text-center space-y-2.5 mb-6">
            <div 
              onClick={onBackToLanding}
              className="inline-flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
              title="Kembali ke Beranda"
            >
              <img src="/logoMPPL.png" alt="Logo LogiConnect" className="w-16 h-16 object-contain drop-shadow-sm" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-900">
                Masuk ke <span className="text-emerald-600">LogiConnect</span>
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Satu pintu masuk untuk Pelanggan B2B, Mitra Driver, dan Admin SCM.
              </p>
            </div>
          </div>

          {/* Feedback Banners */}
          {infoNotice && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{infoNotice}</span>
            </div>
          )}

          {errorNotice && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorNotice}</span>
            </div>
          )}

          <form onSubmit={handleManualLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                No. Telepon / Email Bisnis
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Contoh: 0877-8899-0011 atau email@logiconnect.id"
                  className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-2xs"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Sistem otomatis mengarahkan ke dashboard sesuai peran akun Anda.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">
                  Kata Sandi
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setErrorNotice(null);
                    setInfoNotice('Silakan hubungi Pusat Bantuan / Admin SCM (admin@logiconnect.id) untuk reset kata sandi akun Anda.');
                  }}
                  className="text-[10.5px] font-medium text-emerald-600 hover:text-emerald-700 hover:underline cursor-pointer"
                >
                  Lupa kata sandi?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Masukkan kata sandi akun Anda"
                  className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-2xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>Ingat sesi saya</span>
              </label>
              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" /> SSL/TLS
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer mt-1 disabled:opacity-60"
            >
              <span>{isLoading ? 'Memverifikasi Kredensial...' : 'Masuk ke Akun'}</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
          </form>

          {/* Dedicated Link to Registration Page */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-3">
            <p className="text-xs text-slate-600">
              Belum punya akun LogiConnect?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setInfoNotice(null);
                  setErrorNotice(null);
                }}
                className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline cursor-pointer"
              >
                Daftar Pelanggan / Mitra Driver →
              </button>
            </p>
            <div className="flex items-center justify-center gap-3 text-[10.5px] text-slate-400">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Enkripsi 256-Bit
              </span>
              <span>•</span>
              <span>Konsorsium Green SCM MPPL 2026</span>
            </div>
          </div>
        </div>
      ) : (
        /* =========================================================================
            HALAMAN 2: DAFTAR AKUN & KEMITRAAN BARU (TERPISAH — PELANGGAN VS DRIVER)
        ========================================================================= */
        <div className="w-full max-w-xl mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-9 relative z-10 animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="text-center space-y-2 mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
              Pendaftaran Akun & Kemitraan
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
              Bergabung dengan <span className="text-emerald-600">LogiConnect</span>
            </h1>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Pilih jenis akun sesuai kebutuhan Anda. Akun Admin SCM dibuat secara internal oleh pusat operasional.
            </p>
          </div>

          {/* 2 Role Selection Cards (Pelanggan B2B vs Mitra Driver) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => {
                setRegisterRole('buyer');
                setErrorNotice(null);
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
                registerRole === 'buyer'
                  ? 'border-emerald-500 bg-emerald-50/60 shadow-xs'
                  : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
              }`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                registerRole === 'buyer' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-500'
              }`}>
                <ShoppingCart className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <p className={`text-xs font-bold ${registerRole === 'buyer' ? 'text-emerald-950' : 'text-slate-800'}`}>
                  Pelanggan / Pengirim B2B
                </p>
                <p className="text-[10.5px] text-slate-500 leading-snug">
                  Untuk UMKM, distributor & toko ritel pengirim kargo LTL.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setRegisterRole('driver');
                setErrorNotice(null);
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
                registerRole === 'driver'
                  ? 'border-blue-500 bg-blue-50/60 shadow-xs'
                  : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
              }`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                registerRole === 'driver' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-500'
              }`}>
                <Truck className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <p className={`text-xs font-bold ${registerRole === 'driver' ? 'text-blue-950' : 'text-slate-800'}`}>
                  Mitra Driver / Armada
                </p>
                <p className="text-[10.5px] text-slate-500 leading-snug">
                  Untuk pengemudi & operator truk lintas Sumatera–Jawa.
                </p>
              </div>
            </button>
          </div>

          {/* Feedback Banners */}
          {infoNotice && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{infoNotice}</span>
            </div>
          )}

          {errorNotice && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorNotice}</span>
            </div>
          )}

          {/* Contextual Registration Form */}
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            {registerRole === 'buyer' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Usaha / Perusahaan B2B
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Contoh: Toko Busana Nusantara Jaya / PT FitSport"
                    className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-2xs"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nomor Plat Kendaraan
                  </label>
                  <div className="relative">
                    <Truck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={driverPlate}
                      onChange={(e) => setDriverPlate(e.target.value)}
                      placeholder="Contoh: BE 8812 AM"
                      className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-all shadow-2xs uppercase"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis Armada Truk
                  </label>
                  <select
                    value={driverVehicleType}
                    onChange={(e) => setDriverVehicleType(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:border-blue-500 shadow-2xs cursor-pointer"
                  >
                    <option value="CDD Box Long (5 Ton)">CDD Box Long (5 Ton)</option>
                    <option value="Engkel Box 4 Roda (2.5 Ton)">Engkel Box 4 Roda (2.5 Ton)</option>
                    <option value="Fuso Tronton Box (15 Ton)">Fuso Tronton Box (15 Ton)</option>
                    <option value="Wingbox Trailer (25 Ton)">Wingbox Trailer (25 Ton)</option>
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {registerRole === 'buyer' ? 'Nama Penanggung Jawab (PIC)' : 'Nama Lengkap Pengemudi'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={picName}
                    onChange={(e) => setPicName(e.target.value)}
                    placeholder={registerRole === 'buyer' ? 'Contoh: Budi Prasetyo' : 'Contoh: Bambang Supriyanto'}
                    className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 shadow-2xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  No. WhatsApp Aktif
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 shadow-2xs"
                  />
                </div>
              </div>
            </div>

            {registerRole === 'driver' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor SIM B1 / B2 Umum
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={driverLicenseNo}
                    onChange={(e) => setDriverLicenseNo(e.target.value)}
                    placeholder="Contoh: SIM B2-1988-0078"
                    className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-2xs"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Bisnis / Akun
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="nama@usaha-anda.id"
                    className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 shadow-2xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kata Sandi Baru
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 shadow-2xs"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {registerRole === 'buyer' ? 'Alamat Gudang / Kantor Pickup' : 'Alamat Rumah / Domisili'}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <textarea
                  rows={2}
                  required
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  placeholder={
                    registerRole === 'buyer'
                      ? 'Contoh: Jl. Soekarno-Hatta No. 45, Bandar Lampung'
                      : 'Contoh: Jl. Trans-Sumatera KM 18, Lampung Selatan'
                  }
                  className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 shadow-2xs"
                />
              </div>
            </div>

            <div className="pt-1">
              <label className="flex items-start gap-2 cursor-pointer text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="leading-snug">
                  Saya menyetujui Pakta Konsorsium Green SCM & Ketentuan Layanan LogiConnect.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 px-4 rounded-xl text-xs font-bold text-white shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-60 ${
                registerRole === 'driver'
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              <span>
                {isLoading
                  ? 'Menyimpan Data Akun...'
                  : registerRole === 'driver'
                  ? 'Daftar sebagai Mitra Driver & Buka Portal'
                  : 'Daftar sebagai Pelanggan B2B & Buka Portal'}
              </span>
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
          </form>

          {/* Dedicated Link back to Login Page */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-3">
            <p className="text-xs text-slate-600">
              Sudah memiliki akun LogiConnect?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setInfoNotice(null);
                  setErrorNotice(null);
                }}
                className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline cursor-pointer"
              >
                Masuk ke Akun Anda →
              </button>
            </p>
            <div className="flex items-center justify-center gap-3 text-[10.5px] text-slate-400">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Enkripsi 256-Bit
              </span>
              <span>•</span>
              <span>Konsorsium Green SCM MPPL 2026</span>
            </div>
          </div>
        </div>
      )}

      {/* Page Footer */}
      <div className="text-center text-xs text-slate-400 mt-6 relative z-10">
        <p>© 2026 LogiConnect Platform. Sistem Manajemen Rantai Pasok Terintegrasi UMKM.</p>
      </div>
    </div>
  );
};
