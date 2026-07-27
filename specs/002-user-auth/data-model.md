# Data Model: User Authentication and Authorization

**Phase**: 1 — Design & Contracts
**Date**: 2026-07-27

## Entities

### User

Represents a registered user of the Game Retrospective App.

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | MongoDB default |
| `email` | String | Yes | Unique, lowercase, trimmed, valid email format |
| `password_hash` | String | Yes | bcrypt hash (12 rounds), never exposed via API |
| `display_name` | String | No | Max 50 chars, defaults to email local-part |
| `bio` | String | No | Max 500 chars |
| `token_version` | Number | Yes | Default 0 — incremented on password change to invalidate refresh tokens |
| `created_at` | Date | Auto | Mongoose timestamps |
| `updated_at` | Date | Auto | Mongoose timestamps |

**Indexes**:
- `email`: unique index (ensures no duplicate registrations)

**Validation rules**:
- Email: valid format via regex/Mongoose `match` validator
- Password (provided during registration, never stored directly):
  - Minimum 8 characters
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one digit
- Password is never returned in any API response — only `password_hash` is stored

**State**: Stateless entity — no state transitions (users are created, updated,
never deleted in v1)

**Relationships**:
- A User **has many** Retrospectives (via `author_id`)
- A User **has many** Comments (via `author_id`)
- A User **has one** Profile (embedded in the User document as `display_name` + `bio`)

### Session (Logical Concept)

Not stored in the database — represented by JWT tokens.

| Property | Type | Description |
|----------|------|-------------|
| Access Token | JWT (signed) | Short-lived (15 min), contains `user_id` and `token_version` |
| Refresh Token | JWT (signed) | Long-lived (7 days), contains `user_id` and `token_version` |
| Token Version | Number | Matches `User.token_version` — tokens with stale versions are rejected |

**Validation rules**:
- Access token MUST be verified on every authenticated request
- Refresh token MUST verify `token_version` matches current `User.token_version`
- If token_version mismatch, the user must re-authenticate
- Both tokens delivered as HTTP-only, Secure, SameSite=Strict cookies

**State transitions**:
```
Logged Out → Login/Register → Logged In (access + refresh tokens issued)
Logged In → Logout → Logged Out (cookies cleared)
Logged In → Password Change → Logged Out (token_version incremented, re-login required)
Logged In → Token Expiry → Logged Out (redirect to login)
```
