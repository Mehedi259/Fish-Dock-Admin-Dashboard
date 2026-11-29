'use client';

import React, { useState, useEffect } from 'react';
import { getAdminSettings, updateAdminSettings } from '@/lib/api';
import { SystemSetting } from '@/types';
import { Settings, Save, CheckCircle2, MessageCircle, Truck, DollarSign, Store } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState<SystemSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    WHATSAPP_BUSINESS_NUMBER: '+880 1826-340220',
    STORE_NAME: 'Fish Dock',
    STORE_TAGLINE: 'Fresh River & Sea Fish Direct from Trusted Fishermen to Your Home',
    STORE_PHONE: '+8801712345678',
    STORE_EMAIL: 'care@fishdock.com',
    OFFICE_ADDRESS: 'Ghat #4, Sadarghat & Mirpur-1 Seafood Hub, Dhaka',
    CURRENCY_SYMBOL: '৳',
    DEFAULT_DELIVERY_FEE: '60.00',
    FREE_DELIVERY_THRESHOLD: '2000.00',
    PRICE_DISCLAIMER_TEXT: 'Fish prices fluctuate daily depending on morning river landings, market supply, and catch weight. Final exact price and weight will be confirmed directly with you on WhatsApp before dispatch.',
  });

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const data = await getAdminSettings();
      setSettings(data);
      const map: any = { ...form };
      data.forEach((s) => {
        if (s.key in map) {
          map[s.key] = s.value;
        }
      });
      setForm(map);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (key: string, val: string) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = Object.keys(form).map((key) => ({
        key,
        value: (form as any)[key],
      }));
      await updateAdminSettings(payload);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2500);
      fetchSettings();
    } catch (err: any) {
      alert(err.message || 'Failed to update system settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <span>System & WhatsApp Configurations</span>
          <Settings className="w-6 h-6 text-[#0f4c81]" />
        </h1>
        <p className="text-xs text-slate-500 font-medium">
          Configure centralized WhatsApp hotline, delivery tariffs, and daily price disclaimer notices
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>System settings updated successfully and broadcasted to customer website!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* WhatsApp & Customer Contact */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <MessageCircle className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-sm text-slate-900">
              WhatsApp Integration & Contact Hotline
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Official WhatsApp Business Number *
              </label>
              <input
                type="text"
                required
                value={form.WHATSAPP_BUSINESS_NUMBER}
                onChange={(e) => handleChange('WHATSAPP_BUSINESS_NUMBER', e.target.value)}
                placeholder="+880 1826-340220"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-mono font-bold"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Deep links will redirect customers to this exact WhatsApp account.
              </span>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Customer Support Phone</label>
              <input
                type="text"
                value={form.STORE_PHONE}
                onChange={(e) => handleChange('STORE_PHONE', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Store Profile */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Store className="w-5 h-5 text-[#0f4c81]" />
            <h3 className="font-extrabold text-sm text-slate-900">
              Store Branding & Address
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Store Name</label>
              <input
                type="text"
                value={form.STORE_NAME}
                onChange={(e) => handleChange('STORE_NAME', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Store Support Email</label>
              <input
                type="email"
                value={form.STORE_EMAIL}
                onChange={(e) => handleChange('STORE_EMAIL', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="font-bold text-slate-700 block mb-1">Tagline</label>
            <input
              type="text"
              value={form.STORE_TAGLINE}
              onChange={(e) => handleChange('STORE_TAGLINE', e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900"
            />
          </div>

          <div className="text-xs">
            <label className="font-bold text-slate-700 block mb-1">Hub & Office Address</label>
            <textarea
              rows={2}
              value={form.OFFICE_ADDRESS}
              onChange={(e) => handleChange('OFFICE_ADDRESS', e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900"
            />
          </div>
        </div>

        {/* Tariffs and Pricing Disclaimer */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Truck className="w-5 h-5 text-amber-600" />
            <h3 className="font-extrabold text-sm text-slate-900">
              Delivery Fees & Price Disclaimers
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Currency Symbol</label>
              <input
                type="text"
                value={form.CURRENCY_SYMBOL}
                onChange={(e) => handleChange('CURRENCY_SYMBOL', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Default Delivery Fee (৳)</label>
              <input
                type="number"
                value={form.DEFAULT_DELIVERY_FEE}
                onChange={(e) => handleChange('DEFAULT_DELIVERY_FEE', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Free Delivery Minimum (৳)</label>
              <input
                type="number"
                value={form.FREE_DELIVERY_THRESHOLD}
                onChange={(e) => handleChange('FREE_DELIVERY_THRESHOLD', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-bold"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="font-bold text-slate-700 block mb-1">
              Market Price Fluctuation Disclaimer (Shown in Cart & Product Page)
            </label>
            <textarea
              rows={3}
              value={form.PRICE_DISCLAIMER_TEXT}
              onChange={(e) => handleChange('PRICE_DISCLAIMER_TEXT', e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3.5 rounded-full bg-[#0f4c81] hover:bg-[#0b3c65] text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save System Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

