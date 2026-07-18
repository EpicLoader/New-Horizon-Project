# 17 — Authentication & Security

## <a name="auth"></a>Authentication

### Identity
- Username (global, unique) + email (optional, for recovery/notifications) + password.
- OIDC option (Google/Apple/GitHub) via `nexus-auth` as Relying Party.
- Passkeys (WebAuthn) preferred once device is enrolled — Tauri exposes platform authenticator.

### Tokens
- **Access token:** short-lived JWT (15 min), claims `{ uid, did, scope[] }`, RS256 signed.
- **Refresh token:** opaque, rotating, stored hashed in `sessions`; 30-day, sliding; bound to
  `device_id`. Rotation detects reuse → revoke family.
- **Realtime WS auth:** access JWT in `Sec-WebSocket-Protocol`/query; rt verifies via `AuthService`.
- **Tauri:** tokens stored in OS keychain (macOS Keychain / Win Credential Manager / Secret
  Service), never in plaintext on disk.

### Session lifecycle
- Login → access + refresh + device record. Logout → revoke session (refresh family).
- Device list visible in settings; revoke any device.
- Suspicious reuse of a refresh token → revoke entire family, force re-login, notify user.
- 2FA: TOTP optional; WebAuthn as strong 2nd factor.

### Onboarding
- First-run: create account or accept invite link (`nexus://invite/<token>`), pick accent, seeded
  personal Space + a demo Space with rooms.

## <a name="security"></a>Security model

### Authorization (capabilities)
- Roles per Space: `owner · admin · moderator · member · guest`.
- Permissions are capability flags (`can_send`, `can_voice`, `can_share`, `can_invite`,
  `can_pin`, `can_moderate`, `can_delete_space`). Role → capabilities map is server-enforced; UI
  hides unavailable actions.
- Per-room overrides: a room can restrict `can_voice`/`can_share` to roles.
- Guest: read + limited voice, no file upload, no invite.

### Multi-tenancy & isolation
- Every owned row carries `space_id`; all queries are scoped by the user's membership set.
- App-level tenant guard on every repository method (no "global" reads except admin tooling).
- AI indexing is **per-Space**; cross-space recall requires explicit `people`/`search` scope and
  only across Spaces the user is a member of. DM rooms (`is_personal`) are **opt-out** of AI.

### Transport & storage
- TLS 1.3 everywhere (public); mTLS between services.
- Media: DTLS-SRTP; at-rest S3 encryption (SSE) + bucket policies; presigned URLs short-lived (5
  min), scoped to object + verb + IP.
- Secrets in a vault (env/secret manager); never in repo, never logged.

### Privacy & data
- AI provenance: any AI-assisted/rewritten message flagged (`ai_assisted=true`) and surfaced to
  readers ("AI was used").
- Transcription can be **on-device only** (opt-in cloud). DMs default out of AI indexing.
- Data export & deletion (GDPR-style) in settings: export JSON, delete account → cascade + tombstone.
- Audit log for admin actions (kicks, deletes, role changes).

### Abuse & safety
- Rate limiting (Redis token bucket) per user + per IP on auth, messaging, AI, voice.
- Message reporting → mod queue; spam/NSFW scanning on file upload (async worker).
- Block/mute users; hide presence from blocked users.
- No open federation in MVP; Spaces are invite-only or link-join with member approval.

### Application hardening (Tauri)
- CSP locked down; `dangerousRemoteDomainIpcAccess` off; no arbitrary remote JS.
- Tauri commands validated; IPC only for native features (dialogs, fs scoped, notifications).
- Autoupdate via signed manifests; signature verified before apply.
- Webview sandbox; clipboard/notifications behind explicit permissions.

### Secrets in this repo
- None. All secrets via env at runtime. `.env.example` documents keys only.
