'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  getProducts,
  getCategories,
  createProduct,
  updateProduct,
  toggleProductStatus,
  uploadCompressedImage
} from '@/lib/api';
import { formatFileSize } from '@/lib/imageCompression';
import { Product, Category } from '@/types';
import {
  Plus,
  Search,
  Filter,
  Edit2,
  Check,
  X,
  Fish,
  Sparkles,
  Star,
  Eye,
  AlertCircle,
  Upload,
  Loader2,
  Trash2
} from 'lucide-react';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadSummary, setUploadSummary] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    bangla_name: '',
    slug: '',
    category: '',
    short_description: '',
    full_description: '',
    origin: '',
    freshness_grade: 'Grade A – Morning Catch',
    unit: 'kg',
    standard_weight_range: '≈ 800g – 1kg (per piece)',
    base_price: 500,
    price_display_type: 'indicative',
    price_notice_label: 'Indicative Price (Subject to Daily Market Rates)',
    min_order_qty: 1,
    max_order_qty: 20,
    step_qty: 0.5,
    allows_cutting_instructions: true,
    is_active: true,
    is_featured: false,
    is_popular: false,
    is_seasonal: false,
    is_fresh_arrival: true,
    image_urls: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        getProducts({ search: search.trim() || undefined, category: selectedCategory || undefined }),
        getCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedCategory]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setUploadSummary(null);
    setUploadError(null);
    setFormData({
      name: '',
      bangla_name: '',
      slug: '',
      category: categories[0]?.id || '',
      short_description: '',
      full_description: '',
      origin: 'Padma River, Chandpur',
      freshness_grade: 'Grade A – Morning Landing',
      unit: 'kg',
      standard_weight_range: '≈ 800g – 1kg (per piece)',
      base_price: 600,
      price_display_type: 'indicative',
      price_notice_label: 'Latest Listed Market Price',
      min_order_qty: 1,
      max_order_qty: 20,
      step_qty: 0.5,
      allows_cutting_instructions: true,
      is_active: true,
      is_featured: false,
      is_popular: true,
      is_seasonal: false,
      is_fresh_arrival: true,
      image_urls: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setUploadSummary(null);
    setUploadError(null);
    const existingUrls = p.images?.length
      ? p.images.map((img) => img.image_url).join('\n')
      : p.primary_image_url || '';
    setFormData({
      name: p.name,
      bangla_name: p.bangla_name || '',
      slug: p.slug,
      category: p.category,
      short_description: p.short_description || '',
      full_description: p.full_description || '',
      origin: p.origin || '',
      freshness_grade: p.freshness_grade || 'Grade A',
      unit: p.unit,
      standard_weight_range: p.standard_weight_range || '',
      base_price: Number(p.base_price),
      price_display_type: p.price_display_type,
      price_notice_label: p.price_notice_label,
      min_order_qty: Number(p.min_order_qty),
      max_order_qty: Number(p.max_order_qty),
      step_qty: Number(p.step_qty),
      allows_cutting_instructions: p.allows_cutting_instructions,
      is_active: p.is_active,
      is_featured: p.is_featured,
      is_popular: p.is_popular,
      is_seasonal: p.is_seasonal,
      is_fresh_arrival: p.is_fresh_arrival,
      image_urls: existingUrls,
    });
    setModalOpen(true);
  };

  const parsedImageList = formData.image_urls
    .split('\n')
    .map((u) => u.trim())
    .filter(Boolean);

  const handleImageFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    setUploadError(null);
    setUploadSummary(null);

    let totalOriginal = 0;
    let totalCompressed = 0;
    const uploadedUrls: string[] = [];

    try {
      for (const file of Array.from(files)) {
        const res = await uploadCompressedImage(file);
        uploadedUrls.push(res.url);
        totalOriginal += res.original_size_bytes;
        totalCompressed += res.compressed_size_bytes;
      }

      const merged = [...parsedImageList, ...uploadedUrls].join('\n');
      setFormData((prev) => ({ ...prev, image_urls: merged }));

      const pct = totalOriginal > 0 ? Math.max(0, Math.round((1 - totalCompressed / totalOriginal) * 100)) : 0;
      setUploadSummary(
        `Optimized ${uploadedUrls.length} image(s): ${formatFileSize(totalOriginal)} → ${formatFileSize(totalCompressed)} (${pct}% smaller, WebP)`
      );
    } catch (err: any) {
      setUploadError(err.message || 'Image upload failed');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemoveImageUrl = (indexToRemove: number) => {
    const next = parsedImageList.filter((_, idx) => idx !== indexToRemove).join('\n');
    setFormData((prev) => ({ ...prev, image_urls: next }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        ...formData,
        image_urls: formData.image_urls
          ? formData.image_urls.split('\n').map((u) => u.trim()).filter(Boolean)
          : [],
      };

      if (editingProduct) {
        await updateProduct(editingProduct.slug, payload);
      } else {
        await createProduct(payload);
      }
      setModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to save product');
    }
  };

  const handleToggle = async (productId: string, field: 'is_active' | 'is_featured' | 'is_popular') => {
    try {
      await toggleProductStatus(productId, field);
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, [field]: !p[field] } : p))
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Fish Catalog & Inventory Items
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Manage freshwater and sea fish specifications, indicative rates, and public visibility
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0f4c81] hover:bg-[#0b3c65] text-white text-xs font-bold rounded-full shadow-md transition-all active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add New Fish Catch</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchData()}
            placeholder="Search fish by English or Bengali name, origin..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0f4c81] text-slate-800"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            onClick={fetchData}
            className="px-4 py-2 bg-[#0f4c81] hover:bg-[#0b3c65] text-white text-xs font-bold rounded-xl transition-colors"
          >
            Filter
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-100">
              <tr>
                <th className="px-5 py-3">Fish Catch</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Origin / Grade</th>
                <th className="px-5 py-3">Listed Price</th>
                <th className="px-5 py-3 text-center">Active</th>
                <th className="px-5 py-3 text-center">Featured</th>
                <th className="px-5 py-3 text-center">Popular</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-400 font-semibold">
                    Loading fish products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-400">
                    No products found
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const img = p.primary_image_url || 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=200&q=80';
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                          <Image src={img} alt={p.name} fill className="object-cover" />
                        </div>
                        <div>
                          <span className="font-extrabold text-slate-900 block">{p.name}</span>
                          <span className="text-[11px] text-slate-400 block">{p.bangla_name}</span>
                          <span className="text-[10px] text-slate-500">{p.standard_weight_range}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-700">
                        {p.category_name}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-medium text-slate-800 block">{p.origin || 'Padma River'}</span>
                        <span className="text-[10px] text-emerald-600 block">{p.freshness_grade}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-black text-[#0f4c81] text-sm block">
                          ৳ {Number(p.base_price).toLocaleString()}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">per {p.unit}</span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          onClick={() => handleToggle(p.id, 'is_active')}
                          className={`w-7 h-7 rounded-full inline-flex items-center justify-center transition-colors ${
                            p.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          onClick={() => handleToggle(p.id, 'is_featured')}
                          className={`w-7 h-7 rounded-full inline-flex items-center justify-center transition-colors ${
                            p.is_featured ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          onClick={() => handleToggle(p.id, 'is_popular')}
                          className={`w-7 h-7 rounded-full inline-flex items-center justify-center transition-colors ${
                            p.is_popular ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit</span>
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

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 my-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="text-lg font-black text-[#0f4c81]">
                {editingProduct ? `Edit ${editingProduct.name}` : 'Add New Fresh Fish Product'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fish Name (English) *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setFormData({
                        ...formData,
                        name,
                        slug: formData.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                      });
                    }}
                    placeholder="e.g. Hilsa (Padma Ilish)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Bengali Name</label>
                  <input
                    type="text"
                    value={formData.bangla_name}
                    onChange={(e) => setFormData({ ...formData, bangla_name: e.target.value })}
                    placeholder="e.g. চাঁদপুরের পদ্মার ইলিশ"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-semibold"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Base Price (৳) *</label>
                  <input
                    type="number"
                    step="1"
                    required
                    value={formData.base_price}
                    onChange={(e) => setFormData({ ...formData, base_price: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unit of Measurement</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-semibold"
                  >
                    <option value="kg">Kilogram (kg)</option>
                    <option value="gm">Gram (gm)</option>
                    <option value="piece">Piece (pc)</option>
                    <option value="bundle">Bundle</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Catch Origin</label>
                  <input
                    type="text"
                    value={formData.origin}
                    onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                    placeholder="e.g. Padma River, Chandpur"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Piece Size Spec</label>
                  <input
                    type="text"
                    value={formData.standard_weight_range}
                    onChange={(e) => setFormData({ ...formData, standard_weight_range: e.target.value })}
                    placeholder="e.g. ≈ 800g – 1kg (per piece)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={formData.short_description}
                  onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                  placeholder="Appears on cards and lists..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700">
                    Fish Photos (Auto-Compressed to WebP)
                  </label>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    Max 1200px • ~90% smaller
                  </span>
                </div>

                <label className="flex flex-col items-center justify-center gap-1.5 w-full rounded-xl border-2 border-dashed border-sky-200 bg-sky-50/50 hover:bg-sky-50 hover:border-[#0f4c81] p-4 cursor-pointer transition-colors">
                  {uploadingImages ? (
                    <>
                      <Loader2 className="w-5 h-5 text-[#0f4c81] animate-spin" />
                      <span className="font-bold text-[#0f4c81]">Compressing &amp; Uploading WebP...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5 text-[#0f4c81]" />
                      <span className="font-bold text-slate-700">Click to upload fish photos from phone or PC</span>
                      <span className="text-[11px] text-slate-500">JPG, PNG, HEIC/WebP — multiple files allowed</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingImages}
                    onChange={(e) => {
                      handleImageFilesSelected(e.target.files);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </label>

                {uploadSummary && (
                  <p className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">
                    ✓ {uploadSummary}
                  </p>
                )}

                {uploadError && (
                  <p className="text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-1.5">
                    {uploadError}
                  </p>
                )}

                {parsedImageList.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">
                    {parsedImageList.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-square">
                        <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                        {idx === 0 && (
                          <span className="absolute bottom-1 left-1 bg-[#0f4c81] text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                            Primary
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImageUrl(idx)}
                          className="absolute top-1 right-1 bg-rose-600 hover:bg-rose-700 text-white p-1 rounded-full opacity-90 shadow-xs"
                          title="Remove image"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                    Or paste Image URL(s) directly (one per line)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.image_urls}
                    onChange={(e) => setFormData({ ...formData, image_urls: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-mono text-[11px]"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="rounded text-[#0f4c81]"
                  />
                  <span>Active for Public</span>
                </label>

                <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="rounded text-[#0f4c81]"
                  />
                  <span>Featured Hero</span>
                </label>

                <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_popular}
                    onChange={(e) => setFormData({ ...formData, is_popular: e.target.checked })}
                    className="rounded text-[#0f4c81]"
                  />
                  <span>Popular Catch</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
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
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

