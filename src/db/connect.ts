import mongoose from "mongoose";

// Validate MONGODB_KEY exists
if (!process.env.MONGODB_KEY) {
	throw new Error("MONGODB_KEY environment variable is required");
}

const MONGODB_URI = process.env.MONGODB_KEY;

// Global connection cache for Next.js hot reload
declare global {
	var mongooseGlobal: {
		conn: typeof mongoose | null;
		promise: Promise<typeof mongoose> | null;
	};
}

// Initialize global cache
let cached = global.mongooseGlobal;

if (!cached) {
	cached = global.mongooseGlobal = { conn: null, promise: null };
}

/**
 * Connect to MongoDB database
 * Uses connection pooling and caching for optimal performance in Next.js
 */
export async function connectToDatabase(): Promise<typeof mongoose> {
	// Return existing connection if available
	if (cached.conn) {
		return cached.conn;
	}

	// Create new connection if promise doesn't exist
	if (!cached.promise) {
		const opts = {
			bufferCommands: false, // Disable mongoose buffering
		};

		cached.promise = mongoose
			.connect(MONGODB_URI, opts)
			.then((mongooseInstance) => {
				console.log("✅ Connected to MongoDB");
				return mongooseInstance;
			})
			.catch((error) => {
				console.error("❌ MongoDB connection error:", error);
				cached.promise = null; // Reset promise on error
				throw error;
			});
	}

	try {
		cached.conn = await cached.promise;
	} catch (e) {
		cached.promise = null;
		throw e;
	}

	return cached.conn;
}

// Export the connection function for compatibility
export const db = connectToDatabase;

// Export default for backward compatibility
export default connectToDatabase;
