import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-linear-to-b from-white to-zinc-50 dark:from-black dark:to-zinc-900 font-sans">
      <header className="mx-auto max-w-6xl px-6 py-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="h-11 w-11 rounded-md bg-linear-to-br from-indigo-600 to-cyan-400 text-white flex items-center justify-center font-bold">MDS</div>
          <div>
            <h1 className="text-lg font-semibold">MDS School Management</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Multi-tenant · Offline-first · Audit & RBAC</p>
          </div>
        </div>

        <nav className="flex items-center gap-3">
          <Link href="/demo" className="rounded-md bg-indigo-600 px-4 py-2 text-white">Live Demo</Link>
          <Link href="/admin/onboarding" className="rounded-md border border-zinc-200 px-4 py-2">Onboard a School</Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-20">
        <section className="grid gap-8 md:grid-cols-2 items-center">
          <div>
            <h2 className="text-4xl font-extrabold leading-tight">One platform for many schools — built to scale.</h2>
            <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">Secure, tenant-scoped data models, role-based access control with per-school overrides, and an offline sync queue for remote-first deployments. Includes audit logging, invite-based onboarding, and migration tooling.</p>

            <div className="mt-6 flex gap-3">
              <Link href="/admin/onboarding" className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-white">Get Started — Onboard</Link>
              <Link href="/demo" className="inline-flex items-center gap-2 rounded-md border px-4 py-2">Try Demo</Link>
              <a href="/docs/API_SCHOOLS.md" className="inline-flex items-center gap-2 rounded-md border px-4 py-2">Docs</a>
            </div>
          </div>

          <div className="rounded-lg border border-dashed border-zinc-200 p-6 bg-white/60">
            <h3 className="text-xl font-semibold">Highlights</h3>
            <ul className="mt-4 list-disc pl-5 space-y-2 text-zinc-600 dark:text-zinc-400">
              <li>Tenant-aware unique indexes & per-request tenant scoping</li>
              <li>Invite flow and transactional onboarding with admin assignment</li>
              <li>DB-backed RBAC with per-school overrides and audit trails</li>
              <li>Migration tooling to safely convert global indexes to tenant-scoped indexes</li>
            </ul>
          </div>
        </section>

        <section className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="rounded-lg border p-4">
            <h4 className="font-semibold">Developers</h4>
            <p className="mt-2 text-sm text-zinc-600">Run <code className="rounded bg-zinc-100 px-1">npm run dev</code>. Tests use <code className="rounded bg-zinc-100 px-1">mongodb-memory-server</code> for CI-friendly runs.</p>
          </div>
          <div className="rounded-lg border p-4">
            <h4 className="font-semibold">Ops</h4>
            <p className="mt-2 text-sm text-zinc-600">Use the migration script <code className="rounded bg-zinc-100 px-1">scripts/migrate/tenant_index_migration.js</code> to preview or apply index changes safely.</p>
          </div>
          <div className="rounded-lg border p-4">
            <h4 className="font-semibold">Security</h4>
            <p className="mt-2 text-sm text-zinc-600">Clerk auth + local user mapping, tenant-scoped RBAC, and audit logs for sensitive operations.</p>
          </div>
        </section>
      </main>

      <footer className="border-t bg-white/50 dark:bg-transparent py-6">
        <div className="mx-auto max-w-6xl px-6 text-sm text-zinc-600">© {new Date().getFullYear()} MDS School Management — Built with ❤</div>
      </footer>
    </div>
  );
}
