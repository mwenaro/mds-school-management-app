import mongoose, { Document, Model } from "mongoose";

export interface ISchoolPermission extends Document {
  schoolId: mongoose.Types.ObjectId | string;
  collection: string;
  action: string;
  allowedRoles: string[];
  meta?: Record<string, unknown>;
}

const SchoolPermissionSchema = new mongoose.Schema<ISchoolPermission>(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, index: true },
    collection: { type: String, required: true, trim: true },
    action: { type: String, required: true, trim: true },
    allowedRoles: [{ type: String }],
    meta: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

// unique per school+collection+action
SchoolPermissionSchema.index({ schoolId: 1, collection: 1, action: 1 }, { unique: true });

const SchoolPermission = (mongoose.models.SchoolPermission as Model<ISchoolPermission>) ||
  mongoose.model<ISchoolPermission>("SchoolPermission", SchoolPermissionSchema);

export default SchoolPermission;
