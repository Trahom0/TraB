# Frontend–Backend Handoff (v72)

## Overview
- Stack: Vite + React 18 + TypeScript + Tailwind + @tanstack/react-query 5 + react-router-dom 6.
- API base: `VITE_API_BASE_URL` (default `http://localhost:3000/api`). WebSocket base: `VITE_WS_URL`. Auth uses JWT access + refresh tokens.

## Environment & Setup
1) Copy `.env` (example below) and adjust per backend URL:
```
VITE_API_BASE_URL=http://localhost:3000/api
VITE_WS_URL=ws://localhost:3000
VITE_AUTH_ENABLED=true
```
2) Install: `npm install`
3) Run dev: `npm run dev`
4) Optional dev tooling in browser console:
   - `window.devTools.getAuthState()` – current auth.
   - `window.devTools.clearCache()` – clear local/session storage.
   - `window.backendTests.runAll("email","password")` – quick smoke of `/health`, `/auth/login`, `/guardians`.

## API Contract
### Standard response envelope
```ts
export interface ApiErrorResponse {
  success: false;
  error: { code: string; message: string; details?: any };
}
export interface ApiSuccessResponse<T = any> {
  success: true;
  data: T;
  message?: string;
}
export type ApiResponse<T = any> = ApiSuccessResponse<T> | ApiErrorResponse;
```
Frontend expects `success: true` with `data`, otherwise throws using `error.message`.

### Auth flows
- `POST /auth/login` → `{ user, token, refreshToken }` (either direct payload or wrapped in `data`).
- `POST /auth/refresh` → `{ token, refreshToken? }`
- `POST /auth/logout`
Tokens are stored in localStorage keys: `auth_token`, `refresh_token`, `user`. Authorization header: `Bearer <token>`.

### Error handling
- Non-2xx or `{ success:false }` responses raise `ApiError(status, code, message)`.
- React Query retry rules: no retries on most 4xx (except 408/429 up to 2x); 5xx up to 3 retries with exp backoff.
- Requests support `AbortSignal` for cancellation via React Query.

### Endpoints used (expected)
- `GET /health` (ApiHealthIndicator)
- `GET /dashboard/stats`
- Guardians: CRUD `/guardians`, `/guardians/:id`
- Orphans: CRUD `/orphans`, `/orphans/:id`
- Sponsors: CRUD `/sponsors`, `/sponsors/:id`
- Sponsorships: CRUD `/sponsorships`, `/sponsorships/:id`
- Transactions: CRUD `/transactions`, `/transactions/:id`
- Audit logs: `/audit-logs`
- Uploads: `/upload` (auth header; FormData) and `/documents/:id` delete (see `src/services/upload.ts`)
- Export: `/export/:entityType` (CSV) and `/reports/:reportType/pdf` (see `src/services/export.ts`)

### Filtering & pagination
`QueryParams` accepted by list endpoints:
```
page?: number; limit?: number; search?: string; status?: string;
city?: string; startDate?: string; endDate?: string;
sortBy?: string; sortOrder?: 'asc' | 'desc';
```
Paginated response shape:
```
{ data: T[]; pagination: { total; page; limit; totalPages } }
```

## Data Contracts (TypeScript)
Located in `src/types/index.ts`:
- `Guardian`, `Orphan`, `Sponsor`, `Sponsorship`, `Transaction`, `AuditLog`
- Auth: `User`, `LoginCredentials`, `AuthResponse`
- API: `ApiResponse`, `ApiErrorResponse`, `ApiSuccessResponse`, `PaginatedResponse`, `QueryParams`

## Frontend API Layer
`src/services/api.ts`
- Central request handler with:
  - Standard ApiResponse parsing.
  - 401 auto-refresh queue (uses `authService.refreshToken()`, replays queued requests).
  - Performance measurement (logs slow ops in dev).
  - Mock fallback controlled by `VITE_USE_MOCK_DATA`.
  - Methods for all entities plus `getDashboardStats`, `getAuditLogs`, generic `get/post/put/delete`.

`src/services/auth.ts`
- Implements login/logout/refresh, local token/user storage, and accessors.

`src/utils/error.ts`
- `ApiError` class and helper to normalize thrown errors.

## UI Expectations for Backend
- Guardian list/profile relies on fields: id, name, email, phone, city, nationalId, relationshipType, verificationStatus, orphansCount, joinDate, documents[].
- Guardian profile page expects guardian details + list of orphans (rows).
- Guardian table “sort by name” was removed; filters: search, status, city.
- Dashboard expects stats: totalGuardians, totalOrphans, activeSponsors, monthlyContributions, activityData[], recentAlerts[].
- ApiHealthIndicator expects `{ status: string }` from `/health`.
- Upload service expects `/upload` to return `{ url: string }` for uploaded documents.
- Export service streams CSV/PDF blobs for the given endpoints.

## Testing Hooks for Backend
- `window.backendTests.runAll(email, password)` (dev only) hits `/health`, `/auth/login`, then `/guardians` with the returned token.
- React Query Devtools enabled in dev (`F12` React Query panel).

## Handoff Checklist
- [ ] Provide base URLs for API and WebSocket.
- [ ] Confirm all endpoints above exist and return the standard response envelope.
- [ ] Ensure CORS allows Vite dev origin.
- [ ] Implement refresh token rotation and honor Authorization header.
- [ ] Return pagination metadata as specified.
- [ ] Populate dashboard stats fields to avoid UI placeholders.
- [ ] Implement `/health` returning `{ status: 'ok' }`.
- [ ] Support upload/delete endpoints used by `uploadService`.
- [ ] Support export/report endpoints used by `exportService`.

## File Map (relevant to backend integration)
- `src/services/api.ts` – API client, standard response handling, refresh logic.
- `src/services/auth.ts` – auth storage + login/refresh.
- `src/services/export.ts`, `src/services/upload.ts` – file/export helpers.
- `src/utils/backendTests.ts` – smoke tests bound to `window.backendTests` in dev.
- `src/types/index.ts` – contracts shared across app.
