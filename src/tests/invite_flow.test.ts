import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import connectToDatabase from "../lib/mongoose";
import School from "../models/School";
import User from "../models/User";
import Invite from "../models/Invite";

describe("Invite flow", () => {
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

  test("create invite and accept it", async () => {
    // setup: create school and inviter user
    const school = await School.create({ name: "Invite School", code: "IS1" });
    const inviterClerkId = "inviter-1";
    await User.create({ clerkId: inviterClerkId, role: "admin", schoolId: school._id });

    // create invite
    const token = "tok-test-123";
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24);
    const invite = await Invite.create({ token, email: "guest@example.com", role: "staff", schoolId: school._id, inviterClerkId, expiresAt });
    expect(invite).toBeDefined();

    // simulate accept: provide clerkId for the invited user
    const newClerkId = "new-user-1";
    // find invite
    const found = await Invite.findOne({ token }).lean();
    expect(found).toBeDefined();

    // upsert user
    const updated = await User.findOneAndUpdate(
      { clerkId: newClerkId },
      { $set: { schoolId: found!.schoolId, role: found!.role || "staff" } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();

    // mark consumed
    await Invite.updateOne({ _id: found!._id }, { $set: { consumedAt: new Date() } });

    const persisted = await User.findOne({ clerkId: newClerkId }).lean();
    expect(persisted).toBeDefined();
    expect(persisted?.role).toBe("staff");
    expect(String(persisted?.schoolId)).toBe(String(school._id));

    const consumed = await Invite.findOne({ token }).lean();
    expect(consumed?.consumedAt).toBeDefined();
  });
});
