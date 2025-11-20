"use client";

import React, { useEffect, useState } from "react";

type Teacher = { _id: string; firstName?: string; lastName?: string; email?: string };

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetch("/api/teachers", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((j) => {
        if (!mounted) return;
        if (j.error) setError(j.error);
        else setTeachers(j.data || []);
      })
      .catch((e) => setError(String(e?.message || e)))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Teachers</h2>
        <button className="rounded-md bg-indigo-600 px-3 py-1 text-white">New Teacher</button>
      </div>

      <div className="mt-4">
        {loading ? (
          <div>Loading...</div>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : (
          <ul className="text-sm">
            {teachers.map((t) => (
              <li key={t._id} className="py-2">{t.firstName} {t.lastName} {t.email ? `· ${t.email}` : ""}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
