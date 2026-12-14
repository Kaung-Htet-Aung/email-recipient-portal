# AGENTS.md

Centralized Email Recipient Management Portal. `backend/` (NestJS 12 + Prisma 6.19.3 + SQL Server, schemas `workflow` and `employee`) and `frontend/` (Next.js 16 + Tailwind v4 + shadcn-style UI). Not a monorepo/no workspace — run package scripts inside each folder.

## Hard business rule
NOT an email-sending or approval system. It only centrally manages applications, departments, recipients and email lists. External apps read recipient data directly from the single shared database — the portal exposes **no** integration API and **no** API-key/credential feature. Never add SMTP/sending/approval features. Legacy credential/credential-guard code has been removed; do not revive it.

## Business flow (step by step)
The portal is configuration-only; it ends at "recipient data is in the shared DB for other apps to read":
1. **Admin registers the app and org structure.** Create `Application` (e.g. MEDICAL) and `Department`s. Toggling an application/department to INACTIVE stops it being usable.
2. **Admin registers recipients.** Create `EmailRecipient` (employee code, name, email, department). Only ACTIVE recipients are ever meaningful.
3. **Admin builds email lists.** Create `EmailList` under an application (unique code per application, e.g. `MEDICAL_CLAIM_APPROVERS`) and assign recipients via `EmailListRecipient` with a type (`TO`/`CC`/`BCC`) and numeric `priority` (lower = earlier). Admin add/edit reorders via `beforeRecipientId`/`afterRecipientId` and stores an optional `role`.
4. **External apps consume the shared DB directly** in their own logic (sending, triaging). The portal never sends, approves, or tracks anything beyond the admin audit log (`audit_logs` records every admin change/login).

## Backend (NestJS) — quirks; do not "modernize"
- Deliberately **CommonJS**: `backend/package.json` has no `"type": "module"`; tsconfig is `module: "commonjs"`, `moduleResolution: "node"`, `ignoreDeprecations: "6.0"`. Source imports are extensionless (no `.js`). Re-enabling ESM or adding extensions breaks the build.
- `npm run lint` = **oxlint** (not eslint). Tests = vitest (`npm run test`). Build = `npm run build`.
- **Prisma pinned to 6.19.3** (`@prisma/client`, `prisma`). `backend/prisma/migrations/` is empty; there are no active migrations. Schema changes are managed in `backend/prisma/schema.prisma` and applied manually/SQL scripts under `backend/prisma/sql/`. Do not assume `prisma migrate dev` or `prisma migrate deploy` will work without review.
- Auth uses **custom JWT guards**, not Passport. `@nestjs/passport`, `passport`, and `passport-jwt` have been removed. `AuthModule` is not a global Passport re-export.
- Default admin is created on boot by `AdminSeederService` from `ADMIN_EMAIL` / `ADMIN_DEFAULT_PASSWORD` env (defaults `admin@mis.com` / `Admin@123`) and is granted app access via `appAccessForUserRole`.

## Prisma schema / seed facts
- Tables are snake_case via `@@map` though Prisma models are PascalCase. Columns keep Prisma camelCase names (e.g. `applicationId`, `emailListId`). SQL Server queries should quote identifiers as needed; this is not MySQL, so do not use backtick guidance.
- `backend/prisma/seed.ts` upserts apps (MEDICAL, HR), departments, recipients, email lists, memberships, and the default admin user. It no longer seeds credentials. Safe to re-run, but review `backend/prisma/sql/002_seed_app_access.sql` and `003_normalize_role_app_access.sql` before rerunning; they are one-off scripts and may contain stale emails.
- Backend `npm run build` typechecks `src` only, not `prisma/seed.ts`. `backend/tsconfig.json` includes `prisma` so `npx tsc --noEmit -p tsconfig.json` can catch seed type errors.

## Docker / local-dev gotchas
- Root `docker-compose.yml` and the backend/frontend Dockerfiles are **stale**: they reference MySQL and backend port `3001`. The active stack is SQL Server and backend port `3002`. Do not use Docker until those files are updated.
- `backend/.env` `DATABASE_URL` points to the SQL Server instance. Default admin login: `admin@mis.com` / `Admin@123`.
- Backend dev port is `3002`; frontend dev port is `3000`. Many older docs/config still say `3001`.

## Frontend (Next.js 16)
- `frontend/AGENTS.md` is auto-recreated by `next dev` and authoritative: Next 16 has breaking changes; read `frontend/node_modules/next/dist/docs/` before writing Next code. Commit that file rather than deleting it.
- Alias `@/*` → `./src/*`. API client (`src/lib/api-client.ts`) appends the global `/api` prefix and targets `NEXT_PUBLIC_API_URL` (default `http://localhost:3002`); JWT lives in localStorage keys `erp_token`/`erp_user` (see `src/lib/auth.ts`, zustand).
- React Hook Form: use `useWatch({ control, name })`, not `form.watch(...)` — the latter trips eslint `react-hooks/incompatible-library` under the React Compiler.
- Zod validation schemas: `src/validations/index.ts`. API calls: `src/services/*`.

## Commands
```
# local dev
cd backend && npm run start:dev     # http://localhost:3002, Swagger /api/docs
cd frontend && npm run dev          # http://localhost:3000, login admin@mis.com / Admin@123

# backend
npm run build                       # nest build
npm run lint                        # oxlint src/ test/
npm run test                        # vitest run
npm run prisma:seed                 # tsx prisma/seed.ts (idempotent; review before running against shared DB)
npx tsc --noEmit -p tsconfig.json   # typechecks src, test, and prisma/seed.ts

# frontend
npm run build
npm run dev
```

## API surface
- Admin APIs only: global `/api` prefix, JWT via `Authorization: Bearer <token>`. Swagger: `http://localhost:3002/api/docs`.
- There is **no external integration endpoint**: external apps read the shared DB directly. Do not re-add API-key auth or `GET /api/email-lists/:applicationCode/:listCode`.
