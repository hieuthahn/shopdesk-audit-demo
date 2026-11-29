# ShopDesk

Customer support for a small online store (the demo store sells handmade ceramics). A storefront, customer accounts, an orders page, an AI support chat widget and a staff admin.

The store name and industry wording live in `src/config.ts`. The same two values also live in the `stores` row in `supabase/seed.sql`, because the Edge Function cannot import from `src/`. Change both together.

## Demo logins

All emails and names are invented.

| Role | Email | Password |
| --- | --- | --- |
| Customer | mira.hale@example.test | demo-pass-123 |
| Customer | tobias.reyes@example.test | demo-pass-123 |
| Customer | priya.vanterpool@example.test | demo-pass-123 |
| Staff | staff@kilnwood.example.test | staff-pass-123 |

Good chat questions for Mira: "where is my order #1042?", "I want to return order #1038, it is too tall", "what is your return policy?". Order #1035 was delivered 45 days ago, so a return for it is refused by the 30-day window.

## Run it

1. The local Supabase stack must be running (API at `http://127.0.0.1:55721`).
2. `pnpm install --ignore-scripts`
3. Copy `env.example` to `.env` and put `ANON_KEY` from `./.tools/supabase status -o env` into `VITE_SUPABASE_ANON_KEY`. Rename `env.example` to `.env.example` if you want the conventional name.
4. `./.tools/supabase db reset` applies `supabase/migrations/` and `supabase/seed.sql`.
5. `./.tools/supabase functions serve` serves the chat function at `http://127.0.0.1:55721/functions/v1/support-chat`. Plain `supabase start` does not mount `supabase/functions/`, so the function returns 404 until this runs.
6. `pnpm dev` opens the app on http://localhost:3000.
7. `pnpm build` type-checks and builds.

## The chat function

`supabase/functions/support-chat/` is a Deno Edge Function.

- With `ANTHROPIC_API_KEY` set it calls the Anthropic Messages API (model `claude-haiku-5-5`) with two tools, `lookup_order` and `open_return_request`, and the FAQ and policy entries in the system prompt. Pass the key with `supabase functions serve --env-file <file>` (see `supabase/functions/env.example`). Never commit a real key. This branch was not exercised, because no key was available.
- Without the key it answers with a rule-based mock built on the same data: order lookup by number, opening a return, and the best matching FAQ or policy entry.
- Request body: `{ "message": string, "session_id"?: string }`. Response: `{ reply, session_id, mode, return_request_id }`.
- Visitors who are not logged in can ask FAQ and policy questions. Order lookups and returns need a logged in customer.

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
- Message length is capped at 1000 characters, history at 12 messages and tool rounds at 4. There is no per-user rate limit.

## Layout

- `src/` React app (pages, chat widget, auth context, `config.ts`)
- `supabase/migrations/` schema, triggers, grants and policies
- `supabase/seed.sql` 1 store, 8 products, 3 customers, 1 staff user, 10 orders (#1035 to #1044), 6 FAQ and policy entries, 1 return request, 1 chat transcript
- `supabase/functions/support-chat/` Edge Function
