# Realtime

## Sending a message

```
 sender           natter replica              Postgres     NATS      other replicas    other apps
   │ shows it now      │                          │          │              │               │
   │── POST ──────────►│── one transaction ──────►│          │              │               │
   │                   │   bump conversation seq  │          │              │               │
   │                   │   insert message         │          │              │               │
   │                   │   enqueue notify job     │          │              │               │
   │◄── 201 ───────────│◄── commit ───────────────│          │              │               │
   │                   │── publish ─────────────────────────►│─────────────►│── to sockets ►│
```

1. The app shows the message immediately with a `clientId` it generated, and sends `POST …/messages`.
2. The replica checks the session and membership, then runs one short transaction: take the conversation's next `seq`, insert the message (doing nothing if that `clientId` already exists, so retries are safe), and enqueue a River job for notifications.
3. After commit it replies to the sender and publishes the event to NATS on `ws.<workspace>`.
4. Every replica subscribed to that workspace sends the event to the sockets of the conversation's members.

The write is synchronous: the server only says "sent" once Postgres has it. The app already shows the message before the request leaves, so making the write asynchronous wouldn't make anything feel faster, and it would mean the server could acknowledge a message and then lose it.

Edits, deletes, reactions, reads and channel changes work the same way: transaction, then publish.

## When something is missed

Publishing happens after commit, so if a replica dies in between, NATS never hears about that event. That's fine, because Postgres has it:

- Every change in a conversation (message, edit, delete, reaction) takes the conversation's next `seq`, and each message records the `seq` of its last change. See [Messaging](messaging.md).
- When an app connects or reconnects, `hello` lists each of its conversations with its current `seq`. The app compares with what it has and asks for `GET …/conversations/{id}/changes?after=<seq>` where they differ.
- A client that sees a `seq` jump in a live event fetches the gap the same way.

There's no event log table and no replay. `hello` plus "changes since" is the whole recovery story.

## The socket

One WebSocket per device at `/api/v1/ws`, covering all of the user's workspaces so the apps can show unread counts everywhere.

- **On connect:** `hello` for each workspace: who you are, the conversations and people you can see (locked ones marked as such), unread counts, calls in progress.
- **Two audiences:** messages, reactions and reads go to a conversation's members. Room changes (renamed, members joined) and call presence go to everyone who can see the conversation, including those who see it locked. See [Areas](areas.md#how-its-enforced).
- **Routing:** each replica keeps, in memory, which of its sockets are in which workspace, area and conversation, and subscribes to NATS for those workspaces. It updates this from membership events, so delivery never queries the database.
- **Deactivation and leaving an area** take effect at once: the replica drops the workspace or conversations from those sockets.

Clients send `typing` and `active`; those go on NATS only and are never stored. Event names continue Huddle's (`message`, `message_updated`, `message_deleted`, `typing`, `read`, …), with `workspaceId` and `seq` added.

## Calls

Huddle's presence package carries over. Any conversation can have a call; its LiveKit room is named after the conversation ID. The server joins each room as a hidden participant and turns LiveKit's events into presence, published on NATS.

With several replicas, exactly one observes each room, chosen with a Postgres advisory lock that moves if that replica dies.

**Breakouts** are conversations of kind `breakout`. When the last person leaves the call, a River job closes the breakout 30 seconds later, deleting its chat, unless someone has rejoined.
