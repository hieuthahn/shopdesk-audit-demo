import type { SupabaseClient } from "npm:@supabase/supabase-js@2.119.2";

export const RETURN_WINDOW_DAYS = 30;

export type Store = { name: string; industry: string; support_email: string };
export type FaqEntry = { kind: string; title: string; body: string; keywords: string[] };

export type Ctx = {
  admin: SupabaseClient;
  userClient: SupabaseClient | null;
  userId: string | null;
  store: Store;
  faq: FaqEntry[];
};

export type OrderView = {
  id: number;
  status: string;
  tracking_number: string | null;
  total_cents: number;
  created_at: string;
  delivered_at: string | null;
  order_items: { product_name: string; quantity: number; unit_price_cents: number }[];
};

export type ToolResult = { ok: boolean; code: string; data?: unknown };

const ORDER_COLUMNS =
  "id, status, tracking_number, total_cents, created_at, delivered_at, order_items(product_name, quantity, unit_price_cents)";

export async function fetchOrder(ctx: Ctx, orderId: number): Promise<OrderView | null> {
  if (!ctx.userClient || !ctx.userId) return null;
  const { data } = await ctx.userClient
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("id", orderId)
    .eq("customer_id", ctx.userId)
    .maybeSingle();
  return (data as OrderView | null) ?? null;
}

export async function fetchRecentOrders(ctx: Ctx): Promise<OrderView[]> {
  if (!ctx.userClient || !ctx.userId) return [];
  const { data } = await ctx.userClient
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("customer_id", ctx.userId)
    .order("created_at", { ascending: false })
    .limit(10);
  return (data as OrderView[] | null) ?? [];
}

export async function lookupOrderTool(ctx: Ctx, orderId: number): Promise<ToolResult> {
  if (!ctx.userId) return { ok: false, code: "login_required" };
  const order = await fetchOrder(ctx, orderId);
  if (!order) return { ok: false, code: "not_found" };
  return { ok: true, code: "found", data: order };
}

export async function openReturnTool(ctx: Ctx, orderId: number, reason: string): Promise<ToolResult> {
  if (!ctx.userId) return { ok: false, code: "login_required" };
  const order = await fetchOrder(ctx, orderId);
  if (!order) return { ok: false, code: "not_found" };
  if (order.status !== "delivered" || !order.delivered_at) {
    return { ok: false, code: "not_delivered", data: { status: order.status } };
  }
  const ageDays = (Date.now() - new Date(order.delivered_at).getTime()) / 86_400_000;
  if (ageDays > RETURN_WINDOW_DAYS) {
    return { ok: false, code: "window_expired", data: { window_days: RETURN_WINDOW_DAYS } };
  }
  const { data, error } = await ctx.admin
    .from("return_requests")
    .insert({ order_id: orderId, customer_id: ctx.userId, reason: reason.slice(0, 500) })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505") return { ok: false, code: "already_open" };
    console.error("return insert failed", error.message);
    return { ok: false, code: "error" };
  }
  return { ok: true, code: "created", data: { return_request_id: data.id as string, order_id: orderId } };
}

export function formatMoney(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function describeOrder(order: OrderView): string {
  const items = order.order_items.map((i) => `${i.quantity} x ${i.product_name}`).join(", ");
  const parts = [
    `Order #${order.id} is ${order.status}.`,
    `Placed on ${order.created_at.slice(0, 10)}.`,
    `Items: ${items}.`,
    `Total: ${formatMoney(order.total_cents)}.`,
  ];
  if (order.tracking_number) parts.push(`Tracking number: ${order.tracking_number}.`);
  return parts.join(" ");
}
