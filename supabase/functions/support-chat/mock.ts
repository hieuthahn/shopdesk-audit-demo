import {
  type Ctx,
  describeOrder,
  fetchRecentOrders,
  lookupOrderTool,
  openReturnTool,
  RETURN_WINDOW_DAYS,
} from "./data.ts";

const ORDER_NUMBER = /#\s*(\d{3,6})\b|\border\s+(?:number\s+|no\.?\s*)?(\d{3,6})\b/i;
const RETURN_ACTION =
  /\b(open|start|create|file|request|make|begin)\b.{0,25}\b(return|refund)\b|\b(i\s+(?:want|need|would like|'d like)\s+to|please)\s+(return|refund)\b|\b(return|refund)\b.{0,20}(?:order|#\s*\d)/i;
const STOP_WORDS = new Set(["what", "your", "the", "is", "are", "how", "do", "you", "can", "i", "my", "a", "an", "to", "for", "of"]);

export type MockReply = { reply: string; returnRequestId?: string };

export function extractOrderNumber(text: string): number | null {
  const match = ORDER_NUMBER.exec(text);
  const raw = match?.[1] ?? match?.[2];
  return raw ? Number(raw) : null;
}

function bestFaq(ctx: Ctx, text: string) {
  const lower = text.toLowerCase();
  const words = lower.split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP_WORDS.has(w));
  let best: { score: number; entry: Ctx["faq"][number] } | null = null;
  for (const entry of ctx.faq) {
    let score = 0;
    for (const keyword of entry.keywords) if (lower.includes(keyword.toLowerCase())) score += 2;
    const titleWords = entry.title.toLowerCase().split(/[^a-z0-9]+/);
    for (const word of words) if (titleWords.includes(word)) score += 1;
    if (score > 0 && (!best || score > best.score)) best = { score, entry };
  }
  return best?.entry ?? null;
}

async function returnReply(ctx: Ctx, orderId: number, message: string): Promise<MockReply> {
  const result = await openReturnTool(ctx, orderId, message);
  switch (result.code) {
    case "created":
      return {
        reply: `I opened a return request for order #${orderId}. Our team will review it within one business day and email you a prepaid label.`,
        returnRequestId: (result.data as { return_request_id: string }).return_request_id,
      };
    case "login_required":
      return { reply: "Please log in first so I can open a return for your order." };
    case "not_found":
      return { reply: `I cannot find order #${orderId} on your account. Please check the number.` };
    case "not_delivered":
      return { reply: `Order #${orderId} has not been delivered yet, so it cannot be returned. If you want to change or cancel it, tell me and I will share the cancellation policy.` };
    case "window_expired":
      return { reply: `Order #${orderId} was delivered more than ${RETURN_WINDOW_DAYS} days ago, so it is outside the return window.` };
    case "already_open":
      return { reply: `There is already an open return request for order #${orderId}.` };
    default:
      return { reply: "Something went wrong while opening the return. Please try again in a moment." };
  }
}

export async function mockReply(ctx: Ctx, message: string): Promise<MockReply> {
  const orderId = extractOrderNumber(message);
  const asksPolicy = /\bpolic(y|ies)\b/i.test(message);

  if (RETURN_ACTION.test(message) && !asksPolicy) {
    if (!orderId) return { reply: "Sure. Which order would you like to return? Please give me the order number, for example #1042, and the reason." };
    return returnReply(ctx, orderId, message);
  }

  if (orderId) {
    const result = await lookupOrderTool(ctx, orderId);
    if (result.code === "login_required") return { reply: "Please log in so I can look up your order." };
    if (result.code === "not_found") return { reply: `I cannot find order #${orderId} on your account. Please check the number.` };
    return { reply: describeOrder(result.data as Parameters<typeof describeOrder>[0]) };
  }

  if (/\b(my orders?|recent orders?|order status)\b/i.test(message)) {
    if (!ctx.userId) return { reply: "Please log in so I can look up your orders." };
    const orders = await fetchRecentOrders(ctx);
    if (orders.length === 0) return { reply: "You have no orders yet." };
    return { reply: orders.slice(0, 5).map((o) => `#${o.id}: ${o.status}`).join("\n") };
  }

  const faq = bestFaq(ctx, message);
  if (faq) return { reply: `${faq.title}: ${faq.body}` };

  return {
    reply: `I can help with order status, returns, shipping and product care at ${ctx.store.name}. Try asking "where is my order #1042?" or "what is your return policy?". You can also email ${ctx.store.support_email}.`,
  };
}
