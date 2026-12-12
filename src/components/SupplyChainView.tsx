import React, { useState } from 'react';
import { 
  Building2, 
  Layers, 
  Plus, 
  Star, 
  Search, 
  FileText, 
  ShieldCheck, 
  Printer, 
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { Supplier, PurchaseOrder, InventoryItem } from '../types';
import { formatIDR, getStatusBadgeColor } from '../utils/formatters';
import { PrintDocumentModal } from './PrintDocumentModal';

interface SupplyChainViewProps {
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  inventory: InventoryItem[];
  onAddPO: (po: PurchaseOrder) => void;
  onUpdatePOStatus: (poId: string, status: PurchaseOrder['status']) => void;
  isCreatePOModalOpen: boolean;
  setIsCreatePOModalOpen: (open: boolean) => void;
}

export const SupplyChainView: React.FC<SupplyChainViewProps> = ({
  suppliers,
  purchaseOrders,
  inventory,
  onAddPO,
  isCreatePOModalOpen,
  setIsCreatePOModalOpen,
}) => {
  const [activeTab, setActiveTab] = useState<'po' | 'suppliers'>('po');
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [printPOData, setPrintPOData] = useState<PurchaseOrder | null>(null);

  // Form State for new PO
  const [selectedSupplierId, setSelectedSupplierId] = useState(suppliers[0]?.id || '');
  const [selectedInventoryId, setSelectedInventoryId] = useState(inventory[0]?.id || '');
  const [orderQty, setOrderQty] = useState<number>(50);
  const [paymentTerms] = useState('NET 30 Hari');
  const [notes] = useState('Pengiriman via Konsolidasi Shared Hub');

  const selectedSupplierObj = suppliers.find((s) => s.id === selectedSupplierId) || suppliers[0];
  const selectedInventoryObj = inventory.find((i) => i.id === selectedInventoryId) || inventory[0];

  const subtotal = (selectedInventoryObj?.unitPrice || 500000) * orderQty;
  const tax = subtotal * 0.11;
  const freightCost = 1500000;
  const grandTotal = subtotal + tax + freightCost;

  const handleCreatePOSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPO: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: `PO-LOGI-2026-${Math.floor(100 + Math.random() * 900)}`,
      supplierId: selectedSupplierObj.id,
      supplierName: selectedSupplierObj.companyName,
      orderDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: '2026-10-12',
      items: [
        {
          inventoryId: selectedInventoryObj.id,
          itemName: selectedInventoryObj.name,
          qty: orderQty,
          unit: selectedInventoryObj.unit,
          unitPrice: selectedInventoryObj.unitPrice,
          totalAmount: subtotal,
        },
      ],
      subtotal,
      tax,
      freightCost,
      grandTotal,
      status: 'Terkirim',
      paymentTerms,
      notes,
    };

    onAddPO(newPO);
    setIsCreatePOModalOpen(false);

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  return (
    <div className="space-y-6">
      {/* Printable PO Overlay */}
      {printPOData && (
        <PrintDocumentModal
          type="po"
          poData={printPOData}
          onClose={() => setPrintPOData(null)}
        />
      )}

      {/* Top Bar Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Building2 className="w-6 h-6 text-emerald-600" />
            Manajemen Rantai Pasok & Order Pembelian (PO)
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Kelola vendor supplier lokal, terbitkan PO otomatis, & cetak PDF pesanan resmi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCreatePOModalOpen(true)}
            className="px-4 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Buat PO Baru</span>
          </button>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('po')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'po'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Daftar Purchase Orders ({purchaseOrders.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('suppliers')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'suppliers'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Direktori Supplier ({suppliers.length})</span>
          </button>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari PO, Supplier..."
            className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* TAB 1: PURCHASE ORDERS LIST */}
      {activeTab === 'po' && (
        <div className="space-y-3">
          {purchaseOrders.map((po) => {
            const statusStyle = getStatusBadgeColor(po.status);
            return (
              <div
                key={po.id}
                onClick={() => setSelectedPO(po)}
                className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer transition-all shadow-xs"
              >
                <div className="flex items-start gap-3.5">
                  <div className="p-3 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-sm text-slate-900">{po.poNumber}</span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                        {po.status}
                      </span>
                    </div>
                    <h4 className="text-xs font-semibold text-slate-700">
                      Supplier: <span className="font-bold text-slate-900">{po.supplierName}</span>
                    </h4>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Item: <span className="text-slate-800 font-medium">{po.items[0]?.itemName}</span> ({po.items[0]?.qty} {po.items[0]?.unit})
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4">
                  <div className="text-right">
                    <p className="text-[10px] uppercase font-bold text-slate-500">Grand Total PO</p>
                    <p className="text-sm font-black text-emerald-600">{formatIDR(po.grandTotal)}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Estimasi: <span className="text-slate-700 font-medium">{po.expectedDeliveryDate}</span></p>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setPrintPOData(po);
                    }}
                    className="px-3.5 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak PO PDF</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: SUPPLIERS DIRECTORY */}
      {activeTab === 'suppliers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {suppliers.map((sup) => (
            <div key={sup.id} className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all shadow-xs space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 font-bold flex items-center justify-center text-sm border border-emerald-200">
                    {sup.companyName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                      {sup.companyName}
                      {sup.verified && <ShieldCheck className="w-4 h-4 text-emerald-600" />}
                    </h3>
                    <p className="text-[11px] text-slate-500">{sup.category} • Kota {sup.city}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-300 text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  <span>{sup.rating}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs">
                <div>
                  <p className="text-[10px] text-slate-500 font-medium">On-Time Kirim</p>
                  <p className="font-bold text-emerald-700">{sup.onTimeDeliveryRate}%</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-medium">Skor Kualitas</p>
                  <p className="font-bold text-blue-700">{sup.qualityScore}%</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-medium">Lead Time</p>
                  <p className="font-bold text-amber-700">{sup.averageLeadTimeDays} Hari</p>
                </div>
              </div>

              <div>
                <p className="text-[10px] text-slate-500 mb-1 font-bold uppercase">Katalog Produk Jadi:</p>
                <div className="flex flex-wrap gap-1.5">
                  {sup.suppliedItems.map((item, idx) => (
                    <span key={idx} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE PO MODAL */}
      {isCreatePOModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-xl bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto my-auto animate-in zoom-in-95">
            <button
              onClick={() => setIsCreatePOModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-bold text-white">Terbitkan Purchase Order (PO) Produk Jadi</h3>
            </div>

            <form onSubmit={handleCreatePOSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-[10px] text-slate-400">Pilih Distributor / Pemasok Mitra</label>
                <select
                  value={selectedSupplierId}
                  onChange={(e) => setSelectedSupplierId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.companyName} ({s.category} - {s.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400">Item Produk Jadi</label>
                  <select
                    value={selectedInventoryId}
                    onChange={(e) => setSelectedInventoryId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                  >
                    {inventory.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name} ({formatIDR(i.unitPrice)} / {i.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400">Jumlah Pesanan Qty</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={orderQty}
                    onChange={(e) => setOrderQty(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal Bahan:</span>
                  <span className="font-semibold text-white">{formatIDR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>PPN 11%:</span>
                  <span className="font-semibold text-white">{formatIDR(tax)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Ongkos Kirim Hub:</span>
                  <span className="font-semibold text-white">{formatIDR(freightCost)}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-800 font-extrabold text-sm">
                  <span className="text-white">Grand Total:</span>
                  <span className="text-emerald-400">{formatIDR(grandTotal)}</span>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreatePOModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-sm cursor-pointer"
                >
                  Kirim PO Ke Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PO DETAIL MODAL */}
      {selectedPO && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-2xl bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto my-auto animate-in zoom-in-95 space-y-4">
            <button
              onClick={() => setSelectedPO(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-extrabold text-white">Purchase Order #{selectedPO.poNumber}</h3>
                <p className="text-xs text-slate-400">Supplier: {selectedPO.supplierName}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPrintPOData(selectedPO)}
                  className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak PDF</span>
                </button>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <h4 className="font-bold text-slate-300">Rincian Item Dipesan</h4>
                {selectedPO.items.map((item, i) => (
                  <div key={i} className="flex justify-between items-center text-slate-200 py-1 border-b border-slate-800/60 last:border-none">
                    <span>{item.itemName} ({item.qty} {item.unit})</span>
                    <span className="font-bold text-white">{formatIDR(item.totalAmount)}</span>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal:</span>
                  <span>{formatIDR(selectedPO.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Pajak (PPN):</span>
                  <span>{formatIDR(selectedPO.tax)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Ongkos Kirim Logistik:</span>
                  <span>{formatIDR(selectedPO.freightCost)}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-800 font-extrabold text-sm text-emerald-400">
                  <span>Grand Total:</span>
                  <span>{formatIDR(selectedPO.grandTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
