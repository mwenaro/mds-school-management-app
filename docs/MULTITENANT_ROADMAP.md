# Multi-tenant Roadmap (Recommended)

Short summary and prioritized work to make the project production-ready as a multi-tenant SaaS.

Short-term (0-2 weeks)
- Fix tenant-scoped indexes (done): Ensure per-tenant uniqueness for identifiers (students, teachers).
- Centralize tenant resolution (done): Auth helper returns `schoolId`; add `requireSchool` option.
- Add tenant onboarding API: Create `POST /api/schools` to provision a school and invite first admin.
- Add DB-backed RBAC overrides: Allow per-school role-to-permissions in `School` or a `Role` collection.
- Add tests: multi-tenant isolation tests (done) and CI test matrix.

Medium-term (2-8 weeks)
- Billing & plans: integrate Stripe, add plans, trials, and feature flags.
- Background jobs: add job queue (BullMQ/Redis) for grading, notifications, report exports.
- Storage: tenant-aware file storage paths or per-tenant buckets.
- Audit & compliance: implement audit logs, data export/delete endpoints (GDPR/PDPA).
- Admin UI: tenant management, user invites, permission editor.

Long-term (3+ months)
- Data partitioning: support per-tenant DBs for very large tenants; migration tooling.
- Observability: per-tenant metrics, tracing, and rate-limiting.
- High-availability: multi-region considerations, disaster recovery.
- Ecosystem: modules for fees/payments, exams engine, gamification, parent portal, analytics.

Technical priorities and rationale
- Tenant-scoped indexes prevent cross-tenant collisions without separate DBs.
- Centralized tenant resolution reduces accidental data leaks; prefer middleware or request wrapper.
- DB-backed RBAC allows tenant admins to configure permissions without code changes.
- Background jobs are necessary for expensive tasks and for decoupling realtime feature workers.

Next immediate steps I can implement for you
1. Add an onboarding API and an admin-invitation flow.
2. Implement DB-backed permissions and UI endpoints.
3. Add billing integration scaffolding (Stripe) and plan enforcement middleware.

If you'd like, I can implement step 1 next.

Invite Flow (implemented)
- `POST /api/schools/invites`: create an invite for a school (admin-only). Returns an invite token and a link placeholder. Invite object stored in `Invite` model.
- `POST /api/schools/invites/accept`: accept an invite by providing `token` and `clerkId`. The endpoint validates the token, upserts the user, assigns `schoolId` + `role`, and marks the invite consumed.

Notes & next steps for invites
- Email delivery: integrate an email provider (SendGrid / SES / Nodemailer) to send the invite link.
- Clerk integration: ideally the accept endpoint is called after the invited user signs up with Clerk and you pass Clerk's `userId` (clerkId) to the accept endpoint.
- Security: consider single-use tokens, short TTLs, and HMAC-signed invite links if you embed data in the link.

Completed follow-ups
- Admin UI links: Sidebar now exposes links to `Onboarding` and `Invites` when the current user is an admin (`/admin/onboarding`, `/admin/invites`). It uses `/api/me` to determine the local user's role.
- Client gating: the onboarding and invites client pages now call `/api/me` and will show an admin-required message if the current user isn't an admin.
- SendGrid email: `POST /api/schools/invites` will attempt to send the invite via SendGrid if `SENDGRID_API_KEY` and `SENDGRID_FROM` environment variables are set; otherwise the API still returns the token/link.
- RBAC cache: added a small in-memory cache for per-school permission lookups to reduce DB load (short TTL).
- Audit logs: invite creation/accept and permission upsert/delete writes audit records to the `Audit` collection.

How to enable SendGrid
1. Set environment variables:
	- `SENDGRID_API_KEY` — your SendGrid API key
	- `SENDGRID_FROM` — from address for sent invites
2. The invites endpoint will start sending emails automatically; otherwise it returns the token in the response for manual delivery.


DB-backed RBAC (implemented)
- Added `SchoolPermission` model to store per-tenant permission overrides (`src/models/SchoolPermission.ts`).
- `isAllowed` now checks for a school-level override first and falls back to the static `allowedRoles` configuration. This makes RBAC configurable per tenant.
- Management endpoints:
	- `GET /api/schools/permissions` — list permissions for the current school (admin-only).
	- `POST /api/schools/permissions` — upsert a permission override for a (collection,action) (admin-only).
	- `DELETE /api/schools/permissions?id=<id>` — delete a permission override (admin-only).

Notes & next steps for RBAC
- Consider caching permission lookups per-request or in-memory with short TTL to reduce DB load.
- Add UI for tenant admins to edit role-to-permission mappings with validation and audit logs.
- Provide a seed/default UI to reset to global defaults.

