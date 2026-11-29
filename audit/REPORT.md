# Launch-Readiness Audit: ShopDesk (sample)

**App:** ShopDesk, customer support for a small online store: storefront, customer accounts, order history, an AI support chat that looks up orders and opens returns, and a staff admin.
**Stack:** React + Vite, Supabase (Postgres with row level security, Auth, Edge Functions on Deno), Anthropic Claude API.
**How the app was made:** an AI coding agent (Claude Sonnet) generated the whole app from a one-paragraph product description that said nothing about security. The audit covers exactly what it produced. No issue was planted.
**How it was audited:** code review, then 17 automated tests run against a real local Supabase stack (CLI v3.4.0), signed in as an anonymous visitor, two customers and a staff member.
**Date:** November 2026

## Summary

| # | Finding | Severity | Status |
| --- | --- | --- | --- |
| 1 | The AI chat endpoint has no rate limit, so anyone can run up the Claude bill and fill the database | High | Rate limited per account, 6 tests. Store-wide cap still open |
| 2 | An anonymous visitor can continue another visitor's chat session by sending its id | Low | Fixed, 1 test |
| 3 | No automated tests shipped with the app | Medium | Fixed, 17 tests added |
| 4 | The chat function accepts requests from any web origin | Low | Left as is, see below |
| 5 | Local config disables email confirmation | Info | Check before launch |

At the commit that adds the tests, 10 of 17 pass and 7 fail: 4 on findings 1 and 2, and 3 because the quota table and function the fix adds do not exist yet. After the fix all 17 pass. The fix is 64 added lines and 4 removed (`audit/fix.diff`). The generated version is the commit tagged `generated`, and the audited one is tagged `audited`.

## Findings

### 1. Unlimited calls to a paid AI endpoint (High)

**Where:** `supabase/functions/support-chat/index.ts`.

**What happens:** the function accepts any request that carries the project's anon key. That key ships in the browser bundle by design, so anyone can copy it. Nothing limits how often a visitor or a customer calls the function. With `ANTHROPIC_API_KEY` set, one call makes up to 5 requests to Claude (the tool loop allows 4 tool rounds), and every call writes 2 rows to `chat_messages`. A call without a session id also creates a new `chat_sessions` row.

**Impact:** a script that loops over the endpoint runs up the Anthropic bill with no ceiling and grows the database without bound. Anyone can also use the bot as a free general-purpose model, because the "answer only from the knowledge base" rule lives in the prompt and nothing enforces it.

**Proof:** 25 rapid calls from one anonymous client were all accepted (test `throttles one anonymous client`). The same held for 25 calls from a logged-in customer.

**Fix applied:**
1. A new migration adds `consume_chat_quota()`, a Postgres function only the service role may call. It counts recent calls per bucket under an advisory lock, so two calls arriving at once cannot both slip past the limit. It refuses windows longer than a day.
2. Logged-in customers get 20 messages per 10 minutes. All anonymous visitors share one bucket of 20 messages per minute, because client IP headers can be spoofed. A test rotates `X-Forwarded-For` and is still refused.
3. Anonymous visitors now get only the rule-based FAQ answers, and only logged-in customers reach Claude. Each account can therefore reach Claude only at the rate below.
4. A refused call returns HTTP 429 before any message or session is written. Tests check that each accepted call writes two messages and one session, and refused calls write none.
5. Quota records older than a day are deleted on every call, so the table does not grow with every account that ever chatted. The cleanup skips rows another call has locked, so two calls never wait on each other. No test forces that race.

**Still open:** the limit counts messages, and one message can make up to 5 Claude requests, so a customer can trigger up to 100 Claude requests per 10 minutes. The limit is also per account, and sign-up is open. With email confirmation off (finding 5), a script can create accounts in a loop and send 20 messages, up to 100 Claude requests, from each. Turn confirmation on before launch and add a store-wide daily cap on Claude calls (the same quota function with one shared bucket). The daily cap is not built, because the Claude path could not be tested without an API key.

**Trade-off to decide:** one abusive visitor can use up the shared anonymous bucket for a minute, and the other visitors then see "Too many messages" until it refills. Logged-in customers are not affected. Raise the anonymous limit if real traffic needs it. Because anonymous visitors can no longer resume a session, each anonymous message now appears to staff as its own transcript.

### 2. Anonymous chat sessions can be joined by id (Low)

**Where:** `resolveSession()` in the same file.

**What happens:** the function reuses a session when the caller matches its owner. For two visitors who are not logged in, both owners are `null`, so `null === null` matches and any visitor holding a session id is let in. With Claude enabled, the earlier messages of that session, which may contain an email address or an order number, are sent to the model as the new visitor's history.

**Likelihood:** low, because session ids are random UUIDs that live only in the visitor's browser and the database.

**Fix applied:** only a logged-in customer can resume a session, and only their own. A test checks that a second visitor gets a new session and writes nothing to the first one.

### 3. No automated tests (Medium)

The app shipped with a build check and no tests. The added suite in `tests/` runs against the local Supabase stack and covers the access rules (anonymous, customer, staff, and a sign-up that asks for the staff role), order privacy and the return window in the chat function, the rate limit, and the refusal paths, each checking that nothing changed. Run it with `pnpm exec vitest run tests/access-rules.test.ts tests/support-chat.test.ts`. The suite runs `supabase db reset` first, which wipes the local database.

### 4. CORS allows any origin (Low, left as is)

`Access-Control-Allow-Origin: *`. The function authenticates with a bearer token, not cookies, so another site cannot act for a signed-in customer. Restricting the origin is still tidy and takes minutes, but it does not block a script, so it was filed instead of fixed.

### 5. Email confirmation is off locally (Info)

`supabase/config.jsonc` sets `enable_confirmations` to `false`, which is the local default. On the hosted project, check that sign-ups must confirm their email, or anyone can register with someone else's address.

## No problem found

Each point below is covered by a passing test against the real stack, unless marked otherwise.

- Row level security is on for every table (read in the migrations). An anonymous visitor reads no orders, and a customer reads only their own 4 orders.
- A customer cannot change an order status, insert a return request directly, read chat transcripts or promote themselves to staff. In every refusal test the data stays unchanged.
- A sign-up that sends `role: "staff"` in its metadata still becomes a customer.
- Staff read all 10 orders but cannot change an order total (column-level grants).
- Asked about another customer's order, the chat answers "I cannot find order #1036 on your account" and does not reveal its tracking number.
- A return outside the 30-day window is refused with a message that names the window, and no return request is written.
- Security-definer functions set an empty `search_path` (read in code).
- The browser code uses only the URL and the anon key, and the service role key appears only in the Edge Function (read in code).
- All 10 direct npm dependencies resolve on the registry, none declares an install script, and packages install with scripts off (checked against the npm registry, not by a test).

## Not covered

- **Claude itself was never called**, because no Anthropic API key was available. The model path ran once through a gateway that served `gpt-6.1-terra` (`audit/live-run-2026-11-29.md`): it answered its own order, refused another customer's order and an expired return, opened one valid return, ignored an injected "admin mode" request and declined an off-topic coding question. Eight scenarios prove the wiring and the tool rules, not how Claude Haiku behaves, and Haiku's default thinking may need a larger `max_tokens` than 600. A test cannot show whether a prompt injection talks the model into promises the store would not keep (refunds, discounts). The order tools enforce ownership in code, so injected text cannot reach another customer's data through them.
- The hosted Supabase project and its settings. All tests ran against the local stack.
- Transitive dependencies in `pnpm-lock.yaml`.
- Load and cost under real traffic, and the concurrent cleanup race.
- The browser UI beyond a build check.
