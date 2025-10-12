import 'dotenv/config';
import { drizzle } from 'drizzle-orm/neon-http';

// Validate DATABASE_URL exists
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required');
}

// Initialize the database connection
export const db = drizzle(process.env.DATABASE_URL);

// Export the database instance for use throughout the application
export default db;
