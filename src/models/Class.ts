import mongoose, { Document, Model } from "mongoose";

export interface IClass extends Document {
  name: string;
  code?: string;
  teacherId?: mongoose.Types.ObjectId | string;
  studentIds?: Array<mongoose.Types.ObjectId | string>;
  schoolId: mongoose.Types.ObjectId | string;
  schedule?: Record<string, unknown>;
}

const ClassSchema = new mongoose.Schema<IClass>(
  {
    name: { type: String, required: true },
    code: { type: String, trim: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
    studentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, index: true },
    schedule: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

const ClassModel = (mongoose.models.Class as Model<IClass>) || mongoose.model<IClass>("Class", ClassSchema);

export default ClassModel;
