<!--
  Sync Impact Report
  Version change: 1.0.0 → 1.1.0
  Modified principles:
    II. User Authentication & Authorization (materially expanded with JWT cookie spec, password change)
    III. Retrospective Workflow → III. Retrospective Workflow & Comments (renamed, expanded with comment system + dashboard)
  Added principles:
    IV. RESTful API Design & Error Handling (new)
    VI. UI/UX & Responsive Design (new)
  Added sections:
    Security Guardrails
    Component & Coding Standards
  Removed sections: N/A
  Templates requiring updates:
    ✅ .specify/templates/plan-template.md (constitution check gate aligned - no changes needed)
    ✅ .specify/templates/spec-template.md (no change needed)
    ✅ .specify/templates/tasks-template.md (no change needed)
  Follow-up TODOs: None
-->

# Game Retrospective App Constitution

## Core Principles

### I. Monorepo Architecture
- Frontend (`apps/frontend`) and backend (`apps/backend`) MUST remain
  separate packages with independent dependencies.
- Shared types, interfaces, and constants MUST live in the root `shared/`
  directory.
- All packages MUST use ESModule (`"type": "module"` in package.json).
- Each package MUST have its own `package.json` with clearly scoped
  dependencies.
- No package MAY directly import from another package's internal modules;
  only `shared/` exports are shared across packages.

### II. User Authentication & Authorization
- Users MUST register with email and password.
- Authentication tokens MUST be JSON Web Tokens (JWT) delivered exclusively
  via HTTP-only, Secure, SameSite=Strict cookies to prevent XSS exfiltration.
- Passwords MUST be hashed with bcrypt (minimum 12 salt rounds) before
  storage; plaintext passwords MUST NEVER be logged or returned in responses.
- Authenticated users MUST be able to change their password by providing
  their current password (verified before update) and a new password.
- Authorization MUST protect all retrospective and comment mutation endpoints
  (create, update, delete).
- User profiles MUST be manageable exclusively by the owning user.
- Unauthenticated users MAY view published retrospectives but MUST NOT create
  or edit them.
- Token refresh or re-authentication MUST be enforced for sensitive operations
  (password change, email change).

### III. Retrospective Workflow & Comments
- Every retrospective MUST follow the lifecycle:
  **Create (draft)** → **Review (pending)** → **Published**.
- A game MUST be at least 5 years old at the time of retrospective creation
  to qualify.
- Published retrospectives MUST be publicly readable; drafts MUST be visible
  only to the author.
- The unpublished workflow MUST allow editing of draft/review retrospectives
  before publishing.
- Logged-in users MAY submit comments/reviews on published retrospectives.
- Comment authors MAY edit or delete their own comments; only the retrospective
  author or an admin MAY moderate comments.
- A personal dashboard MUST display all reviews/comments submitted by the
  logged-in user, with options to edit or delete each entry.
- The dashboard MUST also expose profile management (edit display name, bio)
  and a password update interface.

### IV. RESTful API Design & Error Handling
- All API endpoints MUST follow RESTful conventions:
  - Resource-based URL patterns (`/api/users`, `/api/games`, `/api/retrospectives`).
  - Standard HTTP methods (GET, POST, PUT/PATCH, DELETE).
  - Consistent JSON response envelopes (`{ data, error, meta }`).
- The backend MUST strictly separate concerns into:
  - **Models** — Mongoose schemas with built-in validation, hooks, and indexes.
  - **Controllers** — Request parsing, response formatting, delegating to services.
  - **Routes** — Declarative mapping of HTTP verbs + paths to controller methods.
  - **Services** — Business logic, database queries, external calls (optional layer).
- Every incoming request body MUST be validated and sanitized using a schema
  validation library (express-validator or Zod) before reaching the controller.
  Validation failure MUST return a 400 response with per-field error messages.
- A centralized error-handling middleware MUST catch all thrown and unhandled
  errors and return consistent JSON error responses.
- The frontend MUST wrap all API calls in a service layer that:
  - Handles JWT cookie attachment automatically (credentials: 'include').
  - Normalizes success/error responses.
  - Surfaces user-friendly error messages from API error payloads.
  - Provides request/response interceptors for logging and token refresh.

### V. Testing Discipline
- All modules MUST have corresponding unit tests written with Vitest.
- Integration tests MUST cover every API endpoint and critical database
  operation.
- Tests MUST be written before implementation (Red-Green-Refactor).
- Test files MUST be placed in a `__tests__/` directory adjacent to the
  source or in a top-level `tests/` directory.

### VI. UI/UX & Responsive Design
- The landing page MUST feature a hero section displaying a curated list of
  featured game titles with cover art.
- Prominent Call-to-Action buttons MUST link to "Browse All Games" and
  individual game detail pages.
- A top navigation bar MUST provide routing links to Login and Register views
  for unauthenticated users, and to Dashboard and Logout for authenticated users.
