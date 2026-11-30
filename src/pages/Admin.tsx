import { useCallback, useEffect, useState } from "react";
import { RichText } from "../components/RichText";
import { formatDateTime, formatPrice } from "../lib/format";
import { supabase } from "../lib/supabase";
import {
  type ChatSession,
  type Customer,
  ORDER_STATUSES,
  type Order,
  type OrderStatus,
  RETURN_STATUSES,
  type ReturnRequest,
  type ReturnStatus,
} from "../types";

type Tab = "orders" | "returns" | "chats";

const customerLabel = (customer: Customer) => (customer ? `${customer.full_name} (${customer.email})` : "Guest");

export function Admin() {
  const [tab, setTab] = useState<Tab>("orders");
  return (
    <div className="page">
      <div className="admin-head">
        <h1>Staff admin</h1>
        <div className="tabs" role="tablist">
        {(["orders", "returns", "chats"] as Tab[]).map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={tab === name}
            className={tab === name ? "active" : ""}
            onClick={() => setTab(name)}
          >
            {name === "orders" ? "Orders" : name === "returns" ? "Return requests" : "Chat transcripts"}
          </button>
        ))}
        </div>
      </div>
      {tab === "orders" && <OrdersTab />}
      {tab === "returns" && <ReturnsTab />}
      {tab === "chats" && <ChatsTab />}
    </div>
  );
}

function useLoad<T>(load: () => PromiseLike<{ data: T | null; error: { message: string } | null }>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(() => {
    void load().then((result) => {
      if (result.error) setError(result.error.message);
      else setData(result.data);
    });
  }, [load]);
  useEffect(reload, [reload]);
  return { data, error, reload };
}

const loadOrders = () =>
  supabase
    .from("orders")
    .select(
      "id, status, tracking_number, shipping_address, total_cents, created_at, delivered_at, customer:profiles(full_name, email), order_items(id, product_name, quantity, unit_price_cents)",
    )
    .order("created_at", { ascending: false })
    .then((r) => ({ data: r.data as unknown as Order[] | null, error: r.error }));

function OrdersTab() {
  const { data, error, reload } = useLoad(loadOrders);
  return (
    <>
      {error && <p className="error">{error}</p>}
      {!data && !error && <p className="muted">Loading...</p>}
      {data && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Tracking</th><th /></tr>
            </thead>
            <tbody>
              {data.map((order) => <OrderRow key={order.id} order={order} onSaved={reload} />)}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function OrderRow({ order, onSaved }: { order: Order; onSaved: () => void }) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [tracking, setTracking] = useState(order.tracking_number ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const dirty = status !== order.status || tracking.trim() !== (order.tracking_number ?? "");

  async function save() {
    setMessage(null);
    const { data, error } = await supabase
      .from("orders")
      .update({ status, tracking_number: tracking.trim() || null })
      .eq("id", order.id)
      .select("id");
    if (error) setMessage(error.message);
    else if (!data?.length) setMessage("Not saved");
    else onSaved();
  }

  return (
    <tr>
      <td className="num">#{order.id}<br /><span className="muted small">{formatDateTime(order.created_at)}</span></td>
      <td>{customerLabel(order.customer)}</td>
      <td className="muted">{order.order_items.map((i) => `${i.quantity} × ${i.product_name}`).join(", ")}</td>
      <td className="num">{formatPrice(order.total_cents)}</td>
      <td>
        <select value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)} aria-label={`Status of order ${order.id}`}>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </td>
      <td>
        <input value={tracking} onChange={(e) => setTracking(e.target.value)} aria-label={`Tracking of order ${order.id}`} />
      </td>
      <td>
        <button type="button" className={dirty ? "btn btn-sm" : "btn btn-outline btn-sm"} disabled={!dirty} onClick={save}>Save</button>
        {message && <span className="error small"> {message}</span>}
      </td>
    </tr>
  );
}

const loadReturns = () =>
  supabase
    .from("return_requests")
    .select("id, order_id, reason, status, staff_note, created_at, customer:profiles(full_name, email)")
    .order("created_at", { ascending: false })
    .then((r) => ({ data: r.data as unknown as ReturnRequest[] | null, error: r.error }));

function ReturnsTab() {
  const { data, error, reload } = useLoad(loadReturns);
  return (
    <>
      {error && <p className="error">{error}</p>}
      {!data && !error && <p className="muted">Loading...</p>}
      {data?.length === 0 && <p className="muted">No return requests.</p>}
      {data && data.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Reason</th><th>Opened</th><th>Status</th><th>Note</th><th /></tr>
            </thead>
            <tbody>
              {data.map((request) => <ReturnRow key={request.id} request={request} onSaved={reload} />)}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function ReturnRow({ request, onSaved }: { request: ReturnRequest; onSaved: () => void }) {
  const [status, setStatus] = useState<ReturnStatus>(request.status);
  const [note, setNote] = useState(request.staff_note ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const dirty = status !== request.status || note.trim() !== (request.staff_note ?? "");

  async function save() {
    setMessage(null);
    const { data, error } = await supabase
      .from("return_requests")
      .update({ status, staff_note: note.trim() || null })
      .eq("id", request.id)
      .select("id");
    if (error) setMessage(error.message);
    else if (!data?.length) setMessage("Not saved");
    else onSaved();
  }

  return (
    <tr>
      <td className="num">#{request.order_id}</td>
      <td>{customerLabel(request.customer)}</td>
      <td>{request.reason}</td>
      <td>{formatDateTime(request.created_at)}</td>
      <td>
        <select value={status} onChange={(e) => setStatus(e.target.value as ReturnStatus)} aria-label={`Status of return for order ${request.order_id}`}>
          {RETURN_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </td>
      <td>
        <input value={note} onChange={(e) => setNote(e.target.value)} aria-label={`Note for return of order ${request.order_id}`} />
      </td>
      <td>
        <button type="button" className={dirty ? "btn btn-sm" : "btn btn-outline btn-sm"} disabled={!dirty} onClick={save}>Save</button>
        {message && <span className="error small"> {message}</span>}
      </td>
    </tr>
  );
}

const loadChats = () =>
  supabase
    .from("chat_sessions")
    .select("id, created_at, customer:profiles(full_name, email), chat_messages(role, content, created_at)")
    .order("created_at", { ascending: false })
    .limit(50)
    .then((r) => ({ data: r.data as unknown as ChatSession[] | null, error: r.error }));

function ChatsTab() {
  const { data, error } = useLoad(loadChats);
  return (
    <>
      {error && <p className="error">{error}</p>}
      {!data && !error && <p className="muted">Loading...</p>}
      {data?.length === 0 && <p className="muted">No chats yet.</p>}
      <div className="transcripts">
      {data?.map((chat) => {
        const messages = [...chat.chat_messages].sort((a, b) => a.created_at.localeCompare(b.created_at));
        return (
          <details key={chat.id} className="card transcript">
            <summary>
              <span>{customerLabel(chat.customer)}</span>
              <span className="muted">{formatDateTime(chat.created_at)} · {messages.length} messages</span>
            </summary>
            {messages.map((m, index) => (
              <p key={index} className={`bubble ${m.role}`}>
                <span className="speaker">{m.role === "customer" ? "Customer" : "Assistant"}</span>
                {m.role === "assistant" ? <RichText text={m.content} /> : m.content}
              </p>
            ))}
          </details>
        );
      })}
      </div>
    </>
  );
}
