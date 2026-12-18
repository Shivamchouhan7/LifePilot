# Running LifePilot

## Requirements

- Node.js 20.19.0 or newer
- MongoDB connection available to the backend

## Backend

From PowerShell:

```powershell
Set-Location C:\github\LifePilot\server
Copy-Item .env.example .env
```

Set the required values in `server/.env` without sharing or printing the secrets:

- `NODE_ENV=development`
- `PORT=3000`
- `MONGODB_URI` set to your MongoDB connection string
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` set to different random values of at least 32 characters
- `CLIENT_ORIGIN=http://localhost:5173`
- `ALLOW_REGISTRATION=true` for local account creation

Install dependencies once and start the API:

```powershell
npm ci
npm run dev
```

The health endpoint is `http://localhost:3000/api/health`.

## Frontend

In a second PowerShell terminal:

```powershell
Set-Location C:\github\LifePilot\client
npm install
npm run dev
```

The Vite development server prints the local URL, normally `http://localhost:5173`. The client defaults to API mode and reads `VITE_API_URL` (default `http://localhost:3000/api`). To use local demo data instead, set `VITE_USE_MOCK=true` in the client environment.

Create an account through `/register`, then sign in through `/login`. API mode does not import demo records from localStorage. Settings export in API mode downloads server-backed tasks, applications, learning goals, projects, notes, standalone events, and settings; mock mode exports browser-local data.

## Backend checks

From `server/`, run:

```powershell
npm run lint
npm test
npm audit --omit=dev
```

### MongoDB driver checks

Run `npm ls mongodb` from `server/` to check both Mongoose and the in-memory test server. Both should resolve MongoDB driver 7.9.0 or newer. Run `npm audit --omit=dev` with registry access to check production dependencies and `npm audit` to include test tooling.
