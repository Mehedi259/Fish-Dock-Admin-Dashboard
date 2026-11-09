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
  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    // If unauthorized, redirect to login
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
}

// 1. Auth API
export async function loginUser(credentials: { username: string; password: string }): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/auth/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });

  if (!res.ok) {
    let msg = 'Invalid username or password';
    try {
      const err = await res.json();
      if (err.detail) msg = err.detail;
    } catch {}
    throw new Error(msg);
  }

  return res.json();
}

// 2. Analytics Dashboard Overview
export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const res = await authFetch<{ success: boolean; data: DashboardMetrics }>('/analytics/dashboard/');
  return res.data;
}

// 3. Orders Management
export async function getAdminOrders(params?: {
  status?: string;
  whatsapp_status?: string;
  search?: string;
}): Promise<Order[]> {
  const query = new URLSearchParams();
  if (params?.status) query.append('status', params.status);
  if (params?.whatsapp_status) query.append('whatsapp_status', params.whatsapp_status);
  if (params?.search) query.append('search', params.search);

  const qs = query.toString() ? `?${query.toString()}` : '';
  const res = await authFetch<{ success: boolean; data: Order[] }>(`/orders/admin/${qs}`);
  return res.data;
}

export async function getAdminOrder(id: string): Promise<Order> {
  const res = await authFetch<{ success: boolean; data: Order }>(`/orders/admin/${id}/`);
  return res.data;
}

export async function updateOrderStatus(
  id: string,
  data: { status: string; whatsapp_status?: string; admin_notes?: string; notes?: string }
): Promise<Order> {
  const res = await authFetch<{ success: boolean; data: Order }>(`/orders/admin/${id}/status/`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return res.data;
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
  const res = await authFetch<{ success: boolean; data: Order }>(`/orders/admin/${id}/confirm-price/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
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
  const query = new URLSearchParams();
  if (params?.category) query.append('category', params.category);
  if (params?.search) query.append('search', params.search);
  if (params?.sort_by) query.append('sort_by', params.sort_by);

  const qs = query.toString() ? `?${query.toString()}` : '';
  const res = await authFetch<{ results: Product[]; count: number }>(`/products/${qs}`);
  return res.results || [];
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
  const qs = productId ? `?product_id=${productId}` : '';
  const res = await authFetch<{ success: boolean; data: PriceHistory[] }>(`/pricing/history/${qs}`);
  return res.data;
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
  const res = await authFetch<{ success: boolean; message: string; data: any }>(`/pricing/update/${id}/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

// 6. Inventory API
export async function getInventory(params?: { low_stock?: boolean }): Promise<InventoryItem[]> {
  const qs = params?.low_stock ? '?low_stock=true' : '';
  const res = await authFetch<{ success: boolean; data: InventoryItem[] }>(`/inventory/${qs}`);
  return res.data;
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
  const res = await authFetch<{ success: boolean; message: string; data: any }>(`/inventory/adjust/${id}/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

// 7. Categories API
export async function getCategories(): Promise<Category[]> {
  const res = await authFetch<{ success: boolean; data: Category[] }>('/categories/');
  return res.data;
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
  const res = await authFetch<{ success: boolean; data: SystemSetting[] }>('/settings/admin/');
  return res.data;
}

export async function updateAdminSettings(settings: Array<{ key: string; value: string; description?: string }>) {
  return authFetch<{ success: boolean; message: string }>('/settings/admin/', {
    method: 'POST',
    body: JSON.stringify({ settings }),
  });
}

