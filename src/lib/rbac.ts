import connectToDatabase from "./mongoose";
import SchoolPermission from "../models/SchoolPermission";

export const allowedRoles: Record<string, Record<string, string[]>> = {
  students: { create: ["admin", "staff"], update: ["admin", "staff"], delete: ["admin"] },
  teachers: { create: ["admin"], update: ["admin"], delete: ["admin"] },
  classes: { create: ["admin", "staff"], update: ["admin", "staff"], delete: ["admin"] },
  attendance: { create: ["admin", "teacher"], update: ["admin", "teacher"], delete: ["admin"] },
  grades: { create: ["admin", "teacher"], update: ["admin", "teacher"], delete: ["admin"] },
  reports: { create: ["admin", "teacher"], update: ["admin", "teacher"], delete: ["admin"] },
};

// Now async and tenant-aware. If a `schoolId` is provided and a DB override exists
// for that (schoolId, collection, action), it takes precedence.
export async function isAllowed(collection: string, action: string, role: string, schoolId?: string) {
  // Superuser bypass: any user with role `super` has full permissions.
  if (role === "super") return true;
  // Simple in-memory cache to reduce DB lookups for permission overrides.
  // Keyed by `${schoolId}:${collection}:${action}` and stores { allowedRoles, expiresAt }
  if (!globalThis.__rbacCache) (globalThis as any).__rbacCache = new Map<string, { allowedRoles: string[]; expiresAt: number }>();
  const cache: Map<string, { allowedRoles: string[]; expiresAt: number }> = (globalThis as any).__rbacCache;

  // If schoolId provided, check DB override first (with cache)
  if (schoolId) {
    const key = `${schoolId}:${collection}:${action}`;
    const now = Date.now();
    const cached = cache.get(key);
    if (cached && cached.expiresAt > now) {
      return cached.allowedRoles.includes(role);
    }

    try {
      await connectToDatabase();
      const override = await SchoolPermission.findOne({ schoolId, collection, action }).lean();
      if (override && Array.isArray(override.allowedRoles)) {
        // cache for 5s
        cache.set(key, { allowedRoles: override.allowedRoles, expiresAt: now + 5000 });
        return override.allowedRoles.includes(role);
      } else {
        // cache negative result to avoid DB thrash
        cache.set(key, { allowedRoles: [], expiresAt: now + 2000 });
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("RBAC DB check failed:", err);
      // fall back to static config
    }
  }

  const allowed = allowedRoles[collection]?.[action] || [];
  return allowed.includes(role);
}

export default isAllowed;
