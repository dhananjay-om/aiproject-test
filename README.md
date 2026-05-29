# Blog Admin Dashboard

A full-stack blog content-management admin dashboard.

- **Frontend:** React 18 + Vite + TypeScript + Tailwind + React Router + TanStack Query + Zustand + React Hook Form/Zod + TipTap (rich-text editor)
- **Backend:** Node 20 + Express + MongoDB/Mongoose + JWT (httpOnly cookies) + bcrypt + Zod

## Features

1. **Auth** — open self-signup, login/logout with rotating access + refresh tokens in httpOnly cookies.
2. **Dashboard** — summary stat cards + recent blogs.
3. **Manage Blogs** — searchable/filterable list, create/edit with a WYSIWYG editor, cover images, tags, draft/published status.
4. **Manage Categories** — full CRUD with post counts.
5. **Settings** — site identity, SEO & social, profile & password, appearance/theme.

## Prerequisites

- Node.js 20+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI

## Setup

### Backend

```bash
cd backend
cp .env.example .env        # then edit secrets / MONGODB_URI
npm install
npm run seed                # optional: demo admin + sample data
npm run dev                 # http://localhost:8080
```

Demo login after seeding: `admin@example.com` / `password123`

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev                 # http://localhost:5173
```

The Vite dev server proxies `/api` and `/uploads` to the backend at `http://localhost:8080`.

## API

All routes are under `/api/v1`. Auth uses httpOnly cookies (`acc` access token, `rfh` refresh token).
See `PLAN.md` for the full endpoint table and architecture notes.

## Scripts

| Location | Command | Purpose |
|---|---|---|
| backend | `npm run dev` | Run API with file watching |
| backend | `npm run seed` | Seed demo data |
| backend | `npm run lint` | Lint |
| frontend | `npm run dev` | Run Vite dev server |
| frontend | `npm run build` | Type-check + production build |
| frontend | `npm run typecheck` | Type-check only |
| frontend | `npm run lint` | Lint |
