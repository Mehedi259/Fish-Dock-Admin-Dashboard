'use client';

import React, { useState, useEffect } from 'react';
import { getInventory, adjustInventory } from '@/lib/api';
import { InventoryItem } from '@/types';
import {
  Boxes,
  AlertTriangle,
  Plus,
  RefreshCw,
  CheckCircle2,
  X,
  Package,
  Layers
} from 'lucide-react';

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const [quantity, setQuantity] = useState<number>(10);
  const [transactionType, setTransactionType] = useState('restock');
  const [reason, setReason] = useState('Morning boat catch arrival restock');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await getInventory();
      setItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const openAdjustModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setQuantity(10);
    setTransactionType('restock');
    setReason('Fresh morning catch arrival from Chandpur');
    setNotes('');
    setModalOpen(true);
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    setSubmitting(true);
    try {
      await adjustInventory(selectedItem.id, {
        quantity: Number(quantity),
        transaction_type: transactionType,
        reason: reason.trim() || 'Stock update',
        notes: notes.trim(),
      });
      setModalOpen(false);
      fetchItems();
    } catch (err: any) {
      alert(err.message || 'Failed to adjust stock');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Fresh Catch Stock & Inventory</span>
            <Boxes className="w-6 h-6 text-[#0f4c81]" />
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Track daily catch kilograms landed at hubs, reserve weights for confirmed orders, and adjust spoilage
          </p>
        </div>

        <button
          onClick={fetchItems}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Stock</span>
        </button>
      </div>

      {/* Stock Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-100">
              <tr>
                <th className="px-5 py-3">Fish Product</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Available Balance</th>
                <th className="px-5 py-3">Reserved (Pending Orders)</th>
                <th className="px-5 py-3">Low-Stock Alert Level</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400 font-semibold">
                    Loading inventory records...
                  </td>
                </tr>
              ) : (
                items.map((inv) => {
                  const isLow = Number(inv.available_quantity) <= Number(inv.low_stock_threshold);
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <span className="font-extrabold text-slate-900 block">{inv.product_name}</span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-600">{inv.category_name}</td>
                      <td className="px-5 py-3.5 font-black text-sm text-[#0f4c81]">
                        {Number(inv.available_quantity)} {inv.product_unit}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 font-semibold">
                        {Number(inv.reserved_quantity)} {inv.product_unit}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 font-medium">
                        ≤ {Number(inv.low_stock_threshold)} {inv.product_unit}
                      </td>
                      <td className="px-5 py-3.5">
                        {inv.is_out_of_stock ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                            <AlertTriangle className="w-3 h-3" />
                            Out of Stock
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            <AlertTriangle className="w-3 h-3" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            In Stock
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          onClick={() => openAdjustModal(inv)}
                          className="px-3 py-1.5 rounded-xl bg-[#0f4c81] hover:bg-[#0b3c65] text-white font-bold text-xs inline-flex items-center gap-1 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Adjust Stock</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      {modalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">INVENTORY ADJUSTMENT</span>
                <h3 className="text-lg font-black text-[#0f4c81]">{selectedItem.product_name}</h3>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs">
              <div className="p-3 bg-sky-50 rounded-xl border border-sky-100 flex items-center justify-between">
                <span className="text-slate-600 font-semibold">Current Balance:</span>
                <span className="font-extrabold text-sm text-slate-900">
                  {Number(selectedItem.available_quantity)} {selectedItem.product_unit}
                </span>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Transaction Type</label>
                <select
                  value={transactionType}
                  onChange={(e) => setTransactionType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-semibold"
                >
                  <option value="restock">Morning Catch Restock (+)</option>
                  <option value="manual_adjustment">Manual Correction (Set / Adjust)</option>
                  <option value="order_deduction">Manual Dispatch Deduction (-)</option>
                  <option value="spoilage_waste">Fish Spoilage / Weight Loss (-)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Quantity ({selectedItem.product_unit}) *
                </label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
                  className="w-full font-black text-lg bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#0f4c81] text-[#0f4c81]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Reason *</label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Dawn landing delivery arrived from Chandpur Ghat"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-200 text-slate-700 font-bold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-[#0f4c81] hover:bg-[#0b3c65] text-white font-bold shadow-md transition-all"
                >
                  {submitting ? 'Updating...' : 'Save Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

