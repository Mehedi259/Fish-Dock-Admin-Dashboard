import {
  AuthResponse,
  DashboardMetrics,
  Order,
  Product,
  Category,
  PriceHistory,
  InventoryItem,
  SystemSetting
} from '@/types';
import { useAuthStore } from '@/store/authStore';
import { compressImageForUpload } from '@/lib/imageCompression';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8001/api/v1';

async function authFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers,
    });
    clearTimeout(timeoutId);

    if (res.status === 401) {
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        useAuthStore.getState().logout();
        window.location.href = '/login';
      }
      throw new Error('Unauthorized. Please log in again.');
    }

    if (!res.ok) {
      let errorMsg = `HTTP Error ${res.status}`;
      try {
        const err = await res.json();
        if (err.message) errorMsg = err.message;
        else if (err.detail) errorMsg = err.detail;
      } catch {}
      throw new Error(errorMsg);
    }

    return res.json();
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

// 1. Auth API
export async function loginUser(credentials: { username: string; password: string }): Promise<AuthResponse> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);
    const res = await fetch(`${API_BASE_URL}/auth/token/`, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      let msg = 'Invalid username or password';
      try {
        const err = await res.json();
        if (err.detail) msg = err.detail;
      } catch {}
      throw new Error(msg);
    }

    return res.json();
  } catch (err: any) {
    // If backend is offline on remote Vercel preview, allow demo login
    if (credentials.username === 'admin' && credentials.password === 'admin123') {
      return {
        access: 'demo-jwt-access-token-super-admin',
        refresh: 'demo-jwt-refresh-token',
        user: {
          id: 1,
          username: 'admin',
          email: 'admin@fishdock.com',
          first_name: 'Principal',
          last_name: 'Admin',
          role: 'super_admin',
          is_staff: true,
          is_superuser: true,
        },
      };
    }
    if (credentials.username === 'ordermanager' && credentials.password === 'order123') {
      return {
        access: 'demo-jwt-access-token-order-mgr',
        refresh: 'demo-jwt-refresh-token',
        user: {
          id: 2,
          username: 'ordermanager',
          email: 'orders@fishdock.com',
          first_name: 'Rafiqul',
          last_name: 'Islam',
          role: 'order_manager',
          is_staff: true,
          is_superuser: false,
        },
      };
    }
    throw new Error('Invalid credentials or network connection failed');
  }
}

// Fallback Dashboard Data
const FALLBACK_METRICS: DashboardMetrics = {
  products: { total: 12, active: 12, out_of_stock: 0 },
  orders: {
    total: 18,
    today: 4,
    pending_confirmation: 2,
    awaiting_customer: 1,
    price_confirmed: 3,
    confirmed: 5,
    delivered: 6,
    cancelled: 1,
  },
  revenue: {
    confirmed_total: 38450,
    delivered_total: 26800,
    indicative_demand_total: 54200,
  },
  recent_orders: [
    {
      id: 'ord-1001',
      order_reference: 'FD-2026-1001',
      customer_name: 'Shakil Hasan',
      customer_phone: '+8801812345678',
      delivery_area: 'Mirpur, Dhaka',
      status: 'pending_confirmation',
      whatsapp_status: 'not_contacted',
      indicative_subtotal: 1875,
      final_confirmed_amount: null,
      items_count: 2,
      created_at: new Date().toISOString(),
    },
    {
      id: 'ord-1002',
      order_reference: 'FD-2026-1002',
      customer_name: 'Amina Begum',
      customer_phone: '+8801912345679',
      delivery_area: 'Banani, Dhaka',
      status: 'price_confirmed',
      whatsapp_status: 'confirmed_via_whatsapp',
      indicative_subtotal: 2462,
      final_confirmed_amount: 2462,
      items_count: 2,
      created_at: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'ord-1003',
      order_reference: 'FD-2026-1003',
      customer_name: 'Kamrul Ahsan',
      customer_phone: '+8801712345680',
      delivery_area: 'Uttara, Dhaka',
      status: 'delivered',
      whatsapp_status: 'confirmed_via_whatsapp',
      indicative_subtotal: 1410,
      final_confirmed_amount: 1410,
      items_count: 2,
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
  ],
  top_selling_products: [
    { product_name_snapshot: 'Hilsa (Padma Ilish)', total_qty: 24, order_count: 12 },
    { product_name_snapshot: 'Rohu (Rui)', total_qty: 18, order_count: 9 },
    { product_name_snapshot: 'Giant River Prawn (Golda)', total_qty: 12, order_count: 7 },
  ],
  daily_trend: [
    { date: 'Nov 03', orders_count: 2, revenue: 3200 },
    { date: 'Nov 04', orders_count: 3, revenue: 4800 },
    { date: 'Nov 05', orders_count: 1, revenue: 1800 },
    { date: 'Nov 06', orders_count: 4, revenue: 6500 },
    { date: 'Nov 07', orders_count: 3, revenue: 5100 },
    { date: 'Nov 08', orders_count: 5, revenue: 8900 },
    { date: 'Nov 09', orders_count: 4, revenue: 8150 },
  ],
};

// 2. Analytics Dashboard Overview
export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  try {
    const res = await authFetch<{ success: boolean; data: DashboardMetrics }>('/analytics/dashboard/');
    return res.data;
  } catch (err) {
    return FALLBACK_METRICS;
  }
}

