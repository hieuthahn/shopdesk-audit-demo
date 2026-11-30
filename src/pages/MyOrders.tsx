import { useEffect, useState } from "react";
import { formatDate, formatPrice } from "../lib/format";
import { supabase } from "../lib/supabase";
import type { Order, OrderStatus, ReturnRequest } from "../types";

type OwnOrder = Omit<Order, "customer">;
type OwnReturn = Pick<ReturnRequest, "order_id" | "status">;

const STATUS_TONE: Record<OrderStatus, string> = {
  pending: "",
  processing: "",
  shipped: "",
  delivered: "ok",
  cancelled: "danger",
};

function orderMeta(order: OwnOrder): string {
  const parts = [`Placed ${formatDate(order.created_at)}`];
  if (order.delivered_at) parts.push(`Delivered ${formatDate(order.delivered_at)}`);
  if (order.tracking_number) parts.push(`Tracking ${order.tracking_number}`);
  return parts.join(" · ");
}

export function MyOrders() {
  const [orders, setOrders] = useState<OwnOrder[] | null>(null);
  const [returns, setReturns] = useState<OwnReturn[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void Promise.all([
      supabase
        .from("orders")
        .select(
          "id, status, tracking_number, shipping_address, total_cents, created_at, delivered_at, order_items(id, product_name, quantity, unit_price_cents, product:products(image_url))",
        )
        .order("created_at", { ascending: false }),
      supabase.from("return_requests").select("order_id, status"),
    ]).then(([orderResult, returnResult]) => {
      const failure = orderResult.error ?? returnResult.error;
      if (failure) {
        setError(failure.message);
        return;
      }
      setOrders(orderResult.data as unknown as OwnOrder[]);
      setReturns(returnResult.data as OwnReturn[]);
    });
  }, []);

  return (
    <div className="page page-narrow">
      <h1>My orders</h1>
      <p className="lede">Delivered orders can be returned for 30 days. Ask the support chat to open a return.</p>
      {error && <p className="error">{error}</p>}
      {!orders && !error && <p className="muted">Loading...</p>}
      {orders?.length === 0 && <p className="muted">You have no orders yet.</p>}
      <div className="orders">
        {orders?.map((order) => {
          const returnRequest = returns.find((r) => r.order_id === order.id);
          return (
            <article key={order.id} className="card order">
              <header>
                <div>
                  <h2>Order #{order.id}</h2>
                  <p className="meta">{orderMeta(order)}</p>
                </div>
                <span className={`badge ${STATUS_TONE[order.status]}`}>{order.status}</span>
              </header>
              <ul>
                {order.order_items.map((item) => (
                  <li key={item.id} className="item">
                    {item.product?.image_url ? <img src={item.product.image_url} alt="" width={56} height={56} /> : <span className="thumb" />}
                    <span>
                      {item.product_name} <span className="muted">× {item.quantity}</span>
                    </span>
                    <span className="num">{formatPrice(item.unit_price_cents * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <footer>
                {returnRequest && <span className="badge warn">Return {returnRequest.status}</span>}
                <strong>Total {formatPrice(order.total_cents)}</strong>
              </footer>
            </article>
          );
        })}
      </div>
    </div>
  );
}
