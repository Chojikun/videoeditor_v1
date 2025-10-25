/**
 * MongoDB Native Driver Connection
 * Used for social media OAuth credentials storage
 * Separate from Mongoose for flexibility with dynamic schemas
 */

import { MongoClient, Db } from "mongodb";

if (!process.env.MONGODB_KEY) {
  throw new Error("MONGODB_KEY environment variable is required");
}

const MONGODB_URI = process.env.MONGODB_KEY;
const options = {};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

if (process.env.NODE_ENV === "development") {
  // In development mode, use a global variable to preserve the client across module reloads
  if (!global._mongoClientPromise) {
    client = new MongoClient(MONGODB_URI, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  // In production mode, create a new client
  client = new MongoClient(MONGODB_URI, options);
  clientPromise = client.connect();
}

/**
 * Connect to MongoDB and return database instance
 */
export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
  try {
    const client = await clientPromise;
    const db = client.db(); // Uses default database from connection string
    
    return { client, db };
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    throw error;
  }
}

/**
 * Get MongoDB client promise (for advanced usage)
 */
export { clientPromise };

/**
 * Close MongoDB connection (for cleanup)
 */
export async function closeDatabase(): Promise<void> {
  try {
    const client = await clientPromise;
    await client.close();
    console.log("MongoDB connection closed");
  } catch (error) {
    console.error("Error closing MongoDB connection:", error);
  }
}

