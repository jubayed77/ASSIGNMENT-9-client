import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  // Do not throw at import time; that would crash Server Components (React #441).
  // Set MONGODB_URI in Vercel env for auth to work.
  console.warn("[db] MONGODB_URI is missing. BetterAuth DB calls may fail.");
}

// Fallback keeps module load safe; real DB operations fail only when used.
const client = new MongoClient(uri ?? "mongodb://127.0.0.1:27017/mentor-lagbe");

export const mongoClient = client;
export const db = client.db("mentor-lagbe");