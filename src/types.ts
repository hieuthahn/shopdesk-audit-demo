export type UserRole = "customer" | "staff";
export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";
export type ReturnStatus = "requested" | "approved" | "rejected" | "refunded";

export const ORDER_STATUSES: OrderStatus[] = ["pending", "processing", "shipped", "delivered", "cancelled"];
export const RETURN_STATUSES: ReturnStatus[] = ["requested", "approved", "rejected", "refunded"];

export type Profile = { id: string; email: string; full_name: string; role: UserRole };

export type Product = {
  id: string;
  name: string;
  description: string;
  price_cents: number;
  image_url: string;
  stock: number;
};

export type OrderItem = {
  id: string;
  product_name: string;
  quantity: number;
  unit_price_cents: number;
  product?: { image_url: string } | null;
};

export type Customer = { full_name: string; email: string } | null;

export type Order = {
  id: number;
  status: OrderStatus;
  tracking_number: string | null;
  shipping_address: string;
  total_cents: number;
  created_at: string;
  delivered_at: string | null;
  order_items: OrderItem[];
  customer: Customer;
};

export type ReturnRequest = {
  id: string;
  order_id: number;
  reason: string;
  status: ReturnStatus;
  staff_note: string | null;
  created_at: string;
  customer: Customer;
};

export type ChatMessage = { role: "customer" | "assistant"; content: string; created_at: string };

export type ChatSession = {
  id: string;
  created_at: string;
  customer: Customer;
  chat_messages: ChatMessage[];
};
