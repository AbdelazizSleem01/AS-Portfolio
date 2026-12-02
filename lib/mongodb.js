import mongoose from "mongoose";
import dns from "dns";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) throw new Error("MONGODB_URI not defined");

let cached = global.mongooseConn || { conn: null, promise: null };
global.mongooseConn = cached;

const options = {
  maxPoolSize: 10,
  minPoolSize: 0,
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  bufferCommands: false,
};

async function connectWithDnsFallback() {
  try {
    return await mongoose.connect(MONGODB_URI, options);
  } catch (err) {
    const isSrvDnsError =
      err?.syscall === "querySrv" ||
      err?.code === "ECONNREFUSED" ||
      err?.code === "ETIMEOUT" ||
      err?.code === "ENOTFOUND";

    if (isSrvDnsError && MONGODB_URI.startsWith("mongodb+srv://")) {
      try {
        dns.setServers(["1.1.1.1", "8.8.8.8"]);
        return await mongoose.connect(MONGODB_URI, options);
      } catch (retryErr) {
        throw retryErr;
      }
    }
    throw err;
  }
}

export default async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = connectWithDnsFallback();
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    console.error("MongoDB connection failed ❌", err);
    throw err;
  }

  return cached.conn;
}
