# Modules

Each folder is one part of the product. To change something, open its module.

| Module | What it covers | Used by |
| --- | --- | --- |
| `auth` | Login, sign-up, email code, password reset, session slice | everyone |
| `account` | Password and signed-in devices | every workspace |
| `workspace` | Dashboard shell, sidebar menu (`navigation.ts`), theme | every workspace |
| `admin` | Admin overview, verification decision panels | admin |
| `users` | User accounts | admin |
| `access` | Roles and blocked IP addresses | admin |
| `media` | Media library | admin |
| `doctors` | Registration wizard, doctor profile and verification | doctor, admin |
| `organizations` | Hospitals and clinics | doctor, admin |
| `memberships` | Two-way joining between doctors and organizations | doctor, admin |
| `schedules` | Doctors' bookable hours | doctor, admin |
| `appointments` | Doctor search, booking, visits, front desk | everyone |
| `records` | Medical history and visit records | everyone |
| `patients` | Patient profile | patient, admin |
| `reviews` | Doctor reviews | everyone |
| `public` | Public website | visitors |

## Inside a module

| File | Put here |
| --- | --- |
| `api.ts` | Backend endpoints (RTK Query, added with `api.injectEndpoints`) |
| `types.ts` | Response shapes |
| `options.ts` | Dropdown values accepted by the backend |
| `mappers.ts` | Form values to request bodies |
| `fields.tsx` | Form sections |
| `*.slice.ts` | Redux Toolkit state |
| `screens/` | One component per page |

## Outside the modules

- `src/app` holds routes only: each `page.tsx` picks a screen.
- `src/store` assembles the Redux store. Register new slices in `store.ts`.
- `src/shared` holds code used by many modules: UI, base API, the backend proxy, session cookies.

## State

- Server data: RTK Query. A mutation lists the tags it invalidates, and screens refetch.
- Client state: slices (`session`, `ui`, `registration`).
- Filters and page numbers stay in the URL.
- Tokens stay in httpOnly cookies. The browser calls `/api/backend/*`, which adds the token.
