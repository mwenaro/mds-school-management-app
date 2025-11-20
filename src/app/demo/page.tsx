"use client";
import React, { useEffect, useState } from "react";
import { SignedIn, SignedOut, SignInButton, useAuth } from "@clerk/nextjs";

type PendingItem = {
  _id: string;
  collection: string;
  action: string;
  payload: any;
  createdAt?: string;
};

export default function DemoPage() {
  const { getToken } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [pending, setPending] = useState<PendingItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchPending = async () => {
    try {
      const token = await getToken?.();
      const res = await fetch("/api/offline/queue?collection=students", { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
      if (!res.ok) throw new Error("Failed to fetch pending");
      const json = await res.json();
      setPending(json.items || []);
    } catch (err: any) {
      setMessage(String(err?.message || err));
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const queueStudent = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const payload = { firstName, lastName, studentId: `s_${Date.now()}` };
      const body = { collection: "students", action: "create", payload };
      const token = await getToken?.();
      const res = await fetch("/api/offline/queue", { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error("Failed to queue");
      setFirstName("");
      setLastName("");
      await fetchPending();
      setMessage("Queued student for sync");
    } catch (err: any) {
      setMessage(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  };

  const runSync = async () => {
    setLoading(true);
    setMessage(null);
    try {
      // collect all pending items and POST to /api/sync
      const token = await getToken?.();
      const resPending = await fetch("/api/offline/queue?collection=students", { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
      const json = await resPending.json();
      const items = (json.items || []).map((it: PendingItem) => ({ collection: it.collection, action: it.action, payload: it.payload }));
      if (items.length === 0) {
        setMessage("No pending items to sync");
        return;
      }
      const res = await fetch("/api/sync", { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ items }) });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || "Sync failed");
      // clear pending on success
      await fetch("/api/offline/queue", { method: "DELETE" });
      await fetchPending();
      setMessage("Sync complete. Results: " + JSON.stringify(out.results || out));
    } catch (err: any) {
      setMessage(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Offline Sync Demo</h1>
      <SignedOut>
        <div style={{ marginBottom: 12 }}>
          <p>You are not signed in.</p>
          <SignInButton />
        </div>
      </SignedOut>
      <SignedIn>
      <div style={{ marginBottom: 12 }}>
        <input placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        <input placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} style={{ marginLeft: 8 }} />
        <button onClick={queueStudent} disabled={loading || !firstName || !lastName} style={{ marginLeft: 8 }}>
          Queue Student
        </button>
      </div>

      <div style={{ marginBottom: 12 }}>
        <button onClick={runSync} disabled={loading}>
          Run Sync
        </button>
        <button onClick={fetchPending} disabled={loading} style={{ marginLeft: 8 }}>
          Refresh Pending
        </button>
      </div>

      {message && <div style={{ marginBottom: 12, color: "darkgreen" }}>{message}</div>}

      </SignedIn>

      <h2>Pending Items</h2>
      <ul>
        {pending.map((p) => (
          <li key={p._id}>
            <strong>{p.collection}</strong> · {p.action} · {JSON.stringify(p.payload)}
          </li>
        ))}
      </ul>
    </div>
  );
}
