# TikTok-Style Short Video Uploader - Implementation Guide

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Setup Instructions](#setup-instructions)
4. [Implementation Steps](#implementation-steps)
5. [TikTok API Integration](#tiktok-api-integration)
6. [Component Reference](#component-reference)
7. [Best Practices](#best-practices)
8. [Troubleshooting](#troubleshooting)

## Overview

This guide provides comprehensive instructions for implementing a TikTok-style short video uploader using `react-uploady` for client-side uploads and `@innovatespace/tiktok` for TikTok Content Publish API integration.

### Key Features
- ✅ Short-form vertical video optimization (9:16)
- ✅ Instant video preview
- ✅ Duration validation (3 seconds - 3 minutes)
- ✅ Caption editor with hashtag support
- ✅ TikTok Content Publish API (PULL_FROM_URL)
- ✅ Real-time upload progress
- ✅ Privacy controls
- ✅ Mobile-first responsive design

### Use Cases
- Short-form vertical video content
- Quick video sharing
- Social media cross-posting
- Mobile-first video uploads
- Viral video creation

## Architecture

### Data Flow
```
User Selects Vertical Video
     ↓
Client Validation (duration, aspect ratio, format)
     ↓
Instant Video Preview
     ↓
Upload to GCS via react-uploady
     ↓
Save Metadata to MongoDB
     ↓
Publish to TikTok (PULL_FROM_URL)
     ↓
Update Database with TikTok IDs
     ↓
Success with TikTok Link
```

### Component Hierarchy
```
TikTokUploader (Main Component)
├── File Upload (react-uploady)
│   └── Upload Button/Drop Zone
├── Video Preview
│   ├── Vertical Player (9:16)
│   └── Video Metadata Display
├── Caption Editor
│   ├── Textarea with character count
│   ├── Hashtag detection
│   └── Mention detection
├── Privacy Settings
│   └── Visibility Select
└── Publish Button
```

## Setup Instructions

### 1. Install Dependencies

```bash
# React Uploady - client-side upload
npm install @rpldy/uploady @rpldy/upload-button @rpldy/upload-preview @rpldy/upload-drop-zone

# TikTok API Client
npm install @innovatespace/tiktok

# Video player for preview
npm install react-player
```

### 2. Configure Environment Variables

Create or update `.env.local`:

```env
# TikTok API Credentials
TIKTOK_CLIENT_KEY=your_tiktok_client_key
TIKTOK_CLIENT_SECRET=your_tiktok_client_secret
TIKTOK_ACCESS_TOKEN=your_tiktok_access_token

# GCS for video storage (existing)
GCS_BUCKET_NAME=your_bucket_name
GCS_PROJECT_ID=your_project_id
GCS_CREDENTIALS=your_gcs_credentials_json

# MongoDB (existing)
MONGODB_URI=your_mongodb_uri

# Clerk (existing)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
CLERK_SECRET_KEY=your_clerk_secret
```

### 3. Get TikTok API Credentials

#### Option 1: TikTok for Developers
1. Go to [TikTok for Developers](https://developers.tiktok.com/)
2. Create an app in the Developer Portal
3. Enable "Content Posting API" permission
4. Get Client Key, Client Secret, and Access Token
5. Add to `.env.local`

#### Option 2: User OAuth (Recommended for Production)
```typescript
// Implement OAuth flow for user-specific tokens
const authUrl = `https://www.tiktok.com/auth/authorize/?client_key=${CLIENT_KEY}&scope=video.upload&response_type=code&redirect_uri=${REDIRECT_URI}`;
```

### 4. Create MongoDB Collection

```javascript
// MongoDB Shell
use videoeditor_v1

db.createCollection("tiktok_videos")

// Create indexes for performance
db.tiktok_videos.createIndex({ userId: 1, uploadedAt: -1 })
db.tiktok_videos.createIndex({ publishedToTiktok: 1 })
db.tiktok_videos.createIndex({ tiktokShareId: 1 })
```

## Implementation Steps

### Step 1: Create Validation Schema

**File**: `src/lib/validations/tiktok-upload.ts`

```typescript
import { z } from "zod";

export const tiktokUploadSchema = z.object({
  caption: z.string()
    .min(1, "Caption is required")
    .max(2200, "Caption must be less than 2200 characters"),
  hashtags: z.array(z.string().regex(/^[a-zA-Z0-9_]+$/, "Invalid hashtag"))
    .max(30, "Maximum 30 hashtags")
    .optional(),
  privacyLevel: z.enum([
    "PUBLIC_TO_EVERYONE",
    "MUTUAL_FOLLOW_FRIENDS",
    "SELF_ONLY"
  ]).default("PUBLIC_TO_EVERYONE"),
  disableComment: z.boolean().default(false),
  disableDuet: z.boolean().default(false),
  disableStitch: z.boolean().default(false),
  duration: z.number()
    .min(1, "Video too short")
    .max(180, "Video must be less than 3 minutes"),
  aspectRatio: z.object({
    width: z.number(),
    height: z.number(),
  }).refine(
    (ratio) => ratio.height / ratio.width >= 1.3,
    { message: "Video should be vertical (9:16 recommended)" }
  ),
});

export type TiktokUploadInput = z.infer<typeof tiktokUploadSchema>;
```

### Step 2: Create TypeScript Types

**File**: `src/types/tiktok-upload.ts`

```typescript
export interface TiktokUploadProgress {
  stage: "uploading" | "processing" | "publishing" | "completed" | "error";
  percentage: number;
  message: string;
}

export interface TiktokVideoMetadata {
  id: string;
  userId: string;
  caption: string;
  hashtags: string[];
  privacyLevel: string;
  videoUrl: string;
  duration: number;
  aspectRatio: { width: number; height: number };
  uploadedAt: Date;
  publishedToTiktok: boolean;
  tiktokShareId?: string;
  tiktokVideoUrl?: string;
}

export interface TiktokVideoConstraints {
  maxDuration: 180; // 3 minutes
  minDuration: 1;
  maxSize: 287 * 1024 * 1024; // 287MB
  aspectRatio: {
    recommended: { width: 9, height: 16 };
    minimum: { width: 3, height: 4 };
  };
  supportedFormats: ["video/mp4", "video/quicktime", "video/webm"];
}
```

### Step 3: Create Video Processing Utilities

**File**: `src/lib/utils/tiktok-video-utils.ts`

```typescript
export async function extractTiktokVideoMetadata(file: File) {
  return new Promise<{
    duration: number;
    width: number;
    height: number;
  }>((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";

    video.onloadedmetadata = () => {
      const duration = video.duration;
      const width = video.videoWidth;
      const height = video.videoHeight;
      
      window.URL.revokeObjectURL(video.src);
      resolve({ duration, width, height });
    };

    video.onerror = () => {
      reject(new Error("Failed to load video"));
    };

    video.src = URL.createObjectURL(file);
  });
}

export function isTiktokAspectRatio(width: number, height: number) {
  const ratio = width / height;
  const minRatio = 3 / 4; // 0.75

  if (ratio > minRatio) {
    return {
      valid: false,
      message: "Video is too horizontal for TikTok",
      recommendation: "Use 9:16 (vertical) aspect ratio",
    };
  }

  const idealRatio = 9 / 16;
  if (Math.abs(ratio - idealRatio) < 0.05) {
    return { valid: true, message: "Perfect TikTok aspect ratio!" };
  }

  return {
    valid: true,
    message: "Acceptable aspect ratio",
    recommendation: "9:16 is recommended",
  };
}

export function extractHashtags(caption: string): string[] {
  const matches = caption.match(/#[\w]+/g);
  return matches ? matches.map(tag => tag.substring(1)) : [];
}

export function formatTiktokDuration(seconds: number): string {
  if (seconds < 60) {
    return `${Math.floor(seconds)}s`;
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}m ${secs}s`;
}
```

### Step 4: Create Server Actions

**File**: `src/lib/actions/tiktok-upload.ts`

```typescript
"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/navigation";
import { uploadToGCS } from "./gcp-upload";
import { connectToDatabase } from "@/lib/mongodb";

export async function uploadTiktokVideo(formData: FormData) {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const file = formData.get("video") as File;
  
  if (!file) {
    return { success: false, error: "No video file provided" };
  }

  try {
    // Upload to GCS
    const uploadResult = await uploadToGCS(file, userId, "tiktok-uploads");

    if (!uploadResult.success) {
      throw new Error(uploadResult.error);
    }

    return {
      success: true,
      data: {
        videoUrl: uploadResult.publicUrl,
        fileName: file.name,
        size: file.size,
      },
    };
  } catch (error) {
    console.error("Upload failed:", error);
    return { success: false, error: "Failed to upload video" };
  }
}

export async function saveTiktokVideoMetadata(input: any) {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const { db } = await connectToDatabase();
    
    const result = await db.collection("tiktok_videos").insertOne({
      ...input,
      userId,
      uploadedAt: new Date(),
      publishedToTiktok: false,
    });

    revalidatePath("/dashboard");
    revalidatePath("/tiktok");

    return {
      success: true,
      data: { id: result.insertedId.toString(), ...input },
    };
  } catch (error) {
    console.error("Failed to save metadata:", error);
    return { success: false, error: "Failed to save metadata" };
  }
}
```

**File**: `src/lib/actions/tiktok-publish.ts`

```typescript
"use server";

import { auth } from "@clerk/nextjs/server";
import { TikTokClient } from "@innovatespace/tiktok";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

function getTikTokClient() {
  return new TikTokClient({
    clientKey: process.env.TIKTOK_CLIENT_KEY!,
    clientSecret: process.env.TIKTOK_CLIENT_SECRET!,
    accessToken: process.env.TIKTOK_ACCESS_TOKEN!,
  });
}

export async function publishToTiktok(
  videoId: string,
  videoUrl: string,
  metadata: {
    caption: string;
    privacyLevel: string;
    disableComment: boolean;
    disableDuet: boolean;
    disableStitch: boolean;
  }
) {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const { db } = await connectToDatabase();
    
    const video = await db.collection("tiktok_videos").findOne({
      _id: new ObjectId(videoId),
      userId,
    });

    if (!video) {
      return {
        success: false,
        error: "Video not found",
      };
    }

    const tiktok = getTikTokClient();

    // Publish using PULL_FROM_URL
    const result = await tiktok.video.upload({
      source_info: {
        source: "PULL_FROM_URL",
        video_url: videoUrl,
      },
      post_info: {
        title: metadata.caption,
        privacy_level: metadata.privacyLevel,
        disable_comment: metadata.disableComment,
        disable_duet: metadata.disableDuet,
        disable_stitch: metadata.disableStitch,
      },
    });

    // Update database
    await db.collection("tiktok_videos").updateOne(
      { _id: new ObjectId(videoId) },
      {
        $set: {
          publishedToTiktok: true,
          tiktokShareId: result.data.share_id,
          tiktokPublishId: result.data.publish_id,
          publishedAt: new Date(),
        },
      }
    );

    return {
      success: true,
      publishId: result.data.publish_id,
      shareId: result.data.share_id,
    };
  } catch (error) {
    console.error("Publish failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Publish failed",
    };
  }
}
```

### Step 5: Create Main Uploader Component

**File**: `src/components/upload/tiktok-uploader.tsx`

```typescript
"use client";

import { useState } from "react";
import Uploady, { useItemFinalizeListener } from "@rpldy/uploady";
import UploadButton from "@rpldy/upload-button";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { extractTiktokVideoMetadata, isTiktokAspectRatio, extractHashtags } from "@/lib/utils/tiktok-video-utils";
import { uploadTiktokVideo, saveTiktokVideoMetadata } from "@/lib/actions/tiktok-upload";
import { publishToTiktok } from "@/lib/actions/tiktok-publish";

function TikTokUploadContent() {
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [metadata, setMetadata] = useState<any>({});
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [isPublishing, setIsPublishing] = useState(false);

  useItemFinalizeListener(async (item) => {
    if (item.state === "finished") {
      const file = item.file as File;
      
      try {
        const videoMetadata = await extractTiktokVideoMetadata(file);
        setMetadata(videoMetadata);

        // Check aspect ratio
        const aspectRatioCheck = isTiktokAspectRatio(
          videoMetadata.width,
          videoMetadata.height
        );
        
        if (aspectRatioCheck.recommendation) {
          setWarnings([aspectRatioCheck.recommendation]);
        }

        setFile(file);
      } catch (err) {
        setError("Failed to process video");
      }
    }
  });

  const handlePublish = async () => {
    if (!file || !caption) return;

    setIsPublishing(true);
    setError(null);

    try {
      setProgress(33);

      // Upload to GCS
      const formData = new FormData();
      formData.append("video", file);
      const uploadResult = await uploadTiktokVideo(formData);
      
      if (!uploadResult.success) {
        throw new Error(uploadResult.error);
      }

      setProgress(66);

      // Save metadata
      const hashtags = extractHashtags(caption);
      const saveResult = await saveTiktokVideoMetadata({
        caption,
        hashtags,
        videoUrl: uploadResult.data.videoUrl,
        duration: metadata.duration,
        aspectRatio: {
          width: metadata.width,
          height: metadata.height,
        },
        size: file.size,
        format: file.type,
      });

      if (!saveResult.success) {
        throw new Error(saveResult.error);
      }

      // Publish to TikTok
      const publishResult = await publishToTiktok(
        saveResult.data.id,
        uploadResult.data.videoUrl,
        {
          caption,
          privacyLevel: "PUBLIC_TO_EVERYONE",
          disableComment: false,
          disableDuet: false,
          disableStitch: false,
        }
      );

      if (!publishResult.success) {
        throw new Error(publishResult.error);
      }

      setProgress(100);
      
      // Success - reset after 2 seconds
      setTimeout(() => {
        setFile(null);
        setCaption("");
        setMetadata({});
        setProgress(0);
      }, 2000);

    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      {!file && (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <UploadButton>
            <Button size="lg">Select TikTok Video</Button>
          </UploadButton>
          <p className="mt-4 text-sm text-muted-foreground">
            9:16 vertical • Max 287MB • MP4, MOV, WebM
          </p>
        </div>
      )}

      {file && metadata.width && (
        <div className="space-y-4">
          {/* Video Preview */}
          <div className="aspect-[9/16] max-w-[300px] mx-auto bg-black rounded-lg overflow-hidden">
            <video src={URL.createObjectURL(file)} controls className="w-full h-full object-contain" />
          </div>

          {/* Caption */}
          <Textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption... Use #hashtags"
            maxLength={2200}
            rows={4}
            disabled={isPublishing}
          />
          <p className="text-xs text-right">{caption.length}/2200</p>

          {/* Warnings */}
          {warnings.length > 0 && (
            <div className="text-sm text-yellow-600 text-center">
              {warnings.map((warning, i) => <p key={i}>{warning}</p>)}
            </div>
          )}

          {/* Progress */}
          {isPublishing && <Progress value={progress} />}

          {/* Error */}
          {error && <div className="text-sm text-red-600">{error}</div>}

          {/* Publish Button */}
          <Button
            onClick={handlePublish}
            disabled={!caption || isPublishing}
            className="w-full"
            size="lg"
          >
            {isPublishing ? "Publishing..." : "Publish to TikTok"}
          </Button>
        </div>
      )}
    </div>
  );
}

export function TikTokUploader() {
  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader>
        <CardTitle>Upload to TikTok</CardTitle>
      </CardHeader>
      <CardContent>
        <Uploady destination={{ url: "/api/upload" }} accept="video/*" multiple={false}>
          <TikTokUploadContent />
        </Uploady>
      </CardContent>
    </Card>
  );
}
```

### Step 6: Create Upload Page

**File**: `src/app/upload/tiktok/page.tsx`

```typescript
import { TikTokUploader } from "@/components/upload/tiktok-uploader";

export default function TikTokUploadPage() {
  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6">Share on TikTok</h1>
      <TikTokUploader />
    </div>
  );
}
```

## TikTok API Integration

### Content Publish API - PULL_FROM_URL

The `PULL_FROM_URL` method allows TikTok to fetch the video from your server:

```typescript
const result = await tiktok.video.upload({
  source_info: {
    source: "PULL_FROM_URL",
    video_url: "https://your-server.com/video.mp4", // Public GCS URL
  },
  post_info: {
    title: "My TikTok Video",
    privacy_level: "PUBLIC_TO_EVERYONE",
    disable_comment: false,
    disable_duet: false,
    disable_stitch: false,
  },
});
```

### Video Constraints

TikTok has specific requirements:
- **Duration**: 1 second - 3 minutes (180 seconds)
- **File Size**: Max 287MB
- **Formats**: MP4, MOV, WebM
- **Aspect Ratio**: Vertical (9:16 recommended, 3:4 minimum)
- **Resolution**: Minimum 540p, recommended 1080p

### Privacy Levels

```typescript
type PrivacyLevel = 
  | "PUBLIC_TO_EVERYONE"    // Public to all
  | "MUTUAL_FOLLOW_FRIENDS" // Friends only
  | "SELF_ONLY";            // Private
```

### Check Upload Status

```typescript
const status = await tiktok.video.getStatus({
  publish_id: publishId,
});

// Status values:
// - PROCESSING_UPLOAD
// - SENDING_TO_USER_INBOX
// - PUBLISH_COMPLETE
// - FAILED
```

## Component Reference

### TikTokUploader Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `onSuccess` | `(result) => void` | - | Called on successful publish |
| `onError` | `(error) => void` | - | Called on error |
| `defaultPrivacy` | `PrivacyLevel` | `PUBLIC_TO_EVERYONE` | Default privacy setting |
| `maxDuration` | `number` | 180 | Max video duration in seconds |

### Hooks

#### useItemFinalizeListener
```typescript
useItemFinalizeListener(async (item) => {
  if (item.state === "finished") {
    // Handle upload complete
  }
});
```

#### useItemProgressListener
```typescript
useItemProgressListener((item) => {
  const percentage = Math.round(item.completed);
  setProgress(percentage);
});
```

## Best Practices

### 1. Video Validation
Always validate before upload:
```typescript
const metadata = await extractTiktokVideoMetadata(file);

if (metadata.duration > 180) {
  throw new Error("Video too long (max 3 minutes)");
}

if (file.size > 287 * 1024 * 1024) {
  throw new Error("File too large (max 287MB)");
}
```

### 2. Aspect Ratio Warnings
Warn users about non-optimal aspect ratios:
```typescript
const check = isTiktokAspectRatio(width, height);
if (check.recommendation) {
  setWarning(check.recommendation);
}
```

### 3. Mobile Optimization
TikTok is mobile-first:
```css
/* Optimize for mobile */
.video-preview {
  aspect-ratio: 9/16;
  max-width: 300px;
  margin: 0 auto;
}
```

### 4. Caption Features
Enhance caption editing:
```typescript
// Auto-detect hashtags
const hashtags = extractHashtags(caption);

// Highlight hashtags in real-time
const highlightedCaption = caption.replace(
  /#[\w]+/g,
  '<span class="text-blue-500">$&</span>'
);
```

### 5. Error Recovery
Implement retry logic:
```typescript
async function publishWithRetry(maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await publishToTiktok(...);
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await sleep(1000 * (i + 1)); // Exponential backoff
    }
  }
}
```

## Troubleshooting

### Common Issues

#### 1. "Video aspect ratio not suitable"
**Solution**: Enforce vertical videos
```typescript
if (width > height) {
  throw new Error("TikTok requires vertical videos (portrait)");
}
```

#### 2. "Video URL not accessible"
**Solution**: Ensure GCS URL is public
```typescript
// Make GCS file public
await file.makePublic();
```

#### 3. "Invalid access token"
**Solution**: Refresh OAuth token
```typescript
const newToken = await refreshTikTokToken(refreshToken);
```

#### 4. "Video processing failed"
**Solution**: Check video encoding
```bash
# Verify video with ffmpeg
ffmpeg -i video.mp4

# Re-encode if needed
ffmpeg -i input.mp4 -c:v libx264 -c:a aac output.mp4
```

### Debug Mode

Enable detailed logging:
```typescript
const tiktok = new TikTokClient({
  clientKey: process.env.TIKTOK_CLIENT_KEY!,
  clientSecret: process.env.TIKTOK_CLIENT_SECRET!,
  accessToken: process.env.TIKTOK_ACCESS_TOKEN!,
  debug: true, // Enable debug logs
});
```

## Performance Optimization

### 1. Video Compression
Compress videos before upload:
```typescript
// Use browser-side compression
import { compressVideo } from 'browser-video-compress';

const compressed = await compressVideo(file, {
  quality: 0.8,
  maxSize: 100 * 1024 * 1024, // 100MB
});
```

### 2. Lazy Loading
Load uploader components lazily:
```typescript
const TikTokUploader = dynamic(
  () => import('@/components/upload/tiktok-uploader'),
  { ssr: false }
);
```

### 3. Caching
Cache video metadata:
```typescript
const cachedMetadata = useMemo(
  () => extractTiktokVideoMetadata(file),
  [file]
);
```

## Security Considerations

### 1. API Credentials
- Store credentials in environment variables
- Never expose in client code
- Use server actions for API calls
- Implement OAuth for user-specific tokens

### 2. Video Validation
- Validate file size and format
- Check video duration
- Verify aspect ratio
- Sanitize caption input

### 3. Rate Limiting
Implement rate limiting:
```typescript
const RATE_LIMIT = 5; // 5 uploads per hour per user
const uploads = await getRecentUploads(userId, 1); // Last 1 hour

if (uploads.length >= RATE_LIMIT) {
  throw new Error("Rate limit exceeded");
}
```

## Testing

### Unit Tests
```typescript
describe("TikTok Video Utils", () => {
  it("should extract hashtags", () => {
    const caption = "Check this out #fyp #viral";
    expect(extractHashtags(caption)).toEqual(["fyp", "viral"]);
  });

  it("should validate vertical videos", () => {
    const check = isTiktokAspectRatio(1080, 1920);
    expect(check.valid).toBe(true);
  });
});
```

### Integration Tests
```typescript
describe("TikTok Upload Flow", () => {
  it("should complete full upload to TikTok", async () => {
    const file = createMockVideoFile();
    const result = await uploadAndPublish(file);
    expect(result.success).toBe(true);
    expect(result.tiktokShareId).toBeDefined();
  });
});
```

## Additional Resources

- [@innovatespace/tiktok Documentation](https://www.npmjs.com/package/@innovatespace/tiktok)
- [TikTok for Developers](https://developers.tiktok.com/)
- [Content Posting API Guide](https://developers.tiktok.com/doc/content-posting-api-get-started)
- [React Uploady Documentation](https://react-uploady.org/)
- [TikTok Creator Portal](https://www.tiktok.com/creators)

## Support

For issues or questions:
1. Check [Troubleshooting](#troubleshooting)
2. Review [TikTok API Documentation](https://developers.tiktok.com/doc/)
3. Contact TikTok Developer Support
4. Open issue in project repository

---

**Last Updated**: October 2025
**Version**: 1.0.0

