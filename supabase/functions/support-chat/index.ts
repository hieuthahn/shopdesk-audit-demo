import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2.119.2";
import { claudeReply } from "./anthropic.ts";
import type { Ctx, FaqEntry, Store } from "./data.ts";
import { mockReply } from "./mock.ts";

const MAX_MESSAGE_CHARS = 1000;
const HISTORY_LIMIT = 12;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CUSTOMER_QUOTA = { limit: 20, window: "10 minutes" };
const ANONYMOUS_QUOTA = { limit: 20, window: "1 minute" };

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "content-type": "application/json" },
  });
}

async function resolveUser(admin: SupabaseClient, request: Request) {
  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!token) return { userId: null, token: null };
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return { userId: null, token: null };
  return { userId: data.user.id, token };
}

async function resolveSession(admin: SupabaseClient, sessionId: string | null, userId: string | null) {
  if (userId && sessionId && UUID.test(sessionId)) {
    const { data } = await admin.from("chat_sessions").select("id, customer_id").eq("id", sessionId).maybeSingle();
    if (data && data.customer_id === userId) return data.id as string;
  }
  const { data, error } = await admin.from("chat_sessions").insert({ customer_id: userId }).select("id").single();
  if (error) throw new Error(`session insert failed: ${error.message}`);
  return data.id as string;
}

/** Anonymous visitors share one bucket, because client IP headers can be spoofed. */
async function consumeQuota(admin: SupabaseClient, userId: string | null): Promise<boolean> {
  const quota = userId ? CUSTOMER_QUOTA : ANONYMOUS_QUOTA;
  const { data, error } = await admin.rpc("consume_chat_quota", {
    p_bucket: userId ? `customer:${userId}` : "anonymous",
    p_limit: quota.limit,
    p_window: quota.window,
  });
  if (error) throw new Error(`quota check failed: ${error.message}`);
  return data === true;
}

async function saveMessage(admin: SupabaseClient, sessionId: string, role: "customer" | "assistant", content: string) {
  const { error } = await admin.from("chat_messages").insert({ session_id: sessionId, role, content });
  if (error) console.error("message insert failed", error.message);
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body: { message?: unknown; session_id?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) return json({ error: "message is required" }, 400);
  if (message.length > MAX_MESSAGE_CHARS) return json({ error: `message is longer than ${MAX_MESSAGE_CHARS} characters` }, 400);
  const requestedSession = typeof body.session_id === "string" ? body.session_id : null;

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ error: "Function is not configured" }, 500);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { userId, token } = await resolveUser(admin, request);
  const userClient = token
    ? createClient(url, anonKey, {
      auth: { persistSession: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    })
    : null;

  if (!(await consumeQuota(admin, userId))) {
    return json({ error: "Too many messages. Please wait a few minutes and try again." }, 429);
  }

  const [storeResult, faqResult] = await Promise.all([
    admin.from("stores").select("name, industry, support_email").limit(1).single(),
    admin.from("faq_entries").select("kind, title, body, keywords"),
  ]);
  if (storeResult.error || faqResult.error) return json({ error: "Store data is unavailable" }, 500);

  const ctx: Ctx = {
    admin,
    userClient,
    userId,
    store: storeResult.data as Store,
    faq: faqResult.data as FaqEntry[],
  };

  const sessionId = await resolveSession(admin, requestedSession, userId);
  const { data: previous } = await admin
    .from("chat_messages")
    .select("role, content")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: false })
    .limit(HISTORY_LIMIT);
  await saveMessage(admin, sessionId, "customer", message);

  const history = [...(previous ?? [])].reverse().map((m) => ({
    role: m.role === "customer" ? "user" as const : "assistant" as const,
    content: m.content as string,
  }));
  const firstUser = history.findIndex((m) => m.role === "user");
  const conversation = [...(firstUser < 0 ? [] : history.slice(firstUser)), { role: "user" as const, content: message }];

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  let result: { reply: string; returnRequestId?: string };
  let mode: "claude" | "mock" = "mock";
  try {
    if (apiKey && userId) {
      result = await claudeReply(ctx, apiKey, conversation);
      mode = "claude";
    } else {
      result = await mockReply(ctx, message);
    }
  } catch (error) {
    console.error("claude reply failed, using mock", error instanceof Error ? error.message : error);
    result = await mockReply(ctx, message);
  }

  await saveMessage(admin, sessionId, "assistant", result.reply);
  return json({ reply: result.reply, session_id: sessionId, mode, return_request_id: result.returnRequestId ?? null });
});
