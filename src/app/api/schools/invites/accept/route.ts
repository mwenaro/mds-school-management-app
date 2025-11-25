import { NextRequest, NextResponse } from "next/server";
import Invite from "../../../../../models/Invite";
import User from "../../../../../models/User";
import connectToDatabase from "../../../../../lib/mongoose";
import Audit from "../../../../../models/Audit";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || !body.token || !body.clerkId) {
      return NextResponse.json({ error: "Missing required fields (token, clerkId)" }, { status: 400 });
    }

    await connectToDatabase();

    const invite = await Invite.findOne({ token: body.token }).lean();
    if (!invite) return NextResponse.json({ error: "Invalid token" }, { status: 404 });
    if (invite.consumedAt) return NextResponse.json({ error: "Token already used" }, { status: 400 });
    if (new Date() > new Date(invite.expiresAt)) return NextResponse.json({ error: "Token expired" }, { status: 400 });

    // Upsert the user and assign school + role
    const updated = await User.findOneAndUpdate(
      { clerkId: body.clerkId },
      { $set: { schoolId: invite.schoolId, role: invite.role || "staff" } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();

    // mark invite consumed
    await Invite.updateOne({ _id: invite._id }, { $set: { consumedAt: new Date() } });
    try {
      await Audit.create({ action: "invite.accept", collection: "Invite", recordId: String(invite._id), userId: body.clerkId, schoolId: invite.schoolId, meta: {} });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error("Audit write failed", e);
    }

    return NextResponse.json({ ok: true, user: updated });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
