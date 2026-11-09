'use client';

import React, { useState, useEffect } from 'react';
import { getAdminOrders } from '@/lib/api';
import { Order } from '@/types';
import { Users, Search, MessageCircle, Phone, MapPin, ShoppingBag } from 'lucide-react';

interface CustomerSummary {
  phone: string;
  name: string;
  email?: string;
  area: string;
  address: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate: string;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true);
      try {
        const orders: Order[] = await getAdminOrders();
        const map: Record<string, CustomerSummary> = {};

        orders.forEach((o) => {
          const key = o.customer_phone.trim();
          const amount = Number(o.final_confirmed_amount || o.indicative_subtotal || 0);

          if (!map[key]) {
            map[key] = {
              phone: key,
              name: o.customer_name,
              email: o.customer_email || undefined,
              area: o.delivery_area,
              address: o.delivery_address,
              ordersCount: 1,
              totalSpent: amount,
              lastOrderDate: o.created_at,
            };
          } else {
            map[key].ordersCount += 1;
            map[key].totalSpent += amount;
            if (new Date(o.created_at) > new Date(map[key].lastOrderDate)) {
              map[key].lastOrderDate = o.created_at;
              map[key].address = o.delivery_address;
              map[key].area = o.delivery_area;
            }
          }
        });

        setCustomers(Object.values(map));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.area.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <span>Customer Profiles & WhatsApp Directory</span>
          <Users className="w-6 h-6 text-[#0f4c81]" />
        </h1>
        <p className="text-xs text-slate-500 font-medium">
          Household customers who ordered fresh fish through the website and WhatsApp channel
        </p>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs max-w-md">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer by name, phone, or area..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0f4c81] text-slate-800"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-100">
              <tr>
                <th className="px-5 py-3">Customer Name</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Delivery Area</th>
                <th className="px-5 py-3">Total Orders</th>
                <th className="px-5 py-3">Total Value</th>
                <th className="px-5 py-3">Last Order</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400 font-semibold">
                    Loading customer directory...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    No customers found
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const cleanPhone = c.phone.replace(/\D/g, '');
                  return (
                    <tr key={c.phone} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-extrabold text-slate-900">{c.name}</td>
                      <td className="px-5 py-3.5 font-mono text-slate-600">{c.phone}</td>
                      <td className="px-5 py-3.5 text-slate-700">{c.area}</td>
                      <td className="px-5 py-3.5 font-bold text-[#0f4c81]">{c.ordersCount} orders</td>
                      <td className="px-5 py-3.5 font-black text-emerald-700">
                        ৳ {c.totalSpent.toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-slate-400 whitespace-nowrap">
                        {new Date(c.lastOrderDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <a
                          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                            `Hello ${c.name}! This is Fish Dock. We have fresh new river & sea fish landings today if you'd like to place an order.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp Chat</span>
                        </a>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

