"use client";

import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import postJson from "@/lib/fetcher";

export default function InvitesPage() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("staff");
  const [ttlDays, setTtlDays] = useState(7);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [roleOk, setRoleOk] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/me");
        if (!mounted) return;
        if (!res.ok) {
          setRoleOk(false);
          return;
        }
        const data = await res.json();
        setRoleOk(data.user?.role === "admin");
      } catch (e) {
        setRoleOk(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    setLoading(true);
    try {
      const res = await postJson("/api/schools/invites", { email, role, ttlDays });
      setStatus("Invite created: " + JSON.stringify(res.invite));
      setEmail("");
    } catch (err: any) {
      setStatus("Error: " + (err?.data?.error || JSON.stringify(err)));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-2xl mb-4">Create Invite</h1>
      {roleOk === false && (
        <p className="text-sm text-red-600">You must be signed in as an admin to create invites.</p>
      )}

      <form onSubmit={handleCreate} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="invitee@example.com" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Role</label>
          <select className="w-full p-2 border rounded" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="staff">staff</option>
            <option value="teacher">teacher</option>
            <option value="admin">admin</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">TTL (days)</label>
          <Input type="number" value={String(ttlDays)} onChange={(e) => setTtlDays(Number(e.target.value))} />
        </div>

        <div>
          <Button type="submit" disabled={loading || !email}>
            {loading ? "Creating…" : "Create Invite"}
          </Button>
        </div>
      </form>

      {status && <p className="mt-4 text-sm">{status}</p>}
    </div>
  );
}
