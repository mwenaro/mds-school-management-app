import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "../../../lib/mongoose";
import Attendance from "../../../models/Attendance";
import { requireAuth } from "../../../lib/auth";
import { isAllowed } from "../../../lib/rbac";

export async function GET(req: NextRequest) {
  try {
    const authResult: any = await requireAuth(req);
    if (!authResult || !authResult.user) return authResult;

    const { user } = authResult;
    const schoolId = user.schoolId;
    if (!schoolId) return NextResponse.json({ error: "User not associated with a school" }, { status: 403 });

    await connectToDatabase();
    const url = new URL(req.url);
    const page = Math.max(1, Number(url.searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || "20")));
    const studentId = url.searchParams.get("studentId");
    const classId = url.searchParams.get("classId");
    const date = url.searchParams.get("date");

    const filter: any = { schoolId };
    if (studentId) filter.studentId = studentId;
    if (classId) filter.classId = classId;
    if (date) filter.date = new Date(date);

    const total = await Attendance.countDocuments(filter as any);
    const items = await Attendance.find(filter as any)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ date: -1 })
      .lean();

    return NextResponse.json({ data: items, meta: { total, page, limit } });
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

    const body = await req.json();
    if (!body || !body.studentId || !body.classId || !body.date || !body.status) {
      return NextResponse.json({ error: "Missing required fields (studentId,classId,date,status)" }, { status: 400 });
    }

    if (!isAllowed("attendance", "create", user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectToDatabase();

    const attendance = await Attendance.create({
      studentId: body.studentId,
      classId: body.classId,
      date: new Date(body.date),
      status: body.status,
      notes: body.notes || "",
      schoolId,
    });

    return NextResponse.json(attendance, { status: 201 });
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

    if (!isAllowed("attendance", "update", user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const id = body.id || body._id;
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    await connectToDatabase();
    const updatePayload = { ...body };
    delete updatePayload.id;
    delete updatePayload._id;

    const updated = await Attendance.findOneAndUpdate({ _id: id, schoolId }, { $set: updatePayload }, { new: true }).lean();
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

    if (!isAllowed("attendance", "delete", user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const id = body.id || body._id;
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    await connectToDatabase();
    const removed = await Attendance.findOneAndDelete({ _id: id, schoolId }).lean();
    if (!removed) return NextResponse.json({ error: "Not found or not permitted" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
