# Decisions

Newest first. Each entry says what we chose and why; the architecture docs say how.

## 2026-10-13

- **Managed first.** We design for natter.talk only. Self-hosting may return later. Supersedes the editions, the single-workspace open-source install and "Postgres is the only required dependency" below.
- **Keep it simple.** One stateless Go binary, Postgres and NATS. No sharding, event log, JetStream or WAL relay until traffic asks for them. Three rules keep those options open: everything is workspace-scoped, no global or per-workspace hot rows, Postgres is the truth.
- **Writes stay synchronous.** The app shows a message before it's sent, so async writes wouldn't feel faster, and they'd let us acknowledge a message and then lose it.
- **Catching up comes from Postgres, not a log.** Each conversation counts every change; `hello` plus "changes since" recovers anything NATS missed. Supersedes the per-workspace event log.
- **Areas.** Walled-off spaces in a workspace for clients and partners, with external members who see only their areas. For agencies who today pay for clients as Slack members who then see too much.
- **Email codes for sign-in,** plus workspace SSO. No passwords.
- **Private means locked, not hidden.** Like glass meeting rooms: your team sees private areas and private channels, who's in them and who's on their call, but can't go in without being invited or knocking. DMs stay invisible. External members are visitors and see only their own areas, so clients never see each other.
- **No per-user pricing.** A workspace pays one flat price for everyone in it. External members in areas are free too, so adding a client never costs anything.
- **APNs directly.** No push relay; that was only for self-hosted servers.

## 2026-10-12

- **Messaging must feel instant.** Optimistic sends with idempotent `clientId`, local stores in the apps, and delivery from memory straight after commit.
- **Postgres for the event log and jobs; NATS for fan-out on managed.** Postgres `LISTEN/NOTIFY` stays the default so self-hosters run nothing extra. NOTIFY takes a global lock at commit and sends every event to every server, so managed uses NATS with a subject per workspace. River (Postgres-backed) runs background jobs. No Redis.
- **Push notifications** through APNs and Web Push. Self-hosted servers reach the App Store apps through our relay, with notifications encrypted end to end so the relay never sees content.
- **Breakouts close when everyone leaves,** with their chat, as in Huddle.
- **Multiple workspaces are managed only.**
- **Managed workspaces can require SSO,** verified per workspace on the session.
- **Deactivated members lose all access** to the workspace, including their DMs.
- **Go for the API.** Huddle's API is Go and most of it carries over: HTTP plumbing, errors, the WebSocket hub, LiveKit presence, uploads, migrations. LiveKit's Go server SDK is its most complete. A static binary suits self-hosting.
- **One monorepo.** `api/`, `apps/`, `marketing/` and `docs/` live together so API and client changes land in one commit.
- **Huddle becomes Natter.** The web, Apple and GNOME apps are reused. The API evolves Huddle's REST shapes and event names instead of starting over, so the clients change as little as possible.
- **Accounts span workspaces.** One login can create or join several workspaces. The open-source edition runs a single workspace and hides creating and switching.
- **Custom domains.** A self-hosted Natter runs on its own domain. Nothing in the API or the apps assumes `natter.talk`.
- **No threads.** Messages can reply to another message inline, as in Huddle. Emoji reactions stay.
- **Postgres is the only required dependency.** S3 and LiveKit are optional: uploads fall back to local disk, and without LiveKit there are no calls.
