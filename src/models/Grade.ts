import mongoose, { Document, Model } from "mongoose";

export interface IGrade extends Document {
  studentId: mongoose.Types.ObjectId | string;
  classId: mongoose.Types.ObjectId | string;
  assignment: string;
  score: number;
  maxScore?: number;
  date?: Date;
  schoolId: mongoose.Types.ObjectId | string;
}

const GradeSchema = new mongoose.Schema<IGrade>(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: "Class", required: true },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, index: true },
    assignment: { type: String, required: true },
    score: { type: Number, required: true },
    maxScore: { type: Number },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const Grade = (mongoose.models.Grade as Model<IGrade>) || mongoose.model<IGrade>("Grade", GradeSchema);

export default Grade;
