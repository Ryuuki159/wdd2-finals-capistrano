---

description: "Task list for implementing user authentication and authorization"

---

# Tasks: User Authentication and Authorization

**Input**: Design documents from `/specs/002-user-auth/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Not included in this task list — the spec did not request TDD. Testing
tasks should be added in a follow-up per constitution principle V (Testing Discipline).

**Organization**: Tasks are grouped by user story to enable independent
implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `apps/backend/src/`, `apps/frontend/src/`
- Paths shown reflect the monorepo structure from the implementation plan

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Install dependencies and create directory structure for auth feature

- [X] T001 Install backend dependencies: `bcrypt`, `jsonwebtoken`, `cookie-parser`,
      `express-validator`, `express-rate-limit`, `helmet`, `cors` in
      `apps/backend/package.json`
- [X] T002 [P] Install frontend dependency: `react-router-dom` in
      `apps/frontend/package.json`
- [X] T003 Create backend directory structure: `middleware/`, `validators/`,
      `utils/` under `apps/backend/src/`
- [X] T004 [P] Create frontend directory structure: `services/`, `hooks/`,
      `context/` under `apps/frontend/src/`
- [X] T005 Add `MONGODB_URI`, `JWT_SECRET`, `ACCESS_TOKEN_EXPIRY`,
      `REFRESH_TOKEN_EXPIRY` to `apps/backend/.env.example`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can
begin

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T006 [P] Create User Mongoose model with email, password_hash,
      display_name, bio, token_version, timestamps in
      `apps/backend/src/models/User.js`
- [X] T007 [P] Create token utility with `signAccessToken`, `signRefreshToken`,
      `verifyAccessToken`, `verifyRefreshToken`, and cookie config constants in
      `apps/backend/src/utils/token.js`
- [X] T008 [P] Create shared auth constants (cookie names, route paths, status
      codes) in `shared/src/constants.js`
- [X] T009 Update backend entry point `apps/backend/src/index.js` with MongoDB
      connection, CORS config (credentials + origin whitelist), cookie-parser,
      helmet, and JSON body parser middleware
- [X] T010 Create API client service with credentials: 'include' for cookie
      support in `apps/frontend/src/services/api.js`

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 - User Registration (Priority: P1) 🎯 MVP

**Goal**: New visitors can create an account with email/password and are
automatically logged in.

**Independent Test**: A new visitor navigates to the register page, fills in the
form, submits, and is successfully logged in and redirected to the landing page.

### Implementation for User Story 1

- [X] T011 [P] [US1] Create registration validation schema in
      `apps/backend/src/validators/authValidators.js`
- [X] T012 [P] [US1] Create auth service with `registerUser` function in
      `apps/backend/src/services/authService.js`
- [X] T013 [US1] Create auth controller with `register` handler in
      `apps/backend/src/controllers/authController.js`
- [X] T014 [US1] Create auth routes with `POST /api/auth/register` in
      `apps/backend/src/routes/authRoutes.js`
- [X] T015 [US1] Mount auth routes on Express app in
      `apps/backend/src/index.js`
- [X] T016 [P] [US1] Create Register page component with email, password,
      confirm_password fields and inline validation in
      `apps/frontend/src/pages/Register.jsx`
- [X] T017 [P] [US1] Create AuthContext provider with `register` action and
      user state in `apps/frontend/src/context/AuthContext.jsx`
- [X] T018 [US1] Wire Register page into React Router in
      `apps/frontend/src/App.jsx`

**Checkpoint**: At this point, User Story 1 should be fully functional and
testable independently — a visitor can register and be logged in.

---

## Phase 4: User Story 2 - User Login (Priority: P1)

**Goal**: Registered users can log in with email/password and establish a
persistent session.

**Independent Test**: A registered user navigates to the login page, enters
credentials, submits, and is redirected to the landing page with their session
active.

### Implementation for User Story 2

- [X] T019 [P] [US2] Add `loginUser` function to auth service in
      `apps/backend/src/services/authService.js`
- [X] T020 [P] [US2] Add `login` handler to auth controller in
      `apps/backend/src/controllers/authController.js`
- [X] T021 [US2] Add `POST /api/auth/login` route to auth routes in
      `apps/backend/src/routes/authRoutes.js`
- [X] T022 [P] [US2] Create Login page component with email, password fields
      and inline validation in `apps/frontend/src/pages/Login.jsx`
- [X] T023 [P] [US2] Extend AuthContext with `login` action in
      `apps/frontend/src/context/AuthContext.jsx`
- [X] T024 [US2] Create `useAuth` hook exposing user state, login, register,
      loading, error in `apps/frontend/src/hooks/useAuth.js`
- [X] T025 [US2] Wire Login page into React Router in
      `apps/frontend/src/App.jsx`

**Checkpoint**: At this point, User Stories 1 AND 2 should both work — users
can register, log in, and maintain a session.

---

## Phase 5: User Story 3 - Protected Access (Priority: P1)

**Goal**: Unauthenticated users are blocked from protected pages and API
endpoints; authenticated users can access them.

**Independent Test**: An unauthenticated user tries to visit `/dashboard` and is
redirected to the login page.

### Implementation for User Story 3

- [X] T026 [P] [US3] Create auth middleware that verifies access token cookie
      and attaches user to request in
      `apps/backend/src/middleware/auth.js`
- [X] T027 [P] [US3] Add `getProfile` handler to auth controller for
      `GET /api/auth/me` in `apps/backend/src/controllers/authController.js`
- [X] T028 [P] [US3] Add `refreshToken` handler to auth controller for
      `POST /api/auth/refresh` in
      `apps/backend/src/controllers/authController.js`
- [X] T029 [US3] Add `GET /api/auth/me` and `POST /api/auth/refresh` routes to
      auth routes in `apps/backend/src/routes/authRoutes.js`
- [X] T030 [P] [US3] Create ProtectedRoute component that checks auth state
      and redirects to login in
      `apps/frontend/src/components/ProtectedRoute.jsx`
- [X] T031 [P] [US3] Create Navbar component with auth-aware links
      (Login/Register when logged out, Dashboard/Logout when logged in) in
      `apps/frontend/src/components/Navbar.jsx`
- [X] T032 [P] [US3] Create placeholder Dashboard page in
      `apps/frontend/src/pages/Dashboard.jsx`
- [X] T033 [US3] Update App.jsx with ProtectedRoute wrapping Dashboard route,
      Navbar layout, and responsive structure in
      `apps/frontend/src/App.jsx`

**Checkpoint**: All 3 P1 stories complete — full auth MVP works end-to-end.

---

## Phase 6: User Story 4 - Password Change (Priority: P2)

**Goal**: Logged-in users can change their password by providing current
password and a new password.

**Independent Test**: A logged-in user navigates to password change settings,
enters current + new password, submits, and receives a success confirmation.

### Implementation for User Story 4

- [X] T034 [P] [US4] Add password change validation schema to
      `apps/backend/src/validators/authValidators.js`
- [X] T035 [P] [US4] Add `changePassword` function to auth service in
      `apps/backend/src/services/authService.js`
- [X] T036 [P] [US4] Add `changePassword` handler to auth controller in
      `apps/backend/src/controllers/authController.js`
- [X] T037 [US4] Add `POST /api/auth/change-password` route (with auth
      middleware) to auth routes in
      `apps/backend/src/routes/authRoutes.js`
- [X] T038 [P] [US4] Add password change form section to
      `apps/frontend/src/pages/Dashboard.jsx`
- [X] T039 [US4] Extend AuthContext with `changePassword` action and
      auto-logout on success in
      `apps/frontend/src/context/AuthContext.jsx`

**Checkpoint**: Users can change their password from the dashboard.

---

## Phase 7: User Story 5 - Logout (Priority: P2)

**Goal**: Users can log out, terminating their session and clearing cookies.

**Independent Test**: A logged-in user clicks Logout and is redirected to the
landing page as an unauthenticated visitor.

### Implementation for User Story 5

- [X] T040 [P] [US5] Add `logoutUser` function to auth service in
      `apps/backend/src/services/authService.js`
- [X] T041 [P] [US5] Add `logout` handler to auth controller in
      `apps/backend/src/controllers/authController.js`
- [X] T042 [US5] Add `POST /api/auth/logout` route to auth routes in
      `apps/backend/src/routes/authRoutes.js`
- [X] T043 [P] [US5] Extend AuthContext with `logout` action that clears state
      in `apps/frontend/src/context/AuthContext.jsx`
- [X] T044 [US5] Wire logout button in Navbar to AuthContext.logout in
      `apps/frontend/src/components/Navbar.jsx`

**Checkpoint**: All 5 user stories complete — full auth lifecycle works.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Security hardening, error handling, and validation that affect
multiple user stories

- [X] T045 [P] Create validate middleware that runs express-validator schemas
      and returns 400 with per-field errors in
      `apps/backend/src/middleware/validate.js`
- [X] T046 [P] Create rate limiter middleware with limits per constitution
      (login: 5/min, register: 3/min, change-password: 3/min) in
      `apps/backend/src/middleware/rateLimiter.js`
- [X] T047 Apply validation middleware to all auth routes in
      `apps/backend/src/routes/authRoutes.js`
- [X] T048 Apply rate limiter middleware to auth routes in
      `apps/backend/src/routes/authRoutes.js`
- [X] T049 [P] Add centralized error handler middleware in
      `apps/backend/src/index.js` catching all errors and returning
      `{ error: { code, message } }` format
- [ ] T050 Run quickstart.md validation scenarios to verify all user stories
      work end-to-end
- [X] T051 Update `apps/backend/.env.example` with all environment variables
      used during development

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user
  stories
- **User Stories (Phase 3-7)**: All depend on Foundational (Phase 2) completion
  - US3 (Protected Access) depends on US2 (Login) for working auth middleware
  - US4 (Password Change) depends on US2 + US3 for auth middleware
  - US5 (Logout) depends on US2 + US3 for auth middleware
  - US1 (Registration) and US2 (Login) can proceed in parallel
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational — No dependencies on other
  stories
- **User Story 2 (P1)**: Can start after Foundational — No dependencies on other
  stories
- **User Story 3 (P1)**: Depends on US2 — needs login flow and auth middleware
- **User Story 4 (P2)**: Depends on US3 — needs auth middleware for password
  change endpoint
- **User Story 5 (P2)**: Depends on US3 — needs auth middleware for logout
  endpoint

### Within Each User Story

- Models before services
- Services before controllers
- Controllers before routes
- Backend endpoints before frontend pages
- Backend complete before frontend integration

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T002, T004)
- All Foundational tasks marked [P] can run in parallel (T006, T007, T008)
- US1 and US2 tasks marked [P] can run in parallel within each story
- Once US1 and US2 are complete, US3 backend tasks marked [P] can run in
  parallel (T026, T027, T028)

---

## Parallel Example: User Story 1

```bash
# Launch all [P] tasks for User Story 1 together:
Task: "Create registration validation schema in validators/authValidators.js"
Task: "Create auth service with registerUser in services/authService.js"
Task: "Create Register page component in pages/Register.jsx"
Task: "Create AuthContext provider in context/AuthContext.jsx"

