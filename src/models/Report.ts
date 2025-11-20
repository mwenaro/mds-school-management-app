import mongoose, { Document, Model } from "mongoose";

export interface IReport extends Document {
  studentId: mongoose.Types.ObjectId | string;
  term: string;
  grades: Array<{ classId: mongoose.Types.ObjectId | string; assignment: string; score: number; maxScore?: number }>;
  comments?: string;
  schoolId: mongoose.Types.ObjectId | string;
}

const ReportSchema = new mongoose.Schema<IReport>(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    term: { type: String, required: true },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, index: true },
    grades: [
      {
        classId: { type: mongoose.Schema.Types.ObjectId, ref: "Class" },
        assignment: { type: String },
        score: { type: Number },
        maxScore: { type: Number },
      },
    ],
    comments: { type: String },
  },
  { timestamps: true }
);

const Report = (mongoose.models.Report as Model<IReport>) || mongoose.model<IReport>("Report", ReportSchema);

export default Report;
