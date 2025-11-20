import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ students: 123, teachers: 12, classes: 8 });
}
