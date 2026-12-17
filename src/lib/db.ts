import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI as string);

export const mongoClient = client;
export const db = client.db("mentor-lagbe");
