import mongoose, { Document, Model } from "mongoose";

export interface IStudent extends Document {
  firstName: string;
  lastName: string;
  dob?: Date;
  gender?: "male" | "female" | "other";
  studentId: string;
  schoolId: mongoose.Types.ObjectId | string;
  enrolledAt?: Date;
  meta?: Record<string, unknown>;
}

const StudentSchema = new mongoose.Schema<IStudent>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    dob: { type: Date },
    gender: { type: String, enum: ["male", "female", "other"] },
    studentId: { type: String, required: true, unique: true, index: true },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, index: true },
    enrolledAt: { type: Date, default: Date.now },
    meta: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

const Student = (mongoose.models.Student as Model<IStudent>) || mongoose.model<IStudent>("Student", StudentSchema);

export default Student;
