# Tech stack

## Server

| | Choice | Why |
|---|---|---|
| Language | Go 1.27 | Huddle's API carries over; LiveKit's best server SDK. |
| HTTP | `net/http` with the standard `ServeMux` | As in Huddle. |
| WebSocket | `github.com/coder/websocket` | As in Huddle. |
| Database | Postgres 18 | The source of truth for everything. |
| Driver | `pgx` v5 | As in Huddle. |
| Queries | `sqlc` | Type-checked Go generated from plain SQL. |
| Migrations | `goose`, embedded | As in Huddle. |
| Messaging between replicas | NATS (core pub/sub only) | Tells every replica about a change so it can update its sockets. |
| Background jobs | River | Postgres-backed. Jobs are enqueued in the same transaction as the change, so a committed message always gets its notifications. Also runs delayed jobs (closing an empty breakout) and sweepers. |
| Calls | LiveKit | As in Huddle. |
| Files | S3-compatible storage | Presigned uploads straight from the apps, as in Huddle. |
| Push | APNs over HTTP/2, Web Push | See [Notifications](notifications.md). |
| API contract | OpenAPI 3.1 in `api/openapi.yaml`, `oapi-codegen` | Requests, responses and WebSocket events. |
| Observability | `log/slog`, OpenTelemetry, Prometheus | |

Two pieces of infrastructure: Postgres and NATS. No Redis, no Kafka, no JetStream.

## Clients

| App | Stack | Generated API types |
|---|---|---|
| Web | React, Vite, shadcn on Base UI (from Huddle) | `openapi-typescript` and `openapi-fetch` |
| Apple | SwiftUI (from Huddle) | `swift-openapi-generator` |
| GNOME | Rust, GTK 4, libadwaita (from Huddle) | `progenitor` |

## Running it

Kubernetes through the existing gitops setup: the `natter` deployment, managed Postgres, a small NATS cluster, LiveKit, S3.

## When we need to scale

Not now. When it's needed, in roughly this order:

1. **Bigger Postgres and PgBouncer.** One primary handles thousands of short writes a second; chat traffic is far below that for a long time.
2. **Read replicas** for history and search.
3. **Separate socket servers** from REST servers, so deploys don't drop every connection. Same binary, a flag.
4. **Partition `messages` by time** when the table gets unwieldy.
5. **Split workspaces across several Postgres clusters.** Possible because of the rules in the [overview](README.md): every query is workspace-scoped and nothing is global.
