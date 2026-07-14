# Accessa — RBAC Frontend

A React + Bootstrap frontend for the `Rbac-App` Node/Express backend. Covers
registration, email verification, login (with optional 2FA), Google OAuth
entry point, password reset, a role-aware dashboard, 2FA (TOTP) setup with a
QR code, and an admin-only user directory.

## Stack

- React 19 + Vite
- React Router v7
- Axios (with automatic access-token refresh on 401)
- Bootstrap 5 (responsive layout, forms, nav, tables)
- `qrcode.react` for the 2FA QR code

## Setup

```bash
npm install
npm run dev
```

The app runs on `http://localhost:5173` by default. It talks to the backend
at the URL configured in `.env`:

```
VITE_API_URL=http://localhost:5000
```

Change this if your backend runs elsewhere.

## Backend changes required (already applied to the copy in `Rbac-App/`)

Your backend had **no CORS middleware**, so a separately-hosted frontend
could not call it at all (and cookies wouldn't be sent/received). Two small
changes were made:

1. Added the `cors` package to `package.json`.
2. In `src/app.ts`, added:
   ```ts
   app.use(cors({
       origin: (process.env.CORS_ORIGIN || "http://localhost:5173").split(",").map(s => s.trim()),
       credentials: true,
   }))
   ```
3. Added `CORS_ORIGIN=http://localhost:5173` to `.env`.

No other backend logic was touched. Run `npm install` in the backend folder
to pull in `cors` before starting it.

## Pages → API endpoints

| Page | Endpoint(s) |
|---|---|
| `/register` | `POST /auth/register` |
| `/verify-email?token=...` | `GET /auth/verify-email` |
| `/login` | `POST /auth/login`, `POST /auth/refresh` (on load) |
| `/forgot-password` | `POST /auth/forget-password` |
| `/reset-password?token=...` | `POST /auth/reset-password` |
| `/dashboard` | `GET /user/me` (via auth context) |
| `/security` | `POST /auth/2fa/setup`, `POST /auth/2fa/verify` |
| `/admin/users` (admin only) | `GET /admin/users` |
| "Continue with Google" | full-page link to `GET /auth/google` |

## Auth flow notes

- The access token lives only in memory (never localStorage), attached to
  requests via an Axios interceptor.
- The refresh token is the backend's httpOnly cookie; the frontend calls
  `POST /auth/refresh` on load (and automatically on any 401) to obtain a new
  access token, so a page reload keeps you signed in without exposing the
  refresh token to JS.
- `ProtectedRoute` redirects unauthenticated users to `/login`, and redirects
  users without the required role to `/unauthorized`.

## Known backend behavior to be aware of

- `GET /auth/google/callback` currently responds with **raw JSON** (it
  doesn't redirect back into the SPA with tokens). Clicking "Continue with
  Google" navigates away from the React app; after Google redirects back,
  you'll land on a JSON page rather than back inside the app. If you want a
  seamless SPA experience, the backend callback would need to redirect to a
  frontend URL (e.g. `http://localhost:5173/oauth/callback?token=...`)
  instead of returning JSON directly — happy to wire that up if you'd like.
- The `.env` `GOOGLE_REDIRECT_URI` value has literal quotes in it
  (`"http://localhost:5000/auth/google/callback"`), which can cause a
  redirect URI mismatch with Google. Consider removing the quotes.
