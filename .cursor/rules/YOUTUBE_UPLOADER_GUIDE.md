# YouTube-Style Video Uploader - Implementation Guide

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Setup Instructions](#setup-instructions)
4. [Implementation Steps](#implementation-steps)
5. [API Integration](#api-integration)
6. [Component Reference](#component-reference)
7. [Best Practices](#best-practices)
8. [Troubleshooting](#troubleshooting)

## Overview

This guide provides comprehensive instructions for implementing a YouTube-style video uploader in the video editor project using `@api.video/video-uploader`.

### Key Features
- ✅ Chunked uploads for large files (up to 256GB)
- ✅ Resumable uploads with automatic retry
- ✅ Real-time progress tracking
- ✅ Video metadata management
- ✅ Multiple format support
- ✅ Server-side API key management
- ✅ Clerk authentication integration
- ✅ MongoDB persistence

### Use Cases
- Long-form video content (tutorials, webinars, documentaries)
- High-quality video uploads
- Professional video hosting
- Background processing with notifications

## Architecture

### Data Flow
```
User Selects File
     ↓
Client Validation (size, format)
     ↓
Request Upload Token (Server Action)
     ↓
Upload with @api.video/video-uploader
     ↓
Progress Tracking (client-side)
     ↓
Save Metadata (Server Action)
     ↓
MongoDB Storage
     ↓
Success Notification
```

### Component Hierarchy
```
YouTubeUploader (Main Component)
├── File Input
├── Metadata Form
│   ├── Title Input
│   ├── Description Textarea
│   ├── Category Select
│   └── Visibility Select
├── Progress Indicator
└── Action Buttons
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install @api.video/video-uploader
```

### 2. Configure Environment Variables

Create or update `.env.local`:

```env
# api.video Configuration
API_VIDEO_API_KEY=your_api_video_api_key_here

# MongoDB (existing)
MONGODB_URI=your_mongodb_uri

# Clerk (existing)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
CLERK_SECRET_KEY=your_clerk_secret
```

### 3. Get api.video API Key

1. Sign up at [api.video](https://api.video)
2. Navigate to API Keys section
3. Copy your API key
4. Add to `.env.local`

### 4. Create MongoDB Collection

The collection will be auto-created, but you can create it manually:

```javascript
// MongoDB Shell
use videoeditor_v1

db.createCollection("youtube_videos")

db.youtube_videos.createIndex({ userId: 1, uploadedAt: -1 })
db.youtube_videos.createIndex({ status: 1 })
```

## Implementation Steps

### Step 1: Create Validation Schema

**File**: `src/lib/validations/youtube-upload.ts`

This schema validates all upload data using Zod:

```typescript
import { z } from "zod";

export const youtubeUploadSchema = z.object({
  title: z.string()
    .min(1, "Title is required")
    .max(100, "Title must be less than 100 characters"),
  description: z.string()
    .max(5000, "Description must be less than 5000 characters")
    .optional(),
  tags: z.array(z.string())
    .max(500, "Maximum 500 tags")
    .optional(),
  category: z.enum([
    "film_animation",
    "autos_vehicles",
    "music",
    "pets_animals",
    "sports",
    "travel_events",
    "gaming",
    "people_blogs",
    "comedy",
    "entertainment",
    "news_politics",
    "howto_style",
    "education",
    "science_technology",
    "nonprofits_activism"
  ]).optional(),
  visibility: z.enum(["public", "unlisted", "private"]).default("private"),
  thumbnail: z.string().url().optional(),
});

export type YoutubeUploadInput = z.infer<typeof youtubeUploadSchema>;
```

### Step 2: Create TypeScript Types

**File**: `src/types/youtube-upload.ts`

Define all TypeScript interfaces:

```typescript
export interface YoutubeUploadProgress {
  uploadedBytes: number;
  totalBytes: number;
  percentage: number;
  speed: number;
  estimatedTimeRemaining: number;
  status: "idle" | "uploading" | "processing" | "completed" | "error" | "paused";
}

export interface YoutubeVideoMetadata {
  id: string;
  userId: string;
  title: string;
  description?: string;
  tags?: string[];
  category?: string;
  visibility: "public" | "unlisted" | "private";
  thumbnailUrl?: string;
  videoUrl: string;
  playbackId: string;
  duration?: number;
  resolution?: string;
  size: number;
  format: string;
  uploadedAt: Date;
  status: "processing" | "ready" | "failed";
}
```

### Step 3: Create Server Actions

**File**: `src/lib/actions/youtube-upload.ts`

Implement server actions for secure API communication:

```typescript
"use server";

import { auth } from "@clerk/nextjs/server";
import { ApiVideo } from "@api.video/nodejs-client";
import { connectToDatabase } from "@/lib/mongodb";

const apiVideoClient = new ApiVideo({
  apiKey: process.env.API_VIDEO_API_KEY!,
});

export async function createYoutubeUploadToken() {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const uploadToken = await apiVideoClient.uploadTokens.createToken({
    ttl: 3600, // 1 hour
  });

  return {
    success: true,
    data: {
      token: uploadToken.token,
      videoId: uploadToken.videoId,
    },
  };
}

export async function saveYoutubeVideoMetadata(input: any) {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const { db } = await connectToDatabase();
  
  const result = await db.collection("youtube_videos").insertOne({
    ...input,
    userId,
    uploadedAt: new Date(),
    status: "processing",
  });

  return {
    success: true,
    data: { id: result.insertedId.toString(), ...input },
  };
}
```

### Step 4: Create Upload Utilities

**File**: `src/lib/utils/youtube-upload-utils.ts`

Helper functions for formatting and validation:

```typescript
export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + " " + sizes[i];
}

export function validateVideoFile(file: File) {
  const maxSize = 256 * 1024 * 1024 * 1024; // 256GB
  const validTypes = [
    "video/mp4",
    "video/quicktime",
    "video/x-msvideo",
    "video/x-ms-wmv",
    "video/x-flv",
    "video/webm",
    "video/x-matroska",
  ];

  if (file.size > maxSize) {
    return { valid: false, error: "File size exceeds 256GB limit" };
  }

  if (!validTypes.includes(file.type)) {
    return { valid: false, error: "Invalid video format" };
  }

  return { valid: true };
}

export async function extractVideoDuration(file: File): Promise<number | undefined> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      window.URL.revokeObjectURL(video.src);
      resolve(video.duration);
    };
    video.onerror = () => resolve(undefined);
    video.src = URL.createObjectURL(file);
  });
}
```

### Step 5: Create Main Upload Component

**File**: `src/components/upload/youtube-uploader.tsx`

The main uploader component:

```typescript
"use client";

import { useState, useRef } from "react";
import { VideoUploader } from "@api.video/video-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { createYoutubeUploadToken, saveYoutubeVideoMetadata } from "@/lib/actions/youtube-upload";

export function YouTubeUploader() {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [metadata, setMetadata] = useState({ title: "", description: "" });

  const handleUpload = async () => {
    if (!file) return;

    const tokenResult = await createYoutubeUploadToken();
    const { token, videoId } = tokenResult.data;

    const uploader = new VideoUploader({
      uploadToken: token,
      file,
      chunkSize: 1024 * 1024 * 5, // 5MB chunks
    });

    uploader.onProgress((event) => {
      const percentage = Math.round((event.uploadedBytes / event.totalBytes) * 100);
      setProgress(percentage);
    });

    const result = await uploader.upload();

    await saveYoutubeVideoMetadata({
      ...metadata,
      videoUrl: result.assets.player,
      playbackId: result.videoId,
      size: file.size,
      format: file.type,
    });
  };

  return (
    <div className="space-y-4">
      <Input type="file" accept="video/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <Input
        placeholder="Title"
        value={metadata.title}
        onChange={(e) => setMetadata({ ...metadata, title: e.target.value })}
      />
      {progress > 0 && <Progress value={progress} />}
      <Button onClick={handleUpload} disabled={!file || !metadata.title}>
        Upload
      </Button>
    </div>
  );
}
```

### Step 6: Create Upload Page

**File**: `src/app/upload/youtube/page.tsx`

```typescript
import { YouTubeUploader } from "@/components/upload/youtube-uploader";

export default function YouTubeUploadPage() {
  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6">Upload Video</h1>
      <YouTubeUploader />
    </div>
  );
}
```

## API Integration

### api.video API Methods

#### Create Upload Token
```typescript
const uploadToken = await apiVideoClient.uploadTokens.createToken({
  ttl: 3600, // Token validity in seconds
});
```

#### Upload Video
```typescript
const uploader = new VideoUploader({
  uploadToken: token,
  file: file,
  chunkSize: 1024 * 1024 * 5, // 5MB chunks
});

const result = await uploader.upload();
```

#### Get Video Details
```typescript
const video = await apiVideoClient.videos.get(videoId);
```

#### Delete Video
```typescript
await apiVideoClient.videos.delete(videoId);
```

## Component Reference

### YouTubeUploader Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `onSuccess` | `(video: VideoMetadata) => void` | - | Callback on successful upload |
| `onError` | `(error: string) => void` | - | Callback on upload error |
| `maxFileSize` | `number` | 256GB | Maximum file size in bytes |
| `allowedFormats` | `string[]` | See config | Allowed video formats |

### Progress Tracking

```typescript
uploader.onProgress((event) => {
  const progress = {
    uploadedBytes: event.uploadedBytes,
    totalBytes: event.totalBytes,
    percentage: (event.uploadedBytes / event.totalBytes) * 100,
  };
});
```

## Best Practices

### 1. File Validation
Always validate files before upload:
```typescript
const validation = validateVideoFile(file);
if (!validation.valid) {
  setError(validation.error);
  return;
}
```

### 2. Error Handling
Implement comprehensive error handling:
```typescript
try {
  await handleUpload();
} catch (error) {
  console.error("Upload failed:", error);
  setError("Upload failed. Please try again.");
}
```

### 3. Progress Updates
Show detailed progress with speed and time remaining:
```typescript
const speed = uploadedBytes / elapsedSeconds;
const remainingTime = (totalBytes - uploadedBytes) / speed;
```

### 4. Security
- Never expose API keys on client side
- Always use upload tokens
- Verify user authentication
- Filter database queries by userId

### 5. User Experience
- Show file size and format before upload
- Display real-time progress
- Allow upload cancellation
- Provide clear success/error feedback

## Troubleshooting

### Common Issues

#### 1. "Upload token expired"
**Solution**: Increase TTL or refresh token
```typescript
const uploadToken = await apiVideoClient.uploadTokens.createToken({
  ttl: 7200, // 2 hours
});
```

#### 2. "File too large"
**Solution**: Adjust chunk size
```typescript
const uploader = new VideoUploader({
  uploadToken: token,
  file,
  chunkSize: 1024 * 1024 * 10, // 10MB chunks
});
```

#### 3. "Network error during upload"
**Solution**: Implement retry logic
```typescript
uploader.onError((error) => {
  console.error("Upload error:", error);
  // Implement retry logic
});
```

#### 4. "Video processing failed"
**Solution**: Check video format and encoding
```typescript
// Ensure video is in supported format
const supportedFormats = ["video/mp4", "video/quicktime", "video/webm"];
```

### Debug Mode

Enable detailed logging:
```typescript
const uploader = new VideoUploader({
  uploadToken: token,
  file,
  onLog: (log) => console.log("[VideoUploader]", log),
});
```

## Performance Optimization

### 1. Chunk Size Optimization
- Small files (< 100MB): 5MB chunks
- Medium files (100MB - 1GB): 10MB chunks
- Large files (> 1GB): 20MB chunks

### 2. Concurrent Uploads
Limit concurrent uploads to avoid overwhelming the client:
```typescript
const MAX_CONCURRENT_UPLOADS = 3;
```

### 3. Network Detection
Adjust chunk size based on network speed:
```typescript
const connectionSpeed = navigator.connection?.effectiveType;
const chunkSize = connectionSpeed === "4g" 
  ? 1024 * 1024 * 20 
  : 1024 * 1024 * 5;
```

## Security Considerations

### 1. API Key Protection
✅ Store in environment variables
✅ Never commit to repository
✅ Use server-side only

### 2. User Authentication
✅ Verify user identity with Clerk
✅ Filter all queries by userId
✅ Implement rate limiting

### 3. Input Validation
✅ Validate file size and format
✅ Sanitize metadata input
✅ Use Zod schemas

### 4. Access Control
✅ Verify video ownership before operations
✅ Implement proper authorization
✅ Use database indexes for performance

## Testing

### Unit Tests
```typescript
describe("YouTube Upload Utils", () => {
  it("should format bytes correctly", () => {
    expect(formatBytes(1024)).toBe("1 KB");
  });

  it("should validate video files", () => {
    const file = new File([""], "video.mp4", { type: "video/mp4" });
    expect(validateVideoFile(file).valid).toBe(true);
  });
});
```

### Integration Tests
```typescript
describe("YouTube Upload Flow", () => {
  it("should complete full upload", async () => {
    const file = createMockVideoFile();
    const result = await uploadVideo(file);
    expect(result.success).toBe(true);
  });
});
```

## Additional Resources

- [api.video Documentation](https://docs.api.video/)
- [api.video JavaScript SDK](https://github.com/apivideo/api.video-nodejs-client)
- [Video Uploader Library](https://github.com/apivideo/api.video-video-uploader)
- [Clerk Authentication](https://clerk.com/docs)
- [MongoDB Node.js Driver](https://www.mongodb.com/docs/drivers/node/)

## Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review [api.video documentation](https://docs.api.video/)
3. Contact api.video support
4. Open an issue in the project repository

---

**Last Updated**: October 2025
**Version**: 1.0.0

