export type UserRole = 
  | 'Pelanggan (Buyer)'
  | 'Driver Logistik'
  | 'Admin SCM & Dispatcher'
  | 'Manajer Logistik & Rantai Pasok'
  | 'Pemilik UMKM Manufaktur'
  | 'Operator Gudang (WMS)'
  | 'Pengemudi & Kurir Logistik';

export type WaybillStatus = 'Draft' | 'Diproses' | 'Dalam Pengiriman' | 'Tiba di Tujuan' | 'Terkendala';

export interface WaybillLog {
  id: string;
  timestamp: string;
  status: WaybillStatus;
  location: string;
  note: string;
  updatedBy: string;
}

export type OrderDeliveryStatus = 
  | 'Pending' 
  | 'Dikemas' 
  | 'Dispatched' 
  | 'In Transit' 
  | 'Delivered' 
  | 'Mengajukan Pembatalan' 
  | 'Canceled' 
  | 'Returned';

export interface BuyerOrder {
  id: string;
  receiptNumber: string; // No Resi (Output: No Resi)
  senderName: string;
  senderPhone: string;
  originAddress: string; // Input: Alamat Asal
  destinationAddress: string; // Input: Alamat Tujuan
  receiverName: string;
  receiverPhone: string;
  cargoName: string;
  cargoWeightKg: number; // Input: Berat Barang
  serviceType: 'LTL Freight Sharing' | 'Dedicated Truck' | 'Inter-island Container' | 'Express Logistics'; // Input: Jenis Layanan
  distanceKm: number;
  baseRatePerKm: number;
  extraRatePerKg: number;
  insuranceCost: number;
  totalCost: number; // Output: Detail Harga
  status: OrderDeliveryStatus;
  createdAt: string;
  cancelReason?: string; // Input Batal Pesanan: Alasan
  assignedFleetPlate?: string;
  assignedDriverName?: string;
  dispatchScheduleSlot?: string;
  originWarehouse?: string;
  partialPercentage?: number; // Pengiriman parsial (%)
  proofPhotoUrl?: string; // Bukti pengiriman kamera driver
  proofStatus?: 'Accepted' | 'Declined';
  deliveryGps?: { lat: number; lng: number; capturedAt: string };
  recipientSignatureUrl?: string;
  failedReason?: string;
  proofVerifiedByAdmin?: 'Pending' | 'Verified' | 'Rejected';
  proofAdminNote?: string;
  paymentStatus?: 'pending' | 'paid' | 'expired';
  paymentExpiresAt?: string; // Batas waktu pembayaran untuk automasi auto-cancel
}

export interface ComplaintTicket {
  id: string;
  ticketNumber: string; // No Tiket Komplain
  receiptNumber: string; // No Pesanan
  orderId?: string; // Terhubung ke ID pesanan
  complaintType: 'Keterlambatan Muatan' | 'Kerusakan Barang' | 'Salah Alamat Antar' | 'Lainnya';
  detail: string;
  evidencePhotoUrl?: string; // Bukti foto komplain / POD
  status: 'Open' | 'Diproses' | 'Selesai';
  createdAt: string;
  slaHours?: number; // Target SLA penyelesaian (jam)
  slaDueAt?: string; // Batas waktu SLA
  resolvedAt?: string;
  resolutionType?: 'Refund' | 'Replacement' | 'Penjelasan' | 'Lainnya';
  refundAmount?: number;
  adminResponse?: string; // Balasan admin
}

export interface VehicleInspection {
  tiresChecked: boolean; // Cek ban
  fuelChecked: boolean;  // Cek bensin/solar
  brakesChecked: boolean;// Cek rem
  isPassed: boolean;
  notes?: string;
  inspectedAt?: string;
}

export interface DriverDeliveryStop {
  id: string;
  orderId: string;
  receiptNumber: string;
  recipientName: string;
  recipientPhone: string;
  destinationAddress: string;
  cargoName: string;
  cargoWeightKg: number;
  distanceKm: number; // Untuk pengurutan jarak titik pengantaran dari terdekat sampai terjauh
  status: 'Menuju Lokasi' | 'Pesanan Diantar' | 'Gagal Diantar' | 'Pending';
  failedReason?: string;
  completionPercentage: number; // Pengiriman parsial (%)
  proofPhotoUrl?: string; // Bukti foto pengiriman
  proofStatus?: 'Accepted' | 'Declined';
  deliveryGps?: { lat: number; lng: number; capturedAt: string };
  recipientSignatureUrl?: string;
  proofVerifiedByAdmin?: 'Pending' | 'Verified' | 'Rejected';
  proofAdminNote?: string;
  warehouseLoaded: boolean; // Konfirmasi muatan gudang ke truk
}

export interface MasterClient {
  id: string;
  companyName: string;
  picName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  clientType: 'B2B UMKM' | 'Distributor' | 'Pabrikasi Agro';
  status: 'Aktif' | 'Nonaktif';
}

export interface MasterFleet {
  id: string;
  plateNumber: string; // Plat kendaraan
  vehicleType: string;  // Jenis kendaraan
  driverName: string;   // Supir
  driverPhone: string;
  maxCapacityKg: number;// Max muatan
  currentLoadKg: number;// Tonase saat ini (Manajemen Kapasitas otomatis)
  isAvailable: boolean; // List kendaraan yang dipakai/tidak
  isDriverAvailable?: boolean; // Ketersediaan supir
  baseLocation?: string; // Lokasi pangkalan/hub armada
  status: 'Beroperasi' | 'Standby' | 'Maintenance';
}

