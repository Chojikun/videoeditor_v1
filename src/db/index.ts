import mongoose from 'mongoose';

// Support both MONGODB_URI and MONGODB_KEY for backward compatibility
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGODB_KEY;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI or MONGODB_KEY environment variable is required');
}

// Global connection cache for Next.js hot reload
declare global {
  var mongoose: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
}

// Initialize global cache
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Connect to MongoDB database
 * Uses connection pooling and caching for optimal performance in Next.js
 */
async function connectDB(): Promise<typeof mongoose> {
  // Return existing connection if available
  if (cached.conn) {
    return cached.conn;
  }

  // Create new connection if promise doesn't exist
  if (!cached.promise) {
    const opts = {
      bufferCommands: false, // Disable mongoose buffering
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log('✅ Connected to MongoDB');
      return mongoose;
    }).catch((error) => {
      console.error('❌ MongoDB connection error:', error);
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

// Export the connection function
export const db = connectDB;

// Export default for backward compatibility
export default connectDB;
