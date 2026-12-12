import React, { useState } from 'react';
import { 
  Factory, 
  Plus, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Layers, 
  UserCheck, 
  TrendingUp,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ProductionOrder, InventoryItem } from '../types';
import { getStatusBadgeColor } from '../utils/formatters';

interface ProductionViewProps {
  productionOrders: ProductionOrder[];
  inventory: InventoryItem[];
  onAddProductionOrder: (wo: ProductionOrder) => void;
  onUpdateWoStatus: (woId: string, status: ProductionOrder['status']) => void;
}

export const ProductionView: React.FC<ProductionViewProps> = ({
  productionOrders,
  inventory,
  onAddProductionOrder,
  onUpdateWoStatus,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productName, setProductName] = useState('Meja Makan Kayu Jati Minimalis Batch 4');
  const [targetQty, setTargetQty] = useState(40);
  const [unit, setUnit] = useState('Set');
  const [dueDate, setDueDate] = useState('2026-10-15');
  const [supervisor, setSupervisor] = useState('Ir. Agus Wijaya');

  const handleCreateWo = (e: React.FormEvent) => {
    e.preventDefault();
    const newWo: ProductionOrder = {
      id: `prod-${Date.now()}`,
      workOrderNumber: `WO-2026-${Math.floor(900 + Math.random() * 90)}`,
      productName,
      targetQty,
      completedQty: 0,
      unit,
      startDate: new Date().toISOString().split('T')[0],
      dueDate,
      status: 'Direncanakan',
      bomItems: [
        {
          materialName: 'Kayu Jati Perhutani Grade A',
          requiredQty: targetQty * 2,
          unit: 'Batang',
          availableQty: inventory.find((i) => i.name.includes('Kayu'))?.currentStock || 45,
          isSufficient: (inventory.find((i) => i.name.includes('Kayu'))?.currentStock || 45) >= targetQty * 2,
        },
      ],
      supervisor,
      efficiencyRate: 96.0,
    };

    onAddProductionOrder(newWo);
    setIsModalOpen(false);
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <Factory className="w-6 h-6 text-emerald-600" />
            Manajemen Produksi & Bill of Materials (BOM)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Jadwal Work Order (WO) manufaktur UMKM terhubung langsung dengan ketersediaan stok gudang.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>+ Buat Work Order Baru</span>
        </button>
      </div>

      {/* Production Orders Grid */}
      <div className="space-y-4">
        {productionOrders.map((wo) => {
          const statusStyle = getStatusBadgeColor(wo.status);
          const progress = Math.min(100, Math.round((wo.completedQty / wo.targetQty) * 100));

          return (
            <div key={wo.id} className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:border-slate-300 transition-all space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <Factory className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-mono text-xs font-semibold">{wo.workOrderNumber}</span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                        {wo.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg text-slate-900 mt-0.5 leading-snug">{wo.productName}</h3>
                    <p className="text-[11px] text-slate-500">
                      Supervisor: <span className="text-slate-700 font-semibold">{wo.supervisor}</span> • Tenggat: {wo.dueDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={wo.status}
                    onChange={(e) => onUpdateWoStatus(wo.id, e.target.value as any)}
                    className="bg-white border border-slate-300 text-slate-800 font-medium text-xs rounded-xl px-3 py-2 shadow-xs hover:bg-slate-50 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors cursor-pointer"
                  >
                    <option value="Direncanakan">Direncanakan</option>
                    <option value="Dalam Proses">Dalam Proses</option>
                    <option value="Quality Control">Quality Control</option>
                    <option value="Selesai">Selesai</option>
                    <option value="Tertunda">Tertunda</option>
                  </select>
                </div>
              </div>

              {/* Progress Meter */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between text-xs text-slate-700 font-semibold">
                  <span>Kemajuan Produksi ({progress}%):</span>
                  <span>
                    {wo.completedQty} / {wo.targetQty} {wo.unit}
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      wo.status === 'Selesai' ? 'bg-emerald-600' : 'bg-blue-600'
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Bill of Materials (BOM) Checklist */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Kebutuhan Bahan Baku (BOM Check)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {wo.bomItems.map((bom, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-xl border text-xs flex items-center justify-between transition-colors ${
                        bom.isSufficient
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-rose-50 border-rose-200'
                      }`}
                    >
                      <div>
                        <p className={`text-xs ${bom.isSufficient ? 'text-emerald-950 font-bold' : 'text-rose-950 font-bold'}`}>
                          {bom.materialName}
                        </p>
                        <p className={`text-[10px] mt-0.5 ${bom.isSufficient ? 'text-emerald-700' : 'text-rose-700'}`}>
                          Butuh: {bom.requiredQty} {bom.unit} (Tersedia: {bom.availableQty} {bom.unit})
                        </p>
                      </div>
                      {bom.isSufficient ? (
                        <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1 shrink-0 ml-2">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Stok Cukup
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-rose-700 flex items-center gap-1 shrink-0 ml-2">
                          <AlertTriangle className="w-3.5 h-3.5" /> Kurang
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE WORK ORDER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 relative animate-in zoom-in-95">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Factory className="w-5 h-5 text-emerald-600" />
              Buat Work Order (WO) Baru
            </h3>

            <form onSubmit={handleCreateWo} className="space-y-3.5 text-xs">
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Nama Produk Manufaktur</label>
                <input
                  type="text"
                  required
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 mt-1 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Target Qty</label>
                  <input
                    type="number"
                    required
                    value={targetQty}
                    onChange={(e) => setTargetQty(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 mt-1 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Satuan</label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 mt-1 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600">Tenggat Target Selesai</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 mt-1 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600">Penanggung Jawab / Supervisor</label>
                <input
                  type="text"
                  required
                  value={supervisor}
                  onChange={(e) => setSupervisor(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 mt-1 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm transition-colors"
                >
                  Terbitkan WO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
