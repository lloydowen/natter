# Natter docs

Natter is team chat, video calls and screen sharing with native apps, run by us as a managed service. It grows out of Huddle, the team's virtual office: Huddle's Go API, web app, Apple apps and GNOME app become Natter's.

## Repository

```
api/          Go API: one binary that also serves the web app
apps/web/     React SPA
apps/apple/   SwiftUI app for Mac, iPhone and iPad
apps/linux/   GTK 4 and libadwaita app, in Rust
marketing/    natter.talk
docs/         this folder
```

## Architecture

- [Overview](architecture/README.md): principles, deployment, the shape of the API
- [Tech stack](architecture/stack.md): what we build with and how it scales
- [Workspaces and accounts](architecture/tenancy.md): workspaces, memberships, domains
- [Areas](architecture/areas.md): walled-off spaces for clients and partners inside a workspace
- [Auth](architecture/auth.md): email codes, workspace SSO, sessions, native apps
- [Messaging](architecture/messaging.md): channels, DMs, messages, reactions, unread
- [Realtime](architecture/realtime.md): sending a message, catching up, the socket, calls
- [Notifications](architecture/notifications.md): push to phones, browsers and desktops
- [From Huddle to Natter](architecture/huddle.md): what changes for the clients and the data

[Decisions](decisions.md) records what we've settled and why.
