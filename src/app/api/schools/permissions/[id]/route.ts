import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "../../../../../lib/auth";
import SchoolPermission from "../../../../../models/SchoolPermission";
import connectToDatabase from "../../../../../lib/mongoose";

export async function DELETE(req: NextRequest) {
  try {
    const authResult: any = await requireAuth(req, { requireSchool: true });
    if (!authResult || !authResult.user) return authResult;

    const { user, schoolId } = authResult;
    if (user.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    await connectToDatabase();
    const removed = await SchoolPermission.findOneAndDelete({ _id: id, schoolId }).lean();
    if (!removed) return NextResponse.json({ error: "Not found or permitted" }, { status: 404 });
    try {
      await Audit.create({ action: "permission.delete", collection: "SchoolPermission", recordId: String(removed._id), userId: user.clerkId, schoolId, meta: { collection: removed.collection, action: removed.action } });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error("Audit write failed", e);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
