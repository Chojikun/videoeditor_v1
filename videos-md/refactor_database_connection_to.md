# Refactor database connection to mongodb
_Exported on 10/13/2025 at 13:19:10 PDT from Cursor (1.7.44)_

---

**User**

refactor database connection to postgres replace it with mongodb connection with moongose use .env.local  variable MONGODB_KEY to connect to mongodb , migrate video table schema from postgres to mongodb 

---

**Cursor**

I'll help you refactor the database connection from PostgreSQL to MongoDB with Mongoose. Let me first examine the current database setup and then migrate it.

Now I'll refactor the database from PostgreSQL with Drizzle ORM to MongoDB with Mongoose. Let me create a comprehensive migration plan and implement it.

```typescript
import mongoose, { Document, Schema, Model } from "mongoose";

// TypeScript interface for Video document
export interface IVideo extends Document {
  userId: string; // Clerk user ID
  listTitle: string; // Video list title
  listDescription?: string; // Video list description
  title: string; // Video title
  thumbnailUrl?: string;
  videoUrl?: string;
  description?: string; // Video description
  position: number; // For ordering videos within a list
  duration?: number; // Duration in seconds
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose schema for videos
const videoSchema = new Schema<IVideo>(
  {
    userId: {
      type: String,
      required: true,
      index: true, // Index for efficient queries by userId
    },
    listTitle: {
      type: String,
      required: true,
    },
    listDescription: {
      type: String,
      default: null,
    },
    title: {
      type: String,
      required: true,
    },
    thumbnailUrl: {
      type: String,
      default: null,
    },
    videoUrl: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      default: null,
    },
    position: {
      type: Number,
      required: true,
      default: 0,
    },
    duration: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
    collection: "videos", // Explicit collection name
  }
);

// Create compound index for efficient list queries
videoSchema.index({ userId: 1, listTitle: 1 });
videoSchema.index({ userId: 1, position: 1 });

// Export the model - use existing model if already compiled (for Next.js hot reload)
export const Video: Model<IVideo> = 
  mongoose.models.Video || mongoose.model<IVideo>("Video", videoSchema);

// For backward compatibility with existing code patterns
export const videosTable = Video;

```

```typescript
import mongoose from 'mongoose';

// Validate MONGODB_KEY exists
if (!process.env.MONGODB_KEY) {
  throw new Error('MONGODB_KEY environment variable is required');
}

const MONGODB_URI = process.env.MONGODB_KEY;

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

```

```typescriptreact
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PlusIcon, VideoIcon, SparklesIcon, ImageIcon } from "lucide-react";
import { db } from "@/db";
import { Video } from "@/db/schema";

export default async function DashboardPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  // Connect to database
  await db();

  // Fetch all user videos using Mongoose
  const userVideos = await Video.find({ userId })
    .sort({ updatedAt: -1 }) // Sort by updatedAt descending
    .lean() // Convert to plain JavaScript objects for better performance
    .exec();

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your video projects and create stunning content.
          </p>
        </div>
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3">
          <Link href="/generate">
            <Button 
              size="lg" 
              className="gap-2 bg-violet-600 hover:bg-violet-700 text-white shadow-lg hover:shadow-violet-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group"
            >
              <SparklesIcon className="h-4 w-4 animate-pulse" />
              + Generate AI Text to Video
              <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-violet-400/20 via-purple-400/20 to-violet-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
            </Button>
          </Link>
          <Link href="/gen-image-to-video">
            <Button 
              size="lg" 
              className="gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-blue-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group"
            >
              <ImageIcon className="h-4 w-4 animate-pulse" />
              + Generate AI Image to Video
              <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-blue-400/20 via-sky-400/20 to-blue-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
            </Button>
          </Link>
        </div>
      </div>

      <Separator />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-1 max-w-sm">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
            <VideoIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {userVideos.length}
            </div>
          </CardContent>
        </Card>
      </div>


      {/* Videos Section */}
      <div className="space-y-4">
        <div className="flex flex-col items-center space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">Your Videos</h2>
          <div className="flex gap-3">
            <Link href="/generate">
              <Button className="gap-2">
                <SparklesIcon className="h-4 w-4" />
                Generate AI Text to Video
              </Button>
            </Link>
            <Link href="/gen-image-to-video">
              <Button className="gap-2" variant="outline">
                <ImageIcon className="h-4 w-4" />
                Generate AI Image to Video
              </Button>
            </Link>
            <Button className="gap-2" variant="outline">
              <PlusIcon className="h-4 w-4" />
              Upload Video
            </Button>
          </div>
        </div>

        {userVideos.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-12">
            <CardContent className="text-center space-y-4">
              <VideoIcon className="h-12 w-12 text-muted-foreground mx-auto" />
              <div>
                <h3 className="text-lg font-semibold">No videos yet</h3>
                <p className="text-muted-foreground">
                  Create your first video to get started.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {userVideos.map((video) => (
              <Card key={video._id.toString()} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="space-y-2">
                    <CardTitle className="line-clamp-2 leading-tight">
                      {video.title}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      From: {video.listTitle}
                    </p>
                  </div>
                </CardHeader>
                <CardContent>
                  {video.description && (
                    <CardDescription className="line-clamp-3">
                      {video.description}
                    </CardDescription>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

```

