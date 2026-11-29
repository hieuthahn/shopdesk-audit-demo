import { execFileSync } from "node:child_process";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type StackStatus = { API_URL: string; ANON_KEY: string; SERVICE_ROLE_KEY: string };

const status = JSON.parse(
  execFileSync("./.tools/supabase", ["status", "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }),
) as StackStatus;

export const API_URL = status.API_URL;
export const ANON_KEY = status.ANON_KEY;
export const CHAT_URL = `${API_URL}/functions/v1/support-chat`;

export const USERS = {
  mira: { email: "mira.hale@example.test", password: "demo-pass-123" },
  tobias: { email: "tobias.reyes@example.test", password: "demo-pass-123" },
  staff: { email: "staff@kilnwood.example.test", password: "staff-pass-123" },
} as const;

const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

export function anonClient(): SupabaseClient {
  return createClient(API_URL, ANON_KEY, noSession);
}

export function adminClient(): SupabaseClient {
  return createClient(API_URL, status.SERVICE_ROLE_KEY, noSession);
}

export async function signIn(user: keyof typeof USERS): Promise<{ client: SupabaseClient; token: string }> {
  const client = anonClient();
  const { data, error } = await client.auth.signInWithPassword(USERS[user]);
  if (error || !data.session) throw new Error(`sign in failed for ${user}: ${error?.message}`);
  return { client, token: data.session.access_token };
}

export type ChatResult = {
  status: number;
  body: { reply?: string; session_id?: string; error?: string; return_request_id?: string | null };
};

export async function chat(
  message: string,
  options: { token?: string; sessionId?: string; headers?: Record<string, string> } = {},
): Promise<ChatResult> {
  const response = await fetch(CHAT_URL, {
    method: "POST",
    headers: {
      apikey: ANON_KEY,
      authorization: `Bearer ${options.token ?? ANON_KEY}`,
      "content-type": "application/json",
      ...options.headers,
    },
    body: JSON.stringify({ message, session_id: options.sessionId }),
  });
  return { status: response.status, body: await response.json() };
}

export async function countRows(table: "chat_sessions" | "chat_messages"): Promise<number> {
  const { count, error } = await adminClient().from(table).select("id", { count: "exact", head: true });
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function countChatMessages(sessionId?: string): Promise<number> {
  let query = adminClient().from("chat_messages").select("id", { count: "exact", head: true });
  if (sessionId) query = query.eq("session_id", sessionId);
  const { count, error } = await query;
  if (error) throw new Error(error.message);
  return count ?? 0;
}
