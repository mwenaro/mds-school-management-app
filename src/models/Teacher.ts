import mongoose, { Document, Model } from "mongoose";

export interface ITeacher extends Document {
  firstName: string;
  lastName: string;
  email?: string;
  teacherId: string;
  subjects?: string[];
  schoolId: mongoose.Types.ObjectId | string;
  meta?: Record<string, unknown>;
}

const TeacherSchema = new mongoose.Schema<ITeacher>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    teacherId: { type: String, required: true, index: true },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, index: true },
    subjects: [{ type: String }],
    meta: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

// tenant-scoped unique index: teacherId + schoolId
TeacherSchema.index({ teacherId: 1, schoolId: 1 }, { unique: true });

const Teacher = (mongoose.models.Teacher as Model<ITeacher>) || mongoose.model<ITeacher>("Teacher", TeacherSchema);

export default Teacher;
