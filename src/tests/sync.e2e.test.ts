import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import connectToDatabase from "../lib/mongoose";
import processSync from "../lib/syncHandler";
import User from "../models/User";
import Audit from "../models/Audit";

describe("processSync integration", () => {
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
    // clear db
    const collections = await mongoose?.connection?.db?.collections();
    for (const c of collections || []) await c.deleteMany({});
  });

  test("creates, updates, deletes and writes audits", async () => {
    // create admin user
    const admin = await User.create({ clerkId: "admin-1", role: "admin", schoolId: new mongoose.Types.ObjectId() });
    const user = admin.toObject();

    // create two students via sync
    const items = [
      { collection: "students", action: "create", payload: { firstName: "Alice", lastName: "A", studentId: "s1" } },
      { collection: "students", action: "create", payload: { firstName: "Bob", lastName: "B", studentId: "s2" } },
    ];

    const results1 = await processSync(user, items as any);
    expect(results1.filter((r) => r.action === "create" && r.ok).length).toBe(2);

    // read created ids
    const created = results1.filter((r) => r.action === "create" && r.ok).map((r) => r.id);
    expect(created.length).toBe(2);

    // update one student
    const updateItems = [{ collection: "students", action: "update", payload: { id: created[0], firstName: "AliceUpdated" } }];
    const results2 = await processSync(user, updateItems as any);
    expect(results2.find((r) => r.action === "update" && r.ok)).toBeDefined();

    // delete the second
    const deleteItems = [{ collection: "students", action: "delete", payload: { id: created[1] } }];
    const results3 = await processSync(user, deleteItems as any);
    expect(results3.find((r) => r.action === "delete" && r.ok)).toBeDefined();

    // audits should exist: 2 creates + 1 update + 1 delete = 4
    const audits = await Audit.find({}).lean();
    expect(audits.length).toBeGreaterThanOrEqual(4);
  });
});
