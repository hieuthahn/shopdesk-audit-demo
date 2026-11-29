import { useEffect, useState } from "react";
import { formatDate, formatPrice } from "../lib/format";
import { supabase } from "../lib/supabase";
import type { Order, ReturnRequest } from "../types";

type OwnOrder = Omit<Order, "customer">;
type OwnReturn = Pick<ReturnRequest, "order_id" | "status">;

export function MyOrders() {
  const [orders, setOrders] = useState<OwnOrder[] | null>(null);
  const [returns, setReturns] = useState<OwnReturn[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void Promise.all([
      supabase
        .from("orders")
        .select(
          "id, status, tracking_number, shipping_address, total_cents, created_at, delivered_at, order_items(id, product_name, quantity, unit_price_cents)",
        )
        .order("created_at", { ascending: false }),
      supabase.from("return_requests").select("order_id, status"),
    ]).then(([orderResult, returnResult]) => {
      const failure = orderResult.error ?? returnResult.error;
      if (failure) {
        setError(failure.message);
        return;
      }
      setOrders(orderResult.data as OwnOrder[]);
      setReturns(returnResult.data as OwnReturn[]);
    });
  }, []);

  return (
    <>
      <h1>My orders</h1>
      {error && <p className="error">{error}</p>}
      {!orders && !error && <p className="muted">Loading...</p>}
      {orders?.length === 0 && <p className="muted">You have no orders yet.</p>}
      {orders?.map((order) => {
        const returnRequest = returns.find((r) => r.order_id === order.id);
        return (
          <article key={order.id} className="card order">
            <header className="row">
              <h2>Order #{order.id}</h2>
              <span className={`badge status-${order.status}`}>{order.status}</span>
            </header>
            <p className="muted">
              Placed {formatDate(order.created_at)}
              {order.tracking_number && <> · Tracking {order.tracking_number}</>}
            </p>
            <ul>
              {order.order_items.map((item) => (
                <li key={item.id}>
                  {item.quantity} x {item.product_name} ({formatPrice(item.unit_price_cents)})
                </li>
              ))}
            </ul>
            <p className="row">
              <strong>Total {formatPrice(order.total_cents)}</strong>
              {returnRequest && <span className="badge">Return {returnRequest.status}</span>}
            </p>
          </article>
        );
      })}
    </>
  );
}
