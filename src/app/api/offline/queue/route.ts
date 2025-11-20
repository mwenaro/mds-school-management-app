import { NextRequest, NextResponse } from "next/server";
import { initOfflineDB, queueChange, getPending, clearPending } from "../../../../lib/offline";
import { requireAuth } from "../../../../lib/auth";

export async function POST(req: NextRequest) {
  try {
    const authResult: any = await requireAuth(req);
    if (!authResult || !authResult.user) return authResult;

    const body = await req.json();
    if (!body || !body.collection || !body.payload || !body.action) {
      return NextResponse.json({ error: "Missing required fields (collection, action, payload)" }, { status: 400 });
    }

    const item = await queueChange(body.collection, { action: body.action, payload: body.payload, createdBy: authResult.user.clerkId, _queuedAt: new Date().toISOString() });
    return NextResponse.json({ ok: true, item });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const authResult: any = await requireAuth(req);
    if (!authResult || !authResult.user) return authResult;

    const collection = new URL(req.url).searchParams.get("collection") || "";
    if (!collection) return NextResponse.json({ error: "Missing collection param" }, { status: 400 });

    const items = await getPending(collection);
    return NextResponse.json({ data: items });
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

    const collection = new URL(req.url).searchParams.get("collection") || "";
    if (!collection) return NextResponse.json({ error: "Missing collection param" }, { status: 400 });

    await clearPending(collection);
    return NextResponse.json({ ok: true });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