# Then sequential tasks:
Task: "Create auth controller with register handler"
Task: "Create auth routes with POST /api/auth/register"
Task: "Mount auth routes on Express app"
Task: "Wire Register page into React Router"
```

---

## Implementation Strategy

### MVP First (User Stories 1-3 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (Registration)
4. Complete Phase 4: User Story 2 (Login)
5. Complete Phase 5: User Story 3 (Protected Access)
6. **STOP and VALIDATE**: Test P1 stories independently
7. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → adds registration capability
3. Add User Story 2 → Test independently → adds login capability
4. Add User Story 3 → Test independently → adds route protection (MVP!)
5. Add User Story 4 → Test independently → adds password change
6. Add User Story 5 → Test independently → adds logout

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (Registration backend + frontend)
   - Developer B: User Story 2 (Login backend + frontend)
3. Once US1 + US2 complete:
   - Developer A: User Story 3 (Protected Access + Dashboard)
   - Developer B: User Story 4 (Password Change)
   - Developer C: User Story 5 (Logout)
4. Team completes Polish (Phase 8) together

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify the foundation (Phase 2) builds/runs before starting user stories
- Commit after each task or logical group
- MVP = User Stories 1-3 (all P1) — registration, login, protected access
- P2 stories (password change, logout) can be deferred to a second iteration
