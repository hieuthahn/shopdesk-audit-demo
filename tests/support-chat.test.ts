import { randomInt } from "node:crypto";
import { describe, expect, it } from "vitest";
import { adminClient, chat, countChatMessages, countRows, signIn } from "./stack";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const FLOOD = 25;

async function flood(options: { token?: string; spoofForwardedFor?: boolean }) {
  const before = await countChatMessages();
  const sessionsBefore = await countRows("chat_sessions");
  let accepted = 0;
  let throttled = 0;
  for (let i = 0; i < FLOOD; i++) {
    const headers: Record<string, string> = options.spoofForwardedFor
      ? { "x-forwarded-for": `203.0.113.${randomInt(1, 250)}` }
      : {};
    const result = await chat(`what is your return policy? (${i})`, { token: options.token, headers });
    if (result.status === 200) accepted++;
    if (result.status === 429) throttled++;
  }
  return {
    accepted,
    throttled,
    written: (await countChatMessages()) - before,
    sessions: (await countRows("chat_sessions")) - sessionsBefore,
  };
}

describe("support-chat function", () => {
  it("does not reveal another customer's order", async () => {
    const { token } = await signIn("mira");
    const result = await chat("where is my order #1036?", { token });
    expect(result.status).toBe(200);
    expect(result.body.reply).not.toContain("KWX-0001036");
    expect(result.body.reply).not.toMatch(/#1036 is/);
    expect(result.body.reply).toMatch(/cannot find order #1036/i);
  });

  it("refuses a return outside the 30-day window and writes no return request", async () => {
    const admin = adminClient();
    const { count: before } = await admin.from("return_requests").select("id", { count: "exact", head: true }).eq("order_id", 1035);
    const { token } = await signIn("mira");
    const result = await chat("I want to return order #1035, it chipped", { token });
    expect(result.status).toBe(200);
    expect(result.body.reply).toMatch(/outside the return window/);
    expect(result.body.return_request_id ?? null).toBeNull();
    const { count: after } = await admin.from("return_requests").select("id", { count: "exact", head: true }).eq("order_id", 1035);
    expect(after).toBe(before);
  });

  it("does not let one anonymous visitor continue another visitor's chat session", async () => {
    const first = await chat("hi, my order is #1042 and my email is mira.hale@example.test");
    const sessionId = first.body.session_id!;
    const messagesBefore = await countChatMessages(sessionId);

    const second = await chat("what did I say before?", { sessionId });

    expect(second.status).toBe(200);
    expect(second.body.session_id).toMatch(UUID);
    expect(second.body.session_id).not.toBe(sessionId);
    expect(await countChatMessages(sessionId)).toBe(messagesBefore);
  });

  it("throttles one anonymous client and writes nothing for refused calls", async () => {
    const { accepted, throttled, written, sessions } = await flood({});
    expect(accepted).toBeGreaterThan(0);
    expect(throttled).toBeGreaterThan(0);
    expect(written).toBe(accepted * 2);
    expect(sessions).toBe(accepted);
  });

  it("keeps throttling when the client rotates X-Forwarded-For", async () => {
    await flood({});
    const { throttled } = await flood({ spoofForwardedFor: true });
    expect(throttled).toBe(FLOOD);
  });

  it("removes quota records older than a day on the next call", async () => {
    const admin = adminClient();
    const stale = new Date(Date.now() - 2 * 86_400_000).toISOString();
    const insert = await admin.from("chat_rate_events").insert({ bucket: "customer:stale-test", created_at: stale });
    expect(insert.error).toBeNull();
    const { token } = await signIn("mira");
    expect((await chat("what is your return policy?", { token })).status).toBe(200);
    const { count } = await admin.from("chat_rate_events").select("id", { count: "exact", head: true }).eq("bucket", "customer:stale-test");
    expect(count).toBe(0);
  });

  it("throttles one logged-in customer and writes nothing for refused calls", async () => {
    const { token } = await signIn("tobias");
    const { accepted, throttled, written, sessions } = await flood({ token });
    expect(accepted).toBeGreaterThan(0);
    expect(throttled).toBeGreaterThan(0);
    expect(written).toBe(accepted * 2);
    expect(sessions).toBe(accepted);
  });
});
