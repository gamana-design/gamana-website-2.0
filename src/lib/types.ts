export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: string | number;
  image_url: string | null;
  gallery: string[] | null;
  quantity: number;
  sizes: string[] | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
};

export type SiteContent = {
  id: string;
  section: string;
  title: string | null;
  subtitle: string | null;
  body: string | null;
  image_url: string | null;
  updated_at?: string;
};

export type TeamMember = {
  id: string;
  name: string;
  role: string | null;
  bio: string | null;
  photo_url: string | null;
  sort_order: number | null;
  created_at?: string;
};

export type CartItem = {
  slug: string;
  name: string;
  price: number;
  image: string | null;
  size: string | null;
  qty: number;
};

export type CheckoutSession = {
  order_number: string;
  razorpay_order_id: string;
  amount: number;
  currency: string;
  key_id: string;
};

export type OrderStatusResponse = {
  order_number: string;
  status: string;
  payment_status: string;
  amount: number | null;
  currency: string;
  paid_at: string | null;
};
