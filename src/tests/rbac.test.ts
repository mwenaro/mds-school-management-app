import { isAllowed } from "../lib/rbac";

describe("RBAC isAllowed", () => {
  test("admin can create students", () => {
    expect(isAllowed("students", "create", "admin")).toBe(true);
  });

  test("teacher cannot delete students", () => {
    expect(isAllowed("students", "delete", "teacher")).toBe(false);
  });

  test("staff can update classes", () => {
    expect(isAllowed("classes", "update", "staff")).toBe(true);
  });
});
