"use client";
import React from "react";
import Link from "next/link";
import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

export default function Topbar() {
  return (
    <div className="border-b border-zinc-200 dark:border-zinc-800 px-6 py-3 flex items-center justify-between">
      <div className="text-sm text-zinc-600 dark:text-zinc-400">Dashboard</div>
      <div className="flex items-center gap-3">
        <SignedOut>
          <SignInButton>
            <button className="rounded-md border px-3 py-1 text-sm">Sign In</button>
          </SignInButton>
        </SignedOut>
        <SignedIn>
          <UserButton />
        </SignedIn>
      </div>
    </div>
  );
}
