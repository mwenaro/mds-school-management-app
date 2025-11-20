import mongoose, { Document, Model } from "mongoose";

export interface IAudit extends Document {
  action: string;
  collection: string;
  recordId?: string;
  userId?: string;
  schoolId?: mongoose.Types.ObjectId | string;
  meta?: Record<string, unknown>;
}

const AuditSchema = new mongoose.Schema<IAudit>(
  {
    action: { type: String, required: true },
    collection: { type: String, required: true },
    recordId: { type: String },
    userId: { type: String },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School" },
    meta: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

const Audit = (mongoose.models.Audit as Model<IAudit>) || mongoose.model<IAudit>("Audit", AuditSchema);

export default Audit;