```typescript
/**
 * Environment variable validation utility for video generation services
 */

export function validateEnvironmentVariables() {
  const errors: string[] = [];

  // Check for fal.ai API key
  if (!process.env.FAL_KEY) {
    errors.push("FAL_KEY environment variable is missing. Please add your fal.ai API key to your environment variables.");
  }

  // Check for Clerk authentication keys
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    errors.push("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is missing. Please add your Clerk publishable key.");
  }

  if (!process.env.CLERK_SECRET_KEY) {
    errors.push("CLERK_SECRET_KEY is missing. Please add your Clerk secret key.");
  }

  // Check for MongoDB connection
  if (!process.env.MONGODB_KEY) {
    errors.push("MONGODB_KEY is missing. Please add your MongoDB connection string.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    missingVariables: errors.length
  };
}

export function getFalApiKeyStatus() {
  const key = process.env.FAL_KEY;
  
  if (!key) {
    return {
      status: 'missing',
      message: 'FAL_KEY environment variable is not set'
    };
  }

  if (key.length < 10) {
    return {
      status: 'invalid',
      message: 'FAL_KEY appears to be invalid (too short)'
    };
  }

  return {
    status: 'valid',
    message: 'FAL_KEY is configured'
  };
}

export function logEnvironmentStatus() {
  const validation = validateEnvironmentVariables();
  const falStatus = getFalApiKeyStatus();

  console.log("🔧 Environment Variable Status:");
  console.log(`FAL API Key: ${falStatus.status} - ${falStatus.message}`);
  
  if (!validation.isValid) {
    console.error("❌ Missing environment variables:");
    validation.errors.forEach(error => console.error(`  - ${error}`));
    return false;
  }

  console.log("✅ All required environment variables are configured");
  return true;
}

/**
 * Throws an error if required environment variables are missing
 */
export function requireEnvironmentVariables() {
  const validation = validateEnvironmentVariables();
  
  if (!validation.isValid) {
    throw new Error(`Missing required environment variables:\n${validation.errors.join('\n')}`);
  }
}

```

