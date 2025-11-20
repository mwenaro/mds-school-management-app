"use client"
import React, { useEffect, useState } from "react";

type Student = { _id: string; firstName: string; lastName: string; studentId: string };

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetch("/api/students", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((j) => {
        if (!mounted) return;
        if (j.error) setError(j.error);
        else setStudents(j.data || []);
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
        <h2 className="text-xl font-semibold">Students</h2>
        <button className="rounded-md bg-indigo-600 px-3 py-1 text-white">New Student</button>
      </div>

      <div className="mt-4">
        {loading ? (
          <div>Loading...</div>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : (
          <table className="w-full table-auto text-sm">
            <thead className="text-left text-zinc-600">
              <tr>
                <th className="pb-2">Name</th>
                <th className="pb-2">Student ID</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id}>
                  <td className="py-2">{s.firstName} {s.lastName}</td>
                  <td className="py-2">{s.studentId}</td>
                  <td className="py-2">Active</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
