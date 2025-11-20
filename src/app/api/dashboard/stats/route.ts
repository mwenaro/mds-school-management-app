import { NextResponse } from "next/server";
import connectToDatabase from "../../../../lib/mongoose";
import Student from "../../../../models/Student";
import Teacher from "../../../../models/Teacher";
import ClassModel from "../../../../models/Class";

export async function GET() {
  try {
    await connectToDatabase();
    const [students, teachers, classes] = await Promise.all([
      Student.countDocuments({}),
      Teacher.countDocuments({}),
      ClassModel.countDocuments({}),
    ]);

    return NextResponse.json({ students, teachers, classes });
  } catch (err: any) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal" }, { status: 500 });
  }
}