export interface DispatchRecord {
  id: string;
  orderId: string;
  receiptNumber: string;
  fleetId: string;
  fleetPlate: string;
  vehicleType: string;
  driverName: string;
  warehouse: string;
  scheduleSlot: string;
  cargoWeightKg: number;
  loadAfterKg: number;
  maxCapacityKg: number;
  assignmentMode: 'Manual' | 'Otomatis';
  reason: string;
  dispatchedAt: string;
  dispatchedBy: string;
  status: 'Berhasil' | 'Ditolak';
}

export interface MasterTariff {
  id: string;
  zoneRoute: string; // Koridor rute
  originCity: string;
  destinationCity: string;
  ratePerKm: number; // Tarif per Km
  extraRatePerKg: number; // Biaya tambahan per kg
  minWeightKg: number;
  insuranceRatePercent: number;
}

export interface Waybill {
  id: string;
  trackingNumber: string;
  sender: {
    name: string;
    company: string;
    city: string;
    address: string;
    phone: string;
  };
  receiver: {
    name: string;
    company: string;
    city: string;
    address: string;
    phone: string;
  };
  cargo: {
    itemName: string;
    category: string;
    quantity: number;
    unit: string;
    weightKg: number;
    volumeM3: number;
    declaredValue: number;
  };
  logistics: {
    carrierName: string;
    serviceType: 'LTL Freight Sharing' | 'Dedicated Truck' | 'Inter-island Container' | 'Express Logistics';
    driverName: string;
    driverPhone: string;
    vehiclePlate: string;
    vehicleType: string;
    sealNumber: string;
    estimatedDelivery: string;
    shippingCost: number;
    insuranceCost: number;
  };
  status: WaybillStatus;
  currentCoordinates: {
    lat: number;
    lng: number;
    city: string;
  };
  logs: WaybillLog[];
  qrCodeUrl?: string;
  digitalSignature?: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: 
    | 'Alat Olahraga & Fitness' 
    | 'Pakaian Jadi & Busana' 
    | 'Makanan Kemasan & FMCG' 
    | 'Perlengkapan Ritel' 
    | 'Barang Jadi' 
    | 'Kemasan' 
    | 'Bahan Baku' 
    | 'Komponen Metal/Plastik' 
    | 'Barang Setengah Jadi';
  unit: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  warehouseLocation: string; // e.g. "Gudang Kudus - Rak B-03"
  unitPrice: number;
  supplierName: string;
  status: 'Aman' | 'Menipis' | 'Habis' | 'Overstock';
  lastRestockDate: string;
}

export interface Supplier {
  id: string;
  code: string;
  companyName: string;
  contactPerson: string;
  category: string;
  city: string;
  phone: string;
  email: string;
  rating: number; // 1 to 5
  onTimeDeliveryRate: number; // percentage
  qualityScore: number; // percentage
  averageLeadTimeDays: number;
  verified: boolean;
  suppliedItems: string[];
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  expectedDeliveryDate: string;
  items: {
    inventoryId?: string;
    itemName: string;
    qty: number;
    unit: string;
    unitPrice: number;
    totalAmount: number;
  }[];
  subtotal: number;
  tax: number;
  freightCost: number;
  grandTotal: number;
  status: 'Draft' | 'Terkirim' | 'Disetujui' | 'Diproduksi' | 'Dalam Pengiriman' | 'Selesai' | 'Dibatalkan';
  paymentTerms: string;
  notes: string;
}

export interface ProductionOrder {
  id: string;
  workOrderNumber: string;
  productName: string;
  targetQty: number;
  completedQty: number;
  unit: string;
  startDate: string;
  dueDate: string;
  status: 'Direncanakan' | 'Dalam Proses' | 'Quality Control' | 'Selesai' | 'Tertunda';
  bomItems: {
    materialName: string;
    requiredQty: number;
    unit: string;
    availableQty: number;
    isSufficient: boolean;
  }[];
  supervisor: string;
  efficiencyRate: number;
}

export interface SharedHubTrip {
  id: string;
  tripCode: string;
  route: {
    originCity: string;
    originHub: string;
    destinationCity: string;
    destinationHub: string;
  };
  departureDateTime: string;
  totalCapacityKg: number;
  bookedCapacityKg: number;
  availableCapacityKg: number;
  pricePerKg: number;
  carrier: string;
  vehicleType: string;
  joinedUMKMCount: number;
  status: 'Buka Booking' | 'Hampir Penuh' | 'Siap Berangkat' | 'Dalam Perjalanan';
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'alert';
  timestamp: string;
  read: boolean;
  linkTab?: string;
}

export interface UserProfileRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  role: 'buyer' | 'driver' | 'admin';
  isOnline: boolean;
  homeAddress: string;
  officeAddress?: string;
  licenseNo?: string;
  vehiclePlate?: string;
  staffCode?: string;
  updatedAt?: string;
}

export interface VehicleInspectionRecord extends VehicleInspection {
  id: string;
  vehiclePlate: string;
  driverId: string;
  driverName: string;
}

export interface OrderStatusHistoryEntry {
  id: string;
  orderId: string;
  receiptNumber: string;
  status: string;
  note: string;
  changedBy: string;
  createdAt: string;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  receiptNumber: string;
  reason: string;
  status: 'requested' | 'accepted' | 'declined' | 'completed';
  resolutionType?: 'Refund' | 'Replacement';
  refundAmount?: number;
  adminNote?: string;
  reviewedBy?: string;
  createdAt: string;
}

export interface DriverLocationRecord {
  id: string;
  driverId: string;
  driverName: string;
  vehiclePlate: string;
  latitude: number;
  longitude: number;
  locationLabel: string;
  recordedAt: string;
}
