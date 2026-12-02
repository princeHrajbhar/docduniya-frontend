# docduniya-frontend

Next.js 16 + Redux Toolkit frontend for the DocDuniya backend (`../docduniya-backend`):
sign-in and registration, plus the admin, doctor and patient workspaces.

## Run it with the backend

```bash
# docduniya-backend/.env
PORT=5000
FRONTEND_URL=http://localhost:3000   # used in password-reset and email links

# docduniya-frontend/.env.local  (see .env.example)
API_URL=http://localhost:5000/api
```

```bash
cd ../docduniya-backend && npm run admin:create   # first super-admin, once
cd ../docduniya-backend && npm run dev
cd ../docduniya-frontend && npm install && npm run dev   # http://localhost:3000
```

Sign-up needs working SMTP (email codes). Certificate and report uploads need Amazon S3.

## Where the code lives

```
src/app       routes only; each page picks a module screen
src/modules   one folder per feature (see src/modules/README.md)
src/shared    UI, base API, backend proxy, session cookies
src/store     Redux Toolkit store
```

## How it talks to the backend

- Screens use RTK Query (`modules/<name>/api.ts`). The browser calls `/api/backend/*`, and
  `shared/api/proxy.ts` forwards it with the access token from an httpOnly cookie.
- Sign-in, sign-up and sign-out are server actions, so tokens never reach the browser.
- `src/proxy.ts` refreshes expired tokens.

## Verification, organizations and booking

1. A doctor uploads a registration certificate and submits; an admin verifies.
2. A doctor registers an organization, uploads its certificate and submits; an admin verifies.
3. A verified doctor sends a join request, or a verified organization invites them. They
   become a member when both sides accept.
4. The organization creator adds the doctor's schedule.
5. A patient searches, picks a slot and books. The front desk or doctor checks them in, and
   the doctor consults and writes the visit record.

## Not connected yet

The public website's doctor directory, doctor pages and booking, the home page lead form and
the contact form do not use this backend: it has no endpoints for signed-out visitors.
Patients search and book after signing in (`/patient/find`). The admin "book for a patient"
action has no screen yet.
