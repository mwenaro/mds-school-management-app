import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import connectToDatabase from "../lib/mongoose";
import { createSchoolWithAdmin } from "../lib/onboarding";
import User from "../models/User";
import School from "../models/School";

describe("Tenant onboarding", () => {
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

  test("creates a school and assigns admin user", async () => {
    const clerkId = "clerk-123";

    // ensure a user record exists
    await User.create({ clerkId, role: "staff", email: "admin@example.com" });

    const { school, admin } = await createSchoolWithAdmin(clerkId, { name: "New School", code: "NS1" });

    expect(school).toBeDefined();
    expect(school.name).toBe("New School");

    expect(admin).toBeDefined();
    // admin should now have role 'admin' and schoolId set
    // note: admin is returned as a plain object because onboarding uses .lean() on the upsert
    expect(admin.role).toBe("admin");
    expect(String(admin.schoolId)).toBe(String(school._id));

    const persisted = await User.findOne({ clerkId }).lean();
    expect(persisted).toBeDefined();
    expect(persisted?.role).toBe("admin");
    expect(String(persisted?.schoolId)).toBe(String(school._id));
  });
});
