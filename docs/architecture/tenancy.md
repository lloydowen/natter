# Workspaces and accounts

## Model

```
users            id, email, name, avatar                   one per person
sessions         user_id, token_hash, …                    see Auth
workspaces       id, slug, name, icon, created_at
memberships      workspace_id, user_id, role, kind, display_name?, joined_at, deactivated_at
areas            workspace_id, id, name, …                 see Areas
invites          workspace_id, area_id?, token_hash, email, role, kind, expires_at, created_by
```

- A **user** is a person. They sign in once and see all their workspaces.
- Anyone signed in can **create a workspace**; they become its owner.
- A **membership** puts a user in a workspace with a role (`owner`, `admin`, `member`) and a kind (`internal` or `external`). External members belong to [areas](areas.md).
- **Deactivating** a membership removes all access to that workspace at once, including the person's own DMs, without touching their account or other workspaces. Their messages stay, attributed to them.

## Billing

A workspace pays one flat price, however many people are in it, internal or external. There's no per-user pricing, so nothing counts seats: billing is a subscription on the workspace (`workspaces.plan`, with Stripe holding the details) and nothing else in the system depends on it.

## Integrity

Everything a workspace owns has a `workspace_id`, and foreign keys include it: `messages (workspace_id, conversation_id)` references `conversations (workspace_id, id)`. The database refuses rows that point across workspaces.

## Domains

The web app is at `app.natter.talk` and the API at `natter.talk/api/v1`. The workspace is always in the path (`/api/v1/workspaces/{workspace}/…`), never taken from the hostname. Workspace subdomains (`acme.natter.talk`) and custom domains are links into the web app and can come later without touching the API.

`GET /api/v1/server` tells the apps the version and which sign-in methods exist. It replaces Huddle's `GET /api/auth/config`.
