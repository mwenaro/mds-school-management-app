import mongoose, { Document, Model } from "mongoose";

export interface ISchool extends Document {
  name: string;
  code?: string;
  address?: string;
  meta?: Record<string, unknown>;
}

const SchoolSchema = new mongoose.Schema<ISchool>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, trim: true, unique: true, index: true },
    address: { type: String },
    meta: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

const School = (mongoose.models.School as Model<ISchool>) || mongoose.model<ISchool>("School", SchoolSchema);

export default School;
