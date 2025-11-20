import mongoose, { Document, Model } from "mongoose";

export interface IAttendance extends Document {
  classId: mongoose.Types.ObjectId | string;
  studentId: mongoose.Types.ObjectId | string;
  date: Date;
  status: "present" | "absent" | "late";
  notes?: string;
  schoolId: mongoose.Types.ObjectId | string;
}

const AttendanceSchema = new mongoose.Schema<IAttendance>(
  {
    classId: { type: mongoose.Schema.Types.ObjectId, ref: "Class", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, index: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ["present", "absent", "late"], required: true },
    notes: { type: String },
  },
  { timestamps: true }
);

const Attendance = (mongoose.models.Attendance as Model<IAttendance>) || mongoose.model<IAttendance>("Attendance", AttendanceSchema);

export default Attendance;
