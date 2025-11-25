**Onboarding & RBAC API**

- **Purpose:** Reference for the tenant onboarding and RBAC APIs implemented in the project, example requests, env vars, migration notes, and security recommendations.

**Environment variables**
- `MONGODB_URI` (required): MongoDB connection string used by the app and tests.
- `SENDGRID_API_KEY` (optional): If present, invites will be emailed via SendGrid.
- `SENDGRID_FROM` (optional): From email address used when sending invites.

API Endpoints (server-side)

1) Create tenant (onboarding)
- `POST /api/schools`
- Auth: requires a signed-in Clerk session mapped to a local `User` (server `requireAuth`). The authenticated user will be assigned as the initial admin for the created school.
- Body (JSON): { name: string, code?: string, address?: string, meta?: object }
- Response: 201 { school, admin }

2) Create invite (admin-only)
- `POST /api/schools/invites`
- Auth: requires admin role and `schoolId` (server `requireAuth` with `requireSchool: true`).
- Body (JSON): { email?: string, role?: string (defaults to "staff"), ttlDays?: number, meta?: object }
- Behaviour: creates an `Invite` record (token + expiry). If `SENDGRID_API_KEY` is set and `email` provided, the endpoint will attempt to send an email via SendGrid. The API always returns the invite token/link for manual delivery.
- Response: 201 { invite: { id, token, link, expiresAt } }

3) Accept invite
- `POST /api/schools/invites/accept`
- Body (JSON): { token: string, clerkId: string }
- Behaviour: validates token, upserts a local `User` with `clerkId`, assigns `schoolId` and `role` from invite, marks invite consumed.
- Response: { ok: true, user }

4) Permissions management (admin-only per school)
- `GET /api/schools/permissions` — list overrides for the current school.
- `POST /api/schools/permissions` — upsert override. Body: { collection: string, action: string, allowedRoles: string[], meta?: object }
- `DELETE /api/schools/permissions?id=<id>` — delete override.

5) Current user info
- `GET /api/me` — returns local user document attached to the current Clerk session.

Client examples (curl)

- Create a school:

  curl -X POST http://localhost:3000/api/schools \
    -H "Content-Type: application/json" \
    -d '{"name":"Example School","code":"EX1"}' --cookie "(set your Clerk session cookie)"

- Create an invite (admin):

  curl -X POST http://localhost:3000/api/schools/invites \
    -H "Content-Type: application/json" \
    -d '{"email":"teacher@example.com","role":"teacher","ttlDays":7}' --cookie "(Clerk session cookie)"

- Accept an invite (after registering with Clerk and obtaining your Clerk `userId`):

  curl -X POST http://localhost:3000/api/schools/invites/accept \
    -H "Content-Type: application/json" \
    -d '{"token":"<token>","clerkId":"<clerk-user-id>"}'

Migration notes (indexes and existing data)
- Problem: earlier versions used `unique: true` on `studentId` and `teacherId` globally. For multi-tenancy we now use compound unique indexes with `schoolId`.

Steps to migrate a live MongoDB (high-level):
1. Connect to the DB (mongo shell or MongoDB Compass).
2. Identify the existing unique index names on `students` and `teachers` collections. Example (mongo shell):

   use mydb
   db.students.getIndexes()
   db.teachers.getIndexes()

3. Drop the old global unique index on `studentId` and `teacherId` (replace index names with those from step 2):

   db.students.dropIndex("studentId_1")
   db.teachers.dropIndex("teacherId_1")

4. Create new compound unique indexes:

   db.students.createIndex({ studentId: 1, schoolId: 1 }, { unique: true })
   db.teachers.createIndex({ teacherId: 1, schoolId: 1 }, { unique: true })

5. Data cleanup: before creating the compound index, ensure there are no duplicate (studentId, schoolId) pairs. Example query to find duplicates:

   db.students.aggregate([
     { $group: { _id: { studentId: "$studentId", schoolId: "$schoolId" }, count: { $sum: 1 }, docs: { $push: "$_id" } } },
     { $match: { count: { $gt: 1 } } }
   ])

Security & Operational recommendations
- Enforce short TTLs for invite tokens (e.g., 7 days or less) and single-use tokens (we mark `consumedAt`).
- Rate-limit invite creation and accept endpoints.
- Audit logs: we write audit entries for invite create/accept and permission upserts/deletes — keep an audit retention policy and export logs for compliance.
- Caching: `isAllowed` uses a short in-memory cache; for multi-instance deployments use a shared cache (Redis) to avoid inconsistent permissions across pods.
- Data partitioning: for large tenants consider separate databases or clusters; the current approach (single DB + `schoolId`) works for many SMB/SME scenarios.

Testing locally
- The repo includes Jest tests that use `mongodb-memory-server`. To run tests locally:

  npm ci
  npm test

or run individual tests:

  npx jest src/tests/rbac_db_override.test.ts --runInBand

Notes about running tests in this environment
- If tests fail due to environment (missing `npm` or `node` in the current agent), run them locally or in CI.

Next steps
- Add an admin UI for permission management (list, edit, delete overrides) — currently the API exists and you can use the admin pages scaffolding to build this.
- Add email templates and localization for invite emails.
- Add onboarding analytics (track invites sent, accepted, activation rate).

Admin UI (Permissions)
- Location: `/admin/permissions` (admin-only link appears in the Dashboard sidebar when the current user is an admin).
- Purpose: manage tenant-scoped permission overrides created in `SchoolPermission` — list existing overrides, create/upsert new overrides for a `(collection, action)` pair, and delete overrides.
- Usage (client):
  - Open the Dashboard and click `Permissions` in the sidebar (visible to admins).
  - Create/Update: provide `collection` (e.g. `students`), `action` (e.g. `delete`), and a comma-separated list of `allowedRoles` (e.g. `admin,teacher`) then click `Save Override`.
  - Delete: click `Delete` on an existing override.
  - The UI calls these server endpoints: `GET /api/schools/permissions`, `POST /api/schools/permissions`, and `DELETE /api/schools/permissions?id=<id>`.
- Notes:
  - The UI uses `/api/me` to confirm the current user is an admin before allowing create/delete actions.
  - Actions are audited in the `Audit` collection (permission upsert and delete create audit entries).
  - The RBAC check (`isAllowed`) uses a short in-memory cache; after changing overrides the cache may take a few seconds to reflect the new config.

