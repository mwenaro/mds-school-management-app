import connectToDatabase from "./mongoose";
import School from "../models/School";
import User from "../models/User";
import mongoose from "mongoose";

export type CreateSchoolInput = {
  name: string;
  code?: string;
  address?: string;
  meta?: Record<string, unknown>;
};

export async function createSchoolWithAdmin(adminClerkId: string, input: CreateSchoolInput) {
  await connectToDatabase();

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const school = await School.create(
      [
        {
          name: input.name,
          code: input.code,
          address: input.address,
          meta: input.meta || {},
        },
      ],
      { session }
    );

    // Upsert local user record and assign as admin for the new school
    const admin = await User.findOneAndUpdate(
      { clerkId: adminClerkId },
      { $set: { schoolId: school[0]._id, role: "admin" } },
      { upsert: true, new: true, setDefaultsOnInsert: true, session }
    ).lean();

    await session.commitTransaction();
    session.endSession();

    return { school: school[0], admin };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
}

export default createSchoolWithAdmin;
