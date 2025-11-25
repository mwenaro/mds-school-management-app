import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "../../../../lib/auth";
import SchoolPermission from "../../../../models/SchoolPermission";
import Audit from "../../../../models/Audit";
import connectToDatabase from "../../../../lib/mongoose";

export async function GET(req: NextRequest) {
  try {
    const authResult: any = await requireAuth(req, { requireSchool: true });
    if (!authResult || !authResult.user) return authResult;

    const { user, schoolId } = authResult;
    if (user.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    await connectToDatabase();
    const items = await SchoolPermission.find({ schoolId }).lean();
    return NextResponse.json({ data: items });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authResult: any = await requireAuth(req, { requireSchool: true });
    if (!authResult || !authResult.user) return authResult;

    const { user, schoolId } = authResult;
    if (user.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json();
    if (!body || !body.collection || !body.action || !Array.isArray(body.allowedRoles)) {
      return NextResponse.json({ error: "Missing required fields (collection, action, allowedRoles[])" }, { status: 400 });
    }

    await connectToDatabase();
    // upsert permission
    const perm = await SchoolPermission.findOneAndUpdate(
      { schoolId, collection: body.collection, action: body.action },
      { $set: { allowedRoles: body.allowedRoles, meta: body.meta || {} } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();

    try {
      await Audit.create({ action: "permission.upsert", collection: "SchoolPermission", recordId: String(perm._id), userId: user.clerkId, schoolId, meta: { collection: body.collection, action: body.action, allowedRoles: body.allowedRoles } });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error("Audit write failed", e);
    }

    return NextResponse.json({ data: perm }, { status: 201 });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
