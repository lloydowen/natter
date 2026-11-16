# Notifications

Huddle notifies only while an app is open. Natter adds real push, so phones get notified when the app is closed.

## Who gets notified

Sending a message enqueues a River `notify` job in the same transaction. The job works out recipients:

- **DMs and group DMs:** every other member.
- **Channels:** people mentioned, and people who chose "all messages" for that channel.
- **Never:** the author, members who muted the conversation or have Do Not Disturb on, or deactivated members.

Then, for each recipient:

- **Active elsewhere?** Apps tell the server over the socket when they're focused (`{"type": "active"}`). If you were active on any device in the last 30 seconds, phones aren't pushed.
- **Already read?** If you've read the conversation by the time the job runs, nothing is sent.

## Where it goes

| Platform | Transport |
|---|---|
| iPhone, iPad, Mac | APNs, sent directly with our key |
| Web | Web Push (VAPID) |
| GNOME | No platform push service. The app keeps its socket open in the background, as Huddle's does, and shows a local notification. |
| Android (later) | FCM |

Apps register with `POST /api/v1/devices` (platform, push token). A device belongs to a session, so signing out stops its notifications. Tokens that APNs or the browser reject are deleted.

Reading a conversation on one device clears its notifications on the others, through a silent push. The app badge is your unread DMs and mentions across all workspaces.

## Open questions

- Channel default: mentions only (Slack's default), or chosen by workspace admins?
