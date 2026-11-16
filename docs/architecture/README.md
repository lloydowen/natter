# Architecture overview

Natter is a managed service: we host it, people sign up at natter.talk, and one account can create or join several workspaces. (Self-hosting may come back later; nothing here should make it impossible, but we don't design for it now.)

## Keep it simple

We build the simplest thing that works and scale it when real traffic says so. Three rules keep the later options open, and we hold the code to them from the start:

1. **Everything belongs to a workspace.** Every table except users and sessions has `workspace_id`, and every query includes it. One day this lets us split workspaces across databases.
2. **No row that every write touches.** Counters are per conversation, never per workspace or global.
3. **Postgres is the truth.** NATS only carries news of what Postgres already committed. If NATS loses something, clients recover it from Postgres.

## Deployment

```
           ┌────────────────────────────┐
 web  ───► │ natter (×N, stateless)     │──► Postgres
 apps ───► │  REST /api/v1  WS /api/v1/ws│──► NATS
           │  serves the SPA            │──► S3 (uploads)
           └────────────────────────────┘──► LiveKit (calls)
                                         ──► APNs, Web Push, email
```

One Go binary, run as several identical replicas behind a load balancer. No sticky sessions. Migrations are embedded and run on start, with an advisory lock so replicas don't race (as in Huddle).

## The API

- **REST for actions, one WebSocket for everything pushed.** Clients send `typing` and `active` over the socket; everything else is a REST call. As in Huddle, plus `active` for [notifications](notifications.md).
- **Versioned under `/api/v1`.** Workspace resources sit under `/api/v1/workspaces/{workspace}/…`, so a request names its workspace explicitly.
- **JSON in camelCase, errors as `{"error": "…"}`,** as Huddle does today.
- **Spec-first.** `api/openapi.yaml` describes every endpoint and event. Types for TypeScript, Swift and Rust are generated from it.
- **Cursor pagination** on per-conversation sequence numbers (`?before=<seq>&limit=50`). See [Messaging](messaging.md).

## Code layout

Huddle's layout carries over:

```
api/
  cmd/natter/        `natter serve`, `natter migrate …`, `natter admin …`
  migrations/        goose, embedded
  openapi.yaml
  internal/
    app/             wiring and the route table
    httpx/ apperr/   ported from Huddle
    auth/            sessions, sign-in, SSO, middleware
    workspaces/      workspaces, areas, memberships, invites
    conversations/   channels, DMs, members
    messages/        messages, reactions, attachments, reads
    realtime/        the WebSocket hub and NATS
    notify/          who to notify, APNs, Web Push, devices
    calls/           LiveKit presence and tokens (Huddle's presence/)
    files/           S3 storage
```

Each feature is `handler.go` (decode, call the service) → `service.go` (rules, permissions, events) → `repository.go` (SQL through pgx). Every repository method takes a workspace ID.
