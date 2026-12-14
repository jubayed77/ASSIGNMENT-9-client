import { MongoClient } from "mongodb";

// Single Mongo connection shared by better-auth and the API routes.
const client = new MongoClient(process.env.MONGODB_URI as string);

export const mongoClient = client;
export const db = client.db("mentor-lagbe");