```typescriptreact
import { auth } from "@clerk/nextjs/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { validateEnvironmentVariables, getFalApiKeyStatus } from "@/lib/env-validation"
import { CheckCircleIcon, XCircleIcon, AlertTriangleIcon } from "lucide-react"
import { db } from "@/db"
import { Video } from "@/db/schema"

export default async function DebugPage() {
  const { userId } = await auth()
  const envValidation = validateEnvironmentVariables()
  const falStatus = getFalApiKeyStatus()
  
  // Test database connection
  let dbStatus = { 
    connected: false, 
    error: null as string | null, 
    testCount: 0
  }
  try {
    await db()
    const testResult = await Video.find().limit(1).lean().exec()
    dbStatus = { connected: true, error: null, testCount: testResult.length }
  } catch (error) {
    dbStatus = { 
      connected: false, 
      error: error instanceof Error ? error.message : 'Unknown database error',
      testCount: 0
    }
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">System Debug</h1>
        <p className="text-muted-foreground">
          Diagnostic information for video generation services
        </p>
      </div>

      {/* Authentication Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Authentication Status
            {userId ? (
              <Badge variant="default" className="gap-1">
                <CheckCircleIcon className="h-3 w-3" />
                Authenticated
              </Badge>
            ) : (
              <Badge variant="destructive" className="gap-1">
                <XCircleIcon className="h-3 w-3" />
                Not Authenticated
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {userId ? (
            <div className="space-y-2">
              <p className="text-sm">
                <span className="font-medium">User ID:</span> {userId}
              </p>
              <p className="text-sm text-green-600">
                ✅ Authentication is working correctly
              </p>
            </div>
          ) : (
            <p className="text-sm text-red-600">
              ❌ You need to sign in to use video generation features
            </p>
          )}
        </CardContent>
      </Card>

      {/* Database Connection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Database Connection (MongoDB)
            {dbStatus.connected ? (
              <Badge variant="default" className="gap-1">
                <CheckCircleIcon className="h-3 w-3" />
                Connected
              </Badge>
            ) : (
              <Badge variant="destructive" className="gap-1">
                <XCircleIcon className="h-3 w-3" />
                Failed
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {dbStatus.connected ? (
            <div className="space-y-2">
              <p className="text-sm text-green-600">
                ✅ MongoDB connection is working correctly
              </p>
              <p className="text-xs text-muted-foreground">
                Test query returned {dbStatus.testCount} records
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-red-600">
                ❌ MongoDB connection failed
              </p>
              <div className="bg-destructive/10 p-3 rounded-lg">
                <p className="text-xs font-medium text-destructive">Error Details:</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {dbStatus.error}
                </p>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p><strong>Common Solutions:</strong></p>
                <ul className="ml-4 space-y-1">
                  <li>• Check that MONGODB_KEY is correctly set in .env.local</li>
                  <li>• Verify your MongoDB cluster is running and accessible</li>
                  <li>• Check if your IP address is whitelisted in MongoDB Atlas</li>
                  <li>• Verify the connection string format</li>
                  <li>• Example: mongodb+srv://username:password@cluster.mongodb.net/dbname</li>
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Environment Variables */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Environment Configuration
            {envValidation.isValid ? (
              <Badge variant="default" className="gap-1">
                <CheckCircleIcon className="h-3 w-3" />
                Valid
              </Badge>
            ) : (
              <Badge variant="destructive" className="gap-1">
                <XCircleIcon className="h-3 w-3" />
                Issues Found
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* FAL API Key */}
            <div className="flex items-center justify-between p-3 border rounded">
              <div>
                <p className="font-medium text-sm">FAL API Key</p>
                <p className="text-xs text-muted-foreground">
                  Required for video generation
                </p>
              </div>
              <div className="flex items-center gap-2">
                {falStatus.status === 'valid' && (
                  <Badge variant="default" className="gap-1">
                    <CheckCircleIcon className="h-3 w-3" />
                    Configured
                  </Badge>
                )}
                {falStatus.status === 'missing' && (
                  <Badge variant="destructive" className="gap-1">
                    <XCircleIcon className="h-3 w-3" />
                    Missing
                  </Badge>
                )}
                {falStatus.status === 'invalid' && (
                  <Badge variant="secondary" className="gap-1">
                    <AlertTriangleIcon className="h-3 w-3" />
                    Invalid
                  </Badge>
                )}
              </div>
            </div>

            {/* Other Environment Variables */}
            <div className="space-y-2">
              <EnvVariableStatus 
                name="NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY" 
                description="Clerk authentication"
                value={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
              />
              <EnvVariableStatus 
                name="CLERK_SECRET_KEY" 
                description="Clerk server authentication"
                value={process.env.CLERK_SECRET_KEY}
                hideValue
              />
              <EnvVariableStatus 
                name="MONGODB_KEY" 
                description="MongoDB connection string"
                value={process.env.MONGODB_KEY}
                hideValue
              />
            </div>

            {!envValidation.isValid && (
              <div className="bg-red-50 border border-red-200 rounded p-4 mt-4">
                <h4 className="font-medium text-red-800 mb-2">Missing Variables:</h4>
                <ul className="text-sm text-red-700 space-y-1">
                  {envValidation.errors.map((error, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <XCircleIcon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      {error}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Next.js Environment */}
      <Card>
        <CardHeader>
          <CardTitle>Next.js Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Node Environment:</span>
              <Badge variant="outline" className="ml-2">
                {process.env.NODE_ENV}
              </Badge>
            </div>
            <div>
              <span className="font-medium">Turbopack:</span>
              <Badge variant="outline" className="ml-2">
                {process.env.TURBOPACK ? 'Enabled' : 'Disabled'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Setup Instructions */}
      {!envValidation.isValid && (
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="text-amber-800">Setup Instructions</CardTitle>
          </CardHeader>
          <CardContent className="text-amber-700">
            <div className="space-y-3">
              <p className="text-sm">
                To fix the configuration issues, create a <code className="bg-amber-100 px-1 rounded">.env.local</code> file 
                in your project root with the following variables:
              </p>
              <pre className="bg-amber-100 p-3 rounded text-xs overflow-x-auto">
{`# fal.ai API for video generation
FAL_KEY=your_fal_api_key_here

