# Implementation Plan: Project Scaffolding

**Branch**: `001-project-scaffolding` | **Date**: 2026-07-23 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-project-scaffolding/spec.md`

## Summary

Scaffold a monorepo with React + Vite frontend (`apps/frontend`) and Express.js backend (`apps/backend`), plus a shared types package (`shared`). The monorepo uses npm workspaces, ESModule syntax, Vitest for testing, and a root-level `dev` script to run both servers concurrently.

## Technical Context

**Language/Version**: JavaScript (ESModule), Node.js 18+

**Primary Dependencies**: React, Vite, Express.js, npm workspaces, concurrently

**Storage**: MongoDB + Mongoose (per constitution; database connection setup is out of scope for scaffolding)

**Testing**: Vitest

**Target Platform**: Modern browsers (frontend), Node.js 18+ (backend)

**Project Type**: Web application (monorepo: frontend + backend + shared)

**Performance Goals**: N/A — scaffolding feature, no performance targets

**Constraints**: ESModule-only across all packages; npm workspaces layered isolation; no cross-package internal imports — only `shared/` exports may be shared

**Scale/Scope**: Foundation setup for a retrospective app; supports up to 10k users at full build

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Monorepo Architecture | ✅ PASS | `apps/frontend`, `apps/backend`, `shared` as npm workspace packages |
| I. ESModule | ✅ PASS | `"type": "module"` in every package.json |
| I. Shared types isolation | ✅ PASS | Only `shared/` exports shared; no direct internal imports |
| IV. Vitest testing | ✅ PASS | Vitest configured per package with `test` script |
| IV. Tests before implementation | ✅ PASS (P3) | Test config included; Red-Green-Refactor enforced in workflow |
| V. Input validation | ✅ PASS (post-scaffold) | Middleware-ready Express setup; validation added per future feature |

**Gate verdict**: ✅ PASS — all constitution principles satisfied. No violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/001-project-scaffolding/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
apps/
├── frontend/
│   ├── package.json         # React + Vite deps, ESModule
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── __tests__/
├── backend/
│   ├── package.json         # Express.js deps, ESModule
│   └── src/
│       ├── index.js         # Server entry, health-check route
│       ├── models/
│       ├── services/
│       ├── api/
│       └── __tests__/

shared/
├── package.json             # Shared types/constants, ESModule
└── src/
    ├── index.js
    └── __tests__/

package.json                 # Root: npm workspaces, dev script
```

**Structure Decision**: Option 2 (Web application) — monorepo with `apps/frontend` and `apps/backend` per the constitution, plus `shared/` for cross-package types.

## Complexity Tracking

*Not required — constitution check passed with no violations.*
