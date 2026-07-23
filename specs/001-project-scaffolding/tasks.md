# Tasks: Project Scaffolding

**Input**: Design documents from `specs/001-project-scaffolding/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Not requested in spec — test tasks excluded.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Monorepo**: `apps/frontend/`, `apps/backend/`, `shared/` per plan.md
- **Root**: `package.json`, `.gitignore` at repository root

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic directory structure

- [X] T001 Create top-level directory structure (`apps/frontend`, `apps/backend`, `shared`, and subdirectories)
- [X] T002 [P] Create root `.gitignore` ignoring `node_modules/`, `.env`, `dist/`, coverage reports
- [X] T003 [P] Create root `.gitattributes` with cross-platform line-ending settings

---

## Phase 2: Foundational (Blocking Prerequisites) — US1: Monorepo Structure (P1) 🎯 MVP

**Purpose**: Root monorepo configuration that MUST be complete before any workspace package can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Create root `package.json` with `"type": "module"`, `"workspaces": ["apps/*", "shared"]`, and `"private": true`
- [X] T005 [P] Create `apps/frontend/package.json` with `"type": "module"` and workspace name `@retro-app/frontend`
- [X] T006 [P] Create `apps/backend/package.json` with `"type": "module"` and workspace name `@retro-app/backend`
- [X] T007 [P] Create `shared/package.json` with `"type": "module"` and workspace name `@retro-app/shared`
- [X] T008 Run `npm install` at root to verify workspace linkage — all three workspaces resolve

**Checkpoint**: Foundation ready — user story implementation can now begin in parallel

---

## Phase 3: User Story 2 — Scaffold Frontend with React + Vite (Priority: P1) 🎯 MVP

**Goal**: Frontend package with React, Vite, dev server, and HMR.

**Independent Test**: Run `npm run dev` in `apps/frontend` — Vite dev server starts and serves the React app at localhost:5173.

- [X] T009 [US2] Install React and Vite dependencies in `apps/frontend` (`react`, `react-dom`, `vite`, `@vitejs/plugin-react`)
- [X] T010 [P] [US2] Create `apps/frontend/vite.config.js` with React plugin and dev server config
- [X] T011 [P] [US2] Create `apps/frontend/index.html` as Vite entry point
- [X] T012 [US2] Create `apps/frontend/src/main.jsx` as React mount point
- [X] T013 [US2] Create `apps/frontend/src/App.jsx` with minimal welcome component
- [X] T014 [US2] Add `dev`, `build`, and `preview` scripts to `apps/frontend/package.json`
- [X] T015 [US2] Verify `npm run dev` starts the Vite dev server and serves the app

**Checkpoint**: Frontend runs standalone — Vite dev server, HMR, and build all functional.

---

## Phase 4: User Story 3 — Scaffold Backend with Express.js (Priority: P1) 🎯 MVP

**Goal**: Backend package with Express.js, health-check endpoint, and error handling.

**Independent Test**: Start server with `npm run dev` in `apps/backend` — `GET /health` returns 200.

- [X] T016 [P] [US3] Install Express.js dependency in `apps/backend`
- [X] T017 [P] [US3] Create `apps/backend/src/index.js` with Express app, port binding, and environment config
- [X] T018 [US3] Implement `GET /health` endpoint returning `{"status":"ok","timestamp":"..."}` in `apps/backend/src/index.js`
- [X] T019 [US3] Implement 404 catch-all handler for unknown routes in `apps/backend/src/index.js`
- [X] T020 [US3] Implement global error-handling middleware in `apps/backend/src/index.js`
- [X] T021 [US3] Create `.env.example` in `apps/backend/` with `PORT=3001`
- [X] T022 [US3] Add `dev` script (with `--watch` or `nodemon`) to `apps/backend/package.json`

**Checkpoint**: Backend runs standalone — health check, 404, and error handling all functional.

---

## Phase 5: User Story 4 — Create Shared Types Package (Priority: P2)

**Goal**: Shared package exposing constants and types importable by both frontend and backend.

**Independent Test**: Import shared module in both `apps/frontend` and `apps/backend` — resolves without errors.

- [X] T023 [P] [US4] Create `shared/src/constants.js` with shared constants (HTTP status codes, API base paths)
- [X] T024 [P] [US4] Create `shared/src/index.js` as entry point re-exporting all shared modules
- [X] T025 [US4] Verify import resolution from both `apps/frontend` and `apps/backend`

**Checkpoint**: Shared types importable from all workspace packages.

---

## Phase 6: User Story 5 — Unified Dev Scripts (Priority: P2)

**Goal**: Single root command starts both frontend and backend dev servers concurrently.

**Independent Test**: Run `npm run dev` at root — both servers start and display color-coded logs.

- [X] T026 [US5] Install `concurrently` as root devDependency
- [X] T027 [US5] Add root `dev` script: `"concurrently \"npm run dev -w apps/frontend\" \"npm run dev -w apps/backend\""` in root `package.json`
- [X] T028 [US5] Verify `npm run dev` starts both servers and output is distinguishable

**Checkpoint**: Single command runs both dev servers.

---

## Phase 7: User Story 6 — Configure Testing Framework (Priority: P3)

**Goal**: Vitest configured in every workspace package with a working `test` script.

**Independent Test**: Run `npm test` in any workspace — Vitest executes and reports results.

- [X] T029 [P] [US6] Install `vitest` as devDependency in `apps/frontend`
- [X] T030 [P] [US6] Create `apps/frontend/vitest.config.js` with Vite integration
- [X] T031 [P] [US6] Add `test` script to `apps/frontend/package.json`
- [X] T032 [P] [US6] Install `vitest` as devDependency in `apps/backend`
- [X] T033 [P] [US6] Create `apps/backend/vitest.config.js` with basic config
- [X] T034 [P] [US6] Add `test` script to `apps/backend/package.json`
- [X] T035 [P] [US6] Install `vitest` as devDependency in `shared`
- [X] T036 [P] [US6] Create `shared/vitest.config.js` with basic config
- [X] T037 [P] [US6] Add `test` script to `shared/package.json`
- [X] T038 [US6] Create placeholder test file in each `__tests__/` directory — run `npm test` across all workspaces and confirm zero failures

**Checkpoint**: Vitest configured and reporting in all packages.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and cleanup across all stories.

- [X] T039 [P] Verify all `package.json` files use ESModule (`"type": "module"`)
- [X] T040 [P] Run `npm install` clean install from root to verify no dependency conflicts
- [X] T041 Run quickstart.md validation scenarios end-to-end
- [X] T042 Document environment variables and setup steps in root `README.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational — US1 (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **US2 Frontend (Phase 3)**: Depends on Foundational (Phase 2) — independent of US3/US4
- **US3 Backend (Phase 4)**: Depends on Foundational (Phase 2) — independent of US2/US4
- **US4 Shared (Phase 5)**: Depends on Foundational (Phase 2) — independent of US2/US3
- **US5 Unified Dev (Phase 6)**: Depends on US2 (Phase 3) and US3 (Phase 4) complete
- **US6 Testing (Phase 7)**: Depends on US2, US3, US4 (Phases 3–5) — packages must exist
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (Monorepo)**: P1 — Foundation, blocks all other stories
- **User Story 2 (Frontend)**: P1 — Independent of US3, US4
- **User Story 3 (Backend)**: P1 — Independent of US2, US4
- **User Story 4 (Shared)**: P2 — Independent of US2, US3
- **User Story 5 (Unified Dev)**: P2 — Depends on US2 + US3
- **User Story 6 (Testing)**: P3 — Depends on US2 + US3 + US4

### Within Each User Story

- Package config before source files
- Core implementation before verification
- Story complete before moving to next priority

### Parallel Opportunities

- All Phase 1 (Setup) tasks marked [P] can run in parallel
- Phase 2 (Foundational) tasks T005–T007 are [P] (independent package.json files)
- Phases 3–5 (US2, US3, US4) can run in parallel — they touch different workspace directories
- All testing tasks T029–T037 are [P] (different packages, independent configs)
- Phase 8 polish tasks T039–T040 are [P]

---

## Parallel Example: US2 + US3 + US4 (Phases 3–5)

```bash
# All three packages can be scaffolded in parallel:
Task: "Frontend scaffold (US2) — apps/frontend/"
Task: "Backend scaffold (US3) — apps/backend/"
Task: "Shared types (US4) — shared/"
```

---

## Implementation Strategy

### MVP First (US1 + US2 + US3 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (US1) — CRITICAL, blocks everything
3. Complete Phase 3: US2 (Frontend)
4. Complete Phase 4: US3 (Backend)
5. **STOP and VALIDATE**: Run quickstart.md — both servers work independently
6. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → Monorepo with empty workspaces
2. Add US2 Frontend → Dev server running, test independently
3. Add US3 Backend → Health check working, test independently
4. Add US4 Shared → Types shared, test independently
5. Add US5 Unified Dev → Single command, test independently
6. Add US6 Testing → Test framework ready, run all tests

### Parallel Team Strategy

With multiple developers:

1. Team completes Phases 1–2 (Setup + Foundational) together
2. Once Foundational is done:
   - Developer A: Phase 3 — Frontend (US2)
   - Developer B: Phase 4 — Backend (US3)
   - Developer C: Phase 5 — Shared (US4)
3. All three merge and integrate → Phase 6 (US5 — Unified Dev)
4. Any developer can handle Phase 7 (US6 — Testing) and Phase 8 (Polish)

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- All `package.json` files must include `"type": "module"` per constitution
- No cross-package internal imports — only `shared/` exports may be shared
