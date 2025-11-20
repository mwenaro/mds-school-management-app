import connectToDatabase from "./mongoose";
import Student from "../models/Student";
import Teacher from "../models/Teacher";
import ClassModel from "../models/Class";
import Attendance from "../models/Attendance";
import Grade from "../models/Grade";
import Report from "../models/Report";
import Audit from "../models/Audit";

type ChangeItem = {
  collection: string;
  action: string;
  payload: Record<string, any>;
};

const allowedRoles: Record<string, Record<string, string[]>> = {
  students: { create: ["admin", "staff"], update: ["admin", "staff"], delete: ["admin"] },
  teachers: { create: ["admin"], update: ["admin"], delete: ["admin"] },
  classes: { create: ["admin", "staff"], update: ["admin", "staff"], delete: ["admin"] },
  attendance: { create: ["admin", "teacher"], update: ["admin", "teacher"], delete: ["admin"] },
  grades: { create: ["admin", "teacher"], update: ["admin", "teacher"], delete: ["admin"] },
  reports: { create: ["admin", "teacher"], update: ["admin", "teacher"], delete: ["admin"] },
};

const modelForCollection = (name: string) => {
  switch (name) {
    case "students":
      return Student;
    case "teachers":
      return Teacher;
    case "classes":
      return ClassModel;
    case "attendance":
      return Attendance;
    case "grades":
      return Grade;
    case "reports":
      return Report;
    default:
      return null;
  }
};

export async function processSync(user: any, items: ChangeItem[]) {
  await connectToDatabase();

  const results: Array<{ ok: boolean; collection: string; action: string; id?: string; error?: string }> = [];
  const grouped: Record<string, Array<any>> = {};
  for (const it of items) {
    grouped[it.collection] = grouped[it.collection] || [];
    grouped[it.collection].push(it);
  }

  const schoolId = user.schoolId;

  for (const [collection, itemsGroup] of Object.entries(grouped)) {
    const Model: any = modelForCollection(collection);
    if (!Model) {
      for (const it of itemsGroup) results.push({ ok: false, collection: it.collection, action: it.action, error: "Unknown collection" });
      continue;
    }

    const creates: any[] = [];
    const updates: any[] = [];
    const deletes: any[] = [];

    for (const item of itemsGroup) {
      const allowed = allowedRoles[item.collection]?.[item.action] || [];
      if (!allowed.includes(user.role)) {
        results.push({ ok: false, collection: item.collection, action: item.action, error: `Role '${user.role}' not allowed` });
        continue;
      }

      if (item.action === "create") {
        creates.push({ ...item.payload, schoolId });
      } else if (item.action === "update") {
        const id = item.payload.id || item.payload._id;
        if (!id) {
          results.push({ ok: false, collection: item.collection, action: item.action, error: "Missing id for update" });
          continue;
        }
        const updatePayload = { ...item.payload };
        delete updatePayload._id;
        delete updatePayload.id;
        updates.push({ id, updatePayload });
      } else if (item.action === "delete") {
        const id = item.payload.id || item.payload._id;
        if (!id) {
          results.push({ ok: false, collection: item.collection, action: item.action, error: "Missing id for delete" });
          continue;
        }
        deletes.push(id);
      }
    }

    if (creates.length > 0) {
      try {
        const docs = await Model.insertMany(creates);
        for (const d of docs) results.push({ ok: true, collection, action: "create", id: String(d._id) });
        try {
          const userId = (user?.clerkId || user?.id || user?._id) as string | undefined;
          const audits = docs.map((d: any) => ({ action: "create", collection, recordId: String(d._id), userId, schoolId }));
          if (audits.length) await Audit.insertMany(audits);
        } catch (ae) {
          // eslint-disable-next-line no-console
          console.warn("Audit insert (create) failed", ae);
        }
      } catch (err: any) {
        results.push({ ok: false, collection, action: "create", error: String(err?.message || err) });
      }
    }

    if (updates.length > 0) {
      const ops = updates.map((u) => ({ updateOne: { filter: { _id: u.id, schoolId }, update: { $set: u.updatePayload } } }));
      try {
        const res = await Model.bulkWrite(ops as any[], { ordered: false });
        for (const u of updates) results.push({ ok: true, collection, action: "update", id: String(u.id) });
        try {
          const userId = (user?.clerkId || user?.id || user?._id) as string | undefined;
          const audits = updates.map((u) => ({ action: "update", collection, recordId: String(u.id), userId, schoolId, meta: { updatedFields: Object.keys(u.updatePayload || {}) } }));
          if (audits.length) await Audit.insertMany(audits);
        } catch (ae) {
          // eslint-disable-next-line no-console
          console.warn("Audit insert (update) failed", ae);
        }
      } catch (err: any) {
        for (const u of updates) results.push({ ok: false, collection, action: "update", id: String(u.id), error: String(err?.message || err) });
      }
    }

    if (deletes.length > 0) {
      try {
        const res = await Model.deleteMany({ _id: { $in: deletes }, schoolId });
        for (const id of deletes) results.push({ ok: true, collection, action: "delete", id: String(id) });
        try {
          const userId = (user?.clerkId || user?.id || user?._id) as string | undefined;
          const audits = deletes.map((id) => ({ action: "delete", collection, recordId: String(id), userId, schoolId }));
          if (audits.length) await Audit.insertMany(audits);
        } catch (ae) {
          // eslint-disable-next-line no-console
          console.warn("Audit insert (delete) failed", ae);
        }
      } catch (err: any) {
        for (const id of deletes) results.push({ ok: false, collection, action: "delete", id: String(id), error: String(err?.message || err) });
      }
    }
  }

  return results;
}

export default processSync;
