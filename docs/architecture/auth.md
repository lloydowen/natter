# Auth

Huddle signs everyone in through Autodarts ID (Authentik). Natter has its own accounts, and a workspace's identity provider becomes an optional way in.

## Signing in

- **Email code.** Enter your email, get a six-digit code, type it in. No passwords to store, reset or leak, and a code is easier to type into an app than a magic link is to open in the right place. This is how invited client contacts get in.
- **Workspace SSO.** A workspace can add an OpenID Connect provider (Google Workspace, Okta, Entra, Authentik) and require it for its internal members. Autodarts signs in through Authentik this way.

Google and Apple sign-in, and passkeys, can come later.

## Sessions

A session is a random 32-byte token. The database stores its SHA-256 hash with the user, device name, client kind, created and last-seen times.

- **Browser:** an HttpOnly, Secure, SameSite=Lax cookie.
- **Apps:** `Authorization: Bearer <token>`, kept in the Keychain on Apple and the GNOME keyring on Linux, as Huddle does today.

Opaque tokens rather than JWTs (Huddle signs JWT cookies), because revoking is deleting a row: signing out a device, deactivating a member and "sign out everywhere" all take effect immediately. Sessions belong to a user, not a workspace; every workspace request checks membership. Sessions last until revoked or unused for 90 days.

## Native apps

The apps keep Huddle's flow on their side (RFC 8252), with Natter as the authorization server:

1. The app opens `https://natter.talk/auth/app?redirect_uri=natter://auth&code_challenge=…&state=…` in the system browser.
2. The person signs in by email code or SSO.
3. The server redirects to `natter://auth?code=…&state=…`.
4. The app posts the code and PKCE verifier to `POST /api/v1/auth/token` and receives a session token.

## Workspace SSO

- Signing in through a workspace's provider marks the session as verified for that workspace.
- When a workspace requires SSO, its API rejects unverified sessions with `403 {"error": "…", "sso": "<workspace>"}`. The app sends the person through that provider. Their other workspaces are unaffected.
- The verification expires with the provider's session length (default 24 hours), so leaving the company ends access.
- SSO applies to internal members. External members in [areas](areas.md) use email codes, since their companies have their own identity providers.

## API tokens and bots (later)

The sessions table leaves room for other token kinds: bot tokens with scopes, personal access tokens, and incoming webhook URLs. All are hashed opaque tokens with a visible prefix (`ntr_bot_…`, `ntr_pat_…`) so leaked ones are easy to spot.
