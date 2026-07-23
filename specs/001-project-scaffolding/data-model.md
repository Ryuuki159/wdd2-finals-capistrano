# Data Model: Project Scaffolding

**Phase**: 1 — Design & Contracts
**Date**: 2026-07-23

## Overview

This feature scaffolds the project structure. The data model describes the workspace package layout rather than application-domain entities. Application entities (games, retrospectives, users) are out of scope for this feature.

## Entities

### Monorepo Root

The top-level orchestrator that links all workspace packages.

| Field | Type | Description |
|-------|------|-------------|
| `package.json` | File | Declares `workspaces: ["apps/*", "shared"]`, root-level scripts, and shared devDependencies |
| `.gitignore` | File | Ignores `node_modules/`, `.env`, `dist/`, coverage reports |

**Relationships**: Parent to all workspace packages via npm workspaces.

### Frontend Package (`apps/frontend`)

React + Vite application serving the UI.

| Field | Type | Description |
|-------|------|-------------|
| `package.json` | File | Declares React, Vite, and frontend-specific dependencies |
| `vite.config.js` | File | Vite configuration (React plugin, dev server port, build output) |
| `index.html` | File | HTML entry point for Vite |
| `src/` | Directory | Application source code (components, pages, services) |
| `src/__tests__/` | Directory | Vitest test files |

**Validation rules**:
- ESModule syntax (`"type": "module"`) enforced
- No direct imports from `apps/backend/*`
- Imports from `shared/` resolve via workspace reference

**State**: Stateless — served as static assets after build.

### Backend Package (`apps/backend`)

Express.js API server.

| Field | Type | Description |
|-------|------|-------------|
| `package.json` | File | Declares Express.js and backend-specific dependencies |
| `src/index.js` | File | Server entry point: Express app setup, health-check route, listen |
| `src/api/` | Directory | Route handlers |
| `src/models/` | Directory | Mongoose schema definitions |
| `src/services/` | Directory | Business logic layer |
| `src/__tests__/` | Directory | Vitest test files |

**Validation rules**:
- ESModule syntax enforced
- No direct imports from `apps/frontend/*`
- Server binds to configurable `PORT` (default: 3001)

**State transitions**: Server lifecycle — `starting → listening → error`

### Shared Package (`shared`)

Cross-package types, constants, and utilities.

| Field | Type | Description |
|-------|------|-------------|
| `package.json` | File | Minimal package with `"type": "module"`, no runtime deps |
| `src/index.js` | File | Entry point re-exporting all shared modules |
| `src/constants.js` | File | Shared constants (e.g., HTTP status codes, game age threshold) |

**Validation rules**:
- ESModule syntax enforced
- Must not import from `apps/*`
- Only this package's exports may be shared across frontend and backend
