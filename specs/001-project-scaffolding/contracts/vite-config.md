# Vite Dev Server Configuration Contract

**Domain**: Frontend

**Purpose**: Define the Vite development server contract for the frontend package.

## Configuration

| Property | Value | Description |
|----------|-------|-------------|
| Dev server port | `5173` (default) | Configurable via env or Vite config |
| HMR | Enabled | Hot Module Replacement for fast development |
| Plugin | `@vitejs/plugin-react` | Required for JSX support |
| Build output | `dist/` | Production build directory |

## Dev Server Behavior

- Serves the React app from `index.html` at the project root
- Automatically reloads on file changes via HMR
- Proxies API requests to the backend (configured per feature as needed)
- Generates source maps in development mode

## Build Contract

| Property | Value |
|----------|-------|
| Build command | `npx vite build` |
| Output directory | `dist/` |
| Output format | ESModule bundle |
| Asset hashing | Enabled for cache busting |
