import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import connectToDatabase from "../lib/mongoose";
import School from "../models/School";
import Student from "../models/Student";

describe("Multi-tenant uniqueness", () => {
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

  test("allows same studentId in two different schools", async () => {
    const s1 = await School.create({ name: "School One", code: "S1" });
    const s2 = await School.create({ name: "School Two", code: "S2" });

    const sid = "STU-100";

    const a = await Student.create({ firstName: "Amy", lastName: "A", studentId: sid, schoolId: s1._id });
    expect(a).toBeDefined();

    const b = await Student.create({ firstName: "Ben", lastName: "B", studentId: sid, schoolId: s2._id });
    expect(b).toBeDefined();

    const count = await Student.countDocuments({ studentId: sid });
    expect(count).toBe(2);
  });
});
