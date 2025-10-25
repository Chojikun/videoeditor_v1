# Multi-Platform Video Uploader System

## Overview

This document provides a comprehensive overview of the multi-platform uploader system implemented in the video editor project. The system supports three distinct upload workflows optimized for different platforms and use cases.

## Table of Contents
1. [System Architecture](#system-architecture)
2. [Platform Comparison](#platform-comparison)
3. [Quick Start Guide](#quick-start-guide)
4. [Implementation Rules](#implementation-rules)
5. [Common Components](#common-components)
6. [Security & Authentication](#security--authentication)
7. [Database Schema](#database-schema)
8. [Testing Strategy](#testing-strategy)
9. [Deployment Checklist](#deployment-checklist)

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Video Editor Application                  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   YouTube    │  │   TikTok     │  │  Instagram   │     │
│  │   Uploader   │  │   Uploader   │  │   Uploader   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│         │                 │                  │              │
│         └─────────────────┴──────────────────┘              │
│                           │                                  │
│         ┌─────────────────┴─────────────────┐               │
│         │    Common Upload Infrastructure    │               │
│         ├────────────────────────────────────┤               │
│         │  • Clerk Authentication            │               │
│         │  • MongoDB Storage                 │               │
│         │  • GCS File Storage                │               │
│         │  • Zod Validation                  │               │
│         │  • Server Actions                  │               │
│         │  • shadcn/ui Components            │               │
│         └────────────────────────────────────┘               │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

```
User Authentication (Clerk)
         ↓
File Selection & Validation
         ↓
Client-Side Processing
         ↓
Upload to Storage (GCS)
         ↓
Metadata Validation (Zod)
         ↓
Save to Database (MongoDB)
         ↓
Platform-Specific Publishing
         ↓
Update Database with Platform IDs
         ↓
Success Notification
```

## Platform Comparison

### Feature Matrix

| Feature | YouTube | TikTok | Instagram |
|---------|---------|--------|-----------|
| **Primary Library** | `@api.video/video-uploader` | `react-uploady` | `@uploadcare/react-uploader` |
| **API Client** | `@api.video/nodejs-client` | `@innovatespace/tiktok` | `instagram-graph-sdk` |
| **Max File Size** | 256GB | 287MB | 8MB (images), 100MB (videos) |
| **Max Duration** | Unlimited | 3 minutes | 60 seconds (feed) |
| **Orientation** | Any | Vertical (9:16) | Any (1:1, 4:5, 16:9) |
| **Formats** | MP4, MOV, AVI, WMV, FLV, WebM, MKV | MP4, MOV, WebM | JPEG, PNG (images), MP4 (video) |
| **Special Features** | Chunked upload, resumable | Vertical video, captions | Filters, carousel, stories |
| **Processing** | Server-side | Client-side metadata | Server-side filters |
| **Use Case** | Long-form video | Short-form vertical | Social media posts |

### When to Use Each Uploader

#### YouTube Uploader
**Best For:**
- Long-form video content (> 5 minutes)
- High-quality video hosting
- Professional video content
- Educational content, tutorials, webinars
- Large file sizes (> 1GB)

**Key Features:**
- Chunked uploads for reliability
- Resumable uploads
- Detailed progress tracking
- Video processing and transcoding
- Multiple quality options

#### TikTok Uploader
**Best For:**
- Short-form vertical videos (< 3 minutes)
- Mobile-first content
- Viral video content
- Quick video sharing
- Social media engagement

**Key Features:**
- Vertical video optimization (9:16)
- Instant preview
- Caption with hashtags
- Privacy controls
- Mobile-responsive UI

#### Instagram Uploader
**Best For:**
- Photo sharing with filters
- Carousel posts (multiple images)
- Short videos with effects
- Stories and reels
- Social media marketing

**Key Features:**
- Instagram-style filters
- Multiple aspect ratios
- Carousel support (2-10 items)
- Image cropping and editing
- Hashtag and mention detection

## Quick Start Guide

### Prerequisites

```bash
# Check Node.js version (requires 18+)
node --version

# Check npm version
npm --version

# Ensure MongoDB is running
mongosh --eval "db.version()"
```

### Installation

```bash
# 1. Install all uploader dependencies
npm install @api.video/video-uploader \
            @rpldy/uploady @rpldy/upload-button @rpldy/upload-preview \
            @uploadcare/react-uploader \
            @innovatespace/tiktok \
            instagram-graph-sdk \
            sharp \
            react-player

# 2. Install additional utilities
npm install react-image-crop react-dropzone

# 3. Verify installation
npm list --depth=0 | grep -E "api.video|uploady|uploadcare|tiktok|instagram"
```

### Environment Configuration

Create or update `.env.local`:

```env
# ============================================
# AUTHENTICATION (Clerk)
# ============================================
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# ============================================
# DATABASE (MongoDB)
# ============================================
MONGODB_URI=mongodb+srv://...

# ============================================
# STORAGE (Google Cloud Storage)
# ============================================
GCS_BUCKET_NAME=your-bucket-name
GCS_PROJECT_ID=your-project-id
GCS_CREDENTIALS={"type":"service_account",...}

# ============================================
# YOUTUBE UPLOADER (api.video)
# ============================================
API_VIDEO_API_KEY=your_api_video_key

# ============================================
# TIKTOK UPLOADER
# ============================================
TIKTOK_CLIENT_KEY=your_tiktok_client_key
TIKTOK_CLIENT_SECRET=your_tiktok_client_secret
TIKTOK_ACCESS_TOKEN=your_tiktok_access_token

# ============================================
# INSTAGRAM UPLOADER
# ============================================
NEXT_PUBLIC_UPLOADCARE_PUBLIC_KEY=your_uploadcare_key
UPLOADCARE_SECRET_KEY=your_uploadcare_secret
INSTAGRAM_ACCESS_TOKEN=your_instagram_token
INSTAGRAM_ACCOUNT_ID=your_instagram_account_id
INSTAGRAM_APP_ID=your_facebook_app_id
INSTAGRAM_APP_SECRET=your_facebook_app_secret
```

### Quick Setup Commands

```bash
# 1. Create necessary directories
mkdir -p src/components/upload
mkdir -p src/lib/actions
mkdir -p src/lib/validations
mkdir -p src/lib/utils
mkdir -p src/types

# 2. Initialize MongoDB collections
npx tsx scripts/init-mongodb-collections.ts

# 3. Test environment variables
npx tsx scripts/test-env.ts

# 4. Run development server
npm run dev
```

## Implementation Rules

### Cursor Rules Reference

The project includes three specialized cursor rules:

1. **`.cursorrules-youtube-uploader`** - YouTube/long-form video upload rules
2. **`.cursorrules-tiktok-uploader`** - TikTok/short-form video upload rules
3. **`.cursorrules-instagram-uploader`** - Instagram/social media upload rules

### Documentation Reference

Detailed implementation guides:

1. **`YOUTUBE_UPLOADER_GUIDE.md`** - Complete YouTube implementation
2. **`TIKTOK_UPLOADER_GUIDE.md`** - Complete TikTok implementation
3. **`INSTAGRAM_UPLOADER_GUIDE.md`** - Complete Instagram implementation

### Core Implementation Rules

#### 1. UI Framework (MANDATORY)
- **ALWAYS** use shadcn/ui components
- **NEVER** create custom UI components
- **ALWAYS** follow existing project UI patterns

#### 2. Authentication (MANDATORY)
- **ALWAYS** use Clerk for authentication
- **ALWAYS** verify userId before operations
- **ALWAYS** filter database queries by userId
- **NEVER** expose API credentials on client

#### 3. Validation (MANDATORY)
- **ALWAYS** use Zod for input validation
- **ALWAYS** validate on both client and server
- **ALWAYS** provide user-friendly error messages

#### 4. Data Flow (MANDATORY)
- **ALWAYS** use Server Components for data fetching
- **ALWAYS** use Server Actions for mutations
- **ALWAYS** use proper TypeScript types
- **NEVER** use FormData as a type

#### 5. File Storage (MANDATORY)
- **ALWAYS** upload to GCS for permanent storage
- **ALWAYS** generate public URLs for API access
- **ALWAYS** implement proper error handling
- **NEVER** store large files in MongoDB

## Common Components

### Shared Utilities

**File**: `src/lib/utils/upload-utils.ts`

```typescript
export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + " " + sizes[i];
}

export function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "00:00";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

export function validateFileSize(file: File, maxSize: number): boolean {
  return file.size <= maxSize;
}

export function validateFileType(file: File, allowedTypes: string[]): boolean {
  return allowedTypes.includes(file.type);
}
```

### Shared Server Actions

**File**: `src/lib/actions/upload-common.ts`

```typescript
"use server";

import { auth } from "@clerk/nextjs/server";

export async function verifyAuthentication() {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized - Please sign in");
  }
  
  return userId;
}

export async function logUploadActivity(
  userId: string,
  platform: "youtube" | "tiktok" | "instagram",
  action: string,
  metadata?: any
) {
  const { db } = await connectToDatabase();
  
  await db.collection("upload_logs").insertOne({
    userId,
    platform,
    action,
    metadata,
    timestamp: new Date(),
  });
}
```

### Shared UI Components

Use existing shadcn/ui components:
- `Button` - All interactive buttons
- `Input` - File inputs and text inputs
- `Textarea` - Captions and descriptions
- `Progress` - Upload progress bars
- `Card` - Upload containers
- `Dialog` - Modals and confirmations
- `Select` - Dropdowns (visibility, category)
- `Badge` - Status indicators
- `Tabs` - Upload type selection

## Security & Authentication

### Authentication Flow

```typescript
// 1. Verify user is authenticated
const { userId } = await auth();
if (!userId) throw new Error("Unauthorized");

// 2. Create upload token (server-side)
const token = await createUploadToken(userId);

// 3. Upload file (client-side with token)
const result = await uploadFile(file, token);

// 4. Save metadata (server-side with userId)
await saveMetadata({ ...metadata, userId });
```

### Security Checklist

- [ ] All API keys in environment variables
- [ ] No credentials in client code
- [ ] User authentication verified
- [ ] Database queries filtered by userId
- [ ] File size limits enforced
- [ ] File type validation
- [ ] Input sanitization
- [ ] Rate limiting implemented
- [ ] Error messages don't leak sensitive data
- [ ] Public URLs expire appropriately

## Database Schema

### MongoDB Collections

#### 1. youtube_videos
```typescript
{
  _id: ObjectId,
  userId: string,
  title: string,
  description?: string,
  tags?: string[],
  category?: string,
  visibility: "public" | "unlisted" | "private",
  videoUrl: string,
  playbackId: string,
  duration?: number,
  size: number,
  format: string,
  uploadedAt: Date,
  status: "processing" | "ready" | "failed"
}
```

#### 2. tiktok_videos
```typescript
{
  _id: ObjectId,
  userId: string,
  caption: string,
  hashtags: string[],
  privacyLevel: string,
  videoUrl: string,
  duration: number,
  aspectRatio: { width: number, height: number },
  size: number,
  uploadedAt: Date,
  publishedToTiktok: boolean,
  tiktokShareId?: string,
  tiktokPublishId?: string
}
```

#### 3. instagram_posts
```typescript
{
  _id: ObjectId,
  userId: string,
  postType: "feed" | "story" | "reel" | "carousel",
  media: Array<{
    type: "image" | "video",
    url: string,
    width: number,
    height: number,
    filter?: string
  }>,
  caption?: string,
  hashtags: string[],
  mentions: string[],
  uploadedAt: Date,
  publishedToInstagram: boolean,
  instagramMediaId?: string,
  instagramPermalink?: string
}
```

#### 4. upload_logs (Monitoring)
```typescript
{
  _id: ObjectId,
  userId: string,
  platform: "youtube" | "tiktok" | "instagram",
  action: string,
  metadata: any,
  timestamp: Date
}
```

### Create Indexes

```javascript
// MongoDB Shell
use videoeditor_v1

// YouTube videos
db.youtube_videos.createIndex({ userId: 1, uploadedAt: -1 })
db.youtube_videos.createIndex({ status: 1 })
db.youtube_videos.createIndex({ playbackId: 1 })

// TikTok videos
db.tiktok_videos.createIndex({ userId: 1, uploadedAt: -1 })
db.tiktok_videos.createIndex({ publishedToTiktok: 1 })
db.tiktok_videos.createIndex({ tiktokShareId: 1 })

// Instagram posts
db.instagram_posts.createIndex({ userId: 1, uploadedAt: -1 })
db.instagram_posts.createIndex({ publishedToInstagram: 1 })
db.instagram_posts.createIndex({ instagramMediaId: 1 })
db.instagram_posts.createIndex({ postType: 1 })

// Upload logs
db.upload_logs.createIndex({ userId: 1, timestamp: -1 })
db.upload_logs.createIndex({ platform: 1, timestamp: -1 })
```

## Testing Strategy

### Unit Tests

```typescript
// Test file validation
describe("Upload Utils", () => {
  it("should validate file size", () => {
    const file = new File([""], "test.mp4", { type: "video/mp4" });
    expect(validateFileSize(file, 1000)).toBe(true);
  });

  it("should validate file type", () => {
    const file = new File([""], "test.mp4", { type: "video/mp4" });
    expect(validateFileType(file, ["video/mp4"])).toBe(true);
  });
});

// Test metadata extraction
describe("Video Metadata", () => {
  it("should extract video duration", async () => {
    const file = createMockVideoFile();
    const metadata = await extractVideoMetadata(file);
    expect(metadata.duration).toBeGreaterThan(0);
  });
});

// Test hashtag extraction
describe("Caption Utils", () => {
  it("should extract hashtags", () => {
    const caption = "Check this out #test #viral";
    expect(extractHashtags(caption)).toEqual(["test", "viral"]);
  });
});
```

### Integration Tests

```typescript
describe("YouTube Upload Flow", () => {
  it("should complete full upload", async () => {
    const file = createMockVideoFile();
    const result = await uploadToYouTube(file, metadata);
    expect(result.success).toBe(true);
  });
});

describe("TikTok Upload Flow", () => {
  it("should upload and publish to TikTok", async () => {
    const file = createMockVideoFile();
    const result = await uploadToTikTok(file, metadata);
    expect(result.tiktokShareId).toBeDefined();
  });
});

describe("Instagram Upload Flow", () => {
  it("should upload image with filter", async () => {
    const file = createMockImageFile();
    const result = await uploadToInstagram(file, "clarendon");
    expect(result.success).toBe(true);
  });
});
```

### E2E Tests (Playwright)

```typescript
test("YouTube upload flow", async ({ page }) => {
  await page.goto("/upload/youtube");
  
  // Upload file
  await page.setInputFiles('input[type="file"]', "test-video.mp4");
  
  // Fill metadata
  await page.fill('input[name="title"]', "Test Video");
  await page.fill('textarea[name="description"]', "Test description");
  
  // Upload
  await page.click('button:has-text("Upload Video")');
  
  // Wait for success
  await page.waitForSelector('text=Upload completed successfully');
});
```

## Deployment Checklist

### Pre-Deployment

- [ ] All environment variables configured
- [ ] API credentials obtained and tested
- [ ] MongoDB collections created with indexes
- [ ] GCS bucket configured with proper permissions
- [ ] Clerk authentication configured
- [ ] All dependencies installed
- [ ] Build succeeds without errors
- [ ] All tests passing

### API Credential Verification

```bash
# Test YouTube (api.video)
curl -H "Authorization: Bearer $API_VIDEO_API_KEY" \
     https://api.api.video/videos

# Test TikTok
curl -X POST https://open.tiktokapis.com/v2/oauth/token/ \
     -H "Content-Type: application/x-www-form-urlencoded" \
     -d "client_key=$TIKTOK_CLIENT_KEY" \
     -d "client_secret=$TIKTOK_CLIENT_SECRET"

# Test Instagram
curl "https://graph.facebook.com/v18.0/me?access_token=$INSTAGRAM_ACCESS_TOKEN"
```

### Production Configuration

```env
# Use production values
NODE_ENV=production

# Stricter rate limits
UPLOAD_RATE_LIMIT=10
UPLOAD_SIZE_LIMIT=104857600  # 100MB

# Monitoring
SENTRY_DSN=your_sentry_dsn
LOG_LEVEL=error
```

### Post-Deployment Verification

```bash
# 1. Check health endpoints
curl https://your-domain.com/api/health

# 2. Test authentication
curl -X POST https://your-domain.com/api/auth/test

# 3. Monitor logs
tail -f /var/log/app/uploads.log

# 4. Check database connections
mongosh $MONGODB_URI --eval "db.stats()"
```

## Monitoring & Analytics

### Key Metrics to Track

1. **Upload Success Rate**
   - Total uploads
   - Successful uploads
   - Failed uploads
   - Failure reasons

2. **Performance Metrics**
   - Average upload time
   - Average file size
   - Peak usage times
   - Bandwidth usage

3. **Platform Distribution**
   - YouTube uploads
   - TikTok uploads
   - Instagram uploads

4. **User Engagement**
   - Daily active users
   - Uploads per user
   - Most popular formats
   - Most used features

### Logging Strategy

```typescript
// src/lib/monitoring/upload-logger.ts
export async function logUpload(data: {
  platform: string;
  userId: string;
  fileSize: number;
  duration: number;
  success: boolean;
  error?: string;
}) {
  await db.collection("upload_metrics").insertOne({
    ...data,
    timestamp: new Date(),
  });
}
```

## Troubleshooting Guide

### Common Issues

#### 1. Upload Fails Silently
**Symptoms**: No error message, upload appears to start but never completes

**Solutions**:
- Check network connectivity
- Verify API credentials
- Check file size limits
- Review browser console for errors
- Verify GCS bucket permissions

#### 2. Authentication Errors
**Symptoms**: "Unauthorized" or "Invalid token" errors

**Solutions**:
- Verify Clerk configuration
- Check userId is set
- Ensure middleware is configured
- Verify API keys are correct

#### 3. Database Save Fails
**Symptoms**: Upload succeeds but metadata not saved

**Solutions**:
- Check MongoDB connection
- Verify collection exists
- Check validation schema
- Review server logs

#### 4. Platform Publishing Fails
**Symptoms**: File uploaded but not published to platform

**Solutions**:
- Verify platform API credentials
- Check platform API status
- Review platform-specific requirements
- Check file format compatibility

### Debug Mode

Enable debug logging:

```typescript
// Add to .env.local
DEBUG=upload:*
LOG_LEVEL=debug

// In code
console.log("[Upload Debug]", {
  platform,
  fileSize,
  fileType,
  userId,
  timestamp: new Date(),
});
```

## Support & Resources

### Documentation Links

- [YouTube Uploader Guide](./YOUTUBE_UPLOADER_GUIDE.md)
- [TikTok Uploader Guide](./TIKTOK_UPLOADER_GUIDE.md)
- [Instagram Uploader Guide](./INSTAGRAM_UPLOADER_GUIDE.md)

### External Resources

- [api.video Documentation](https://docs.api.video/)
- [TikTok for Developers](https://developers.tiktok.com/)
- [Instagram Graph API](https://developers.facebook.com/docs/instagram-api/)
- [Clerk Documentation](https://clerk.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com/)

### Getting Help

1. Check the troubleshooting section
2. Review platform-specific guides
3. Check external documentation
4. Open an issue in the repository
5. Contact platform support if needed

## Contributing

### Adding a New Platform

1. Create cursor rule: `.cursorrules-[platform]-uploader`
2. Create guide: `[PLATFORM]_UPLOADER_GUIDE.md`
3. Implement validation: `src/lib/validations/[platform]-upload.ts`
4. Implement server actions: `src/lib/actions/[platform]-upload.ts`
5. Create components: `src/components/upload/[platform]-uploader.tsx`
6. Add to database schema
7. Write tests
8. Update this README

### Code Style

Follow existing patterns:
- Use shadcn/ui for all UI
- Use Zod for validation
- Use Server Actions for mutations
- Use TypeScript strictly
- Follow naming conventions

## License

This project follows the same license as the main video editor project.

---

**Last Updated**: October 2025
**Version**: 1.0.0
**Maintainers**: Video Editor Team

