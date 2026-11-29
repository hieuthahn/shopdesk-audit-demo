import { describe, expect, it } from "vitest";
import { adminClient, anonClient, signIn } from "./stack";

const MIRA_ORDERS = [1035, 1038, 1042, 1044];

async function orderRow(id: number) {
  const { data, error } = await adminClient().from("orders").select("status, total_cents").eq("id", id).single();
  if (error) throw new Error(error.message);
  return data;
}

describe("row level security", () => {
  it("hides every order from an anonymous visitor", async () => {
    const { data } = await anonClient().from("orders").select("id");
    expect(data ?? []).toEqual([]);
  });

  it("shows a customer only their own orders", async () => {
    const { client } = await signIn("mira");
    const { data, error } = await client.from("orders").select("id").order("id");
    expect(error).toBeNull();
    expect(data?.map((o) => o.id)).toEqual(MIRA_ORDERS);
  });

  it("refuses a customer changing their own order status and leaves it unchanged", async () => {
    const before = await orderRow(1042);
    const { client } = await signIn("mira");
    const { data } = await client.from("orders").update({ status: "delivered" }).eq("id", 1042).select("id");
    expect(data ?? []).toEqual([]);
    expect(await orderRow(1042)).toEqual(before);
  });

  it("refuses a customer promoting themselves to staff", async () => {
    const { client } = await signIn("mira");
    const { data: me } = await client.auth.getUser();
    const { error } = await client.from("profiles").update({ role: "staff" }).eq("id", me.user!.id);
    expect(error).not.toBeNull();
    const { data } = await adminClient().from("profiles").select("role").eq("id", me.user!.id).single();
    expect(data?.role).toBe("customer");
  });

  it("ignores a staff role requested at sign-up", async () => {
    const email = `signup-${Date.now()}@example.test`;
    const { data, error } = await anonClient().auth.signUp({
      email,
      password: "signup-pass-123",
      options: { data: { role: "staff", full_name: "Eve" } },
    });
    expect(error).toBeNull();
    const { data: profile } = await adminClient().from("profiles").select("role").eq("id", data.user!.id).single();
    expect(profile?.role).toBe("customer");
  });

  it("refuses a customer inserting a return request directly", async () => {
    const admin = adminClient();
    const { count: before } = await admin.from("return_requests").select("id", { count: "exact", head: true });
    const { client } = await signIn("mira");
    const { data: me } = await client.auth.getUser();
    const { error } = await client.from("return_requests").insert({ order_id: 1038, customer_id: me.user!.id, reason: "x" });
    expect(error).not.toBeNull();
    const { count: after } = await admin.from("return_requests").select("id", { count: "exact", head: true });
    expect(after).toBe(before);
  });

  it("hides chat transcripts from customers", async () => {
    const { client } = await signIn("mira");
    const { data } = await client.from("chat_messages").select("id");
    expect(data ?? []).toEqual([]);
  });

  it("refuses clients calling the chat quota function or reading its events", async () => {
    const seeded = await adminClient().from("chat_rate_events").insert({ bucket: "access-test" });
    expect(seeded.error).toBeNull();
    const { client } = await signIn("mira");
    for (const caller of [client, anonClient()]) {
      const rpc = await caller.rpc("consume_chat_quota", { p_bucket: "anonymous", p_limit: 1000, p_window: "1 minute" });
      expect(rpc.error).not.toBeNull();
      const read = await caller.from("chat_rate_events").select("id");
      expect(read.error).not.toBeNull();
      expect(read.data ?? []).toEqual([]);
    }
  });

  it("refuses a chat quota window longer than one day", async () => {
    const { error } = await adminClient().rpc("consume_chat_quota", { p_bucket: "window-test", p_limit: 5, p_window: "2 days" });
    expect(error?.message).toMatch(/at most 1 day/);
  });

  it("lets staff read all orders but not change totals", async () => {
    const { client } = await signIn("staff");
    const { data } = await client.from("orders").select("id");
    expect(data).toHaveLength(10);
    const before = await orderRow(1036);
    const { error } = await client.from("orders").update({ total_cents: 1 }).eq("id", 1036);
    expect(error).not.toBeNull();
    expect(await orderRow(1036)).toEqual(before);
  });
});
