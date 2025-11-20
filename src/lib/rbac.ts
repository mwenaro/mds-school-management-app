export const allowedRoles: Record<string, Record<string, string[]>> = {
  students: { create: ["admin", "staff"], update: ["admin", "staff"], delete: ["admin"] },
  teachers: { create: ["admin"], update: ["admin"], delete: ["admin"] },
  classes: { create: ["admin", "staff"], update: ["admin", "staff"], delete: ["admin"] },
  attendance: { create: ["admin", "teacher"], update: ["admin", "teacher"], delete: ["admin"] },
  grades: { create: ["admin", "teacher"], update: ["admin", "teacher"], delete: ["admin"] },
  reports: { create: ["admin", "teacher"], update: ["admin", "teacher"], delete: ["admin"] },
};

export function isAllowed(collection: string, action: string, role: string) {
  const allowed = allowedRoles[collection]?.[action] || [];
  return allowed.includes(role);
}
