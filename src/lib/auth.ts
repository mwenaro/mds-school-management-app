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
  // Dev-only bypass: allow providing `X-DEV-USER` to emulate a Clerk user for local development.
  // Header is only accepted when NODE_ENV !== 'production'. Optional headers: `X-DEV-ROLE`, `X-DEV-SCHOOL`.
  if (process.env.NODE_ENV !== "production") {
    const devClerkId = req.headers.get("x-dev-user");
    if (devClerkId) {
      await connectToDatabase();
      let user = await User.findOne({ clerkId: devClerkId }).lean();
      if (!user) {
        // Create a lightweight local user for dev convenience.
        const role = (req.headers.get("x-dev-role") || "admin") as any;
        const schoolId = req.headers.get("x-dev-school") || undefined;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const created: any = await User.create({ clerkId: devClerkId, email: "dev@local", name: "Dev User", role, schoolId });
        user = created.toObject();
      }

      if (opts?.roles && !opts.roles.includes(user.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      if (opts?.requireSchool && !user.schoolId) {
        return NextResponse.json({ error: "User not associated with a school" }, { status: 403 });
      }

      return { user, schoolId: user.schoolId };
    }
  }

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
