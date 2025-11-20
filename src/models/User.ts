import mongoose, { Document, Model } from "mongoose";

export type UserRole = "admin" | "teacher" | "staff";

export interface IUser extends Document {
  clerkId: string; // Clerk's user id
  email?: string;
  name?: string;
  role: UserRole;
  schoolId?: mongoose.Types.ObjectId | string;
  meta?: Record<string, unknown>;
}

const UserSchema = new mongoose.Schema<IUser>(
  {
    clerkId: { type: String, required: true, unique: true, index: true },
    email: { type: String, trim: true },
    name: { type: String, trim: true },
    role: { type: String, enum: ["admin", "teacher", "staff"], default: "staff" },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", index: true },
    meta: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

const User = (mongoose.models.User as Model<IUser>) || mongoose.model<IUser>("User", UserSchema);

export default User;
