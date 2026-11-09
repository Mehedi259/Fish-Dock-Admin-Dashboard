'use client';

import React, { useState, useEffect } from 'react';
import {
  getProducts,
  getPriceHistory,
  updateProductPrice
} from '@/lib/api';
import { Product, PriceHistory } from '@/types';
import {
  TrendingUp,
  Clock,
  Edit3,
  CheckCircle2,
  X,
  AlertCircle,
  History,
  Tag,
  DollarSign
} from 'lucide-react';

export default function PricingPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [history, setHistory] = useState<PriceHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [newPrice, setNewPrice] = useState<number>(0);
  const [reason, setReason] = useState('Daily wholesale landing rate update');
  const [notes, setNotes] = useState('');
  const [priceNoticeLabel, setPriceNoticeLabel] = useState('Latest Listed Price');
  const [priceDisplayType, setPriceDisplayType] = useState('indicative');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prods, hist] = await Promise.all([
        getProducts(),
        getPriceHistory(),
      ]);
      setProducts(prods);
      setHistory(hist);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openUpdateModal = (p: Product) => {
    setSelectedProduct(p);
    setNewPrice(Number(p.base_price));
    setReason('Morning wholesale market auction price update');
    setNotes('');
    setPriceNoticeLabel(p.price_notice_label);
    setPriceDisplayType(p.price_display_type);
    setModalOpen(true);
  };

  const handlePriceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setSubmitting(true);
    try {
      await updateProductPrice(selectedProduct.id, {
        new_price: Number(newPrice),
        reason: reason.trim() || 'Daily morning catch rate update',
        notes: notes.trim(),
        price_display_type: priceDisplayType,
        price_notice_label: priceNoticeLabel,
      });
      setModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to update price');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <span>Dynamic Seafood Price Management</span>
          <TrendingUp className="w-6 h-6 text-[#0f4c81]" />
        </h1>
        <p className="text-xs text-slate-500 font-medium mt-1">
          Update daily market landing rates without overwriting historical order invoices
        </p>
      </div>

      {/* Active Listed Prices Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-sm text-slate-900">Current Market Rate Card</h3>
            <p className="text-[11px] text-slate-400">Live prices shown to customers on website and catalog</p>
          </div>
          <span className="text-xs font-bold text-sky-700 bg-sky-50 px-3 py-1 rounded-full">
            {products.length} Listed Fish
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-100">
              <tr>
                <th className="px-5 py-3">Fish Variety</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Current Listed Price</th>
                <th className="px-5 py-3">Display Mode</th>
                <th className="px-5 py-3">Price Label</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-400">
                    Loading price cards...
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5">
                      <span className="font-extrabold text-slate-900 block">{p.name}</span>
                      <span className="text-[11px] text-slate-400">{p.bangla_name}</span>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-600">{p.category_name}</td>
                    <td className="px-5 py-3.5 font-black text-sm text-[#0f4c81]">
                      ৳ {Number(p.base_price).toLocaleString()} / {p.unit}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
                        {p.price_display_type}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 font-medium">
                      {p.price_notice_label}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => openUpdateModal(p)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#0f4c81] hover:bg-[#0b3c65] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-xs transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Update Price</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Price Change Audit Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center gap-2">
          <History className="w-4 h-4 text-[#0f4c81]" />
          <div>
            <h3 className="font-extrabold text-sm text-slate-900">Price History Audit Trail</h3>
            <p className="text-[11px] text-slate-400">Log of every price adjustment, recorded reason, and staff author</p>
          </div>
        </div>

        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-100 sticky top-0">
              <tr>
                <th className="px-5 py-3">Fish Catch</th>
                <th className="px-5 py-3">Previous Price</th>
                <th className="px-5 py-3">New Updated Price</th>
                <th className="px-5 py-3">Recorded Reason</th>
                <th className="px-5 py-3">Author</th>
                <th className="px-5 py-3 text-right">Effective Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">
                    No price changes recorded yet.
                  </td>
                </tr>
              ) : (
                history.map((h) => {
                  const isRise = Number(h.new_price) >= Number(h.previous_price);
                  return (
                    <tr key={h.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3 font-bold text-slate-900">{h.product_name}</td>
                      <td className="px-5 py-3 text-slate-400 font-mono">
                        ৳ {Number(h.previous_price).toLocaleString()}
                      </td>
                      <td className={`px-5 py-3 font-black font-mono ${isRise ? 'text-amber-700' : 'text-emerald-700'}`}>
                        ৳ {Number(h.new_price).toLocaleString()} {isRise ? '▲' : '▼'}
                      </td>
                      <td className="px-5 py-3 text-slate-600 max-w-xs">{h.reason}</td>
                      <td className="px-5 py-3 font-semibold text-slate-800">{h.changed_by_username || 'System'}</td>
                      <td className="px-5 py-3 text-right text-slate-400 whitespace-nowrap">
                        {new Date(h.effective_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Price Modal */}
      {modalOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">PRICE UPDATE</span>
                <h3 className="text-lg font-black text-[#0f4c81]">{selectedProduct.name}</h3>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePriceSubmit} className="space-y-4 text-xs">
              <div className="p-3 bg-sky-50 rounded-xl border border-sky-100 flex items-center justify-between">
                <span className="text-slate-600 font-semibold">Current Listed Price:</span>
                <span className="font-extrabold text-sm text-slate-900">
                  ৳ {Number(selectedProduct.base_price).toLocaleString()} / {selectedProduct.unit}
                </span>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  New Price (৳ per {selectedProduct.unit}) *
                </label>
                <input
                  type="number"
                  step="1"
                  required
                  value={newPrice}
                  onChange={(e) => setNewPrice(parseFloat(e.target.value) || 0)}
                  className="w-full font-black text-lg bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-[#0f4c81] text-[#0f4c81]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Reason for Price Adjustment *
                </label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Chandpur morning wholesale auction price increased"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Price Display Mode
                </label>
                <select
                  value={priceDisplayType}
                  onChange={(e) => setPriceDisplayType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-semibold"
                >
                  <option value="indicative">Indicative Price</option>
                  <option value="fixed">Fixed Listed Price</option>
                  <option value="subject_to_confirmation">Price Subject to Confirmation</option>
                  <option value="contact_for_price">Contact for Current Price</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Price Label Notice
                </label>
                <input
                  type="text"
                  value={priceNoticeLabel}
                  onChange={(e) => setPriceNoticeLabel(e.target.value)}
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
                  {submitting ? 'Updating...' : 'Publish Rate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

