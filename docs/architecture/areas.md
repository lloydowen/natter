# Areas

An agency works with several clients. In Slack you either add each client's people as full members (you pay for them, and they can see everything) or use guest accounts and shared channels, which are fiddly and assume the client already uses Slack.

Areas fix this inside one workspace. An area is a part of the workspace for one client, partner or team: its own channels and its own people. The client's people sign in to Natter and see only their area.

```
Workspace: Owen Studio
├── Internal          #general  #design  🔒#leadership    your team
├── Area: Acme        #acme-project  #acme-launch        Acme's people + who you add
└── 🔒 Area: Globex   #globex                            Globex's people + who you add
```

## Like a real office

Natter should feel like walking around an office. Some rooms are private, but you can still see them: you can see there's a meeting in the glass room and who's in it, you just can't walk in or hear what's said. So **private means locked, not hidden.**

For your team, a private area or a private channel shows up with a lock. Through the glass you can see:

- its name, topic and icon;
- who's in it;
- whether a call is going on in it, and who's on the call.

You can't read its messages or files, join its call, or search it. You can **knock** (Huddle's knock carries over): the people inside get a request and can let you in. Or someone inside can invite you.

DMs and group DMs aren't rooms; nobody else ever sees them.

## Visitors

External members are visitors. They see the areas they belong to, and nothing outside them, not even locked. A client never learns which other clients you have.

## Model

```
areas          workspace_id, id, name, icon?, private, created_at, archived_at?
memberships    workspace_id, user_id, role, kind, …        kind: internal | external
area_members   workspace_id, area_id, user_id
conversations  …, area_id?, kind                           area_id null: internal
```

- **Internal members** are your team. Open areas they can walk into: browse channels, join, take part. Private areas they see locked until they're added.
- **External members** belong to one or more areas through `area_members` and see only those. They're free, like everyone else: Natter has no per-user pricing.
- Adding an internal member to an area lets them into it if it's private, and lists them as the area's people, so the client knows who's on their account.
- Every channel belongs to an area, or to none (internal). Inside any area, a channel can be public or private.

## Who sees what

| | Internal member | External member |
|---|---|---|
| Open area | In | Hidden, unless they belong to it |
| Private area | Locked, unless added | Hidden, unless they belong to it |
| Public channel in an area they're in | Can read and join | Can read and join |
| Private channel in an area they're in | Locked, unless a member | Locked, unless a member |
| Anything internal | — | Hidden |
| People | Everyone in the workspace | Members of their areas only |
| DMs and group DMs | With anyone | Only with people they can see; a group DM can't mix areas |

If two people stop sharing an area, they can no longer see their DM, the same rule as deactivation.

The apps show an external member a workspace containing just their area. With one area there's no area picker at all.

## How it's enforced

Every conversation has two audiences:

- **Who can see it:** everyone who can see its area. They get its name, members and call presence: what's visible through the glass.
- **Who's in it:** its members. Only they get messages, reactions, files and unread counts.

The service layer works both out in one place, from facts cached per socket and per request: your membership kind, your areas, your conversations. Realtime sends room changes and call presence to the first audience and messages to the second. Repositories filter by area as well as workspace.

## Inviting

An admin creates an area ("Acme") and invites people by email into it. They get a link, sign in with a one-time code by email (no Slack, no password), and land in the area. If they already have a Natter account for another workspace, the same login works.

## Open questions

- Can externals create channels in their area, or only your team?
