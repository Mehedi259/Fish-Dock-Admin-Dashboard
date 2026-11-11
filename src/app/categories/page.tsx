'use client';

import React, { useState, useEffect } from 'react';
import { getCategories, createCategory, updateCategory, uploadCompressedImage } from '@/lib/api';
import { formatFileSize } from '@/lib/imageCompression';
import { Category } from '@/types';
import {
  FolderTree,
  Plus,
  Edit2,
  Check,
  X,
  Layers,
  Sparkles,
  Upload,
  Loader2
} from 'lucide-react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadNote, setUploadNote] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    bangla_name: '',
    slug: '',
    description: '',
    icon_name: 'waves',
    image_url: '',
    display_order: 1,
    is_active: true,
  });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreate = () => {
    setEditingCategory(null);
    setUploadNote(null);
    setFormData({
      name: '',
      bangla_name: '',
      slug: '',
      description: '',
      icon_name: 'waves',
      image_url: '',
      display_order: categories.length + 1,
      is_active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditingCategory(c);
    setUploadNote(null);
    setFormData({
      name: c.name,
      bangla_name: c.bangla_name || '',
      slug: c.slug,
      description: c.description || '',
      icon_name: c.icon_name || 'waves',
      image_url: c.image_url || '',
      display_order: c.display_order,
      is_active: c.is_active,
    });
    setModalOpen(true);
  };

  const handleCategoryImageUpload = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    setUploadingImage(true);
    setUploadNote(null);
    try {
      const res = await uploadCompressedImage(files[0]);
      setFormData((prev) => ({ ...prev, image_url: res.url }));
      setUploadNote(`${formatFileSize(res.original_size_bytes)} → ${formatFileSize(res.compressed_size_bytes)} (${res.saved_percent}% smaller)`);
    } catch (err: any) {
      alert(err.message || 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await updateCategory(editingCategory.slug, formData);
      } else {
        await createCategory(formData);
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err: any) {
      alert(err.message || 'Failed to save category');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Fish Categories & Navigation</span>
            <FolderTree className="w-6 h-6 text-[#0f4c81]" />
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Manage freshwater, marine, and specialty seafood groups shown on customer website
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0f4c81] hover:bg-[#0b3c65] text-white text-xs font-bold rounded-full shadow-md transition-all"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add New Category</span>
        </button>
      </div>

      {/* Categories Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-100">
              <tr>
                <th className="px-5 py-3">Category Name</th>
                <th className="px-5 py-3">Bengali Title</th>
                <th className="px-5 py-3">Slug</th>
                <th className="px-5 py-3">Icon Key</th>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3 text-center">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400">
                    Loading categories...
                  </td>
                </tr>
              ) : (
                categories.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5 font-extrabold text-slate-900">{c.name}</td>
                    <td className="px-5 py-3.5 text-slate-500">{c.bangla_name || '—'}</td>
                    <td className="px-5 py-3.5 font-mono text-slate-600">{c.slug}</td>
                    <td className="px-5 py-3.5 font-mono text-sky-700 font-bold">{c.icon_name}</td>
                    <td className="px-5 py-3.5 font-bold text-slate-700">{c.display_order}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${c.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                        {c.is_active ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => openEdit(c)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs inline-flex items-center gap-1 transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="text-lg font-black text-[#0f4c81]">
                {editingCategory ? `Edit ${editingCategory.name}` : 'Create Category'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Category Name (English) *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setFormData({
                      ...formData,
                      name,
                      slug: formData.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
                    });
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Bengali Name</label>
                <input
                  type="text"
                  value={formData.bangla_name}
                  onChange={(e) => setFormData({ ...formData, bangla_name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Icon Key</label>
                  <select
                    value={formData.icon_name}
                    onChange={(e) => setFormData({ ...formData, icon_name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-semibold"
                  >
                    <option value="waves">waves (River)</option>
                    <option value="fish">fish (Sea)</option>
                    <option value="shrimp">shrimp (Prawn)</option>
                    <option value="crab">crab (Crab)</option>
                    <option value="sparkles">sparkles (Live)</option>
                    <option value="crown">crown (Premium)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Display Order</label>
                  <input
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Category Photo (Auto-Compressed WebP)</label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0f4c81] font-bold cursor-pointer shrink-0">
                    {uploadingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>{uploadingImage ? 'Compressing...' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingImage}
                      onChange={(e) => {
                        handleCategoryImageUpload(e.target.files);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    placeholder="https://... or upload"
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-2 text-slate-900 font-mono text-[11px]"
                  />
                </div>
                {uploadNote && (
                  <p className="text-[11px] font-bold text-emerald-700">✓ Compressed: {uploadNote}</p>
                )}
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="rounded text-[#0f4c81]"
                  />
                  <span>Visible to Public Customers</span>
                </label>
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
                  className="px-6 py-2.5 rounded-full bg-[#0f4c81] hover:bg-[#0b3c65] text-white font-bold shadow-md transition-all"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