# Clerk authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# MongoDB Connection String
MONGODB_KEY=mongodb+srv://username:password@cluster.mongodb.net/videoeditor

# Next.js App URL (for webhooks)
NEXT_PUBLIC_APP_URL=http://localhost:3000`}
              </pre>
              <p className="text-sm">
                After adding these variables, restart your development server.
              </p>
              <div className="mt-2 text-xs space-y-1">
                <p><strong>MongoDB Setup:</strong></p>
                <ul className="ml-4 space-y-1">
                  <li>• Create a free cluster at <a href="https://cloud.mongodb.com" className="underline" target="_blank" rel="noopener noreferrer">MongoDB Atlas</a></li>
                  <li>• Create a database user with read/write permissions</li>
                  <li>• Whitelist your IP address (or use 0.0.0.0/0 for development)</li>
                  <li>• Get your connection string from the "Connect" button</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function EnvVariableStatus({ 
  name, 
  description, 
  value, 
  hideValue = false 
}: { 
  name: string
  description: string
  value: string | undefined
  hideValue?: boolean 
}) {
  const isSet = Boolean(value)
  
  return (
    <div className="flex items-center justify-between p-3 border rounded">
      <div>
        <p className="font-medium text-sm">{name}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
        {isSet && !hideValue && (
          <p className="text-xs font-mono bg-muted px-2 py-1 rounded mt-1">
            {value!.length > 50 ? `${value!.substring(0, 50)}...` : value}
          </p>
        )}
      </div>
      {isSet ? (
        <Badge variant="default" className="gap-1">
          <CheckCircleIcon className="h-3 w-3" />
          Set
        </Badge>
      ) : (
        <Badge variant="destructive" className="gap-1">
          <XCircleIcon className="h-3 w-3" />
          Missing
        </Badge>
      )}
    </div>
  )
}

```

```markdown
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

