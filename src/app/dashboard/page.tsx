"use client"
import React, { useEffect, useState } from "react";

type Stats = { students: number; teachers: number; classes: number };

export default function DashboardIndex() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetch("/api/dashboard/stats", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((j) => {
        if (!mounted) return;
        if (j.error) {
          setError(j.error || "Failed to load stats");
        } else {
          setStats(j as Stats);
        }
      })
      .catch((e) => {
        if (!mounted) return;
        setError(String(e?.message || e));
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-lg border p-4">
          <div className="text-sm text-zinc-500">Students</div>
          <div className="text-2xl font-bold mt-2">{loading ? "—" : stats?.students ?? "0"}</div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-sm text-zinc-500">Teachers</div>
          <div className="text-2xl font-bold mt-2">{loading ? "—" : stats?.teachers ?? "0"}</div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-sm text-zinc-500">Classes</div>
          <div className="text-2xl font-bold mt-2">{loading ? "—" : stats?.classes ?? "0"}</div>
        </div>
      </div>

      <div className="mt-6 rounded-lg border p-4">
        <h3 className="font-semibold">Recent activity</h3>
        {error ? (
          <div className="mt-3 text-sm text-red-600">{error}</div>
        ) : (
          <ul className="mt-3 text-sm text-zinc-600">
            <li>Student Alice added (10m ago)</li>
            <li>Grade posted for Bob (1h ago)</li>
          </ul>
        )}
      </div>
    </div>
  );
}
