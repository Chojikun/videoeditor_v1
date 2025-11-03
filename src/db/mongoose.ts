import mongoose from 'mongoose';

/**
 * MongoDB Connection Manager for Next.js
 * 
 * This module handles MongoDB connection with proper caching for Next.js hot reload.
 * Uses the MONGODB_URI environment variable (or MONGODB_KEY for backward compatibility).
 */

// Check for environment variables
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGODB_KEY;

if (!MONGODB_URI) {
  throw new Error(
    'Please define the MONGODB_URI or MONGODB_KEY environment variable inside .env.local'
  );
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Extend global type to include mongoose cache
declare global {
  var mongoose: MongooseCache | undefined;
}

// Initialize global cache for Next.js hot reload
const cached: MongooseCache = global.mongoose || { conn: null, promise: null };

if (!global.mongoose) {
  global.mongoose = cached;
}

/**
 * Connect to MongoDB database
 * Uses connection pooling and caching for optimal performance in Next.js
 * 
 * @returns Promise<typeof mongoose> - Mongoose instance
 */
async function dbConnect(): Promise<typeof mongoose> {
  // Return existing connection if available
  if (cached.conn) {
    return cached.conn;
  }

  // Create new connection if promise doesn't exist
  if (!cached.promise) {
    const opts = {
      bufferCommands: false, // Disable mongoose buffering for better error handling
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts)
      .then((mongoose) => {
        console.log('✅ MongoDB connected successfully');
        return mongoose;
      })
      .catch((error) => {
        console.error('❌ MongoDB connection error:', error);
        // Reset promise on error so next call will retry
        cached.promise = null;
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    // Reset promise on error
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

// Export the connection function
export default dbConnect;

// Named export for flexibility
export { dbConnect };