```

```json
{
  "name": "videoeditor_v1",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev --turbopack & npx next-video sync -w",
    "build": "next build --turbopack",
    "start": "next start",
    "lint": "eslint"
  },
  "dependencies": {
    "@clerk/nextjs": "^6.31.10",
    "@clerk/themes": "^2.4.18",
    "@fal-ai/client": "^1.6.2",
    "@google-cloud/storage": "^7.17.1",
    "@google-cloud/vertexai": "^1.10.0",
    "@hookform/resolvers": "^5.2.1",
    "@radix-ui/react-aspect-ratio": "^1.1.7",
    "@radix-ui/react-dialog": "^1.1.15",
    "@radix-ui/react-label": "^2.1.7",
    "@radix-ui/react-progress": "^1.1.7",
    "@radix-ui/react-select": "^2.2.6",
    "@radix-ui/react-separator": "^1.1.7",
    "@radix-ui/react-slot": "^1.2.3",
    "@radix-ui/react-tabs": "^1.1.13",
    "@radix-ui/react-tooltip": "^1.2.8",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "dotenv": "^17.2.2",
    "lucide-react": "^0.543.0",
    "mongoose": "^8.19.1",
    "next": "^15.5.3",
    "next-video": "^2.3.0",
    "react": "19.1.0",
    "react-dom": "19.1.0",
    "react-hook-form": "^7.62.0",
    "tailwind-merge": "^3.3.1",
    "zod": "^4.1.8"
  },
  "devDependencies": {
    "@eslint/eslintrc": "^3",
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "eslint-config-next": "15.5.2",
    "tailwindcss": "^4",
    "tsx": "^4.20.5",
    "tw-animate-css": "^1.3.8",
    "typescript": "5.9.3"
  }
}

```

```markdown
# Database Migration Summary: PostgreSQL → MongoDB

## Migration Completed ✅

This project has been successfully migrated from PostgreSQL (Drizzle ORM) to MongoDB (Mongoose).

## Changes Made

### 1. Dependencies Updated
- ✅ **Installed**: `mongoose@^8.19.1`
- ✅ **Removed**: `drizzle-orm`, `drizzle-kit`, `@neondatabase/serverless`

### 2. Database Configuration
- ✅ **New Connection**: `src/db/index.ts` - MongoDB connection with caching
- ✅ **New Schema**: `src/db/schema.ts` - Mongoose schema for videos collection
- ✅ **Environment Variable**: Changed from `DATABASE_URL` to `MONGODB_KEY`

### 3. Updated Files

#### Core Database Files
- `src/db/index.ts` - MongoDB connection with Next.js hot reload support
- `src/db/schema.ts` - Mongoose schema with TypeScript interfaces

#### Application Files
- `src/app/dashboard/page.tsx` - Updated queries to use Mongoose
- `src/app/debug/page.tsx` - Updated diagnostics for MongoDB

#### Configuration Files
- `src/lib/env-validation.ts` - Updated to validate `MONGODB_KEY`
- `package.json` - Removed Drizzle scripts, added Mongoose dependency
- `drizzle.config.ts` - **Deleted** (no longer needed)

### 4. Removed Files
- `drizzle.config.ts` - Drizzle configuration (no longer needed)
- Drizzle migration files remain in `/drizzle` folder for historical reference

## Environment Setup Required

### Before Running the Application

1. **Create `.env.local` file** with the following:

