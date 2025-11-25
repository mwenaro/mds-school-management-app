"use client";

import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import postJson from "@/lib/fetcher";

export default function OnboardingPage() {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [address, setAddress] = useState("");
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    setLoading(true);
    try {
      const res = await postJson("/api/schools", { name, code, address });
      setStatus("School created: " + res.school._id);
      setName("");
      setCode("");
      setAddress("");
    } catch (err: any) {
      setStatus("Error: " + (err?.data?.error || JSON.stringify(err)));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-2xl mb-4">Create School (Onboarding)</h1>
      {roleOk === false && (
        <p className="text-sm text-red-600">You must be signed in as an admin to create a school.</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">School name</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Springfield High" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Code (optional)</label>
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. SPH" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Address (optional)</label>
          <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address" />
        </div>

        <div>
          <Button type="submit" disabled={loading || !name}>
            {loading ? "Creating…" : "Create School"}
          </Button>
        </div>
      </form>

      {status && <p className="mt-4 text-sm">{status}</p>}
    </div>
  );
}
