# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A blog content-management admin dashboard split into two independently-run packages: `backend/` (Express + MongoDB API) and `frontend/` (React + Vite SPA). There is no root-level package or workspace tool — each package is installed and run on its own.

## Commands

Backend (`cd backend`):
- `npm run dev` — API with file watching (`node --watch`), http://localhost:8080
- `npm start` — API without watch
- `npm run seed` — wipe blogs/categories + reset demo admin, then load sample data. Login: `admin@example.com` / `password123`. Re-run any time to reset; it does NOT delete other users.
- `npm run lint` — ESLint (`--max-warnings=0`)

Frontend (`cd frontend`):
- `npm run dev` — Vite dev server, http://localhost:5173 (proxies `/api` and `/uploads` to `:8080`)
- `npm run build` — `tsc -b` typecheck + Vite production build
- `npm run typecheck` — types only
- `npm run lint` — ESLint (`--max-warnings=0`)

There is **no test suite** in this repo. Verification is done by: `npm run typecheck` + `npm run lint` (frontend), `node --check` on changed backend files, and the live curl smoke test described below.

### Local prerequisites
MongoDB must be reachable at `mongodb://127.0.0.1:27017` (or set `MONGODB_URI`). Both packages need an env file before running: `cp backend/.env.example backend/.env` and `cp frontend/.env.example frontend/.env.local`. Env is validated at startup with Zod (`backend/src/config/env.js`, `frontend/src/env.ts`) — the backend exits if required vars are missing.

## Architecture

### Backend request pipeline
Every request flows through fixed layers — keep them separate when adding features:

`routes/*.js` (wiring + `validate(schema)` + `requireAuth`) → `controllers/*.js` (HTTP only: read `req`, call service, shape response) → `services/*.js` (all business logic, **no `req`/`res`**) → `models/*.js` (Mongoose).

- **Validation**: Zod schemas live in `routes/<name>.schema.js`, shaped `{ body?, query?, params? }`. The `validate` middleware (`middleware/validate.js`) replaces `req.body`/`req.params` with parsed data but puts coerced query under **`req.validatedQuery`** (Express 4 makes `req.query` read-only) — controllers must read query from `req.validatedQuery`, not `req.query`.
- **Errors**: throw `AppError` (`utils/AppError.js`, e.g. `AppError.conflict(...)`) from services. Never craft error responses by hand. The central `errorHandler` (`middleware/errorHandler.js`) also normalizes Mongoose `ValidationError`/`CastError`, duplicate-key `11000`, and JWT errors into clean JSON `{ error: { code, message } }`. Wrap every async handler in `asyncHandler` so rejections reach it.
- **Auth**: access JWT (15 min) + opaque refresh token (30 day, bcrypt-hashed, rotated on every `/auth/refresh`) — both in **httpOnly cookies** (`acc`, `rfh`), set via `utils/tokens.js`. `requireAuth` reads the cookie or `Authorization: Bearer`. Self-signup is open and **every registered user gets role `admin`** (single-tenant tool). Tokens are never returned in JSON.
- **Google login** (optional): `POST /auth/google` takes a Google ID token (`{ credential }`) from the frontend's Google Identity Services button, verified server-side with `google-auth-library` (`authService.loginWithGoogle`), then issues the same cookies. Enabled only when `GOOGLE_CLIENT_ID` is set (frontend mirrors it as `VITE_GOOGLE_CLIENT_ID`) — when unset the endpoint returns 400 `GOOGLE_DISABLED` and the frontend hides the button. Google users have `googleId`/`provider:'google'` and **no `passwordHash`** (so `User.passwordHash` is nullable and `comparePassword` returns false for them); accounts are matched by `googleId` then linked by verified email.
- All API routes are mounted under `/api/v1`. Every router except `/auth/{register,login,refresh,logout}` and `/health` calls `requireAuth`.

### Data model relationships
`Blog.categoryId` → `Category`, `Blog.authorId` → `User`. **`Category.postCount` is denormalized** — `blogService` recomputes it via `recountCategory()` after any create/update/delete (and on both old + new category when a blog moves). If you add a write path that touches `Blog.categoryId`, you must keep this in sync. `Setting` is a **singleton** (`key: 'global'`) accessed through `Setting.getGlobal()`, which lazily creates it. Slugs are generated with `utils/slugify.js#uniqueSlug` (appends `-2`, `-3`… on collision) for both blogs and categories. Blog content is HTML produced by the TipTap editor.

### Frontend data flow
- **Server state = TanStack Query only; never put server data in Zustand.** Query hooks live in `src/api/<resource>.ts` and own their cache keys + invalidations (e.g. a blog mutation invalidates `['blogs']`, `['stats']`, `['categories']`). All HTTP goes through the shared axios instance in `src/api/client.ts` (`withCredentials: true`).
- **Token refresh is automatic**: `client.ts` has a response interceptor that, on a 401, calls `/auth/refresh` once and retries the original request (coalesced so concurrent 401s share one refresh). `/auth/*` endpoints are excluded to avoid loops.
- **Zustand is for client state only**: `authStore` mirrors the current user's identity (synced from `GET /auth/me`, never tokens); `uiStore` holds sidebar + theme (theme persisted to localStorage and applied as the `dark` class on `<html>`).
- **Auth gating**: `router.tsx` wraps all app routes in `<ProtectedRoute>`, which runs `useMe()` — spinner while loading, `<Navigate to="/login">` on error, otherwise renders `<AdminLayout>` + `<Outlet>`. Public routes (`/login`, `/register`) sit outside it. All page components are `lazy()`-loaded behind `withSuspense`.
- **Forms**: React Hook Form + Zod (`@hookform/resolvers/zod`), with the Zod schema declared in the same file as the form. UI primitives in `src/components/ui/` (`Button`, `Input`/`Field`/`Select`, `Card`, `Modal`, etc.) — reuse these rather than raw elements; styling is Tailwind with the `brand` purple scale and `@/` aliases `src/`.

### Conventions to match
Backend is ES modules (`"type": "module"`, `.js` with `import`). Mongoose models define a `toJSON` transform that maps `_id`→`id` and strips `__v`/`passwordHash` — API responses use `id`, so frontend types in `src/types/index.ts` follow suit. Image uploads (`POST /api/v1/uploads/image`, field name `image`) save to `backend/uploads/` and return an absolute URL built from `PUBLIC_BASE_URL`.

## Smoke test (no automated tests exist)
With MongoDB up, backend seeded, and `npm start` running, the end-to-end flow is: `POST /auth/login` (saves cookie) → `GET /auth/me` → create category → create blog in it → `GET /blogs/recent` → `GET /stats` → `PUT /settings` then `GET /settings` round-trip → confirm `GET /blogs` with no cookie returns 401. Use `curl -c/-b` with a cookie jar since auth is cookie-based.
