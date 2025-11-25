This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Project: MDS School Management (Offline-first)

This repository is an offline-first, multi-tenant school management system built with Next.js (App Router), TypeScript, Mongoose (MongoDB), NeDB (local queue for offline), and Clerk for authentication. It includes a demo page for queuing offline changes and a server-side `/api/sync` endpoint that validates, batches, and applies changes with role-based access control.

### Quickstart (dev)

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` and set required env vars (example):

```
MONGODB_URI=mongodb://localhost:27017/mds
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
AUTH_SYNC_SECRET=your-webhook-secret
```

3. Run dev server:

```bash
npm run dev
```

Open `http://localhost:3000` and visit `/demo` to try the offline queue demo.

### Onboarding & Multi-tenant APIs

This project includes tenant onboarding, invite, and per-tenant RBAC features. See `docs/ONBOARDING_RBAC_API.md` for full API reference and examples. Quick highlights:

- Create a school (assigns caller as initial admin):

	```bash
	curl -X POST http://localhost:3000/api/schools \
		-H "Content-Type: application/json" \
		-d '{"name":"Example School","code":"EX1"}' --cookie "(set your Clerk session cookie)"
	```

- Create an invite (admin-only):

	```bash
	curl -X POST http://localhost:3000/api/schools/invites \
		-H "Content-Type: application/json" \
		-d '{"email":"teacher@example.com","role":"teacher","ttlDays":7}' --cookie "(Clerk session cookie)"
	```

- Accept an invite (after registering with Clerk):

	```bash
	curl -X POST http://localhost:3000/api/schools/invites/accept \
		-H "Content-Type: application/json" \
		-d '{"token":"<token>","clerkId":"<clerk-user-id>"}'
	```

Developer notes:
- To enable invite emails set `SENDGRID_API_KEY` and `SENDGRID_FROM` environment variables.
- To migrate existing global unique indexes to tenant-scoped compound indexes use the migration script added at `scripts/migrate/tenant_index_migration.js`. Run dry-run first, then `--apply` after duplicates are resolved.


### Desktop (Windows) development

Start the Next dev server and Electron wrapper together:

```bash
npm run desktop:dev
```

Note: `desktop:build` uses `next export` which may not support all App Router features; for a production desktop app you may prefer packaging a Node server + Electron.

### Admin webhook

Use the admin-only webhook to safely upsert role and `schoolId` for a Clerk user (server-side). Call with header `x-auth-sync-secret: <AUTH_SYNC_SECRET>`:

```bash
curl -X POST http://localhost:3000/api/auth/webhook \
	-H "Content-Type: application/json" \
	-H "x-auth-sync-secret: $AUTH_SYNC_SECRET" \
	-d '{"clerkId":"clerk_123","role":"admin","schoolId":"<mongoId>"}'
```

### Tests

Run unit and integration tests (uses an in-memory MongoDB):

```bash
npm test
```

### Notes & next steps
- Configure Clerk keys and domains for auth flows.
- Consider replacing the header-secret with Clerk webhook signature verification for stronger security.
- Add more UI pages for admin/school management and polish the offline UX.

