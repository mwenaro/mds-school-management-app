import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import connectToDatabase from "./mongoose";
import User from "../models/User";

export type RequireAuthOptions = {
  roles?: Array<string>;
};

export async function requireAuth(req: NextRequest, opts?: RequireAuthOptions) {
  // Uses Clerk server-side helper to get userId from session (App Router aware)
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();

  const user = await User.findOne({ clerkId: userId }).lean();
  if (!user) {
    return NextResponse.json({ error: "User not found in local DB" }, { status: 403 });
  }

  if (opts?.roles && !opts.roles.includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Return user object to handlers for convenience
  return { user };
}

export default requireAuth;
