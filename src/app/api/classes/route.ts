import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "../../../lib/mongoose";
import ClassModel from "../../../models/Class";
import { requireAuth } from "../../../lib/auth";
import { isAllowed } from "../../../lib/rbac";

export async function GET(req: NextRequest) {
  try {
    const authResult: any = await requireAuth(req);
    if (!authResult || !authResult.user) return authResult;

    const { user } = authResult;
    const schoolId = user.schoolId;
    if (!schoolId) return NextResponse.json({ error: "User not associated with a school" }, { status: 403 });

    const url = new URL(req.url);
    const page = Math.max(1, Number(url.searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || "10")));
    const q = url.searchParams.get("q") || "";

    await connectToDatabase();

    const baseFilter: any = { schoolId };
    const searchFilter = q ? { name: { $regex: q, $options: "i" } } : {};

    const filter = { ...baseFilter, ...searchFilter };

    const total = await ClassModel.countDocuments(filter as any);
    const classes = await ClassModel.find(filter as any).skip((page - 1) * limit).limit(limit).sort({ createdAt: -1 }).lean();

    return NextResponse.json({ data: classes, meta: { total, page, limit } });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authResult: any = await requireAuth(req);
    if (!authResult || !authResult.user) return authResult;

    const { user } = authResult;
    const schoolId = user.schoolId;
    if (!schoolId) return NextResponse.json({ error: "User not associated with a school" }, { status: 403 });

    // RBAC: ensure user can create classes
    if (!isAllowed("classes", "create", user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    if (!body || !body.name) {
      return NextResponse.json({ error: "Missing required fields (name)" }, { status: 400 });
    }

    await connectToDatabase();

    const cls = await ClassModel.create({
      name: body.name,
      code: body.code,
      teacherId: body.teacherId,
      studentIds: body.studentIds || [],
      schoolId,
      schedule: body.schedule || {},
    });

    return NextResponse.json(cls, { status: 201 });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authResult: any = await requireAuth(req);
    if (!authResult || !authResult.user) return authResult;

    const { user } = authResult;
    const schoolId = user.schoolId;
    if (!schoolId) return NextResponse.json({ error: "User not associated with a school" }, { status: 403 });

    if (!isAllowed("classes", "update", user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const id = body.id || body._id;
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    await connectToDatabase();
    const updatePayload = { ...body };
    delete updatePayload.id;
    delete updatePayload._id;

    const updated = await ClassModel.findOneAndUpdate({ _id: id, schoolId }, { $set: updatePayload }, { new: true }).lean();
    if (!updated) return NextResponse.json({ error: "Not found or not permitted" }, { status: 404 });
    return NextResponse.json(updated);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const authResult: any = await requireAuth(req);
    if (!authResult || !authResult.user) return authResult;

    const { user } = authResult;
    const schoolId = user.schoolId;
    if (!schoolId) return NextResponse.json({ error: "User not associated with a school" }, { status: 403 });

    if (!isAllowed("classes", "delete", user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const id = body.id || body._id;
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    await connectToDatabase();
    const removed = await ClassModel.findOneAndDelete({ _id: id, schoolId }).lean();
    if (!removed) return NextResponse.json({ error: "Not found or not permitted" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "../../../lib/mongoose";
import ClassModel from "../../../models/Class";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    const url = new URL(req.url);
    const page = Math.max(1, Number(url.searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || "10")));
    const q = url.searchParams.get("q") || "";
    const schoolId = url.searchParams.get("schoolId");

    if (!schoolId) {
      return NextResponse.json({ error: "Missing required query parameter: schoolId" }, { status: 400 });
    }

    const baseFilter: any = { schoolId };
    const searchFilter = q ? { name: { $regex: q, $options: "i" } } : {};

    const filter = { ...baseFilter, ...searchFilter };

    const total = await ClassModel.countDocuments(filter as any);
    const classes = await ClassModel.find(filter as any).skip((page - 1) * limit).limit(limit).sort({ createdAt: -1 }).lean();

    return NextResponse.json({ data: classes, meta: { total, page, limit } });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || !body.name || !body.schoolId) {
      return NextResponse.json({ error: "Missing required fields (name, schoolId)" }, { status: 400 });
    }

    await connectToDatabase();

    const cls = await ClassModel.create({
      name: body.name,
      code: body.code,
      teacherId: body.teacherId,
      studentIds: body.studentIds || [],
      schoolId: body.schoolId,
      schedule: body.schedule || {},
    });

    return NextResponse.json(cls, { status: 201 });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
