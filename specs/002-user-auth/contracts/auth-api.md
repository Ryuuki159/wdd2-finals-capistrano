# Auth API Contracts

**Base URL**: `/api/auth` (prefixed by constitution convention)

All responses use the standard JSON envelope: `{ data, error, meta }`

---

## POST /api/auth/register

Create a new user account.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "Password1",
  "confirm_password": "Password1"
}
```

**Validation Rules**:
- `email`: Must be a valid email format, lowercase, trimmed, max 254 chars
- `password`: Min 8 chars, ≥1 uppercase, ≥1 lowercase, ≥1 digit
- `confirm_password`: Must match `password`

**Success Response** (201 Created):
```json
{
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "display_name": "user"
    }
  },
  "meta": {
    "message": "Account created successfully"
  }
}
```
Cookies set: `access_token` (15 min), `refresh_token` (7 days)

**Error Responses**:

| Status | Condition |
|--------|-----------|
| 400 | Validation errors (invalid email, weak password, password mismatch) |
| 409 | Email already registered |

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "fields": {
      "email": "Email is already registered",
      "password": "Password must be at least 8 characters"
    }
  }
}
```

---

## POST /api/auth/login

Authenticate with email and password.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "Password1"
}
```

**Success Response** (200 OK):
```json
{
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "display_name": "user"
    }
  }
}
```
Cookies set: `access_token` (15 min), `refresh_token` (7 days)

**Error Responses**:

| Status | Condition |
|--------|-----------|
| 401 | Invalid email or password (generic — does not reveal which) |

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}
```
Note: 401 response is identical for nonexistent email and incorrect password
to prevent email enumeration.

---

## POST /api/auth/logout

Terminate the current session.

**Authentication**: Required (valid access token cookie)

**Request**: Empty body

**Success Response** (200 OK):
```json
{
  "data": null,
  "meta": {
    "message": "Logged out successfully"
  }
}
```
Cookies cleared: `access_token`, `refresh_token`

**Error Responses**: N/A — logout always succeeds (idempotent)

---

## POST /api/auth/change-password

Change the authenticated user's password.

**Authentication**: Required (valid access token cookie)

**Request**:
```json
{
  "current_password": "OldPassword1",
  "new_password": "NewPassword2",
  "confirm_new_password": "NewPassword2"
}
```

**Validation Rules**:
- `new_password`: Min 8 chars, ≥1 uppercase, ≥1 lowercase, ≥1 digit
- `confirm_new_password`: Must match `new_password`

**Success Response** (200 OK):
```json
{
  "data": null,
  "meta": {
    "message": "Password changed successfully. Please log in again."
  }
}
```
Cookies cleared: `access_token`, `refresh_token` (forces re-login)

**Error Responses**:

| Status | Condition |
|--------|-----------|
| 400 | Validation errors (weak new password, mismatch) |
| 401 | Current password is incorrect |

```json
{
  "error": {
    "code": "INVALID_PASSWORD",
    "message": "Current password is incorrect"
  }
}
```

---

## POST /api/auth/refresh

Silently refresh an expiring access token using the refresh token cookie.

**Authentication**: Refresh token cookie required (access token optional)

**Request**: Empty body (tokens read from cookies)

**Success Response** (200 OK):
```json
{
  "data": {
    "message": "Token refreshed"
  }
}
```
Cookies refreshed: `access_token` (new 15-min token)

**Error Responses**:

| Status | Condition |
|--------|-----------|
| 401 | Refresh token expired, invalid, or token_version mismatch |

```json
{
  "error": {
    "code": "TOKEN_EXPIRED",
    "message": "Session expired. Please log in again."
  }
}
```

---

## GET /api/auth/me

Return the currently authenticated user's profile.

**Authentication**: Required (valid access token cookie)

**Request**: Empty body

**Success Response** (200 OK):
```json
{
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "display_name": "user",
      "bio": "Gaming enthusiast since 1990"
    }
  }
}
```

**Error Responses**:

| Status | Condition |
|--------|-----------|
| 401 | No valid access token |
