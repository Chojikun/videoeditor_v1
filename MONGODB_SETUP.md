# MongoDB Migration Guide

This project has been migrated from PostgreSQL (with Drizzle ORM) to MongoDB (with Mongoose).

## Overview

- **Database**: MongoDB
- **ORM**: Mongoose
- **Connection**: MongoDB Atlas (recommended) or local MongoDB instance
- **Environment Variable**: `MONGODB_KEY`

## Setup Instructions

### 1. Create MongoDB Atlas Account (Recommended)

1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Sign up for a free account
3. Create a new cluster (Free tier available)

### 2. Configure Database Access

1. In MongoDB Atlas, go to **Database Access**
2. Click **Add New Database User**
3. Create a username and password (save these securely)
4. Assign **Read and Write to any database** permissions

### 3. Configure Network Access

1. Go to **Network Access**
2. Click **Add IP Address**
3. For development: Click **Allow Access from Anywhere** (0.0.0.0/0)
   - **Note**: For production, restrict to specific IP addresses
4. For production: Add your specific server IP addresses

### 4. Get Connection String

1. Go to **Database** in the left sidebar
2. Click **Connect** on your cluster
3. Choose **Connect your application**
4. Copy the connection string
5. Replace `<password>` with your database user password
6. Replace `<dbname>` with `videoeditor` (or your preferred database name)

Example connection string:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/videoeditor?retryWrites=true&w=majority
```

### 5. Configure Environment Variables

Create or update your `.env.local` file in the project root:

```bash
# MongoDB Connection String
MONGODB_KEY=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/videoeditor?retryWrites=true&w=majority

# Clerk Authentication (if not already set)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# FAL AI API Key (if not already set)
FAL_KEY=your_fal_key_here

# Next.js App URL (for webhooks)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 6. Start the Development Server

```bash
npm run dev
```

The application will automatically:
- Connect to MongoDB using the `MONGODB_KEY` environment variable
- Create the `videos` collection on first use
- Establish indexes for optimal query performance

## Database Schema

### Videos Collection

The `videos` collection stores all video data with the following schema:

```typescript
{
  userId: string;           // Clerk user ID (indexed)
  listTitle: string;        // Video list/project title
  listDescription?: string; // Video list description
  title: string;           // Video title
  thumbnailUrl?: string;   // Video thumbnail URL
  videoUrl?: string;       // Video file URL
  description?: string;    // Video description
  position: number;        // Order position in list
  duration?: number;       // Duration in seconds
  createdAt: Date;         // Auto-generated timestamp
  updatedAt: Date;         // Auto-updated timestamp
  _id: ObjectId;           // MongoDB document ID
}
```

### Indexes

The following indexes are automatically created for performance:

1. **userId** - Single field index for user queries
2. **{ userId, listTitle }** - Compound index for list queries
3. **{ userId, position }** - Compound index for ordered queries

## Migration from PostgreSQL

### What Changed

1. **Database Connection**:
   - Old: PostgreSQL with Drizzle ORM
   - New: MongoDB with Mongoose

2. **Environment Variable**:
   - Old: `DATABASE_URL`
   - New: `MONGODB_KEY`

3. **Query Syntax**:
   - Old: Drizzle ORM queries
   - New: Mongoose queries

### Example Query Changes

#### Before (Drizzle):
```typescript
import { db } from "@/db";
import { videosTable } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

const videos = await db
  .select()
  .from(videosTable)
  .where(eq(videosTable.userId, userId))
  .orderBy(desc(videosTable.updatedAt));
```

#### After (Mongoose):
```typescript
import { db } from "@/db";
import { Video } from "@/db/schema";

await db(); // Connect to database

const videos = await Video
  .find({ userId })
  .sort({ updatedAt: -1 })
  .lean()
  .exec();
```

## Troubleshooting

### Connection Issues

**Problem**: "MONGODB_KEY environment variable is required"
- **Solution**: Ensure `.env.local` file exists with `MONGODB_KEY` variable

**Problem**: "MongoServerError: bad auth"
- **Solution**: Check username and password in connection string

**Problem**: "MongoServerError: IP not whitelisted"
- **Solution**: Add your IP address to Network Access in MongoDB Atlas

**Problem**: Connection timeout
- **Solution**: 
  - Check internet connection
  - Verify cluster is running in MongoDB Atlas
  - Check firewall settings

### Development Tips

1. **Local MongoDB** (Alternative to Atlas):
   ```bash
   # Install MongoDB locally
   brew install mongodb-community  # macOS
   # or download from mongodb.com
   
   # Start MongoDB
   brew services start mongodb-community
   
   # Connection string for local MongoDB
   MONGODB_KEY=mongodb://localhost:27017/videoeditor
   ```

2. **MongoDB Compass** (GUI tool):
   - Download from [MongoDB Compass](https://www.mongodb.com/products/compass)
   - Use your connection string to connect
   - View and manage data visually

3. **Check Connection Status**:
   - Visit `/debug` page in your application
   - Shows MongoDB connection status and diagnostics

## Additional Resources

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [MongoDB University](https://university.mongodb.com/) - Free courses

## Support

If you encounter issues:
1. Check the `/debug` page for diagnostic information
2. Verify all environment variables are set correctly
3. Check MongoDB Atlas cluster status
4. Review server logs for error messages

