export type CategorySlug =
  | "t-shirts"
  | "socks"
  | "perfume"
  | "cap"
  | "bags"
  | "shoes"
  | "towel";

export interface MediaAsset {
  url: string;
  public_id?: string;
  resource_type?: "image" | "video";
  alt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  image_public_id?: string | null;
  sort_order: number;
  is_active: boolean;
  product_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description?: string;
  price: number;
  compare_at_price?: number | null;
  category_id: string;
  category_slug: string;
  category_name: string;
  images: MediaAsset[];
  video_url?: string | null;
  video_public_id?: string | null;
  sizes: string[];
  colors: string[];
  stock: number;
  sku: string;
  is_new_arrival: boolean;
  is_best_seller?: boolean;
  is_featured: boolean;
  is_active: boolean;
  rating: number;
  reviews_count: number;
  collection_tag?: string | null;
  fabric_care?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface CommunityVideo {
  id: string;
  title: string;
  creator_name: string;
  creator_handle: string;
  caption?: string;
  video_url: string;
  video_public_id?: string | null;
  thumbnail_url: string;
  thumbnail_public_id?: string | null;
  duration: string;
  product_id?: string | null;
  product_name?: string | null;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  cta_label: string;
  cta_href: string;
  image_url: string;
  image_public_id?: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface Announcement {
  id: string;
  text: string;
  is_active: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface OrderItem {
  product_id: string;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  image_url: string;
}

export interface ShippingAddress {
  full_name: string;
  email: string;
  phone: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: ShippingAddress;
  items: OrderItem[];
  subtotal: number;
  shipping_fee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: "razorpay" | "cod";
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface StoreSettings {
  announcements: Announcement[];
  hero_slides: HeroSlide[];
  free_shipping_threshold: number;
  standard_shipping_fee: number;
}

export interface DashboardMetrics {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  lowStockCount: number;
  pendingOrders: number;
  conversionRate: number;
  recentOrders: Order[];
  lowStockProducts: Product[];
}
