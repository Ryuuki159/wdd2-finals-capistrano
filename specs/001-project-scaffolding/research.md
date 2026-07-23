# Research: Project Scaffolding

**Phase**: 0 — Research & Unknowns Resolution
**Date**: 2026-07-23

## Overview

All technical decisions were well-defined by the feature specification and project constitution. No NEEDS CLARIFICATION markers required. This document captures the rationale for each technology choice.

## Technology Decisions

### Monorepo Manager: npm Workspaces

- **Decision**: npm workspaces (built-in, no external tool)
- **Rationale**: Constitution mandates npm workspaces. Zero additional dependencies. All standard npm commands (`npm install`, `npm test`) work across workspaces natively.
- **Alternatives considered**: Yarn workspaces, pnpm workspaces, Turborepo, Nx

### Frontend Framework: React + Vite

- **Decision**: React 18+ with Vite 5+
- **Rationale**: Spec-defined. Vite provides fast HMR, ESModule-native dev server, and optimized production builds.
- **Alternatives considered**: Create React App (deprecated), Next.js (SSR overkill for this project), Parcel

### Backend Framework: Express.js

- **Decision**: Express.js 4+
- **Rationale**: Spec-defined. Minimal, well-documented, middleware-friendly REST API framework.
- **Alternatives considered**: Fastify, Koa, Hapi

### Testing Framework: Vitest

- **Decision**: Vitest
- **Rationale**: Constitution-mandated. Native ESModule support, Vite-compatible config, fast watch mode, Jest-compatible API.
- **Alternatives considered**: Jest (requires additional transforms for ESM), Mocha

### Concurrent Dev Servers: concurrently

- **Decision**: `concurrently` npm package
- **Rationale**: Industry standard for running multiple npm scripts in parallel. Simple, well-maintained, color-coded output.
- **Alternatives considered**: npm-run-all (deprecated in favor of concurrently), shell `&` backgrounding

### Database: MongoDB + Mongoose

- **Decision**: MongoDB + Mongoose (scaffold config only; connection setup out of scope)
- **Rationale**: Constitution-mandated. Mongoose provides schema validation at the ODM layer.
- **Alternatives considered**: Prisma, Sequelize, raw MongoDB driver

### Package Convention: ESModule

- **Decision**: `"type": "module"` in all package.json files
- **Rationale**: Constitution-mandated. Enables `import`/`export` syntax natively without transpilation.
- **Alternatives considered**: CommonJS (`.cjs` extensions for exceptions if needed)

### Port Convention

- **Decision**: Backend on `PORT=3001`, Frontend on Vite default `5173`
- **Rationale**: Spec assumption. 3001 avoids conflicts with common 3000 (many apps). 5173 is Vite default.
- **Alternatives considered**: 3000/8080, dynamic port allocation

## Dependency Versions

Version ranges use caret (`^`) for flexibility. Exact versions pinned in `package-lock.json`.

| Dependency | Recommended Range |
|------------|-------------------|
| Node.js | `>=18.0.0` |
| npm | `>=9.0.0` |
| react | `^18.2.0` |
| react-dom | `^18.2.0` |
| vite | `^5.0.0` |
| @vitejs/plugin-react | `^4.0.0` |
| express | `^4.18.0` |
| concurrently | `^8.0.0` |
| vitest | `^1.0.0` |
| mongoose | `^8.0.0` |