```bash
# MongoDB Connection (REQUIRED)
MONGODB_KEY=mongodb+srv://username:password@cluster.mongodb.net/videoeditor?retryWrites=true&w=majority

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# FAL AI API Key
FAL_KEY=your_fal_key_here

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

2. **Get MongoDB Connection String**:
   - Sign up at [MongoDB Atlas](https://cloud.mongodb.com)
   - Create a free cluster
   - Get your connection string
   - Replace `username`, `password`, and database name

3. **Start the Application**:
```bash
npm run dev
```

## Database Schema

### Videos Collection

```typescript
{
  _id: ObjectId;           // MongoDB document ID
  userId: string;          // Clerk user ID (indexed)
  listTitle: string;       // Video list/project title
  listDescription?: string;// Video list description
  title: string;          // Video title
  thumbnailUrl?: string;  // Video thumbnail URL
  videoUrl?: string;      // Video file URL
  description?: string;   // Video description
  position: number;       // Order position in list
  duration?: number;      // Duration in seconds
  createdAt: Date;        // Auto-generated
  updatedAt: Date;        // Auto-updated
}
```

### Indexes (Auto-created)
1. `userId` - Single field index
2. `{ userId, listTitle }` - Compound index
3. `{ userId, position }` - Compound index

## Query Patterns Changed

### Old Pattern (Drizzle ORM)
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

### New Pattern (Mongoose)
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

## Migration Benefits

### Why MongoDB + Mongoose?

1. **Flexibility**: Schema-less design allows for easier iteration
2. **Performance**: Better suited for document-based video metadata
3. **Scalability**: MongoDB Atlas provides easy scaling options
4. **Integration**: Native JSON support, perfect for video metadata
5. **Cost**: Free tier available on MongoDB Atlas
6. **Developer Experience**: Mongoose provides excellent TypeScript support

## Verification

### Check Connection Status
Visit the debug page to verify everything is working:

```
http://localhost:3000/debug
```

You should see:
- ✅ MongoDB Connection: Connected
- ✅ All environment variables configured
- ✅ Authentication working

## Troubleshooting

### Common Issues

1. **"MONGODB_KEY environment variable is required"**
   - Create `.env.local` with `MONGODB_KEY`
   - Restart dev server

2. **"MongoServerError: bad auth"**
   - Verify username and password in connection string
   - Check database user permissions in MongoDB Atlas

3. **"IP not whitelisted"**
   - Add your IP to Network Access in MongoDB Atlas
   - Or use `0.0.0.0/0` for development

4. **Connection timeout**
   - Check internet connection
   - Verify cluster is running
   - Check firewall settings

## Data Migration

### If You Have Existing PostgreSQL Data

The database structure is compatible. To migrate existing data:

1. Export data from PostgreSQL:
```sql
SELECT * FROM videos;
```

2. Convert to JSON format

3. Import to MongoDB:
```javascript
// Use MongoDB Compass or mongoimport tool
db.videos.insertMany([/* your data */])
```

Or use migration scripts (contact support for assistance).

## Next Steps

1. ✅ Verify `.env.local` has `MONGODB_KEY`
2. ✅ Run `npm run dev`
3. ✅ Visit `/debug` to check connection
4. ✅ Test video generation features
5. ✅ Deploy to production with production MongoDB credentials

## Resources

- [Full MongoDB Setup Guide](./MONGODB_SETUP.md)
- [MongoDB Atlas](https://cloud.mongodb.com)
- [Mongoose Documentation](https://mongoosejs.com/docs/)

## Support

If you encounter issues:
1. Check `/debug` page for diagnostics
2. Review `MONGODB_SETUP.md` for detailed setup
3. Verify all environment variables
4. Check MongoDB Atlas cluster status

---

**Migration Date**: 2025-10-13  
**Database**: MongoDB with Mongoose  
**Environment Variable**: `MONGODB_KEY`  
**Status**: ✅ Complete

```

Perfect! I've successfully migrated your video editor project from PostgreSQL with Drizzle ORM to MongoDB with Mongoose. Here's a comprehensive summary of what was done:

## ✅ Migration Completed

### Changes Made

#### 1. **Dependencies Updated**
- ✅ Installed `mongoose@^8.19.1`
- ✅ Removed `drizzle-orm`, `drizzle-kit`, `@neondatabase/serverless`
- ✅ Cleaned up database scripts from `package.json`

#### 2. **Database Files Refactored**

**`src/db/index.ts`** - New MongoDB connection:
- Uses `MONGODB_KEY` environment variable
- Implements connection pooling and caching for Next.js hot reload
- Handles connection errors gracefully

**`src/db/schema.ts`** - New Mongoose schema:
- Converted PostgreSQL schema to MongoDB/Mongoose
- Maintains all existing fields (userId, listTitle, title, videoUrl, etc.)
- Auto-manages `createdAt` and `updatedAt` timestamps
- Creates performance indexes automatically
- Backward compatible export as `videosTable`

#### 3. **Application Files Updated**

**`src/app/dashboard/page.tsx`**:
- Updated queries from Drizzle to Mongoose
- Uses `Video.find()` instead of `db.select()`
- Properly handles MongoDB document IDs

**`src/app/debug/page.tsx`**:
- Updated diagnostics for MongoDB
- Shows MongoDB connection status
- Updated troubleshooting tips for MongoDB

