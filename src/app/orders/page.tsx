'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  getAdminOrders,
  getAdminOrder,
  updateOrderStatus,
  confirmOrderPrice,
  getExportOrdersCsvUrl
} from '@/lib/api';
import { Order, OrderItem } from '@/types';
import {
  Search,
  Filter,
  Download,
  MessageCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Edit3,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Scale
} from 'lucide-react';

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'pending_confirmation', label: 'Pending Confirmation' },
  { value: 'price_confirmed', label: 'Price Confirmed' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing / Cutting' },
  { value: 'ready_for_delivery', label: 'Ready for Delivery' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

function OrdersContent() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get('id');

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  // Price & Weight confirmation state
  const [itemUpdates, setItemUpdates] = useState<Record<string, { final_unit_price: number; quantity_adjusted: number; adjustment_reason: string }>>({});
  const [customFinalAmount, setCustomFinalAmount] = useState<number | string>('');
  const [statusToSet, setStatusToSet] = useState('price_confirmed');
  const [adminNotes, setAdminNotes] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await getAdminOrders({
        search: search.trim() || undefined,
        status: selectedStatus || undefined,
      });
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [selectedStatus]);

  useEffect(() => {
    if (initialOrderId) {
      openOrderModal(initialOrderId);
    }
  }, [initialOrderId]);

  const openOrderModal = async (id: string) => {
    setModalLoading(true);
    setIsModalOpen(true);
    setSaveSuccess(false);
    try {
      const order = await getAdminOrder(id);
      setSelectedOrder(order);
      setStatusToSet(order.status);
      setAdminNotes(order.admin_notes || '');

      // Initialize item price updates
      const initialMap: Record<string, any> = {};
      order.items.forEach((item) => {
        initialMap[item.id] = {
          final_unit_price: Number(item.final_unit_price || item.unit_price_snapshot),
          quantity_adjusted: Number(item.quantity_adjusted || item.quantity),
          adjustment_reason: item.adjustment_reason || '',
        };
      });
      setItemUpdates(initialMap);
      setCustomFinalAmount(order.final_confirmed_amount || '');
    } catch (err) {
      console.error(err);
    } finally {
      setModalLoading(false);
    }
  };

  const handleItemUpdateChange = (itemId: string, field: string, val: any) => {
    setItemUpdates((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        [field]: val,
      },
    }));
  };

  const handleSavePriceConfirmation = async () => {
    if (!selectedOrder) return;
    setModalLoading(true);
    try {
      const payloadItems = Object.keys(itemUpdates).map((itemId) => ({
        id: itemId,
        final_unit_price: Number(itemUpdates[itemId].final_unit_price),
        quantity_adjusted: Number(itemUpdates[itemId].quantity_adjusted),
        adjustment_reason: itemUpdates[itemId].adjustment_reason,
      }));

      const updated = await confirmOrderPrice(selectedOrder.id, {
        status: statusToSet,
        whatsapp_status: 'confirmed_via_whatsapp',
        final_confirmed_amount: customFinalAmount ? Number(customFinalAmount) : undefined,
        admin_notes: adminNotes,
        items: payloadItems,
      });

      setSelectedOrder(updated);
      setSaveSuccess(true);
      fetchOrders();
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (err: any) {
      alert(err.message || 'Failed to update order');
    } finally {
      setModalLoading(false);
    }
  };

  const handleQuickStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await updateOrderStatus(orderId, { status: newStatus });
      fetchOrders();
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_confirmation':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'price_confirmed':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'confirmed':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'processing':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'out_for_delivery':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'cancelled':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Order Request Management
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Review incoming requests, verify scale weights, confirm prices with customers on WhatsApp
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={getExportOrdersCsvUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchOrders()}
            placeholder="Search by Order ID, customer name, phone, or address..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0f4c81] text-slate-800"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <button
            onClick={fetchOrders}
            className="px-4 py-2 bg-[#0f4c81] hover:bg-[#0b3c65] text-white text-xs font-bold rounded-xl transition-colors"
          >
            Filter
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-100">
              <tr>
                <th className="px-5 py-3">Order Ref</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Customer Details</th>
                <th className="px-5 py-3">Area & Slot</th>
                <th className="px-5 py-3">Items</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Indicative Total</th>
                <th className="px-5 py-3">Confirmed Total</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center py-10 text-slate-400 font-semibold">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-slate-400">
                    No orders matching criteria
                  </td>
                </tr>
              ) : (
                orders.map((o) => {
                  const cleanPhone = o.customer_phone.replace(/\D/g, '');
                  return (
                    <tr key={o.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-mono font-bold text-[#0f4c81]">
                        {o.order_reference}
                      </td>
                      <td className="px-5 py-3.5 text-slate-400 whitespace-nowrap">
                        {new Date(o.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-bold text-slate-900 block">{o.customer_name}</span>
                        <span className="text-[10px] text-slate-400">{o.customer_phone}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-slate-800 block">{o.delivery_area}</span>
                        <span className="text-[10px] text-slate-400">{o.preferred_delivery_slot}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-bold text-slate-800">{o.items.length} items</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(o.status)}`}>
                          {o.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-bold">
                        ≈ ৳ {Number(o.indicative_subtotal).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 font-black text-emerald-700">
                        {o.final_confirmed_amount ? `৳ ${Number(o.final_confirmed_amount).toLocaleString()}` : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Direct WhatsApp link */}
                          <a
                            href={`https://wa.me/${cleanPhone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Chat with Customer on WhatsApp"
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>

                          <button
                            onClick={() => openOrderModal(o.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#0f4c81] hover:bg-[#0b3c65] text-white font-bold text-xs transition-colors"
                          >
                            Verify & Confirm
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail & Final Price Confirmation Modal */}
      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 my-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <span className="text-[11px] font-mono font-bold text-slate-400">ORDER CONFIRMATION</span>
                <h2 className="text-xl font-black text-[#0f4c81] font-mono">
                  {selectedOrder.order_reference}
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {saveSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Price & Weight confirmation saved successfully!</span>
              </div>
            )}

            {/* Customer & Address Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[10px]">Customer</span>
                <span className="font-extrabold text-sm text-slate-900 block">{selectedOrder.customer_name}</span>
                <span className="text-slate-600 font-mono">{selectedOrder.customer_phone}</span>
                {selectedOrder.customer_email && <span className="text-slate-500 block">{selectedOrder.customer_email}</span>}
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[10px]">Delivery Info</span>
                <span className="font-bold text-slate-800 block">{selectedOrder.delivery_address}</span>
                <span className="text-slate-500 block">Area: {selectedOrder.delivery_area}</span>
                <span className="text-sky-700 font-semibold block mt-0.5">Slot: {selectedOrder.preferred_delivery_slot}</span>
              </div>
            </div>

            {selectedOrder.customer_notes && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
                <strong>Customer Notes: </strong> {selectedOrder.customer_notes}
              </div>
            )}

            {/* Scale Weighing & Price Adjustment Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-[#0f4c81]" />
                  <span>Verify Catch Scale Weight & Final Unit Price</span>
                </h4>
                <span className="text-[11px] text-slate-500">
                  Update after morning catch weighing
                </span>
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {selectedOrder.items.map((item) => {
                  const state = itemUpdates[item.id] || {
                    final_unit_price: Number(item.unit_price_snapshot),
                    quantity_adjusted: Number(item.quantity),
                    adjustment_reason: '',
                  };
                  const computedItemTotal = state.final_unit_price * state.quantity_adjusted;

                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-extrabold text-xs text-slate-900">{item.product_name_snapshot}</span>
                          <span className="text-[11px] text-slate-400 ml-2">
                            Requested: {item.quantity} {item.unit_snapshot} • Cut: {item.cutting_instruction}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-slate-500">
                          Indicative: ৳ {Number(item.indicative_total).toLocaleString()}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-[10px] font-bold uppercase text-slate-500 block mb-0.5">
                            Exact Scale Weight ({item.unit_snapshot})
                          </label>
                          <input
                            type="number"
                            step="0.05"
                            value={state.quantity_adjusted}
                            onChange={(e) => handleItemUpdateChange(item.id, 'quantity_adjusted', parseFloat(e.target.value) || 0)}
                            className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-[#0f4c81]"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold uppercase text-slate-500 block mb-0.5">
                            Confirmed Rate / {item.unit_snapshot}
                          </label>
                          <input
                            type="number"
                            step="1"
                            value={state.final_unit_price}
                            onChange={(e) => handleItemUpdateChange(item.id, 'final_unit_price', parseFloat(e.target.value) || 0)}
                            className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-[#0f4c81]"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold uppercase text-slate-500 block mb-0.5">
                            Weight / Catch Reason
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Exact Ilish was 1.15kg"
                            value={state.adjustment_reason}
                            onChange={(e) => handleItemUpdateChange(item.id, 'adjustment_reason', e.target.value)}
                            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-[#0f4c81]"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end text-xs font-extrabold text-emerald-700">
                        Final Item Amount: ৳ {computedItemTotal.toLocaleString()}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Status and Notes Updating */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-xs font-bold uppercase text-slate-600 block mb-1">
                  Update Order Status
                </label>
                <select
                  value={statusToSet}
                  onChange={(e) => setStatusToSet(e.target.value)}
                  className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#0f4c81] text-slate-800"
                >
                  {STATUS_OPTIONS.filter((s) => s.value).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-slate-600 block mb-1">
                  Custom Grand Total Override (Optional)
                </label>
                <input
                  type="number"
                  placeholder="Auto-calculated from items if empty"
                  value={customFinalAmount}
                  onChange={(e) => setCustomFinalAmount(e.target.value)}
                  className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#0f4c81]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-slate-600 block mb-1">
                Internal Staff Notes
              </label>
              <textarea
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="e.g. Customer confirmed via WhatsApp call at 9:15 AM. Special cutting requested."
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-[#0f4c81]"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200">
              <a
                href={`https://wa.me/${selectedOrder.customer_phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                  `Hello ${selectedOrder.customer_name}! This is Fish Dock confirming your order #${selectedOrder.order_reference}. We weighed your fish fresh from this morning's landing.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Chat on WhatsApp</span>
              </a>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={modalLoading}
                  onClick={handleSavePriceConfirmation}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#0f4c81] hover:bg-[#0b3c65] text-white text-xs font-bold shadow-md transition-all"
                >
                  {modalLoading ? 'Saving...' : 'Save & Confirm Order'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-xs text-slate-400">Loading order management...</div>}>
      <OrdersContent />
    </Suspense>
  );
}

