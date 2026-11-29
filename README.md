# ShopDesk

Customer support for a small online store (the demo store sells handmade ceramics). A storefront, customer accounts, an orders page, an AI support chat widget and a staff admin.

The store name and industry wording live in `src/config.ts`. The same two values also live in the `stores` row in `supabase/seed.sql`, because the Edge Function cannot import from `src/`. Change both together.

## Demo logins

All emails and names are invented. These passwords exist only in the local seed data.

| Role | Email | Password |
| --- | --- | --- |
| Customer | mira.hale@example.test | demo-pass-123 |
| Customer | tobias.reyes@example.test | demo-pass-123 |
| Customer | priya.vanterpool@example.test | demo-pass-123 |
| Staff | staff@kilnwood.example.test | staff-pass-123 |

Good chat questions for Mira: "where is my order #1042?", "I want to return order #1038, it is too tall", "what is your return policy?". Order #1035 was delivered 45 days ago, so a return for it is refused by the 30-day window.

## Run it

1. Download Supabase CLI v3.4.0 from https://github.com/supabase/cli/releases into `.tools/supabase` (the folder is git-ignored), then run `./.tools/supabase start` so the local stack listens at `http://127.0.0.1:55721`.
2. `pnpm install --ignore-scripts`
3. Copy `.env.example` to `.env` and put `ANON_KEY` from `./.tools/supabase status -o env` into `VITE_SUPABASE_ANON_KEY`.
4. `./.tools/supabase db reset` applies `supabase/migrations/` and `supabase/seed.sql`.
5. The chat function is served at `http://127.0.0.1:55721/functions/v1/support-chat` when the stack was started after `supabase/functions/` existed. If it returns 404, restart the stack or run `./.tools/supabase functions serve`. The edge runtime can keep serving old function code after an edit or a branch switch, so run `docker restart supabase_edge_runtime_shopdesk-audit-demo` before testing a change.
6. `pnpm dev` opens the app on http://localhost:3000.
7. `pnpm build` type-checks and builds.

## The chat function

`supabase/functions/support-chat/` is a Deno Edge Function.

- With `ANTHROPIC_API_KEY` set it calls the Anthropic Messages API (model `claude-haiku-5-5`) with two tools, `lookup_order` and `open_return_request`, and the FAQ and policy entries in the system prompt. `ANTHROPIC_BASE_URL` (default `https://api.anthropic.com`) and `ANTHROPIC_MODEL` (default `claude-haiku-5-5`) point the function at another Messages-compatible endpoint or model. Pass the key with `supabase functions serve --env-file <file>` (see `supabase/functions/.env.example`). Never commit a real key. The model path ran once through a local gateway that served `gpt-6.1-terra` (see `audit/live-run-2026-11-29.md`). Claude itself was not called, because no Anthropic key was available.
- Without the key it answers with a rule-based mock built on the same data: order lookup by number, opening a return, and the best matching FAQ or policy entry.
- Request body: `{ "message": string, "session_id"?: string }`. Response: `{ reply, session_id, mode, return_request_id }`.
- Visitors who are not logged in get rule-based FAQ and policy answers. Claude, order lookups and returns need a logged in customer.

Example call, the same way the widget calls it through `supabase.functions.invoke`:

```sh
curl -X POST http://127.0.0.1:55721/functions/v1/support-chat \
  -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ANON_KEY" \
  -H "content-type: application/json" \
  -d '{"message":"what is your return policy?"}'
```

## Access model

- Staff are marked by `profiles.role = 'staff'`. The signup trigger always writes `customer`, and the client has no UPDATE grant on `profiles`, so a customer cannot promote themselves. Promote staff with SQL.
- Row level security is on for every table. Customers read only their own orders, items and return requests. Staff read everything and may update only `orders.status`, `orders.tracking_number`, `return_requests.status` and `return_requests.staff_note` (column grants).
- Chat transcripts are readable by staff only, and only the Edge Function writes them (service role), so a customer cannot forge assistant messages.
- The function reads the caller from the JWT, never from the request body. It looks up orders with the caller's own token, so row level security applies, and it checks ownership again before opening a return.
- Message length is capped at 1000 characters, history at 12 messages and tool rounds at 4.
- Rate limit: 20 messages per 10 minutes per customer, and 20 per minute shared by all anonymous visitors. Anonymous visitors get rule-based FAQ answers only and cannot resume a session.

## Layout

- `src/` React app (pages, chat widget, auth context, `config.ts`)
- `supabase/migrations/` schema, triggers, grants and policies
- `supabase/seed.sql` 1 store, 8 products, 3 customers, 1 staff user, 10 orders (#1035 to #1044), 6 FAQ and policy entries, 1 return request, 1 chat transcript
- `supabase/functions/support-chat/` Edge Function

## Audit

`audit/REPORT.md` is a launch-readiness audit of this app as the AI agent first generated it. `audit/fix.diff` holds the fixes. Run the tests with `pnpm exec vitest run tests/access-rules.test.ts tests/support-chat.test.ts tests/inline-markdown.test.ts` (it resets the local database first).
