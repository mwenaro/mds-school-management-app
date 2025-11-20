import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import connectToDatabase from "../../../../lib/mongoose";
import User from "../../../../models/User";

type SyncBody = {
  role?: string;
  schoolId?: string;
  meta?: Record<string, unknown>;
};

export async function POST(req: NextRequest) {
  try {
    const clerkAuth = await auth();
    const userId = (clerkAuth as any)?.userId;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // optional body: { role, schoolId, meta }
    const body = (await req.json().catch(() => ({}))) as SyncBody;

    await connectToDatabase();

    const update: Partial<SyncBody & { email?: string; name?: string }> = {};
    if (body.role) update.role = body.role;
    if (body.schoolId) update.schoolId = body.schoolId;
    if (body.meta) update.meta = body.meta;

    // Upsert local user record for this Clerk user
    // cast to any for mongoose call to avoid strict typing conflicts
    const user = await User.findOneAndUpdate({ clerkId: userId } as any, { $set: update, $setOnInsert: { clerkId: userId } } as any, { upsert: true, new: true } as any);

    return NextResponse.json({ user }, { status: 200 });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
