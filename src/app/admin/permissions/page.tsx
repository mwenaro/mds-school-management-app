"use client";

import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import postJson from "@/lib/fetcher";

type Perm = {
  _id: string;
  collection: string;
  action: string;
  allowedRoles: string[];
};

export default function PermissionsPage() {
  const [items, setItems] = useState<Perm[]>([]);
  const [collection, setCollection] = useState("");
  const [action, setAction] = useState("");
  const [allowedRoles, setAllowedRoles] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function load() {
    try {
      const res = await fetch("/api/schools/permissions");
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setItems(data.data || []);
    } catch (e) {
      setItems([]);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    setLoading(true);
    try {
      const roles = allowedRoles.split(",").map((r) => r.trim()).filter(Boolean);
      const res = await postJson("/api/schools/permissions", { collection, action, allowedRoles: roles });
      setStatus("Permission saved");
      setCollection("");
      setAction("");
      setAllowedRoles("");
      await load();
    } catch (err: any) {
      setStatus("Error: " + (err?.data?.error || JSON.stringify(err)));
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this permission override?")) return;
    try {
      const res = await fetch(`/api/schools/permissions?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setStatus("Deleted");
      await load();
    } catch (e: any) {
      setStatus("Error deleting: " + (e?.message || JSON.stringify(e)));
    }
  }

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl mb-4">Tenant Permission Overrides</h1>

      <section className="mb-6">
        <h2 className="font-semibold mb-2">Create / Update Override</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Collection</label>
            <Input value={collection} onChange={(e) => setCollection(e.target.value)} placeholder="e.g. students" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Action</label>
            <Input value={action} onChange={(e) => setAction(e.target.value)} placeholder="e.g. delete" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Allowed roles (comma separated)</label>
            <Input value={allowedRoles} onChange={(e) => setAllowedRoles(e.target.value)} placeholder="admin,teacher" />
          </div>
          <div>
            <Button type="submit" disabled={loading || !collection || !action || !allowedRoles}>{loading ? "Saving…" : "Save Override"}</Button>
          </div>
        </form>
        {status && <p className="mt-2 text-sm">{status}</p>}
      </section>

      <section>
        <h2 className="font-semibold mb-2">Existing Overrides</h2>
        <div className="space-y-2">
          {items.length === 0 && <p className="text-sm text-muted-foreground">No overrides found</p>}
          {items.map((p) => (
            <div key={p._id} className="flex items-center justify-between border p-3 rounded">
              <div>
                <div className="font-medium">{p.collection} — {p.action}</div>
                <div className="text-sm text-zinc-600">Allowed: {p.allowedRoles.join(", ")}</div>
              </div>
              <div>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(p._id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
