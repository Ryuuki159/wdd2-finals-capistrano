# Research: User Authentication and Authorization

**Phase**: 0 — Research & Decisions
**Date**: 2026-07-27

## Overview

Research outcomes for implementing JWT-based authentication with HTTP-only
cookies, bcrypt password hashing, and route protection in a MERN stack app.

## Decisions

### Authentication Method: JWT in HTTP-Only Cookies

- **Decision**: Access token (15 min expiry) + Refresh token (7 day expiry),
  both delivered as HTTP-only, Secure, SameSite=Strict cookies.
- **Rationale**: HTTP-only cookies prevent XSS exfiltration of tokens vs.
  localStorage which is vulnerable to XSS. SameSite=Strict prevents CSRF on
  cookie-based auth. Short access token limits damage window if leaked.
- **Alternatives considered**:
  - localStorage + Authorization header: Simpler to implement but XSS-vulnerable.
    Rejected per constitution security guardrails.
  - Session-based auth with server-side store: More complex, requires Redis or
    DB lookup on every request. JWT is stateless — no server-side session store
    needed.

### Password Hashing: bcrypt

- **Decision**: bcrypt with 12 salt rounds.
- **Rationale**: bcrypt is the industry standard for password hashing. 12 rounds
  provides ~250ms hash time — strong against brute force while acceptable for UX.
- **Alternatives considered**:
  - Argon2id: More modern and memory-hard, but bcrypt is simpler, widely
    supported, and sufficient for this application's threat model.
  - SHA-256 (salted): Fast hashing — vulnerable to GPU-based brute force.
    Rejected due to lack of work factor.

### Validation Library: express-validator

- **Decision**: Use express-validator for backend input validation.
- **Rationale**: Tightly integrated with Express.js middleware chain, chainable
  validation rules, built-in sanitization. Lower learning curve than Zod for
  this team.
- **Alternatives considered**:
  - Zod: More type-safe, better for TypeScript projects. This project uses
    JavaScript (ESModule), so express-validator's middleware-native API is a
    better fit.
  - Joi: Similar to express-validator but heavier dependency. express-validator
    is more lightweight and Express-idiomatic.

### Token Implementation: jsonwebtoken

- **Decision**: Use `jsonwebtoken` library for JWT signing and verification.
- **Rationale**: Most widely adopted JWT library for Node.js, well-documented,
  actively maintained.
- **Alternatives considered**:
  - jose: More modern, supports multiple JWT formats, but jsonwebtoken is the
    de facto standard and sufficient for this use case.
  - Custom implementation: Never roll your own crypto.

### Rate Limiting: express-rate-limit

- **Decision**: Use `express-rate-limit` on auth endpoints.
- **Rationale**: Simple, Express-native middleware. Constitution specifies rate
  limits: 5 req/min login, 3 req/min register, 3 req/min password change.
- **Alternatives considered**:
  - express-slow-down: Gradual slowdown vs. hard block — hard block is clearer
    for auth endpoints.
  - Custom middleware: Not needed — express-rate-limit handles this.

### Security Headers: helmet

- **Decision**: Use `helmet` middleware.
- **Rationale**: Sets 15+ security headers (XSS filter, content-type sniffing,
  frameguard, etc.) with zero config. Constitution mandates it.

## Edge Cases & Considerations

- **Email normalization**: Trim whitespace and lowercase before storage/comparison.
- **Rate limit headers**: Return `Retry-After` header so clients know when to retry.
- **Token refresh**: If access token expires mid-session, the refresh token cookie
  is used to silently issue a new access token. If refresh token is also expired,
  redirect to login.
- **Concurrent password change**: If a user changes password, all existing refresh
  tokens for that user are invalidated (using token version or by clearing tokens).
