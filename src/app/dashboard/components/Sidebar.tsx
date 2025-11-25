"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";

export default function Sidebar() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/me");
        if (!mounted) return;
        if (!res.ok) return;
        const data = await res.json();
        setIsAdmin(data.user?.role === "admin");
      } catch (e) {
        // ignore
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);
  return (
    <div className="h-full px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="h-10 w-10 rounded-md bg-indigo-600 text-white flex items-center justify-center font-bold">M</div>
        <div>
          <div className="text-sm font-semibold">MDS</div>
          <div className="text-xs text-zinc-500">School Admin</div>
        </div>
      </div>

      <nav className="flex flex-col gap-1 text-sm">
        <Link className="px-3 py-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800" href="/dashboard">Overview</Link>
        <Link className="px-3 py-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800" href="/dashboard/students">Students</Link>
        <Link className="px-3 py-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800" href="/dashboard/teachers">Teachers</Link>
        <Link className="px-3 py-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800" href="/dashboard/classes">Classes</Link>
        {isAdmin && (
          <nav className="flex flex-col gap-1 text-sm mt-4">
            <Link className="px-3 py-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800" href="/admin/onboarding">Onboarding</Link>
            <Link className="px-3 py-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800" href="/admin/invites">Invites</Link>
          </nav>
        )}
      </nav>
    </div>
  );
}
