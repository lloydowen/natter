# From Huddle to Natter

Huddle's apps become Natter's. The aim is to change the clients in a few deliberate steps, not rewrite them.

## What carries over unchanged

- REST for actions and one WebSocket for everything pushed. Clients send `typing` over it, and now `active` too.
- Message, attachment and reaction shapes, apart from authors becoming user IDs.
- Event names: `message`, `message_updated`, `message_deleted`, `typing`, `read`, invites, knocks, mute.
- Uploads: ask the API for an upload ticket, put the file, send its key with the message.
- Calls: LiveKit tokens from the API, and server-side presence, moderation, pinning and moving between devices. Breakouts still close when everyone leaves.
- Media settings in `apps/web/src/lib/livekit.ts`, `apps/apple/…/MediaSettings.swift` and `apps/linux/src/call/mod.rs`.

## What the clients have to change

1. **Sign-in.** Read `GET /api/v1/server` instead of `GET /api/auth/config`, and run the code flow against Natter's `/auth/app` instead of Authentik. The system-browser and Keychain/keyring code stays. See [Auth](auth.md).
2. **Paths.** `/api/rooms/{room}/messages` becomes `/api/v1/workspaces/{ws}/conversations/{id}/messages`, and the same for the rest.
3. **Rooms become conversations.** Huddle's sidebar of rooms becomes channels and DMs, and a call is something a conversation has, not the room itself. The sidebar gains a workspace switcher, and channels grouped by [area](areas.md).
4. **Users by ID.** Look up names and avatars from the `hello` payload and `user_updated` events instead of reading names off each message.
5. **Workspaces.** Every event carries `workspaceId`.
6. **Catching up.** On `hello`, compare each conversation's `seq` with the local copy and fetch the changes.
7. **Local store and optimistic sending.** Keep conversations and messages in SQLite (IndexedDB on the web), and show sent messages straight away with a `clientId`.
8. **Push.** Register the device and send `active` while focused. See [Notifications](notifications.md).

## Moving the data

Autodarts becomes one Natter workspace. A one-off `natter admin import-huddle` command:

- creates the Autodarts workspace with Authentik as its required SSO, and a user for each Authentik subject seen in messages and reactions, so everyone signs in as before;
- turns the Office into a public channel and each open breakout into a breakout;
- copies messages, attachments, reactions and read positions, assigning `seq` in `created_at` order;
- leaves files where they are in S3 and rewrites only the keys if their layout changes.

Huddle keeps running until the import is checked; then huddle.autodarts.dev points at Natter.

## Order of work

1. **Scaffold `api/`.** Port httpx, apperr, config, database and migrations; set up the OpenAPI pipeline, the Taskfile and CI.
2. **Accounts and auth.** Users, workspaces, memberships, invites, sessions, email codes, then workspace SSO.
3. **Messaging.** Conversations and members, messages, reactions, attachments, reads.
4. **Areas.** Areas, external members, visibility.
5. **Realtime.** NATS, the hub, `hello` and catching up.
6. **Calls.** Port presence onto conversations; breakouts.
7. **Move the apps in** under `apps/` and make the client changes above, starting with the web app.
8. **Notifications.** APNs and Web Push.
9. **Import Huddle** and switch over.

Later: incoming webhooks (Slack-compatible payloads, so existing integrations work), outgoing webhooks, bots and scoped tokens, mentions and notifications, search, custom emoji, pins and bookmarks, user groups, slash commands.
