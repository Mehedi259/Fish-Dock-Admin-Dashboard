export interface AdminUser {
  id: number | string;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role: string;
  is_staff: boolean;
  is_superuser: boolean;
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: AdminUser;
}

export interface DashboardMetrics {
  products: {
    total: number;
    active: number;
    out_of_stock: number;
  };
  orders: {
    total: number;
    today: number;
    pending_confirmation: number;
    awaiting_customer: number;
    price_confirmed: number;
    confirmed: number;
    delivered: number;
    cancelled: number;
  };
  revenue: {
    confirmed_total: number;
    delivered_total: number;
    indicative_demand_total: number;
  };
  recent_orders: Array<{
    id: string;
    order_reference: string;
    customer_name: string;
    customer_phone: string;
    delivery_area: string;
    status: string;
    whatsapp_status: string;
    indicative_subtotal: number;
    final_confirmed_amount: number | null;
    items_count: number;
    created_at: string;
  }>;
  top_selling_products: Array<{
    product_name_snapshot: string;
    total_qty: number;
    order_count: number;
  }>;
  daily_trend: Array<{
    date: string;
    orders_count: number;
    revenue: number;
  }>;
}

export interface Category {
  id: string;
  name: string;
  bangla_name?: string;
  slug: string;
  description?: string;
  icon_name: string;
  image_url?: string;
  display_order: number;
  is_active: boolean;
  product_count?: number;
}

export interface Product {
  id: string;
  name: string;
  bangla_name?: string;
  slug: string;
  category: string;
  category_name?: string;
  category_slug?: string;
  short_description?: string;
  full_description?: string;
  origin?: string;
  freshness_grade?: string;
  unit: string;
  standard_weight_range?: string;
  base_price: string | number;
  price_display_type: string;
  price_notice_label: string;
  market_price_updated_at?: string;
  min_order_qty: string | number;
  max_order_qty: string | number;
  step_qty: string | number;
  allows_cutting_instructions: boolean;
  is_active: boolean;
  is_featured: boolean;
  is_popular: boolean;
  is_seasonal: boolean;
  is_fresh_arrival: boolean;
  primary_image_url?: string;
  images?: Array<{
    id: string;
    image_url: string;
    alt_text?: string;
    is_primary: boolean;
    display_order: number;
  }>;
  in_stock?: boolean;
  available_stock?: number;
}

export interface PriceHistory {
  id: string;
  product: string;
  product_name: string;
  previous_price: string | number;
  new_price: string | number;
  effective_date: string;
  reason: string;
  changed_by_username: string;
  notes?: string;
}

export interface InventoryItem {
  id: string;
  product: string;
  product_name: string;
  product_slug: string;
  product_unit: string;
  category_name: string;
  track_stock: boolean;
  available_quantity: number | string;
  reserved_quantity: number | string;
  low_stock_threshold: number | string;
  is_out_of_stock: boolean;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  product?: string;
  product_name_snapshot: string;
  unit_snapshot: string;
  standard_weight_range_snapshot?: string;
  quantity: number | string;
  unit_price_snapshot: number | string;
  indicative_total: number | string;
  final_unit_price?: number | string | null;
  final_total?: number | string | null;
  quantity_adjusted?: number | string | null;
  adjustment_reason?: string;
  cutting_instruction: string;
}

export interface OrderStatusHistory {
  id: string;
  previous_status?: string;
  new_status: string;
  changed_by_name?: string;
  notes?: string;
  created_at: string;
}

export interface Order {
  id: string;
  order_reference: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  delivery_address: string;
  delivery_area: string;
  delivery_city: string;
  preferred_delivery_slot: string;
  customer_notes?: string;
  status: string;
  whatsapp_status: string;
  indicative_subtotal: number | string;
  delivery_fee: number | string;
  final_confirmed_amount?: number | string | null;
  admin_notes?: string;
  confirmed_by_name?: string;
  confirmed_at?: string;
  items: OrderItem[];
  status_history: OrderStatusHistory[];
  created_at: string;
  updated_at: string;
}

export interface SystemSetting {
  id: string;
  key: string;
  value: string;
  description?: string;
  is_public: boolean;
}

