# Running LifePilot

## Requirements

- Node.js 20 or newer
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
npm install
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

### MongoDB driver audit mitigation

`npm audit --omit=dev` still reports two critical MongoDB driver findings under the pinned Mongoose 8.24.11 dependency. Keep Mongoose 8 pinned; do not use `npm audit fix --force` or upgrade to Mongoose 9 without explicit approval.

- The verified runtime connection uses a non-SRV `mongodb://` URI. This avoids the SRV lookup path affected by [GHSA-qmhq-mh7j-xr7c](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c).
- Neither the server source nor the verified runtime URI sets `timeoutMS`, the condition required for [GHSA-77w5-j825-v4qm](https://github.com/advisories/GHSA-77w5-j825-v4qm).
- The runtime URI does not request OIDC, and the server source does not configure OIDC callbacks, which are required for the affected scenario in [GHSA-c5cf-gf4q-92vj](https://github.com/advisories/GHSA-c5cf-gf4q-92vj).

These mitigations reduce the applicability of the advisories to the current configuration; they do not upgrade the vulnerable package or make the audit clean. Keep the audit-remediation task open and revisit after the Mongoose major-version policy is reviewed.
