**API: Create School (Onboarding)**

Endpoint: `POST /api/schools`

Purpose
- Provision a new tenant (School) and assign the caller (authenticated Clerk user mapped to a local `User`) as the initial tenant `admin`.

Authentication
- Requires a valid Clerk session (server-side). The server uses `requireAuth` to map the Clerk session to the local `User` record.

Behavior & Security
- The authenticated user that calls this endpoint will become the first admin for the created school. For security, the endpoint only allows assigning the calling Clerk user as initial admin (the server will reject attempts to pass a different `adminClerkId`).
- Use this endpoint from a signed-in session only. Do not expose this route publicly without auth.

Request
- Method: `POST`
- Path: `/api/schools`
- Content-Type: `application/json`
- Body fields:
  - `name` (string, required): School name.
  - `code` (string, optional): Short code or identifier.
  - `address` (string, optional): Address string.
  - `meta` (object, optional): Arbitrary metadata.

Example (curl)

```bash
# assumes you're already authenticated with Clerk and have your session cookie
curl -X POST "http://localhost:3000/api/schools" \
  -H "Content-Type: application/json" \
  --cookie "__session=..." \
  -d '{"name":"Acme High","code":"ACME","address":"1 Main St"}'
```

JavaScript (fetch) example (client-side; must be signed in):

```js
async function createSchool(payload) {
  const res = await fetch('/api/schools', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Server returned ${res.status}`);
  }
  return res.json();
}

// usage
createSchool({ name: 'Acme High', code: 'ACME' }).then(console.log).catch(console.error);
```

Responses
- 201 Created: Returns `{ school, admin }` where `school` is the created School document and `admin` is the local user record updated/created and assigned the `schoolId` and role `admin`.
- 400 Bad Request: Missing required fields (e.g., `name`).
- 401 Unauthorized: No valid session.
- 403 Forbidden: Authenticated user not allowed or attempted to assign a different `adminClerkId`.
- 500 Internal Server Error: Unexpected server error.

Server-side Notes
- The server creates the `School` record and upserts a local `User` linking the Clerk `clerkId` to the new `schoolId` and sets `role: 'admin'` using a MongoDB transaction (if supported).
- The implementation returns the `admin` as a plain object (uses `.lean()` on the upsert) — the returned `admin` reflects the local `User` database state.

Testing
- Tests in the repo include `src/tests/onboarding.test.ts` which exercises the helper used by the endpoint. The test uses `mongodb-memory-server`.

Production & Operational Recommendations
- Validate `name` for length/characters and sanitize `meta` if accepting free-form values.
- Enforce rate-limiting or captcha if exposing any public sign-up flows to avoid spam tenant creation.
- Add billing integration (Stripe) to tie tenant provisioning to plan provisioning and trial limits.
- Log an audit entry for tenant creation (the codebase already has an `Audit` collection and the onboarding helper can be extended to write an audit record).

Migration Considerations
- If your app previously relied on global unique constraints (e.g., `studentId` globally unique), ensure your migration plan (see `scripts/migrate/tenant_index_migration.js`) is executed before enabling tenant-scoped behavior at scale.

Further reading
- See `docs/ONBOARDING_RBAC_API.md` for full onboarding and RBAC API reference, invite flow, and migration guidance.
