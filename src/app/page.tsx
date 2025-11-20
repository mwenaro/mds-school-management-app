import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-linear-to-b from-white to-zinc-50 dark:from-black dark:to-zinc-900 font-sans">
      <header className="mx-auto max-w-5xl px-6 py-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-md bg-linear-to-br from-indigo-600 to-cyan-400 text-white flex items-center justify-center font-bold">MDS</div>
          <div>
            <h1 className="text-lg font-semibold">MDS School Management</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Offline-first multi-tenant school management</p>
          </div>
        </div>
        <nav className="flex items-center gap-3">
          <Link href="/demo" className="rounded-md bg-indigo-600 px-4 py-2 text-white">Demo</Link>
          <Link href="/demo" className="rounded-md border border-zinc-200 px-4 py-2">Sign In</Link>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-20">
        <section className="grid gap-8 md:grid-cols-2 items-center">
          <div>
            <h2 className="text-4xl font-extrabold leading-tight">Manage students, teachers, classes — even offline.</h2>
            <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">Built with Next.js, TypeScript, MongoDB (Mongoose), and an offline queue powered by NeDB. Role-based sync and audit logging included.</p>

            <div className="mt-6 flex gap-3">
              <Link href="/demo" className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-white">Try the Demo</Link>
              <a href="/api/sync" className="inline-flex items-center gap-2 rounded-md border px-4 py-2">API</a>
            </div>
          </div>

          <div className="rounded-lg border border-dashed border-zinc-200 p-6 bg-white/60">
            <h3 className="text-xl font-semibold">What’s included</h3>
            <ul className="mt-4 list-disc pl-5 space-y-2 text-zinc-600 dark:text-zinc-400">
              <li>Tenant-aware models for Schools, Students, Teachers, Classes</li>
              <li>Offline queue and `/api/sync` with zod validation and batching</li>
              <li>Clerk authentication & RBAC, plus an admin webhook for role assignment</li>
              <li>Audit logging for sync operations</li>
            </ul>
          </div>
        </section>

        <section className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="rounded-lg border p-4">
            <h4 className="font-semibold">For Developers</h4>
            <p className="mt-2 text-sm text-zinc-600">Run `npm run dev` and visit <code className="rounded bg-zinc-100 px-1">/demo</code> to try offline sync.</p>
          </div>
          <div className="rounded-lg border p-4">
            <h4 className="font-semibold">Packaging</h4>
            <p className="mt-2 text-sm text-zinc-600">Use `npm run desktop:dev` to run the Electron wrapper during development.</p>
          </div>
          <div className="rounded-lg border p-4">
            <h4 className="font-semibold">Tests</h4>
            <p className="mt-2 text-sm text-zinc-600">Unit and e2e tests are available. Run <code className="rounded bg-zinc-100 px-1">npm test</code>.</p>
          </div>
        </section>
      </main>

      <footer className="border-t bg-white/50 dark:bg-transparent py-6">
        <div className="mx-auto max-w-5xl px-6 text-sm text-zinc-600">© {new Date().getFullYear()} MDS School Management — Built with ❤</div>
      </footer>
    </div>
  );
}
