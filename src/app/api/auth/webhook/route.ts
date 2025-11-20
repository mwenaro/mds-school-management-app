import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "../../../../lib/mongoose";
import User from "../../../../models/User";

const SECRET_HEADER = "x-auth-sync-secret";

export async function POST(req: NextRequest) {
  try {
    const secret = req.headers.get(SECRET_HEADER) || process.env.AUTH_SYNC_SECRET;
    if (!secret || secret !== process.env.AUTH_SYNC_SECRET) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const json = await req.json();
    const { clerkId, role, schoolId, email, name } = json;
    if (!clerkId) return NextResponse.json({ error: "Missing clerkId" }, { status: 400 });

    await connectToDatabase();

    const update: any = {};
    if (role) update.role = role;
    if (schoolId) update.schoolId = schoolId;
    if (email) update.email = email;
    if (name) update.name = name;

    const user = await User.findOneAndUpdate({ clerkId }, { $set: update }, { upsert: true, new: true });

    return NextResponse.json({ ok: true, user });
  } catch (err: any) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal" }, { status: 500 });
  }
}
