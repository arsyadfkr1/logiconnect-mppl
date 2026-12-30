import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { DigitalWaybillView } from './components/DigitalWaybillView';
import { SupplyChainView } from './components/SupplyChainView';
import { WarehouseWmsView } from './components/WarehouseWmsView';
import { ProductionView } from './components/ProductionView';
import { SharedHubView } from './components/SharedHubView';
import { AnalyticsView } from './components/AnalyticsView';
import { LandingPageView } from './components/LandingPageView';
import { AuthView } from './components/AuthView';
import { BuyerPortalView } from './components/BuyerPortalView';
import { DriverPortalView } from './components/DriverPortalView';
import { AdminDispatcherView } from './components/AdminDispatcherView';
import { AsyncStateBanner } from './components/AsyncStateBanner';
import { uploadDeliveryProof } from './lib/storageService';
import { saveDocument, removeDocument, fetchCollection, subscribeCollection } from './lib/firestoreService';
import { showBrowserNotification } from './lib/notificationService';
import {
  validateVehicleCapacity,
  checkScheduleConflict,
  DISPATCH_SCHEDULE_SLOTS,
  DEFAULT_WAREHOUSES,
} from './lib/dispatchEngine';
import { getComplaintSlaHours, computeSlaDueAt } from './lib/resolutionService';

import type { 
  UserRole, 
  Waybill, 
  WaybillStatus, 
  InventoryItem, 
  Supplier, 
  PurchaseOrder, 
  ProductionOrder, 
  SharedHubTrip, 
  SystemNotification,
  BuyerOrder,
  ComplaintTicket,
  DriverDeliveryStop,
  VehicleInspection,
  MasterClient,
  MasterFleet,
  MasterTariff,
  OrderDeliveryStatus,
  UserProfileRecord,
  VehicleInspectionRecord,
  OrderStatusHistoryEntry,
  ReturnRequest,
  DriverLocationRecord,
  DispatchRecord
} from './types';

const INITIAL_USER_PROFILES: UserProfileRecord[] = [
  {
    id: 'usr-buyer-01',
    name: 'Budi Prasetyo',
    email: 'buyer@logiconnect.id',
    phone: '0877-8899-0011',
    role: 'buyer',
    isOnline: true,
    homeAddress: 'Jl. Soekarno-Hatta No. 45, Bandar Lampung',
    officeAddress: 'Toko Busana Nusantara Jaya, Pasar Tanah Abang Blok A Lt. 2 No. 88',
  },
  {
    id: 'usr-driver-01',
    name: 'Bambang Supriyanto',
    email: 'driver@logiconnect.id',
    phone: '0812-7722-1199',
    role: 'driver',
    isOnline: true,
    homeAddress: 'Jl. Trans-Sumatera KM 18, Tarahan, Katibung, Lampung Selatan',
    licenseNo: 'SIM B2-1988-0078',
    vehiclePlate: 'BE 8812 AM',
    staffCode: 'DRV-LOGI-0078',
  },
  {
    id: 'usr-admin-01',
    name: 'Rizky Firmansyah',
    email: 'admin@logiconnect.id',
    phone: '0811-2244-6688',
    role: 'admin',
    isOnline: true,
    homeAddress: 'Jl. Gatot Subroto No. 78, Bandar Lampung, Lampung 35118',
    staffCode: 'ADM-SCM-0012',
  },
];

const INITIAL_INSPECTION_HISTORY: VehicleInspectionRecord[] = [
  {
    id: 'insp-001',
    vehiclePlate: 'BE 8812 AM',
    driverId: 'usr-driver-01',
    driverName: 'Bambang Supriyanto',
    tiresChecked: true,
    fuelChecked: true,
    brakesChecked: true,
    isPassed: true,
    notes: 'Seluruh komponen laik jalan sebelum masuk Tol Trans-Sumatera.',
    inspectedAt: '12/12/2026, 06:30 WIB',
  },
];

const INITIAL_ORDER_HISTORY: OrderStatusHistoryEntry[] = [
  {
    id: 'hist-001',
    orderId: 'ord-001',
    receiptNumber: 'RESI-2026-LMP08',
    status: 'In Transit',
    note: 'Armada BE 8812 AM sedang melaju di Tol Trans-Sumatera KM 84.',
    changedBy: 'Driver Logistik',
    createdAt: '12/12/2026, 07:45 WIB',
  },
  {
    id: 'hist-002',
    orderId: 'ord-002',
    receiptNumber: 'RESI-2026-TNG14',
    status: 'In Transit',
    note: 'Proses penyeberangan Ro-Ro ASDP Bakauheni ➔ Merak.',
    changedBy: 'Admin SCM & Dispatcher',
    createdAt: '12/12/2026, 08:15 WIB',
  },
];

const INITIAL_RETURNS: ReturnRequest[] = [
  {
    id: 'ret-001',
    orderId: 'ord-007',
    receiptNumber: 'RESI-2026-BKL09',
    reason: 'Kemasan luar penyok saat bongkar muat, barang dikembalikan untuk pemeriksaan ulang.',
    status: 'requested',
    createdAt: '12/12/2026, 08:20 WIB',
  },
];

const INITIAL_DRIVER_LOCATIONS: DriverLocationRecord[] = [
  {
    id: 'loc-drv-001',
    driverId: 'usr-driver-01',
    driverName: 'Bambang Supriyanto',
    vehiclePlate: 'BE 8812 AM',
    latitude: -5.8702,
    longitude: 105.7521,
    locationLabel: 'Tol Trans-Sumatera KM 84 (Menuju Bakauheni)',
    recordedAt: '12/12/2026, 08:40 WIB',
  },
];

import { 
  INITIAL_WAYBILLS, 
  INITIAL_INVENTORY, 
  INITIAL_SUPPLIERS, 
  INITIAL_PURCHASE_ORDERS, 
  INITIAL_PRODUCTION_ORDERS, 
  INITIAL_SHARED_HUBS, 
  INITIAL_NOTIFICATIONS,
  INITIAL_BUYER_ORDERS,
  INITIAL_COMPLAINTS,
  INITIAL_DELIVERY_STOPS,
  INITIAL_VEHICLE_INSPECTION,
  INITIAL_MASTER_CLIENTS,
  INITIAL_MASTER_FLEETS,
  INITIAL_MASTER_TARIFFS
} from './data/mockData';

