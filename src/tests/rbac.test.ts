import { isAllowed } from "../lib/rbac";

describe("RBAC isAllowed (static fallback)", () => {
  test("admin can create students", async () => {
    expect(await isAllowed("students", "create", "admin")).toBe(true);
  });

  test("teacher cannot delete students", async () => {
    expect(await isAllowed("students", "delete", "teacher")).toBe(false);
  });

  test("staff can update classes", async () => {
    expect(await isAllowed("classes", "update", "staff")).toBe(true);
  });
});
