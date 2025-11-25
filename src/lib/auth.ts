import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import connectToDatabase from "./mongoose";
import User from "../models/User";

export type RequireAuthOptions = {
  roles?: Array<string>;
  // if true, require the user to be associated with a School (tenant). Defaults to false.
  requireSchool?: boolean;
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

  // Optionally require the user to be associated with a school (tenant)
  if (opts?.requireSchool && !user.schoolId) {
    return NextResponse.json({ error: "User not associated with a school" }, { status: 403 });
  }

  // Return user object and resolved schoolId to handlers for convenience
  return { user, schoolId: user.schoolId };
}

export default requireAuth;
