import React, { useState } from 'react';
import { 
  Package, 
  AlertTriangle, 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Search, 
  Barcode, 
  Layers,
  Filter,
  CheckCircle2,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { InventoryItem } from '../types';
import { formatIDR, getStatusBadgeColor } from '../utils/formatters';

interface WarehouseWmsViewProps {
  inventory: InventoryItem[];
  onUpdateStock: (itemId: string, newQty: number) => void;
  onAddInventoryItem: (item: InventoryItem) => void;
}

export const WarehouseWmsView: React.FC<WarehouseWmsViewProps> = ({
  inventory,
  onUpdateStock,
  onAddInventoryItem,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [stockTxModalItem, setStockTxModalItem] = useState<InventoryItem | null>(null);
  const [txType, setTxType] = useState<'in' | 'out'>('in');
  const [txQty, setTxQty] = useState<number>(10);
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);

  // New Item State
  const [newItemName, setNewItemName] = useState('');
  const [newItemSku, setNewItemSku] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<InventoryItem['category']>('Alat Olahraga & Fitness');
  const [newItemUnit, setNewItemUnit] = useState('Unit');
  const [newItemQty, setNewItemQty] = useState(50);
  const [newItemMinStock, setNewItemMinStock] = useState(15);
  const [newItemLocation, setNewItemLocation] = useState('Gudang FitSport - Zone A');
  const [newItemPrice, setNewItemPrice] = useState(1500000);

  const categories = [
    'Semua', 
    'Alat Olahraga & Fitness', 
    'Pakaian Jadi & Busana', 
    'Makanan Kemasan & FMCG', 
    'Perlengkapan Ritel', 
    'Barang Jadi', 
    'Kemasan'
  ];

  const filteredInventory = inventory.filter((item) => {
    const matchesCat = selectedCategory === 'Semua' || item.category === selectedCategory;
    const matchesQuery =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.warehouseLocation.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const lowStockCount = inventory.filter((i) => i.currentStock <= i.minStock).length;

  const handleStockTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockTxModalItem) return;
    const change = txType === 'in' ? txQty : -txQty;
    const finalStock = Math.max(0, stockTxModalItem.currentStock + change);
    onUpdateStock(stockTxModalItem.id, finalStock);
    setStockTxModalItem(null);
    confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
  };

  const handleAddNewItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: InventoryItem = {
      id: `inv-${Date.now()}`,
      sku: newItemSku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newItemName,
      category: newItemCategory,
      unit: newItemUnit,
      currentStock: newItemQty,
      minStock: newItemMinStock,
      maxStock: newItemMinStock * 5,
      warehouseLocation: newItemLocation,
      unitPrice: newItemPrice,
      supplierName: 'Mitra Terdaftar',
      status: newItemQty <= newItemMinStock ? 'Menipis' : 'Aman',
      lastRestockDate: new Date().toISOString().split('T')[0],
    };

    onAddInventoryItem(newItem);
    setIsAddItemModalOpen(false);
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Package className="w-6 h-6 text-emerald-600" />
            WMS Gudang & Kontrol Stok Distribusi Barang Jadi
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Manajemen pergudangan digital, Reorder Point (ROP) otomatis, & kontrol stok barang distributor ke toko ritel.
          </p>
        </div>

        <button
          onClick={() => setIsAddItemModalOpen(true)}
          className="px-4 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Tambah Item Stok</span>
        </button>
      </div>

      {/* ROP Alert Box if low stock */}
      {lowStockCount > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 flex items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-amber-950">
                Peringatan ROP: {lowStockCount} Item Dalam Status Menipis / Habis!
              </h4>
              <p className="text-[11px] text-amber-800 font-medium">
                Sistem menyarankan penambahan stok (Restock) sebelum produksi terhambat.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-3 bg-white rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-xs font-bold'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari SKU, Nama Barang, Rak..."
            className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Inventory Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredInventory.map((item) => {
          const statusStyle = getStatusBadgeColor(item.status);
          const stockPercentage = Math.min(100, Math.round((item.currentStock / item.maxStock) * 100));

          return (
            <div key={item.id} className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-md space-y-3 flex flex-col justify-between shadow-xs transition-all">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[11px] font-bold text-slate-500 flex items-center gap-1">
                    <Barcode className="w-3.5 h-3.5 text-emerald-600" />
                    {item.sku}
                  </span>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                    {item.status}
                  </span>
                </div>

                <h3 className="font-extrabold text-sm text-slate-900 leading-tight">{item.name}</h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  Kategori: <span className="text-slate-800 font-semibold">{item.category}</span>
                </p>
                <p className="text-[11px] text-slate-500">
                  Lokasi Gudang: <span className="text-emerald-700 font-semibold">{item.warehouseLocation}</span>
                </p>
              </div>

              {/* Stock Bar Meter */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 font-medium">Jumlah Stok:</span>
                  <span className="font-extrabold text-slate-900">{item.currentStock} {item.unit}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      item.currentStock <= item.minStock ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${stockPercentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-600 font-medium">
                  <span>Min: {item.minStock}</span>
                  <span className="font-bold text-slate-800">Harga: {formatIDR(item.unitPrice)}</span>
                </div>
              </div>

              {/* Stock Mutation Action Button */}
              <button
                onClick={() => setStockTxModalItem(item)}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-emerald-600" />
                <span>Transaksi Stok (Masuk/Keluar)</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* STOCK MUTATION MODAL */}
      {stockTxModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-md bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl p-6 relative animate-in zoom-in-95">
            <button
              onClick={() => setStockTxModalItem(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-1">Update Stok Gudang</h3>
            <p className="text-xs text-emerald-400 font-semibold mb-4">{stockTxModalItem.name} ({stockTxModalItem.sku})</p>

            <form onSubmit={handleStockTxSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTxType('in')}
                  className={`p-2.5 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all ${
                    txType === 'in'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  <ArrowDownLeft className="w-4 h-4" />
                  <span>Stok Masuk (+)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTxType('out')}
                  className={`p-2.5 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all ${
                    txType === 'out'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>Stok Keluar (-)</span>
                </button>
              </div>

              <div>
                <label className="text-[10px] text-slate-400">Jumlah Qty ({stockTxModalItem.unit})</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={txQty}
                  onChange={(e) => setTxQty(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 flex justify-between">
                <span>Estimasi Stok Akhir:</span>
                <span className="font-extrabold text-white">
                  {txType === 'in'
                    ? stockTxModalItem.currentStock + txQty
                    : Math.max(0, stockTxModalItem.currentStock - txQty)}{' '}
                  {stockTxModalItem.unit}
                </span>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStockTxModalItem(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-sm cursor-pointer"
                >
                  Simpan Transaksi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD ITEM MODAL */}
      {isAddItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-lg bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto my-auto animate-in zoom-in-95">
            <button
              onClick={() => setIsAddItemModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-emerald-400" />
              Tambah Item Gudang Baru
            </h3>

            <form onSubmit={handleAddNewItemSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-[10px] text-slate-400">Nama Barang / Produk Distribusi</label>
                <input
                  type="text"
                  required
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="Misal: Treadmill Elektrik / Karton Kemeja / Snack Box..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400">Kategori</label>
                  <select
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                  >
                    <option value="Alat Olahraga & Fitness">Alat Olahraga & Fitness</option>
                    <option value="Pakaian Jadi & Busana">Pakaian Jadi & Busana</option>
                    <option value="Makanan Kemasan & FMCG">Makanan Kemasan & FMCG</option>
                    <option value="Perlengkapan Ritel">Perlengkapan Ritel</option>
                    <option value="Barang Jadi">Barang Jadi Lainnya</option>
                    <option value="Kemasan">Karton Box & Kemasan</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400">Satuan (Unit)</label>
                  <input
                    type="text"
                    required
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400">Stok Awal</label>
                  <input
                    type="number"
                    required
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400">Minimum Stock (ROP)</label>
                  <input
                    type="number"
                    required
                    value={newItemMinStock}
                    onChange={(e) => setNewItemMinStock(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400">Lokasi Penataan Rak</label>
                <input
                  type="text"
                  required
                  value={newItemLocation}
                  onChange={(e) => setNewItemLocation(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white mt-0.5"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddItemModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-sm cursor-pointer"
                >
                  Simpan Item Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