**`src/lib/env-validation.ts`**:
- Changed validation from `DATABASE_URL` to `MONGODB_KEY`
- Updated error messages for MongoDB

#### 4. **Documentation Created**
- ✅ `MONGODB_SETUP.md` - Comprehensive MongoDB setup guide
- ✅ `MIGRATION_SUMMARY.md` - Complete migration documentation

#### 5. **Removed Files**
- ✅ Deleted `drizzle.config.ts` (no longer needed)

## 🚀 What You Need to Do Next

### 1. Create MongoDB Database

**Option A: MongoDB Atlas (Recommended - Free tier available)**
1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Sign up and create a free cluster
3. Create a database user with read/write permissions
4. Whitelist your IP (use `0.0.0.0/0` for development)
5. Get your connection string

**Option B: Local MongoDB**
```bash
brew install mongodb-community  # macOS
# or download from mongodb.com
```

### 2. Create `.env.local` File

You need to manually create a `.env.local` file in your project root with:

```bash
# MongoDB Connection (REQUIRED - Replace with your actual connection string)
MONGODB_KEY=mongodb+srv://username:password@cluster.mongodb.net/videoeditor?retryWrites=true&w=majority

# Clerk Authentication (if not already set)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# FAL AI API Key (if not already set)
FAL_KEY=your_fal_key_here

# Next.js App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Start Development Server

```bash
npm run dev
```

### 4. Verify Everything Works

Visit these URLs to check:
- `http://localhost:3000` - Homepage
- `http://localhost:3000/debug` - Diagnostics page (check MongoDB connection)
- `http://localhost:3000/dashboard` - Dashboard with video list

## 📊 Database Schema

Your videos collection now has this structure:

```typescript
{
  _id: ObjectId;              // MongoDB document ID
  userId: string;             // Clerk user ID (indexed)
  listTitle: string;          // Video list title
  listDescription?: string;   // Video list description
  title: string;             // Video title
  thumbnailUrl?: string;     // Thumbnail URL
  videoUrl?: string;         // Video file URL
  description?: string;      // Video description
  position: number;          // Order position (default: 0)
  duration?: number;         // Duration in seconds
  createdAt: Date;           // Auto-generated
  updatedAt: Date;           // Auto-updated
}
```

## 📚 Documentation

For detailed guides, see:
- **`MONGODB_SETUP.md`** - Complete MongoDB setup instructions
- **`MIGRATION_SUMMARY.md`** - Full migration details and troubleshooting

## 🔍 Quick Troubleshooting

If you get errors:

1. **"MONGODB_KEY environment variable is required"**
   - Create `.env.local` with your MongoDB connection string
   - Restart the dev server

2. **"MongoServerError: bad auth"**
   - Check username/password in connection string
   - Verify database user permissions

3. **"IP not whitelisted"**
   - Add your IP to MongoDB Atlas Network Access
   - Or use `0.0.0.0/0` for development

Your database is now fully migrated to MongoDB with Mongoose! 🎉

```shellscript
brew install mongodb-community  # macOS
# or download from mongodb.com
```

```shellscript
# MongoDB Connection (REQUIRED - Replace with your actual connection string)
MONGODB_KEY=mongodb+srv://username:password@cluster.mongodb.net/videoeditor?retryWrites=true&w=majority

# Clerk Authentication (if not already set)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# FAL AI API Key (if not already set)
FAL_KEY=your_fal_key_here

# Next.js App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

```shellscript
npm run dev
```

```typescript
{
  _id: ObjectId;              // MongoDB document ID
  userId: string;             // Clerk user ID (indexed)
  listTitle: string;          // Video list title
  listDescription?: string;   // Video list description
  title: string;             // Video title
  thumbnailUrl?: string;     // Thumbnail URL
  videoUrl?: string;         // Video file URL
  description?: string;      // Video description
  position: number;          // Order position (default: 0)
  duration?: number;         // Duration in seconds
  createdAt: Date;           // Auto-generated
  updatedAt: Date;           // Auto-updated
}
```

