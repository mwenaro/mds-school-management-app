import mongoose from "mongoose";

declare global {
  // allow global cache across module reloads in dev
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  var __mongoose: any;
}

export async function connectToDatabase() {
  const MONGODB_URI = process.env.MONGODB_URI || "";
  if (!MONGODB_URI) {
    throw new Error("Missing MONGODB_URI environment variable");
  }

  if (global.__mongoose && global.__mongoose.conn) {
    return global.__mongoose.conn;
  }

  if (!global.__mongoose) {
    global.__mongoose = { conn: null, promise: null };
  }

  if (!global.__mongoose.promise) {
    global.__mongoose.promise = mongoose.connect(MONGODB_URI).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  global.__mongoose.conn = await global.__mongoose.promise;
  return global.__mongoose.conn;
}

export default connectToDatabase;
