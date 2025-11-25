import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "../../../lib/auth";
import createSchoolWithAdmin from "../../../lib/onboarding";

export async function POST(req: NextRequest) {
  try {
    const authResult: any = await requireAuth(req);
    if (!authResult || !authResult.user) return authResult;

    const { user } = authResult;
    const body = await req.json();
    if (!body || !body.name) {
      return NextResponse.json({ error: "Missing required field: name" }, { status: 400 });
    }

    // For security: only allow assigning the calling Clerk user as initial admin.
    const requestedAdmin = body.adminClerkId || user.clerkId;
    if (requestedAdmin !== user.clerkId) {
      return NextResponse.json({ error: "Cannot assign a different adminClerkId" }, { status: 403 });
    }

    const result = await createSchoolWithAdmin(requestedAdmin, {
      name: body.name,
      code: body.code,
      address: body.address,
      meta: body.meta,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "../../../lib/mongoose";
import School from "../../../models/School";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const url = new URL(req.url);
    const page = Math.max(1, Number(url.searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || "10")));
    const q = url.searchParams.get("q") || "";

    const filter = q ? { name: { $regex: q, $options: "i" } } : {};

    const total = await School.countDocuments(filter as any);
    const schools = await School.find(filter as any).skip((page - 1) * limit).limit(limit).sort({ createdAt: -1 }).lean();

    return NextResponse.json({ data: schools, meta: { total, page, limit } });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || !body.name) {
      return NextResponse.json({ error: "Missing required fields (name)" }, { status: 400 });
    }

    await connectToDatabase();

    const exists = await School.findOne({ code: body.code }).lean();
    if (exists) {
      return NextResponse.json({ error: "school code already exists" }, { status: 409 });
    }

    const school = await School.create({
      name: body.name,
      code: body.code,
      address: body.address,
      meta: body.meta || {},
    });

    return NextResponse.json(school, { status: 201 });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
