import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "../../../lib/auth";

export async function GET(req: NextRequest) {
  const authResult: any = await requireAuth(req);
  if (!authResult || !authResult.user) return authResult;

  // Return the local user record
  return NextResponse.json({ user: authResult.user });
}
