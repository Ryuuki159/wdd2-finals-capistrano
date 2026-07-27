# Implementation Plan: User Authentication and Authorization

**Branch**: `002-user-auth` | **Date**: 2026-07-27 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-user-auth/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

Implement user authentication and authorization for the Game Retrospective App.
Users can register with email/password, log in, manage protected routes, change
their password, and log out. Authentication uses JWT delivered via HTTP-only
cookies with bcrypt password hashing.

## Technical Context

**Language/Version**: JavaScript (ESModule), Node.js 18+

**Primary Dependencies**:
- Backend: Express.js 5, Mongoose, jsonwebtoken, bcrypt, cookie-parser,
  express-validator (or Zod), express-rate-limit, helmet, cors
- Frontend: React 19, React Router (for route protection)

**Storage**: MongoDB via Mongoose ODM — User collection with unique email index

**Testing**: Vitest (unit + integration tests)

**Target Platform**: Modern web browsers (Chrome, Firefox, Safari, Edge)

**Project Type**: Web application — monorepo with React frontend + Express API

**Performance Goals**: Auth API responses <200ms (p95), login flow <15s total

**Constraints**:
- JWT in HTTP-only, Secure, SameSite=Strict cookies — no localStorage
- bcrypt minimum 12 salt rounds
- Rate limiting: 5 req/min login, 3 req/min register, 3 req/min password change
- Password policy: min 8 chars, ≥1 upper, ≥1 lower, ≥1 digit

**Scale/Scope**: Up to 10,000 registered users (v1). Email verification, password
reset flow, and OAuth are out of scope.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Monorepo Architecture | ✅ Compliant | Follows existing `apps/frontend` + `apps/backend` structure |
| II. User Auth & Authorization | ✅ Core feature | Directly implements this principle |
| III. Retro Workflow & Comments | ✅ N/A | No impact on this feature |
| IV. RESTful API & Error Handling | ✅ Compliant | API follows `/api/auth/*` conventions, JSON envelopes, validation middleware |
| V. Testing Discipline | ✅ Compliant | Unit + integration tests required for all auth endpoints |
| VI. UI/UX & Responsive Design | ✅ Compliant | Auth forms must be responsive with inline validation |
| Security Guardrails | ✅ Compliant | JWT cookie config, bcrypt, CORS, Helmet, rate limiting all enforced |
| Component & Coding Standards | ✅ Compliant | Directory structure follows constitution layout |

**No violations found.** This feature directly implements existing principles.

## Project Structure

### Documentation (this feature)

```text
specs/002-user-auth/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
apps/backend/src/
├── models/
│   └── User.js              Mongoose schema for users
├── controllers/
│   └── authController.js    Registration, login, logout, password change
├── routes/
│   └── authRoutes.js        POST /api/auth/register, login, logout, change-password
├── middleware/
│   ├── auth.js              JWT cookie verification middleware
│   ├── validate.js          Validation runner middleware
│   └── rateLimiter.js       Rate limiters for auth endpoints
├── services/
│   └── authService.js       Business logic: hash, compare, token ops
├── validators/
│   └── authValidators.js    Validation schemas for auth payloads
└── utils/
    └── token.js             JWT sign/verify helpers, cookie config

apps/frontend/src/
├── pages/
│   ├── Login.jsx            Login page
│   ├── Register.jsx         Registration page
│   └── Dashboard.jsx        Protected user dashboard (placeholder for Feat-04)
├── components/
│   ├── Navbar.jsx           Navigation with auth-aware links
│   └── ProtectedRoute.jsx   Route guard redirecting to login
├── services/
│   └── api.js               API client with cookie credentials
├── hooks/
│   └── useAuth.js           Auth state hook
└── context/
    └── AuthContext.jsx       Auth context provider (user state, login/logout actions)
```

**Structure Decision**: Follows the constitution's Component & Coding Standards
directive — backend uses models/controllers/routes/middleware/services split,
frontend uses pages/components/services/hooks/context organization.

## Complexity Tracking

*Not needed — Constitution Check passed with no violations.*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| N/A | — | — |
