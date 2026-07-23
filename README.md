# Retro App

A retrospective application with React frontend and Express.js backend.

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

## Setup

```bash
npm install
```

## Development

```bash
# Start both frontend and backend dev servers
npm run dev

# Or start individually:
npm run dev -w apps/frontend   # Frontend: http://localhost:5173
npm run dev -w apps/backend    # Backend:  http://localhost:3001
```

## Testing

```bash
npm test -w apps/frontend
npm test -w apps/backend
npm test -w shared
```

## Build

```bash
npm run build -w apps/frontend
```

## Project Structure

```
apps/
├── frontend/   React + Vite
├── backend/    Express.js
shared/         Shared constants and types
```

## Environment

Backend port is configured via `PORT` environment variable (default: 3001).
See `apps/backend/.env.example`.
