import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import connectToDatabase from "../lib/mongoose";
import School from "../models/School";
import SchoolPermission from "../models/SchoolPermission";
import { isAllowed } from "../lib/rbac";

describe("RBAC DB overrides", () => {
  let mongod: MongoMemoryServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri();
    await connectToDatabase();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  beforeEach(async () => {
    const collections = await mongoose?.connection?.db?.collections();
    for (const c of collections || []) await c.deleteMany({});
  });

  test("school-level override allows teacher to delete students", async () => {
    const school = await School.create({ name: "Override School", code: "OVR" });
    // By default teacher cannot delete students; override to allow
    await SchoolPermission.create({ schoolId: school._id, collection: "students", action: "delete", allowedRoles: ["admin", "teacher"] });

    const allowed = await isAllowed("students", "delete", "teacher", String(school._id));
    expect(allowed).toBe(true);
  });
});
