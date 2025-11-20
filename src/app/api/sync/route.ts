import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "../../../lib/mongoose";
import { requireAuth } from "../../../lib/auth";
import Student from "../../../models/Student";
import Teacher from "../../../models/Teacher";
import ClassModel from "../../../models/Class";
import Attendance from "../../../models/Attendance";
import Grade from "../../../models/Grade";
import Report from "../../../models/Report";
import Audit from "../../../models/Audit";
import processSync from "../../../lib/syncHandler";

// collection-specific schemas
const StudentCreate = z.object({
  firstName: z.string(),
  lastName: z.string(),
  dob: z.string().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  studentId: z.string(),
  enrolledAt: z.string().optional(),
  meta: z.record(z.string(), z.any()).optional(),
});
const StudentUpdate = StudentCreate.partial();

const TeacherCreate = z.object({
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email().optional(),
  teacherId: z.string(),
  subjects: z.array(z.string()).optional(),
  meta: z.record(z.string(), z.any()).optional(),
});
const TeacherUpdate = TeacherCreate.partial();

const ClassCreate = z.object({
  name: z.string(),
  code: z.string().optional(),
  teacherId: z.string().optional(),
  studentIds: z.array(z.string()).optional(),
  schedule: z.record(z.string(), z.any()).optional(),
});
const ClassUpdate = ClassCreate.partial();

const AttendanceCreate = z.object({
  studentId: z.string(),
  classId: z.string(),
  date: z.string(),
  status: z.enum(["present", "absent", "late"]),
  notes: z.string().optional(),
});
const AttendanceUpdate = AttendanceCreate.partial();

const GradeCreate = z.object({
  studentId: z.string(),
  classId: z.string(),
  assignment: z.string(),
  score: z.number(),
  maxScore: z.number().optional(),
  date: z.string().optional(),
});
const GradeUpdate = GradeCreate.partial();

const ReportGrade = z.object({ classId: z.string().optional(), assignment: z.string(), score: z.number(), maxScore: z.number().optional() });
const ReportCreate = z.object({ studentId: z.string(), term: z.string(), grades: z.array(ReportGrade), comments: z.string().optional() });
const ReportUpdate = ReportCreate.partial();

const ChangeItem = z.object({
  collection: z.enum(["students", "teachers", "classes", "attendance", "grades", "reports"]),
  action: z.enum(["create", "update", "delete"]),
  payload: z.record(z.string(), z.any()),
});
const SyncBody = z.object({ items: z.array(ChangeItem) });

const modelForCollection = (name: string) => {
  switch (name) {
    case "students":
      return Student;
    case "teachers":
      return Teacher;
    case "classes":
      return ClassModel;
    case "attendance":
      return Attendance;
    case "grades":
      return Grade;
    case "reports":
      return Report;
    default:
      return null;
  }
};

// Role-based permissions per collection/action
const allowedRoles: Record<string, Record<string, string[]>> = {
  students: { create: ["admin", "staff"], update: ["admin", "staff"], delete: ["admin"] },
  teachers: { create: ["admin"], update: ["admin"], delete: ["admin"] },
  classes: { create: ["admin", "staff"], update: ["admin", "staff"], delete: ["admin"] },
  attendance: { create: ["admin", "teacher"], update: ["admin", "teacher"], delete: ["admin"] },
  grades: { create: ["admin", "teacher"], update: ["admin", "teacher"], delete: ["admin"] },
  reports: { create: ["admin", "teacher"], update: ["admin", "teacher"], delete: ["admin"] },
};

function schemaFor(collection: string, action: string) {
  switch (collection) {
    case "students":
      return action === "create" ? StudentCreate : StudentUpdate;
    case "teachers":
      return action === "create" ? TeacherCreate : TeacherUpdate;
    case "classes":
      return action === "create" ? ClassCreate : ClassUpdate;
    case "attendance":
      return action === "create" ? AttendanceCreate : AttendanceUpdate;
    case "grades":
      return action === "create" ? GradeCreate : GradeUpdate;
    case "reports":
      return action === "create" ? ReportCreate : ReportUpdate;
    default:
      return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const authResult: any = await requireAuth(req);
    if (!authResult || !authResult.user) return authResult;
    const { user } = authResult;
    const schoolId = user.schoolId;
    if (!schoolId) return NextResponse.json({ error: "User not associated with a school" }, { status: 403 });

    const json = await req.json();
    const parse = SyncBody.safeParse(json);
    if (!parse.success) {
      return NextResponse.json({ error: "Invalid payload", details: parse.error.issues }, { status: 400 });
    }

    const results = await processSync(user, parse.data.items);
    return NextResponse.json({ results });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