export function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('Admin SCM & Dispatcher');
  const [activeTab, setActiveTab] = useState<string>('landing');
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');

  const [waybills, setWaybills] = useState<Waybill[]>(INITIAL_WAYBILLS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [suppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(INITIAL_PURCHASE_ORDERS);
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>(INITIAL_PRODUCTION_ORDERS);
  const [sharedHubs, setSharedHubs] = useState<SharedHubTrip[]>(INITIAL_SHARED_HUBS);
  const [notifications, setNotifications] = useState<SystemNotification[]>(INITIAL_NOTIFICATIONS);

  // States for Buyer, Driver, Admin (from Data Analyst Spreadsheet)
  const [buyerOrders, setBuyerOrders] = useState<BuyerOrder[]>(INITIAL_BUYER_ORDERS);
  const [complaints, setComplaints] = useState<ComplaintTicket[]>(INITIAL_COMPLAINTS);
  const [deliveryStops, setDeliveryStops] = useState<DriverDeliveryStop[]>(INITIAL_DELIVERY_STOPS);
  const [vehicleInspection, setVehicleInspection] = useState<VehicleInspection>(INITIAL_VEHICLE_INSPECTION);
  const [masterClients, setMasterClients] = useState<MasterClient[]>(INITIAL_MASTER_CLIENTS);
  const [masterFleets, setMasterFleets] = useState<MasterFleet[]>(INITIAL_MASTER_FLEETS);
  const [masterTariffs, setMasterTariffs] = useState<MasterTariff[]>(INITIAL_MASTER_TARIFFS);

  // State tambahan selaras dengan d:\erd_logistik.sql (disinkronkan ke Firestore)
  const [userProfiles, setUserProfiles] = useState<UserProfileRecord[]>(INITIAL_USER_PROFILES);
  const [inspectionHistory, setInspectionHistory] = useState<VehicleInspectionRecord[]>(INITIAL_INSPECTION_HISTORY);
  const [orderStatusHistory, setOrderStatusHistory] = useState<OrderStatusHistoryEntry[]>(INITIAL_ORDER_HISTORY);
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>(INITIAL_RETURNS);
  const [driverLocations, setDriverLocations] = useState<DriverLocationRecord[]>(INITIAL_DRIVER_LOCATIONS);
  const [dispatchHistory, setDispatchHistory] = useState<DispatchRecord[]>([]);

  const pushNotification = (notif: SystemNotification) => {
    setNotifications((prev) => [notif, ...prev]);
    void saveDocument('notifications', notif);
    void showBrowserNotification(notif.title, notif.message, notif.linkTab);
  };

  const logOrderStatusHistory = (
    orderId: string,
    receiptNumber: string,
    status: string,
    note: string,
    changedBy?: string
  ) => {
    const entry: OrderStatusHistoryEntry = {
      id: `hist-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      orderId,
      receiptNumber,
      status,
      note,
      changedBy: changedBy || currentRole,
      createdAt: new Date().toLocaleString('id-ID'),
    };
    setOrderStatusHistory((prev) => [entry, ...prev]);
    void saveDocument('orderStatusHistory', entry);
  };

  const [selectedWaybillModal, setSelectedWaybillModal] = useState<Waybill | null>(null);
  const [isCreateWaybillModalOpen, setIsCreateWaybillModalOpen] = useState<boolean>(false);
  const [isCreatePOModalOpen, setIsCreatePOModalOpen] = useState<boolean>(false);

  // Sub-tab synchronization states across Role Portals (RBAC Architecture)
  const [buyerSubTab, setBuyerSubTab] = useState<'order' | 'tracking' | 'history' | 'complaints' | 'profile'>('order');
  const [driverSubTab, setDriverSubTab] = useState<'route' | 'inspection' | 'profile'>('route');
  const [adminSubTab, setAdminSubTab] = useState<'analytics' | 'master_orders' | 'dispatching' | 'master_clients' | 'master_fleets' | 'master_tariffs' | 'profile'>('analytics');
  const [buyerSearchTrigger, setBuyerSearchTrigger] = useState<{ query: string; ts: number } | null>(null);
  const [driverSearchTrigger, setDriverSearchTrigger] = useState<{ query: string; ts: number } | null>(null);
  const [adminSearchTrigger, setAdminSearchTrigger] = useState<{ query: string; ts: number } | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncRetryKey, setSyncRetryKey] = useState(0);

  // Sync awal dengan Cloud Firestore (muat data cloud atau seed otomatis jika masih kosong)
  useEffect(() => {
    let active = true;
    setIsInitialLoading(true);
    setSyncError(null);
    const syncCollection = async <T extends { id: string }>(
      name: string,
      initialData: T[],
      setter: (items: T[]) => void
    ) => {
      const cloudData = await fetchCollection<T>(name);
      if (!active) return;
      if (cloudData === null) {
        throw new Error(`Data ${name} tidak dapat dimuat dari cloud.`);
      }
      if (cloudData.length > 0) {
        setter(cloudData);
      } else {
        await Promise.all(initialData.map((item) => saveDocument(name, item)));
      }
    };

    void (async () => {
      try {
        await Promise.all([
        syncCollection('buyerOrders', INITIAL_BUYER_ORDERS, setBuyerOrders),
        syncCollection('complaints', INITIAL_COMPLAINTS, setComplaints),
        syncCollection('deliveryStops', INITIAL_DELIVERY_STOPS, setDeliveryStops),
        syncCollection('masterClients', INITIAL_MASTER_CLIENTS, setMasterClients),
        syncCollection('masterFleets', INITIAL_MASTER_FLEETS, setMasterFleets),
        syncCollection('masterTariffs', INITIAL_MASTER_TARIFFS, setMasterTariffs),
        syncCollection('users', INITIAL_USER_PROFILES, setUserProfiles),
        syncCollection('vehicleInspections', INITIAL_INSPECTION_HISTORY, (items) => {
          const sorted = [...items].sort((a, b) => b.id.localeCompare(a.id));
          setInspectionHistory(sorted);
          if (sorted[0]) setVehicleInspection(sorted[0]);
        }),
        syncCollection('orderStatusHistory', INITIAL_ORDER_HISTORY, (items) => {
          setOrderStatusHistory([...items].sort((a, b) => b.id.localeCompare(a.id)));
        }),
        syncCollection('returns', INITIAL_RETURNS, setReturnRequests),
        syncCollection('driverLocations', INITIAL_DRIVER_LOCATIONS, (items) => {
          setDriverLocations([...items].sort((a, b) => b.id.localeCompare(a.id)));
        }),
        syncCollection('dispatchHistory', [] as DispatchRecord[], (items) => {
          setDispatchHistory([...items].sort((a, b) => b.id.localeCompare(a.id)));
        }),
        syncCollection('notifications', INITIAL_NOTIFICATIONS, (items) => {
          setNotifications([...items].sort((a, b) => b.id.localeCompare(a.id)));
        }),
        ]);
      } catch (error) {
        if (active) {
          setSyncError(error instanceof Error ? error.message : 'Sinkronisasi data gagal.');
        }
      } finally {
        if (active) setIsInitialLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [syncRetryKey]);

  // Sinkronisasi real-time (onSnapshot) agar state antar portal selalu konsisten
  useEffect(() => {
    const unsubscribes = [
      subscribeCollection<BuyerOrder>('buyerOrders', (items) => {
        if (items.length > 0) setBuyerOrders(items);
      }),
      subscribeCollection<DriverDeliveryStop>('deliveryStops', (items) => {
        if (items.length > 0) setDeliveryStops(items);
      }),
      subscribeCollection<SystemNotification>('notifications', (items) => {
        if (items.length > 0) {
          setNotifications([...items].sort((a, b) => b.id.localeCompare(a.id)));
        }
      }),
      subscribeCollection<MasterFleet>('masterFleets', (items) => {
        if (items.length > 0) setMasterFleets(items);
      }),
      subscribeCollection<DispatchRecord>('dispatchHistory', (items) => {
        setDispatchHistory([...items].sort((a, b) => b.id.localeCompare(a.id)));
      }),
    ];

    return () => {
      unsubscribes.forEach((unsub) => unsub());
    };
  }, []);

  useEffect(() => {
    const driverProfile = userProfiles.find((user) => user.role === 'driver');
    if (!driverProfile?.isOnline || !navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const loc: DriverLocationRecord = {
          id: `loc-${Date.now()}`,
          driverId: driverProfile.id,
          driverName: driverProfile.name,
          vehiclePlate: driverProfile.vehiclePlate || 'BE 8812 AM',
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          locationLabel: 'Lokasi GPS realtime driver',
          recordedAt: new Date().toLocaleString('id-ID'),
        };

        setDriverLocations((previous) => [loc, ...previous].slice(0, 100));
        void saveDocument('driverLocations', loc);
      },
      (error) => {
        console.warn('[GPS] Gagal membaca lokasi driver:', error.message);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [userProfiles]);

  const handleAddWaybill = (newWaybill: Waybill) => {
    setWaybills((prev) => [newWaybill, ...prev]);
    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: `Surat Jalan Diterbitkan: ${newWaybill.trackingNumber}`,
      message: `Surat Jalan ${newWaybill.trackingNumber} (${newWaybill.cargo.itemName}) telah dibuat & disegel.`,
      type: 'info',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'waybill',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleUpdateWaybillStatus = (waybillId: string, status: WaybillStatus, note: string) => {
    setWaybills((prev) =>
      prev.map((w) => {
        if (w.id === waybillId) {
          const updatedLogs = [
            ...w.logs,
            {
              id: `log-${Date.now()}`,
              timestamp: new Date().toLocaleString('id-ID'),
              status,
              location: w.currentCoordinates.city,
              note,
              updatedBy: currentRole,
            },
          ];
          return { ...w, status, logs: updatedLogs };
        }
        return w;
      })
    );
  };

  const handleAddPO = (newPO: PurchaseOrder) => {
    setPurchaseOrders((prev) => [newPO, ...prev]);
    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: `PO Baru Diterbitkan: ${newPO.poNumber}`,
      message: `Purchase Order untuk ${newPO.supplierName} sebesar Rp ${newPO.grandTotal.toLocaleString('id-ID')} telah dikirim.`,
      type: 'success',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'supply_chain',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleUpdatePOStatus = (poId: string, status: PurchaseOrder['status']) => {
    setPurchaseOrders((prev) =>
      prev.map((po) => (po.id === poId ? { ...po, status } : po))
    );
  };

  const handleUpdateInventoryStock = (itemId: string, newQty: number) => {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          const status = newQty === 0 ? 'Habis' : newQty <= item.minStock ? 'Menipis' : 'Aman';
          return { ...item, currentStock: newQty, status };
        }
        return item;
      })
    );
  };

  const handleAddInventoryItem = (newItem: InventoryItem) => {
    setInventory((prev) => [newItem, ...prev]);
  };

  const handleAddProductionOrder = (newWo: ProductionOrder) => {
    setProductionOrders((prev) => [newWo, ...prev]);
  };

  const handleUpdateWoStatus = (woId: string, status: ProductionOrder['status']) => {
    setProductionOrders((prev) =>
      prev.map((wo) => (wo.id === woId ? { ...wo, status } : wo))
    );
  };

  const handleBookSharedHub = (tripId: string, bookedKg: number) => {
    setSharedHubs((prev) =>
      prev.map((trip) => {
        if (trip.id === tripId) {
          const newBooked = trip.bookedCapacityKg + bookedKg;
          const newAvailable = Math.max(0, trip.totalCapacityKg - newBooked);
          const status = newAvailable <= 0 ? 'Hampir Penuh' : 'Buka Booking';
          return {
            ...trip,
            bookedCapacityKg: newBooked,
            availableCapacityKg: newAvailable,
            status,
            joinedUMKMCount: trip.joinedUMKMCount + 1,
          };
        }
        return trip;
      })
    );

    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: 'Booking Shared Hub Berhasil',
      message: `Berhasil memesan ${bookedKg} Kg muatan di Hub LTL.`,
      type: 'success',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'hub',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleAddHubTrip = (newTrip: SharedHubTrip) => {
    setSharedHubs((prev) => [newTrip, ...prev]);
    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: `Rute Hub Baru Diterbitkan: ${newTrip.tripCode}`,
      message: `Rute ${newTrip.route.originCity} -> ${newTrip.route.destinationCity} kini terbuka untuk konsolidasi muatan.`,
      type: 'info',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'hub',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // ----------------------------------------------------
  // HANDLERS FOR BUYER (Pelanggan)
  // ----------------------------------------------------
  // =========================================================================
  // REQUIREMENT 2: BACKGROUND AUTOMATION WORKER - AUTO-CANCEL EXPIRED PAYMENTS
  // =========================================================================
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setBuyerOrders((prevOrders) => {
        let hasExpired = false;
        const updated = prevOrders.map((order) => {
          if (
            order.status === 'Pending' &&
            order.paymentStatus === 'pending' &&
            order.paymentExpiresAt &&
            new Date(order.paymentExpiresAt) <= now
          ) {
            hasExpired = true;
            return {
              ...order,
              status: 'Canceled' as OrderDeliveryStatus,
              paymentStatus: 'expired' as const,
              cancelReason: 'Otomatis Dibatalkan oleh Sistem: Batas waktu pembayaran (10 menit) telah kedaluwarsa (Expired).',
            };
          }
          return order;
        });

        if (hasExpired) {
          const expiredOrder = updated.find(
            (o) => o.status === 'Canceled' && o.paymentStatus === 'expired'
          );
          if (expiredOrder) {
            const autoNotif: SystemNotification = {
              id: `notif-expire-${Date.now()}`,
              title: `Pembatalan Otomatis: ${expiredOrder.receiptNumber}`,
              message: `Pesanan ${expiredOrder.receiptNumber} (${expiredOrder.cargoName}) otomatis dibatalkan sistem karena batas waktu pembayaran habis.`,
              type: 'alert',
              timestamp: 'Baru saja',
              read: false,
              linkTab: 'buyer',
            };
            setNotifications((prev) => [autoNotif, ...prev]);
          }
          return updated;
        }
        return prevOrders;
      });
    }, 2000);

    return () => clearInterval(timer);
  }, []);

  const handlePayOrder = (orderId: string) => {
    setBuyerOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const next: BuyerOrder = {
            ...o,
            status: 'Dikemas' as OrderDeliveryStatus,
            paymentStatus: 'paid' as const,
          };
          void saveDocument('buyerOrders', next);
          return next;
        }
        return o;
      })
    );
    const paidOrder = buyerOrders.find((o) => o.id === orderId);
    if (paidOrder) {
      const newNotif: SystemNotification = {
        id: `notif-paid-${Date.now()}`,
        title: `Pembayaran Berhasil: ${paidOrder.receiptNumber}`,
        message: `Pembayaran ongkir Rp ${paidOrder.totalCost.toLocaleString('id-ID')} telah diverifikasi. Kargo masuk antrean pengemasan.`,
        type: 'success',
        timestamp: 'Baru saja',
        read: false,
        linkTab: 'buyer',
      };
      setNotifications((prev) => [newNotif, ...prev]);
    }
  };

  const handleSimulateExpirePayment = (orderId: string) => {
    setBuyerOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paymentExpiresAt: new Date(Date.now() - 1000).toISOString(),
            }
          : o
      )
    );
  };

  const handleAddBuyerOrder = (newOrder: BuyerOrder) => {
    setBuyerOrders((prev) => [newOrder, ...prev]);
    void saveDocument('buyerOrders', newOrder);
    // Also create stop for driver
    const newStop: DriverDeliveryStop = {
      id: `stop-${Date.now()}`,
      orderId: newOrder.id,
      receiptNumber: newOrder.receiptNumber,
      recipientName: newOrder.receiverName,
      recipientPhone: newOrder.receiverPhone,
      destinationAddress: newOrder.destinationAddress,
      cargoName: newOrder.cargoName,
      cargoWeightKg: newOrder.cargoWeightKg,
      distanceKm: Math.floor(20 + Math.random() * 50),
      status: 'Pending',
      completionPercentage: 0,
      warehouseLoaded: false,
    };
    setDeliveryStops((prev) => [...prev, newStop]);

    pushNotification({
      id: `notif-${Date.now()}`,
      title: `Pesanan Baru: ${newOrder.receiptNumber}`,
      message: `Order muatan ${newOrder.cargoName} (${newOrder.cargoWeightKg} Kg) telah dibuat oleh ${newOrder.senderName}.`,
      type: 'info',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    });
  };

  const handleCancelBuyerOrder = (orderId: string, reason: string) => {
    setBuyerOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const next: BuyerOrder = { ...o, status: 'Mengajukan Pembatalan', cancelReason: reason };
          void saveDocument('buyerOrders', next);
          return next;
        }
        return o;
      })
    );
    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: 'Pengajuan Pembatalan Pesanan',
      message: `Pemohon mengajukan pembatalan dengan alasan: "${reason}". Memerlukan persetujuan admin.`,
      type: 'warning',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleAddComplaint = (newComplaint: ComplaintTicket) => {
    const linkedOrder = buyerOrders.find((o) => o.receiptNumber === newComplaint.receiptNumber);
    const slaHours = newComplaint.slaHours ?? getComplaintSlaHours(newComplaint.complaintType);
    const enriched: ComplaintTicket = {
      ...newComplaint,
      orderId: newComplaint.orderId ?? linkedOrder?.id,
      evidencePhotoUrl: newComplaint.evidencePhotoUrl ?? linkedOrder?.proofPhotoUrl,
      slaHours,
      slaDueAt: newComplaint.slaDueAt ?? computeSlaDueAt(new Date(), slaHours),
    };
    setComplaints((prev) => [enriched, ...prev]);
    void saveDocument('complaints', enriched);
    pushNotification({
      id: `notif-${Date.now()}`,
      title: `Komplain Diperbarui: ${enriched.ticketNumber}`,
      message: `Kendala ${enriched.complaintType} untuk resi ${enriched.receiptNumber} berstatus ${enriched.status} (SLA ${slaHours} jam).`,
      type: 'warning',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'buyer',
    });
  };

  const handleResolveComplaint = (
    complaintId: string,
    payload: {
      status: ComplaintTicket['status'];
      resolutionType: ComplaintTicket['resolutionType'];
      refundAmount?: number;
      adminResponse: string;
    }
  ) => {
    const nowLabel = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB';

    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const updated: ComplaintTicket = {
          ...c,
          status: payload.status,
          resolutionType: payload.resolutionType,
          refundAmount: payload.resolutionType === 'Refund' ? payload.refundAmount : undefined,
          adminResponse: payload.adminResponse,
          resolvedAt: payload.status === 'Selesai' ? nowLabel : c.resolvedAt,
        };
        void saveDocument('complaints', updated);
        return updated;
      })
    );

    const target = complaints.find((c) => c.id === complaintId);
    if (target && payload.resolutionType === 'Refund' && payload.status === 'Selesai') {
      setBuyerOrders((prev) =>
        prev.map((o) => {
          if (o.receiptNumber !== target.receiptNumber) return o;
          const next: BuyerOrder = { ...o, status: 'Returned' };
          void saveDocument('buyerOrders', next);
          return next;
        })
      );
    }

    pushNotification({
      id: `notif-${Date.now()}`,
      title: `Penyelesaian Komplain: ${target?.ticketNumber || complaintId}`,
      message: `Status ${payload.status} (${payload.resolutionType || 'Tindak Lanjut'}).`,
      type: payload.status === 'Selesai' ? 'success' : 'info',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    });
  };

  // ----------------------------------------------------
  // HANDLERS FOR DRIVER
  // ----------------------------------------------------
  const handleUpdateInspection = (newInspection: VehicleInspection) => {
    setVehicleInspection(newInspection);
    const driverProfile = userProfiles.find((u) => u.role === 'driver');
    const record: VehicleInspectionRecord = {
      ...newInspection,
      id: `insp-${Date.now()}`,
      vehiclePlate: driverProfile?.vehiclePlate || 'BE 8812 AM',
      driverId: driverProfile?.id || 'usr-driver-01',
      driverName: driverProfile?.name || 'Bambang Supriyanto',
      inspectedAt: newInspection.inspectedAt || new Date().toLocaleString('id-ID'),
    };
    setInspectionHistory((prev) => [record, ...prev]);
    void saveDocument('vehicleInspections', record);

    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: 'Inspeksi Kendaraan Driver Disimpan',
      message: newInspection.isPassed 
        ? 'Checklist ban, bensin/solar, dan rem telah lolos uji kelayakan jalan & tersimpan di riwayat harian.'
        : 'Perhatian: Checklist armada belum lengkap.',
      type: newInspection.isPassed ? 'success' : 'warning',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'driver',
    };
    pushNotification(newNotif);
  };

  const handleSaveUserProfile = (
    roleKey: 'buyer' | 'driver' | 'admin',
    updates: Partial<UserProfileRecord>
  ) => {
    setUserProfiles((prev) =>
      prev.map((u) => {
        if (u.role === roleKey) {
          const next: UserProfileRecord = {
            ...u,
            ...updates,
            updatedAt: new Date().toLocaleString('id-ID'),
          };
          void saveDocument('users', next);
          return next;
        }
        return u;
      })
    );
  };

  const handleToggleDriverOnline = (isOnline: boolean) => {
    handleSaveUserProfile('driver', { isOnline });
    const driverProfile = userProfiles.find((u) => u.role === 'driver');

    if (isOnline && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc: DriverLocationRecord = {
            id: `loc-${Date.now()}`,
            driverId: driverProfile?.id || 'usr-driver-01',
            driverName: driverProfile?.name || 'Bambang Supriyanto',
            vehiclePlate: driverProfile?.vehiclePlate || 'BE 8812 AM',
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            locationLabel: 'Lokasi GPS terkini driver',
            recordedAt: new Date().toLocaleString('id-ID'),
          };
          setDriverLocations((previous) => [loc, ...previous]);
          void saveDocument('driverLocations', loc);
        },
        (error) => {
          console.warn('[GPS] Izin lokasi ditolak atau tidak tersedia:', error.message);
        },
        { enableHighAccuracy: true, timeout: 15000 }
      );
    }

    const loc: DriverLocationRecord = {
      id: `loc-${Date.now()}`,
      driverId: driverProfile?.id || 'usr-driver-01',
      driverName: driverProfile?.name || 'Bambang Supriyanto',
      vehiclePlate: driverProfile?.vehiclePlate || 'BE 8812 AM',
      latitude: isOnline ? -5.8702 + (Math.random() - 0.5) * 0.02 : -5.4292,
      longitude: isOnline ? 105.7521 + (Math.random() - 0.5) * 0.02 : 105.2611,
      locationLabel: isOnline
        ? 'Driver Online • Siap di Koridor Sumatera–Jawa'
        : 'Driver Offline • Parkir Pool Lampung',
      recordedAt: new Date().toLocaleString('id-ID'),
    };
    setDriverLocations((prev) => [loc, ...prev]);
    void saveDocument('driverLocations', loc);
  };

  const handleAcceptReturn = (returnId: string) => {
    const req = returnRequests.find((r) => r.id === returnId);
    setReturnRequests((prev) =>
      prev.map((r) => {
        if (r.id === returnId) {
          const next: ReturnRequest = { ...r, status: 'accepted', reviewedBy: 'Admin SCM & Dispatcher' };
          void saveDocument('returns', next);
          return next;
        }
        return r;
      })
    );
    if (req) {
      setBuyerOrders((prev) =>
        prev.map((o) => {
          if (o.id === req.orderId || o.receiptNumber === req.receiptNumber) {
            const next: BuyerOrder = { ...o, status: 'Returned' };
            void saveDocument('buyerOrders', next);
            return next;
          }
          return o;
        })
      );
      logOrderStatusHistory(req.orderId, req.receiptNumber, 'Returned', `Pengajuan retur disetujui Admin: ${req.reason}`);
    }
    pushNotification({
      id: `notif-${Date.now()}`,
      title: 'Retur Disetujui Admin',
      message: req ? `Pengajuan retur untuk resi ${req.receiptNumber} diterima.` : 'Retur diterima.',
      type: 'info',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    });
  };

  const handleDeclineReturn = (returnId: string) => {
    const req = returnRequests.find((r) => r.id === returnId);
    setReturnRequests((prev) =>
      prev.map((r) => {
        if (r.id === returnId) {
          const next: ReturnRequest = { ...r, status: 'declined', reviewedBy: 'Admin SCM & Dispatcher' };
          void saveDocument('returns', next);
          return next;
        }
        return r;
      })
    );
    if (req) {
      logOrderStatusHistory(req.orderId, req.receiptNumber, 'Return Declined', 'Pengajuan retur ditolak oleh Admin.');
    }
    pushNotification({
      id: `notif-${Date.now()}`,
      title: 'Retur Ditolak Admin',
      message: req ? `Pengajuan retur untuk resi ${req.receiptNumber} ditolak.` : 'Retur ditolak.',
      type: 'warning',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    });
  };

  const handleConfirmWarehouseLoad = (stopId: string) => {
    setDeliveryStops((prev) =>
      prev.map((s) => {
        if (s.id === stopId) {
          const next: DriverDeliveryStop = { ...s, warehouseLoaded: true, status: 'Menuju Lokasi' };
          void saveDocument('deliveryStops', next);
          return next;
        }
        return s;
      })
    );
    const stop = deliveryStops.find((s) => s.id === stopId);
    if (stop) {
      setBuyerOrders((prev) =>
        prev.map((o) => {
          if (o.receiptNumber === stop.receiptNumber) {
            const next: BuyerOrder = { ...o, status: 'Dispatched' };
            void saveDocument('buyerOrders', next);
            return next;
          }
          return o;
        })
      );
    }
    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: 'Konfirmasi Muatan Gudang ➔ Truk Selesai',
      message: `Status surat jalan berubah menjadi "Dispatched" / "Dalam Perjalanan".`,
      type: 'success',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'driver',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleUpdateStopStatus = (stopId: string, status: DriverDeliveryStop['status'], failedReason?: string) => {
    setDeliveryStops((prev) =>
      prev.map((s) => {
        if (s.id === stopId) {
          const next: DriverDeliveryStop = { ...s, status, failedReason };
          void saveDocument('deliveryStops', next);
          return next;
        }
        return s;
      })
    );
    const stop = deliveryStops.find((s) => s.id === stopId);
    if (stop) {
      const orderStatus: OrderDeliveryStatus = 
        status === 'Pesanan Diantar' ? 'Delivered' : status === 'Menuju Lokasi' ? 'In Transit' : 'In Transit';
      setBuyerOrders((prev) =>
        prev.map((o) => {
          if (o.receiptNumber === stop.receiptNumber) {
            const next: BuyerOrder = { ...o, status: orderStatus };
            void saveDocument('buyerOrders', next);
            return next;
          }
          return o;
        })
      );
    }
    pushNotification({
      id: `notif-${Date.now()}`,
      title: `Update Pengantaran: ${status}`,
      message: failedReason ? `Gagal diantar karena: ${failedReason}` : `Driver mengonfirmasi status ${status}.`,
      type: status === 'Pesanan Diantar' ? 'success' : status === 'Gagal Diantar' ? 'alert' : 'info',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'driver',
    });
  };

  const handleUpdatePartialDelivery = (stopId: string, percentage: number) => {
    setDeliveryStops((prev) =>
      prev.map((s) => {
        if (s.id === stopId) {
          const next: DriverDeliveryStop = { ...s, completionPercentage: percentage };
          void saveDocument('deliveryStops', next);
          return next;
        }
        return s;
      })
    );
    const stop = deliveryStops.find((s) => s.id === stopId);
    if (stop) {
      setBuyerOrders((prev) =>
        prev.map((o) => {
          if (o.receiptNumber === stop.receiptNumber) {
            const next: BuyerOrder = { ...o, partialPercentage: percentage };
            void saveDocument('buyerOrders', next);
            return next;
          }
          return o;
        })
      );
    }
  };

  const handleUploadProof = async (
    stopId: string,
    proofFile: File,
    proofStatus: 'Accepted' | 'Declined',
    meta?: {
      deliveryGps?: { lat: number; lng: number; capturedAt: string };
      recipientSignatureUrl?: string;
    }
  ): Promise<void> => {
    const stop = deliveryStops.find((s) => s.id === stopId);
    if (!stop) {
      throw new Error('Titik pengantaran tidak ditemukan.');
    }

    const uploadedProof = await uploadDeliveryProof(stop.orderId, proofFile);
    const nextStop: DriverDeliveryStop = {
      ...stop,
      proofPhotoUrl: uploadedProof.url,
      proofStatus,
      deliveryGps: meta?.deliveryGps,
      recipientSignatureUrl: meta?.recipientSignatureUrl,
      proofVerifiedByAdmin: 'Pending',
      status: proofStatus === 'Accepted' ? 'Pesanan Diantar' : stop.status,
    };
    const saved = await saveDocument('deliveryStops', nextStop);
    if (!saved) {
      throw new Error('Foto berhasil diunggah, tetapi data POD gagal disimpan.');
    }

    setDeliveryStops((prev) =>
      prev.map((s) => (s.id === stopId ? nextStop : s))
    );
    setBuyerOrders((prev) =>
      prev.map((o) => {
        if (o.receiptNumber !== stop.receiptNumber) return o;
        const nextOrder: BuyerOrder = {
          ...o,
          proofPhotoUrl: uploadedProof.url,
          proofStatus,
          deliveryGps: meta?.deliveryGps,
          recipientSignatureUrl: meta?.recipientSignatureUrl,
          proofVerifiedByAdmin: 'Pending',
          status: proofStatus === 'Accepted' ? 'Delivered' : o.status,
        };
        void saveDocument('buyerOrders', nextOrder);
        return nextOrder;
      })
    );

    pushNotification({
      id: `notif-${Date.now()}`,
      title: `Bukti Serah Terima: ${proofStatus}`,
      message: `Penerima memverifikasi pengiriman barang (${proofStatus}). Menunggu verifikasi Admin.`,
      type: proofStatus === 'Accepted' ? 'success' : 'warning',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'buyer',
    });
  };

  const handleVerifyDeliveryProof = (
    orderId: string,
    decision: 'Verified' | 'Rejected',
    note?: string
  ) => {
    const targetOrder = buyerOrders.find((o) => o.id === orderId);
    if (!targetOrder) return;

    setBuyerOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const next: BuyerOrder = {
          ...o,
          proofVerifiedByAdmin: decision,
          proofAdminNote:
            note ||
            (decision === 'Verified'
              ? 'Bukti POD sah & sesuai.'
              : 'Bukti POD ditolak, mohon unggah ulang.'),
        };
        void saveDocument('buyerOrders', next);
        return next;
      })
    );

    setDeliveryStops((prev) =>
      prev.map((s) => {
        if (s.receiptNumber !== targetOrder.receiptNumber) return s;
        const next: DriverDeliveryStop = {
          ...s,
          proofVerifiedByAdmin: decision,
          proofAdminNote: note,
        };
        void saveDocument('deliveryStops', next);
        return next;
      })
    );

    pushNotification({
      id: `notif-${Date.now()}`,
      title: `Verifikasi POD Admin: ${decision === 'Verified' ? 'Disetujui' : 'Ditolak'}`,
      message: `Bukti pengiriman ${targetOrder.receiptNumber} telah ditandai ${decision}.`,
      type: decision === 'Verified' ? 'success' : 'warning',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    });
  };

  // ----------------------------------------------------
  // HANDLERS FOR ADMIN (Dispatcher & Master Data)
  // ----------------------------------------------------
  const handleAcceptCancelOrder = (orderId: string) => {
    setBuyerOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const next: BuyerOrder = { ...o, status: 'Canceled' };
          void saveDocument('buyerOrders', next);
          return next;
        }
        return o;
      })
    );
    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: 'Pembatalan Pesanan Disetujui',
      message: `Admin telah menyetujui pembatalan pesanan. Status kini Canceled.`,
      type: 'info',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleDeclineCancelOrder = (orderId: string) => {
    setBuyerOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const next: BuyerOrder = { ...o, status: 'In Transit', cancelReason: undefined };
          void saveDocument('buyerOrders', next);
          return next;
        }
        return o;
      })
    );
    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: 'Pembatalan Pesanan Ditolak',
      message: `Admin menolak pembatalan karena armada telah diberangkatkan.`,
      type: 'warning',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleDispatchOrderToFleet = (
    orderId: string,
    fleetPlate: string,
    options?: {
      scheduleSlot?: string;
      warehouse?: string;
      assignmentMode?: 'Manual' | 'Otomatis';
      reason?: string;
    }
  ): { ok: boolean; error?: string } => {
    const order = buyerOrders.find((o) => o.id === orderId);
    const fleet = masterFleets.find((f) => f.plateNumber === fleetPlate);
    if (!order || !fleet) {
      return { ok: false, error: 'Pesanan atau armada tidak ditemukan.' };
    }

    const scheduleSlot = options?.scheduleSlot || DISPATCH_SCHEDULE_SLOTS[0];
    const warehouse = options?.warehouse || DEFAULT_WAREHOUSES[0];
    const assignmentMode = options?.assignmentMode || 'Manual';
    const nowLabel = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB';

    const capCheck = validateVehicleCapacity(fleet, order.cargoWeightKg);
    const conflictCheck = checkScheduleConflict(
      fleet.plateNumber,
      warehouse,
      scheduleSlot,
      buyerOrders,
      dispatchHistory,
      order.id
    );

    if (!capCheck.valid || conflictCheck.hasConflict) {
      const errorMsg = !capCheck.valid
        ? capCheck.reason || 'Kapasitas kendaraan tidak mencukupi.'
        : conflictCheck.reason || 'Bentrok jadwal armada atau gudang.';

      const rejectedRecord: DispatchRecord = {
        id: `dsp-${Date.now()}`,
        orderId: order.id,
        receiptNumber: order.receiptNumber,
        fleetId: fleet.id,
        fleetPlate: fleet.plateNumber,
        vehicleType: fleet.vehicleType,
        driverName: fleet.driverName,
        warehouse,
        scheduleSlot,
        cargoWeightKg: order.cargoWeightKg,
        loadAfterKg: capCheck.projectedLoadKg,
        maxCapacityKg: fleet.maxCapacityKg,
        assignmentMode,
        reason: errorMsg,
        dispatchedAt: nowLabel,
        dispatchedBy: currentRole,
        status: 'Ditolak',
      };
      setDispatchHistory((prev) => [rejectedRecord, ...prev]);
      void saveDocument('dispatchHistory', rejectedRecord);

      pushNotification({
        id: `notif-${Date.now()}`,
        title: `Dispatch Ditolak: ${fleet.plateNumber}`,
        message: errorMsg,
        type: 'warning',
        timestamp: 'Baru saja',
        read: false,
        linkTab: 'admin',
      });
      return { ok: false, error: errorMsg };
    }

    const updatedOrder: BuyerOrder = {
      ...order,
      assignedFleetPlate: fleet.plateNumber,
      assignedDriverName: fleet.driverName,
      dispatchScheduleSlot: scheduleSlot,
      originWarehouse: warehouse,
      status: 'Dispatched',
    };
    setBuyerOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          void saveDocument('buyerOrders', updatedOrder);
          return updatedOrder;
        }
        return o;
      })
    );

    setMasterFleets((prev) =>
      prev.map((f) => {
        if (f.id === fleet.id) {
          const next: MasterFleet = {
            ...f,
            currentLoadKg: capCheck.projectedLoadKg,
            status: 'Beroperasi',
          };
          void saveDocument('masterFleets', next);
          return next;
        }
        return f;
      })
    );

    const successRecord: DispatchRecord = {
      id: `dsp-${Date.now()}`,
      orderId: order.id,
      receiptNumber: order.receiptNumber,
      fleetId: fleet.id,
      fleetPlate: fleet.plateNumber,
      vehicleType: fleet.vehicleType,
      driverName: fleet.driverName,
      warehouse,
      scheduleSlot,
      cargoWeightKg: order.cargoWeightKg,
      loadAfterKg: capCheck.projectedLoadKg,
      maxCapacityKg: fleet.maxCapacityKg,
      assignmentMode,
      reason:
        options?.reason ||
        `Penugasan manual valid • sisa ${capCheck.remainingKg.toLocaleString('id-ID')} Kg`,
      dispatchedAt: nowLabel,
      dispatchedBy: currentRole,
      status: 'Berhasil',
    };
    setDispatchHistory((prev) => [successRecord, ...prev]);
    void saveDocument('dispatchHistory', successRecord);

    pushNotification({
      id: `notif-${Date.now()}`,
      title: `Dispatch Berhasil: ${fleet.plateNumber}`,
      message: `Pesanan ${order.receiptNumber} dijadwalkan pada ${scheduleSlot} dari ${warehouse}.`,
      type: 'success',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    });
    return { ok: true };
  };

  const handleAccWaybill = (orderId: string) => {
    setBuyerOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const next: BuyerOrder = { ...o, status: 'In Transit' };
          void saveDocument('buyerOrders', next);
          return next;
        }
        return o;
      })
    );
    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: 'Surat Jalan Di-ACC Admin',
      message: 'Dokumen Surat Jalan digital ber-QR telah divalidasi dan resmi diberangkatkan.',
      type: 'success',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleUpdateTariff = (
    tariffId: string,
    ratePerKm: number,
    extraRatePerKg: number,
    extra?: Partial<MasterTariff>
  ) => {
    setMasterTariffs((prev) =>
      prev.map((t) => {
        if (t.id === tariffId) {
          const next: MasterTariff = { ...t, ...extra, ratePerKm, extraRatePerKg };
          void saveDocument('masterTariffs', next);
          return next;
        }
        return t;
      })
    );
    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: 'Master Tarif Diperbarui',
      message: `Tarif dasar rute berhasil diubah: Rp ${ratePerKm.toLocaleString('id-ID')}/Km & Rp ${extraRatePerKg.toLocaleString('id-ID')}/Kg.`,
      type: 'info',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleAddTariff = (newTariff: MasterTariff) => {
    setMasterTariffs((prev) => [newTariff, ...prev]);
    void saveDocument('masterTariffs', newTariff);
    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: 'Rute Tarif Baru Ditambahkan',
      message: `Koridor ${newTariff.originCity} ➔ ${newTariff.destinationCity} aktif di Master Tarif.`,
      type: 'success',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleDeleteTariff = (tariffId: string) => {
    setMasterTariffs((prev) => prev.filter((t) => t.id !== tariffId));
    void removeDocument('masterTariffs', tariffId);
  };

  const handleAddClient = (newClient: MasterClient) => {
    setMasterClients((prev) => [newClient, ...prev]);
    void saveDocument('masterClients', newClient);
  };

  const handleUpdateClient = (clientId: string, updated: Partial<MasterClient>) => {
    setMasterClients((prev) =>
      prev.map((c) => {
        if (c.id === clientId) {
          const next = { ...c, ...updated };
          void saveDocument('masterClients', next);
          return next;
        }
        return c;
      })
    );
    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: 'Data Klien B2B Diperbarui',
      message: `Informasi mitra ${updated.companyName || 'klien'} berhasil diperbarui di Master Data.`,
      type: 'info',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleDeleteClient = (clientId: string) => {
    setMasterClients((prev) => prev.filter((c) => c.id !== clientId));
    void removeDocument('masterClients', clientId);
  };

  const handleAddFleet = (newFleet: MasterFleet) => {
    setMasterFleets((prev) => [newFleet, ...prev]);
    void saveDocument('masterFleets', newFleet);
  };

  const handleUpdateFleet = (fleetId: string, updated: Partial<MasterFleet>) => {
    setMasterFleets((prev) =>
      prev.map((f) => {
        if (f.id === fleetId) {
          const next = {
            ...f,
            ...updated,
            isAvailable: updated.status !== undefined ? updated.status !== 'Maintenance' : f.isAvailable,
          };
          void saveDocument('masterFleets', next);
          return next;
        }
        return f;
      })
    );
    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: 'Data Armada Truk Diperbarui',
      message: `Armada ${updated.plateNumber || 'truk'} berhasil diperbarui di Master Armada.`,
      type: 'info',
      timestamp: 'Baru saja',
      read: false,
      linkTab: 'admin',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleDeleteFleet = (fleetId: string) => {
    setMasterFleets((prev) => prev.filter((f) => f.id !== fleetId));
    void removeDocument('masterFleets', fleetId);
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => {
        if (n.id === id) {
          const next = { ...n, read: true };
          void saveDocument('notifications', next);
          return next;
        }
        return n;
      })
    );
  };

  const lowStockCount = inventory.filter((i) => i.currentStock <= i.minStock).length;

  if (activeTab === 'landing') {
    return (
      <LandingPageView 
        onEnterApp={(targetTab) => {
          if (targetTab === 'auth_register' || targetTab === 'register') {
            setAuthInitialMode('register');
            setActiveTab('auth');
          } else if (targetTab === 'auth_login' || targetTab === 'auth' || targetTab === 'login') {
            setAuthInitialMode('login');
            setActiveTab('auth');
          } else {
            // 'dashboard', 'hub', 'waybill', etc. -> Langsung buka Live Demo tanpa login!
            setActiveTab(targetTab || 'dashboard');
          }
        }} 
      />
    );
  }

  if (activeTab === 'auth') {
    return (
      <AuthView
        initialMode={authInitialMode}
        registeredUsers={userProfiles}
        onRegisterUser={(newUser) => {
          setUserProfiles((prev) => [newUser, ...prev]);
          void saveDocument('users', newUser);
        }}
        onLoginSuccess={(role, targetTab) => {
          setCurrentRole(role);
          const dest = targetTab || (role === 'Pelanggan (Buyer)' ? 'buyer' : role === 'Driver Logistik' || role === 'Pengemudi & Kurir Logistik' ? 'driver' : 'admin');
          setActiveTab(dest);
          if (role === 'Pelanggan (Buyer)') {
            setBuyerSubTab('order');
          } else if (role === 'Driver Logistik' || role === 'Pengemudi & Kurir Logistik') {
            setDriverSubTab('route');
          } else {
            setAdminSubTab('analytics');
          }
        }}
        onBackToLanding={() => setActiveTab('landing')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-emerald-600 selection:text-white">
      <Navbar
        currentRole={currentRole}
        setCurrentRole={setCurrentRole}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        onOpenQuickWaybill={() => {
          setActiveTab('admin');
          setAdminSubTab('dispatching');
        }}
        onOpenQuickPO={() => {
          setIsCreatePOModalOpen(true);
          setActiveTab('supply_chain');
        }}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNavigateToProfile={() => {
          if (currentRole === 'Pelanggan (Buyer)') {
            setActiveTab('buyer');
            setBuyerSubTab('profile');
          } else if (currentRole === 'Driver Logistik' || currentRole === 'Pengemudi & Kurir Logistik') {
            setActiveTab('driver');
            setDriverSubTab('profile');
          } else {
            setActiveTab('admin');
            setAdminSubTab('profile');
          }
        }}
        onQuickSearch={(query) => {
          if (currentRole === 'Pelanggan (Buyer)' || activeTab === 'buyer') {
            setBuyerSearchTrigger({ query, ts: Date.now() });
            setActiveTab('buyer');
            setBuyerSubTab('tracking');
          } else if (
            currentRole === 'Driver Logistik' ||
            currentRole === 'Pengemudi & Kurir Logistik' ||
            activeTab === 'driver'
          ) {
            setDriverSearchTrigger({ query, ts: Date.now() });
            setActiveTab('driver');
            setDriverSubTab('route');
          } else if (currentRole === 'Admin SCM & Dispatcher') {
            setAdminSearchTrigger({ query, ts: Date.now() });
            setActiveTab('admin');
            setAdminSubTab('master_orders');
          }
        }}
      />

      <AsyncStateBanner
        isLoading={isInitialLoading}
        error={syncError}
        onRetry={() => setSyncRetryKey((key) => key + 1)}
      />

      <div className="flex-1 flex flex-col lg:flex-row">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentRole={currentRole}
          setCurrentRole={setCurrentRole}
          waybillCount={waybills.length}
          lowStockCount={lowStockCount}
          buyerOrdersCount={buyerOrders.length}
          buyerComplaintsCount={complaints.length}
          driverStopsCount={deliveryStops.length}
          driverInspectionPassed={vehicleInspection.isPassed}
          adminCancelRequestCount={buyerOrders.filter((o) => o.status === 'Mengajukan Pembatalan').length}
          buyerSubTab={buyerSubTab}
          onBuyerSubTabChange={setBuyerSubTab}
          driverSubTab={driverSubTab}
          onDriverSubTabChange={setDriverSubTab}
          adminSubTab={adminSubTab}
          onAdminSubTabChange={setAdminSubTab}
          onLogout={() => setActiveTab('auth')}
        />

        <main className="flex-1 p-4 lg:p-8 max-w-7xl mx-auto w-full">
          {activeTab === 'buyer' && (
            <BuyerPortalView
              orders={buyerOrders}
              complaints={complaints}
              onAddOrder={handleAddBuyerOrder}
              onCancelOrder={handleCancelBuyerOrder}
              onAddComplaint={handleAddComplaint}
              onPayOrder={handlePayOrder}
              onSimulateExpirePayment={handleSimulateExpirePayment}
              activeBuyerTab={buyerSubTab}
              onTabChange={setBuyerSubTab}
              externalTrackQuery={buyerSearchTrigger}
            />
          )}

          {activeTab === 'driver' && (
            <DriverPortalView
              stops={deliveryStops}
              inspection={vehicleInspection}
              inspectionHistory={inspectionHistory}
              onUpdateInspection={handleUpdateInspection}
              onToggleDriverOnline={handleToggleDriverOnline}
              onSaveDriverProfile={(updates) => handleSaveUserProfile('driver', updates)}
              onConfirmWarehouseLoad={handleConfirmWarehouseLoad}
              onUpdateStopStatus={handleUpdateStopStatus}
              onUpdatePartialDelivery={handleUpdatePartialDelivery}
              onUploadProof={handleUploadProof}
              activeDriverTab={driverSubTab}
              onTabChange={setDriverSubTab}
              externalSearchQuery={driverSearchTrigger}
            />
          )}

          {activeTab === 'admin' && (
            <AdminDispatcherView
              orders={buyerOrders}
              clients={masterClients}
              fleets={masterFleets}
              tariffs={masterTariffs}
              orderStatusHistory={orderStatusHistory}
              driverLocations={driverLocations}
              dispatchHistory={dispatchHistory}
              complaints={complaints}
              onResolveComplaint={handleResolveComplaint}
              returnRequests={returnRequests}
              onAcceptReturn={handleAcceptReturn}
              onDeclineReturn={handleDeclineReturn}
              onSaveAdminProfile={(updates) => handleSaveUserProfile('admin', updates)}
              onAcceptCancelOrder={handleAcceptCancelOrder}
              onDeclineCancelOrder={handleDeclineCancelOrder}
              onDispatchOrderToFleet={handleDispatchOrderToFleet}
              onVerifyDeliveryProof={handleVerifyDeliveryProof}
              onAccWaybill={handleAccWaybill}
              onUpdateTariff={handleUpdateTariff}
              onAddTariff={handleAddTariff}
              onDeleteTariff={handleDeleteTariff}
              onAddClient={handleAddClient}
              onUpdateClient={handleUpdateClient}
              onDeleteClient={handleDeleteClient}
              onAddFleet={handleAddFleet}
              onUpdateFleet={handleUpdateFleet}
              onDeleteFleet={handleDeleteFleet}
              activeAdminTab={adminSubTab}
              onTabChange={setAdminSubTab}
              externalSearchQuery={adminSearchTrigger}
            />
          )}

          {activeTab === 'dashboard' && (
            <DashboardView
              waybills={waybills}
              inventory={inventory}
              suppliers={suppliers}
              purchaseOrders={purchaseOrders}
              sharedHubs={sharedHubs}
              onSelectWaybill={(w) => {
                setSelectedWaybillModal(w);
                setActiveTab('waybill');
              }}
              onNavigateTab={setActiveTab}
              onOpenQuickWaybill={() => {
                setIsCreateWaybillModalOpen(true);
                setActiveTab('waybill');
              }}
              onOpenQuickPO={() => {
                setIsCreatePOModalOpen(true);
                setActiveTab('supply_chain');
              }}
            />
          )}

          {activeTab === 'waybill' && (
            <DigitalWaybillView
              waybills={waybills}
              onAddWaybill={handleAddWaybill}
              onUpdateStatus={handleUpdateWaybillStatus}
              selectedWaybillModal={selectedWaybillModal}
              setSelectedWaybillModal={setSelectedWaybillModal}
              currentRole={currentRole}
              isCreateModalOpen={isCreateWaybillModalOpen}
              setIsCreateModalOpen={setIsCreateWaybillModalOpen}
            />
          )}

          {activeTab === 'supply_chain' && (
            <SupplyChainView
              suppliers={suppliers}
              purchaseOrders={purchaseOrders}
              inventory={inventory}
              onAddPO={handleAddPO}
              onUpdatePOStatus={handleUpdatePOStatus}
              isCreatePOModalOpen={isCreatePOModalOpen}
              setIsCreatePOModalOpen={setIsCreatePOModalOpen}
            />
          )}

          {activeTab === 'inventory' && (
            <WarehouseWmsView
              inventory={inventory}
              onUpdateStock={handleUpdateInventoryStock}
              onAddInventoryItem={handleAddInventoryItem}
            />
          )}

          {activeTab === 'production' && (
            <ProductionView
              productionOrders={productionOrders}
              inventory={inventory}
              onAddProductionOrder={handleAddProductionOrder}
              onUpdateWoStatus={handleUpdateWoStatus}
            />
          )}

          {activeTab === 'hub' && (
            <SharedHubView
              sharedHubs={sharedHubs}
              onBookSpace={handleBookSharedHub}
              onAddHubTrip={handleAddHubTrip}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              purchaseOrders={purchaseOrders}
              suppliers={suppliers}
              waybills={waybills}
            />
          )}
        </main>
      </div>
    </div>
  );
}
