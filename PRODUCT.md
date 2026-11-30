# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, confirmed by the repository owner on 2026-11-30:

- Prospective freelance clients on Upwork, Contra and similar platforms who open the demo from a proposal or profile link. Two kinds: owners of small online shops who want an AI support chat that can answer order questions and open returns, and founders whose app was built with an AI tool (Lovable, Bolt, Cursor, Claude Code) and who need it checked before launch. They spend one or two minutes deciding whether the developer can be trusted with their own app.
- Inside the demo, the fictional shop's customers (browse ceramics, read their orders, ask the support chat) and its staff (review orders, return requests and chat transcripts).

## Product Purpose

ShopDesk is a portfolio piece: a small store with an AI support chat that an AI coding agent generated from a short spec, then a launch-readiness audit of that app with tests and fixes. Success means a client who opens it understands within seconds what was built, what the audit found, and why the developer is worth hiring.

## Positioning

The demo proves its claims instead of stating them: the store runs, the chat calls a real model with two tools that run under the customer's own login, and the audit's findings are backed by tests that fail on the generated code and pass after the fix.

## Operating Context

Visitors arrive from a link in a proposal, profile or the demo video. Most watch the video or skim the case study first and may never run the app. The app runs locally on Supabase seed data; nothing is deployed.

## Capabilities and Constraints

- Store: product grid with stock, sign-up and login, My orders, a support chat widget, and a staff admin with Orders, Return requests and Chat transcripts tabs.
- Chat: answers from the FAQ and policy entries, looks up the customer's own orders, opens a return inside a 30-day window; anonymous visitors get rule-based FAQ answers and share a rate limit.
- Stack: React, Vite, TypeScript, Supabase (Postgres with row-level security, an Edge Function), vitest tests against a local stack.
- Every UI change must keep the existing tests passing and keep the accessible names the tests and the recording script rely on.
- Scope of the 2026-11-30 redesign: the store screens plus a new case study page.

## Brand Commitments

- Store brand: Kilnwood Ceramics, a fictional maker of handmade ceramics. All names, emails, addresses and orders are invented seed data.
- Visual reference chosen by the owner: Soma (https://onepagelove.com/soma), the warm, quiet, serif-led look.

## Evidence on Hand

- Audit report `audit/REPORT.md`, fix diff `audit/fix.diff`, live run notes `audit/live-run-2026-11-29.md`.
- Test results: on the generated code 10 of 17 tests pass and 7 fail (4 on real findings, 3 because the quota table the fix adds does not exist yet); after the fix 17 of 17 pass. The repo now has 22 tests including 5 for chat text rendering.
- Demo video (1080p, 2:24, recorded on the redesigned store): https://youtu.be/WG4HQz3Z4Lg. The first 720p cut, https://youtu.be/mqOxhQBE6sw, stays up. Repo: https://github.com/hieuthahn/shopdesk-audit-demo.
- Absent and never to be invented: real customers, testimonials, client logos, revenue or traffic numbers, a deployed URL. Chat replies in recordings came from gpt-6.1-terra through a local gateway, not from Claude.

## Product Principles

- Show the mechanism working before describing it.
- Every number on screen traces to a test, a file or the seed data.
- The store must feel like a real shop someone would buy from, so the audit story reads as a real launch.
- Label synthetic data as synthetic wherever a visitor could take it for real.