- All views MUST be fully responsive (mobile-first breakpoints at 480px, 768px,
  1024px) using CSS flexbox/grid — no horizontal scroll on any device width.
- Form inputs (login, register, review submission, password change) MUST
  display inline validation feedback and error states.
- Loading states (skeleton screens or spinners) MUST be shown during all
  asynchronous operations.

## Security Guardrails

- **JWT cookie configuration**: `httpOnly: true`, `secure: true` (production),
  `sameSite: 'strict'`, path restricted to `/api`, short expiry (≤15 min for
  access, ≤7 days for refresh).
- **Password policy**: Minimum 8 characters, at least one uppercase, one
  lowercase, one digit. Enforced server-side and client-side.
- **Input sanitization**: Strip HTML tags from all text inputs; use parameterized
  queries (Mongoose) to prevent NoSQL injection.
- **CORS**: Backend MUST whitelist the exact frontend origin; credentials
  enabled for cookie exchange.
- **Rate limiting**: Apply rate limiting (`express-rate-limit`) on auth endpoints
  (login: 5 req/min, register: 3 req/min, password change: 3 req/min).
- **Helmet**: Use the `helmet` middleware for security headers (XSS filter,
  content-type sniffing, frameguard).
- **No secrets in code**: API keys, DB URIs, JWT secrets MUST be in environment
  variables only; `.env.example` documents required vars without real values.

## Component & Coding Standards

- **Frontend directory structure**:
  ```
  src/
  ├── components/     Reusable UI components (Button, Card, Navbar, Hero)
  ├── pages/          Route-level page components (Home, Login, Register, Dashboard)
  ├── services/       API client layer (axios/fetch wrappers)
  ├── hooks/          Custom React hooks (useAuth, useForm, useFetch)
  ├── context/        React context providers (AuthContext)
  └── utils/          Helper functions (validators, formatters)
  ```
- **Backend directory structure**:
  ```
  src/
  ├── models/         Mongoose schemas (User, Game, Retrospective, Comment)
  ├── controllers/    Request handlers (authController, gameController, retroController)
  ├── routes/         Express router definitions (authRoutes, gameRoutes, retroRoutes)
  ├── middleware/     Custom middleware (auth, validate, errorHandler, rateLimiter)
  └── services/       Business logic layer (authService, retroService)
  ```
- **Validation**: Centralized validation schemas in a `validators/` directory
  on the backend, importable from both controllers and test files.
- **Error boundaries**: Each page-level component MUST be wrapped in a React
  error boundary; a global fallback UI component displays on unhandled errors.
- **Naming conventions**:
  - Files: `kebab-case` for directories, `PascalCase` for React components,
    `camelCase` for utilities and services.
  - Routes: plural nouns (`/api/users`, `/api/retrospectives`).
  - Database fields: `snake_case` stored in MongoDB, `camelCase` in API
    request/response bodies (transform at the controller layer).

## Tech Stack & Storage

| Domain       | Technology            | Constraint                                    |
| :----------- | :-------------------- | :-------------------------------------------- |
| Frontend     | React + Vite          | JavaScript, ESModule, modern browser targets  |
| Backend      | Express.js            | JavaScript, ESModule, RESTful API design      |
| Database     | MongoDB + Mongoose    | Data integrity via schema validation at ODM   |
| Language     | JavaScript (ESModule) | Across frontend, backend, and shared packages |
| Testing      | Vitest                | Unit + integration; run before every merge     |
| Monorepo     | npm workspaces        | Root `package.json` references `apps/*` & `shared` |

## Development Workflow

- Every feature MUST begin with a specification (`/speckit.specify`) and a
  plan (`/speckit.plan`).
- Implementation MUST follow the task list generated by `/speckit.tasks`.
- Commits SHOULD be granular — one commit per logical task with a descriptive
  message.
- CI MUST execute the full Vitest suite; a failing suite BLOCKS merge.
- All PRs REQUIRE at least one code review before merging to the default
  branch.
- The `docs/` directory is for reference materials; delete `.gitkeep` files
  when populating.

## Governance

- This constitution defines the non-negotiable rules of the project. All
  contributors MUST comply.
- Amendments require a documented rationale, a version bump, and an updated
  migration path.
- Versioning follows MAJOR.MINOR.PATCH:
  - MAJOR: Backward-incompatible principle removals or redefinitions.
  - MINOR: New principles or materially expanded guidance.
  - PATCH: Clarifications, typo fixes, non-semantic refinements.
- Every PR and review MUST verify compliance with the current constitution.
- Complexity MUST be justified; prefer simple solutions (YAGNI).
- Refer to `README.md` for runtime development guidance and tool setup
  instructions.

**Version**: 1.1.0 | **Ratified**: 2026-07-23 | **Last Amended**: 2026-07-27