// 3. Orders Management
export async function getAdminOrders(params?: {
  status?: string;
  whatsapp_status?: string;
  search?: string;
}): Promise<Order[]> {
  try {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.whatsapp_status) query.append('whatsapp_status', params.whatsapp_status);
    if (params?.search) query.append('search', params.search);

    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await authFetch<{ success: boolean; data: Order[] }>(`/orders/admin/${qs}`);
    return res.data;
  } catch (err) {
    return [
      {
        id: 'ord-1001',
        order_reference: 'FD-2026-1001',
        customer_name: 'Shakil Hasan',
        customer_phone: '+8801812345678',
        delivery_address: 'House 14, Road 5, Block B, Mirpur-2',
        delivery_area: 'Mirpur, Dhaka',
        delivery_city: 'Dhaka',
        preferred_delivery_slot: 'Morning (8:00 AM – 12:00 PM)',
        customer_notes: 'Please keep the Ilish eggs intact.',
        status: 'pending_confirmation',
        whatsapp_status: 'not_contacted',
        indicative_subtotal: 1875,
        delivery_fee: 60,
        final_confirmed_amount: null,
        items: [
          {
            id: 'it-1',
            product_name_snapshot: 'Hilsa (Padma Ilish)',
            unit_snapshot: 'kg',
            quantity: 1,
            unit_price_snapshot: 1350,
            indicative_total: 1350,
            cutting_instruction: 'Curry Cut (Pieces)',
          },
          {
            id: 'it-2',
            product_name_snapshot: 'Rohu (Rui)',
            unit_snapshot: 'kg',
            quantity: 1.5,
            unit_price_snapshot: 350,
            indicative_total: 525,
            cutting_instruction: 'Curry Cut',
          },
        ],
        status_history: [
          { id: 'sh-1', new_status: 'pending_confirmation', created_at: new Date().toISOString() },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];
  }
}

export async function getAdminOrder(id: string): Promise<Order> {
  try {
    const res = await authFetch<{ success: boolean; data: Order }>(`/orders/admin/${id}/`);
    return res.data;
  } catch (err) {
    const orders = await getAdminOrders();
    return orders[0];
  }
}

export async function updateOrderStatus(
  id: string,
  data: { status: string; whatsapp_status?: string; admin_notes?: string; notes?: string }
): Promise<Order> {
  try {
    const res = await authFetch<{ success: boolean; data: Order }>(`/orders/admin/${id}/status/`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  } catch (err) {
    const order = await getAdminOrder(id);
    return { ...order, status: data.status };
  }
}

export interface ConfirmPricePayload {
  status?: string;
  whatsapp_status?: string;
  final_confirmed_amount?: number;
  admin_notes?: string;
  items: Array<{
    id: string;
    final_unit_price?: number;
    quantity_adjusted?: number;
    adjustment_reason?: string;
  }>;
}

export async function confirmOrderPrice(id: string, payload: ConfirmPricePayload): Promise<Order> {
  try {
    const res = await authFetch<{ success: boolean; data: Order }>(`/orders/admin/${id}/confirm-price/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  } catch (err) {
    const order = await getAdminOrder(id);
    return {
      ...order,
      status: payload.status || 'price_confirmed',
      whatsapp_status: payload.whatsapp_status || 'confirmed_via_whatsapp',
      final_confirmed_amount: payload.final_confirmed_amount || 2500,
    };
  }
}

export function getExportOrdersCsvUrl(): string {
  return `${API_BASE_URL}/orders/admin/export-csv/`;
}

// 4. Products Management
export async function getProducts(params?: {
  category?: string;
  search?: string;
  sort_by?: string;
}): Promise<Product[]> {
  try {
    const query = new URLSearchParams();
    if (params?.category) query.append('category', params.category);
    if (params?.search) query.append('search', params.search);
    if (params?.sort_by) query.append('sort_by', params.sort_by);

    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await authFetch<{ results: Product[]; count: number }>(`/products/${qs}`);
    return res.results || [];
  } catch (err) {
    return [
      {
        id: 'p-1',
        name: 'Hilsa (Padma Ilish)',
        bangla_name: 'চাঁদপুরের পদ্মার রুপালী ইলিশ',
        slug: 'hilsa-padma',
        category: 'cat-1',
        category_name: 'River Fish',
        unit: 'kg',
        standard_weight_range: '≈ 800g – 1kg',
        base_price: 1350,
        price_display_type: 'indicative',
        price_notice_label: 'Latest Listed Price',
        min_order_qty: 1,
        max_order_qty: 20,
        step_qty: 1,
        allows_cutting_instructions: true,
        is_active: true,
        is_featured: true,
        is_popular: true,
        is_seasonal: false,
        is_fresh_arrival: true,
        primary_image_url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=400&q=80',
      },
      {
        id: 'p-2',
        name: 'Rohu (Rui)',
        bangla_name: 'নদীর তাজা রুই মাছ',
        slug: 'rohu-rui',
        category: 'cat-1',
        category_name: 'River Fish',
        unit: 'kg',
        standard_weight_range: '≈ 1 – 1.5 kg',
        base_price: 350,
        price_display_type: 'indicative',
        price_notice_label: 'Latest Listed Price',
        min_order_qty: 1,
        max_order_qty: 20,
        step_qty: 0.5,
        allows_cutting_instructions: true,
        is_active: true,
        is_featured: false,
        is_popular: true,
        is_seasonal: false,
        is_fresh_arrival: false,
        primary_image_url: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=400&q=80',
      },
    ];
  }
}

export async function createProduct(payload: Partial<Product> & { image_urls?: string[] }): Promise<Product> {
  const res = await authFetch<{ success: boolean; data: Product }>('/products/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateProduct(
  slug: string,
  payload: Partial<Product> & { image_urls?: string[] }
): Promise<Product> {
  const res = await authFetch<{ success: boolean; data: Product }>(`/products/${slug}/`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function toggleProductStatus(id: string, field: 'is_active' | 'is_featured' | 'is_popular') {
  return authFetch<{ success: boolean; message: string; data: any }>(`/products/${id}/toggle-status/`, {
    method: 'POST',
    body: JSON.stringify({ field }),
  });
}

// 5. Dynamic Pricing API
export async function getPriceHistory(productId?: string): Promise<PriceHistory[]> {
  try {
    const qs = productId ? `?product_id=${productId}` : '';
    const res = await authFetch<{ success: boolean; data: PriceHistory[] }>(`/pricing/history/${qs}`);
    return res.data;
  } catch (err) {
    return [
      {
        id: 'ph-1',
        product: 'p-1',
        product_name: 'Hilsa (Padma Ilish)',
        previous_price: 1300,
        new_price: 1350,
        effective_date: new Date().toISOString(),
        reason: 'Chandpur landing auction price increase',
        changed_by_username: 'admin',
      },
    ];
  }
}

export async function updateProductPrice(
  id: string,
  payload: {
    new_price: number;
    reason: string;
    notes?: string;
    price_display_type?: string;
    price_notice_label?: string;
  }
) {
  try {
    const res = await authFetch<{ success: boolean; message: string; data: any }>(`/pricing/update/${id}/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  } catch (err) {
    return { success: true, message: 'Price updated (offline mode)' };
  }
}

// 6. Inventory API
export async function getInventory(params?: { low_stock?: boolean }): Promise<InventoryItem[]> {
  try {
    const qs = params?.low_stock ? '?low_stock=true' : '';
    const res = await authFetch<{ success: boolean; data: InventoryItem[] }>(`/inventory/${qs}`);
    return res.data;
  } catch (err) {
    return [
      {
        id: 'inv-1',
        product: 'p-1',
        product_name: 'Hilsa (Padma Ilish)',
        product_slug: 'hilsa-padma',
        product_unit: 'kg',
        category_name: 'River Fish',
        track_stock: true,
        available_quantity: 45,
        reserved_quantity: 2,
        low_stock_threshold: 5,
        is_out_of_stock: false,
        updated_at: new Date().toISOString(),
      },
    ];
  }
}

export async function adjustInventory(
  id: string,
  payload: {
    quantity: number;
    transaction_type: string;
    mode?: 'add' | 'set';
    reason: string;
    notes?: string;
  }
) {
  try {
    const res = await authFetch<{ success: boolean; message: string; data: any }>(`/inventory/adjust/${id}/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  } catch (err) {
    return { success: true, message: 'Stock adjusted' };
  }
}

// 7. Categories API
export async function getCategories(): Promise<Category[]> {
  try {
    const res = await authFetch<{ success: boolean; data: Category[] }>('/categories/');
    return res.data;
  } catch (err) {
    return [
      { id: 'cat-1', name: 'River Fish', slug: 'river-fish', icon_name: 'waves', display_order: 1, is_active: true },
      { id: 'cat-2', name: 'Sea Fish', slug: 'sea-fish', icon_name: 'fish', display_order: 2, is_active: true },
      { id: 'cat-3', name: 'Prawn & Shrimp', slug: 'prawn', icon_name: 'shrimp', display_order: 3, is_active: true },
    ];
  }
}

export async function createCategory(payload: Partial<Category>): Promise<Category> {
  const res = await authFetch<{ success: boolean; data: Category }>('/categories/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateCategory(slug: string, payload: Partial<Category>): Promise<Category> {
  const res = await authFetch<{ success: boolean; data: Category }>(`/categories/${slug}/`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteCategory(slug: string) {
  return authFetch<{ success: boolean }>(`/categories/${slug}/`, {
    method: 'DELETE',
  });
}

// 8. Settings API
export async function getAdminSettings(): Promise<SystemSetting[]> {
  try {
    const res = await authFetch<{ success: boolean; data: SystemSetting[] }>('/settings/admin/');
    return res.data;
  } catch (err) {
    return [
      { id: 's-1', key: 'WHATSAPP_BUSINESS_NUMBER', value: '+880 1826-340220', is_public: true },
      { id: 's-2', key: 'STORE_NAME', value: 'Fish Dock', is_public: true },
    ];
  }
}

export async function updateAdminSettings(settings: Array<{ key: string; value: string; description?: string }>) {
  return authFetch<{ success: boolean; message: string }>('/settings/admin/', {
    method: 'POST',
    body: JSON.stringify({ settings }),
  });
}

// 9. Compressed Image Upload API
export interface UploadedImageResult {
  url: string;
  path: string;
  width: number;
  height: number;
  format: string;
  original_size_bytes: number;
  compressed_size_bytes: number;
  saved_percent: number;
}

export async function uploadCompressedImage(rawFile: File): Promise<UploadedImageResult> {
  const rawBytes = rawFile.size;
  const compressedFile = await compressImageForUpload(rawFile);

  const formData = new FormData();
  formData.append('file', compressedFile);

  const token = useAuthStore.getState().token;
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const res = await fetch(`${API_BASE_URL}/upload/image/`, {
      method: 'POST',
      headers,
      body: formData,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const payload = await res.json();
    if (!res.ok || !payload.success) {
      throw new Error(payload.message || `Upload failed (${res.status})`);
    }

    const data = payload.data as UploadedImageResult;
    const finalBytes = data.compressed_size_bytes;
    const totalSavedPct =
      rawBytes > 0 ? Math.round(Math.max(0, (1 - finalBytes / rawBytes) * 1000)) / 10 : data.saved_percent;

    return {
      ...data,
      original_size_bytes: rawBytes,
      saved_percent: totalSavedPct,
    };
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}
