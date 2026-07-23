# Quickstart: Project Scaffolding Validation

**Phase**: 1 — Design & Contracts
**Date**: 2026-07-23

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

## Setup

```bash
# Install all workspace dependencies
npm install

# Verify workspace linkage
npm ls --workspaces
```

Expected: All workspace packages (`apps/frontend`, `apps/backend`, `shared`) are listed without errors.

## Validation Scenarios

### 1. Monorepo Structure

```bash
# Root package.json must declare workspaces
grep -c '"workspaces"' package.json   # Expected: 1

# Workspace directories must exist
Test-Path apps/frontend/package.json   # Expected: True
Test-Path apps/backend/package.json    # Expected: True
Test-Path shared/package.json          # Expected: True
```

### 2. Frontend Dev Server

```bash
# Start frontend dev server
cd apps/frontend
npm run dev
```

- Open http://localhost:5173
- Expected: React app renders in browser
- HMR check: Edit `App.jsx` — change should appear without full reload

### 3. Backend Health Check

```bash
# Start backend server
cd apps/backend
npm run dev
```

- `curl http://localhost:3001/health`
- Expected: `{"status":"ok","timestamp":"<ISO timestamp>"}`

- `curl http://localhost:3001/nonexistent`
- Expected: 404 JSON response with descriptive error

### 4. Unified Dev Script

```bash
# From root — starts both servers
npm run dev
```

- Expected: Both frontend (5173) and backend (3001) start
- Output shows color-coded logs for each process

### 5. Shared Types Import

```bash
# Verify shared import in frontend
cd apps/frontend
node -e "import('shared/src/index.js').then(m => console.log('OK'))" --input-type=module

# Verify shared import in backend
cd apps/backend
node -e "import('shared/src/index.js').then(m => console.log('OK'))" --input-type=module
```

- Expected: Both resolve without errors

### 6. Vitest Configuration

```bash
# Run tests from workspace package
cd apps/frontend
npm test

cd apps/backend
npm test

cd shared
npm test
```

- Expected: Each reports "No test files found" (or passes any existing tests) without configuration errors

### 7. Production Build

```bash
cd apps/frontend
npm run build
```

- Expected: `dist/` directory created with production assets

## Expected Success Criteria Verification

| Criterion | How to Verify |
|-----------|---------------|
| SC-001: Single install | Run `npm install` at root — completes without errors |
| SC-002: Servers start in 30s | Run `npm run dev` — both servers respond within 30s |
| SC-003: HMR in 2s | Edit a component — browser updates within 2s |
| SC-004: Unified test command | Configure root `npm test` to run all workspaces — all execute |
| SC-005: Shared types resolve | Frontend and backend import from `shared/` — no errors |

## Contracts Reference

- [Backend Health API](./contracts/health-api.md)
- [Vite Dev Server Config](./contracts/vite-config.md)
