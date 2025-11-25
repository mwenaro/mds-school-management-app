import mongoose, { Document, Model } from "mongoose";

export interface IInvite extends Document {
  token: string;
  email?: string;
  role?: string;
  schoolId: mongoose.Types.ObjectId | string;
  inviterClerkId: string;
  expiresAt: Date;
  consumedAt?: Date;
  meta?: Record<string, unknown>;
}

const InviteSchema = new mongoose.Schema<IInvite>(
  {
    token: { type: String, required: true, unique: true, index: true },
    email: { type: String, trim: true, index: true },
    role: { type: String, trim: true },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, index: true },
    inviterClerkId: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    consumedAt: { type: Date },
    meta: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

const Invite = (mongoose.models.Invite as Model<IInvite>) || mongoose.model<IInvite>("Invite", InviteSchema);

export default Invite;
