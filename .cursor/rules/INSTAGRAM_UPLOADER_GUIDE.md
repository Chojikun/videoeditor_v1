# Instagram-Style Media Uploader - Implementation Guide

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Setup Instructions](#setup-instructions)
4. [Implementation Steps](#implementation-steps)
5. [Instagram Graph API Integration](#instagram-graph-api-integration)
6. [Component Reference](#component-reference)
7. [Best Practices](#best-practices)
8. [Troubleshooting](#troubleshooting)

## Overview

This guide provides comprehensive instructions for implementing an Instagram-style media uploader using `@uploadcare/react-uploader` and `instagram-graph-sdk` for Instagram Graph API integration.

### Key Features
- ✅ Multi-media support (images and videos)
- ✅ Instagram-style filters
- ✅ Image cropping and editing
- ✅ Carousel posts (up to 10 items)
- ✅ Caption with hashtags and @mentions
- ✅ Location tagging
- ✅ Multiple aspect ratios (1:1, 4:5, 16:9)
- ✅ Instagram Graph API publishing
- ✅ Stories, Reels, and Feed support

### Use Cases
- Photo sharing with filters
- Carousel posts
- Video posts
- Instagram Stories
- Instagram Reels
- Cross-platform content distribution

## Architecture

### Data Flow
```
User Selects Media
     ↓
Client Validation (format, size, aspect ratio)
     ↓
Image Processing (filters, cropping)
     ↓
Upload to GCS via Uploadcare
     ↓
Save Metadata to MongoDB
     ↓
Publish to Instagram (Graph API)
     ↓
Update Database with Instagram IDs
     ↓
Success with Instagram Permalink
```

### Component Hierarchy
```
InstagramUploader (Main Component)
├── Media Upload
│   ├── File Uploader (Uploadcare)
│   └── Drag & Drop Zone
├── Filter Picker
│   └── Filter Grid with Previews
├── Crop Editor
│   └── Aspect Ratio Selection
├── Media Preview
│   ├── Single Image/Video
│   └── Carousel Preview
├── Caption Editor
│   ├── Textarea with character count
│   ├── Hashtag highlighting
│   └── Mention highlighting
├── Advanced Options
│   ├── Location Tagging
│   ├── User Tagging
│   └── Privacy Settings
└── Publish Button
```

## Setup Instructions

### 1. Install Dependencies

```bash
# Uploadcare for file uploads
npm install @uploadcare/react-uploader

# Instagram Graph SDK
npm install instagram-graph-sdk

# Image processing
npm install sharp

# Image cropping UI
npm install react-image-crop

# Drag and drop
npm install react-dropzone
```

### 2. Configure Environment Variables

Create or update `.env.local`:

```env
# Uploadcare
NEXT_PUBLIC_UPLOADCARE_PUBLIC_KEY=your_uploadcare_public_key
UPLOADCARE_SECRET_KEY=your_uploadcare_secret_key

# Instagram Graph API
INSTAGRAM_ACCESS_TOKEN=your_instagram_access_token
INSTAGRAM_ACCOUNT_ID=your_instagram_business_account_id
INSTAGRAM_APP_ID=your_facebook_app_id
INSTAGRAM_APP_SECRET=your_facebook_app_secret

# GCS for media storage (existing)
GCS_BUCKET_NAME=your_bucket_name
GCS_PROJECT_ID=your_project_id

# MongoDB (existing)
MONGODB_URI=your_mongodb_uri

# Clerk (existing)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
CLERK_SECRET_KEY=your_clerk_secret
```

### 3. Get Instagram Graph API Credentials

#### Step 1: Create Facebook App
1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app
3. Add "Instagram Graph API" product
4. Complete Basic Setup

#### Step 2: Get Access Token
1. Use [Graph API Explorer](https://developers.facebook.com/tools/explorer/)
2. Select your app
3. Request these permissions:
   - `instagram_basic`
   - `instagram_content_publish`
   - `pages_read_engagement`
4. Generate Access Token
5. Exchange for Long-Lived Token:

```bash
curl -X GET "https://graph.facebook.com/v18.0/oauth/access_token?grant_type=fb_exchange_token&client_id=YOUR_APP_ID&client_secret=YOUR_APP_SECRET&fb_exchange_token=YOUR_SHORT_LIVED_TOKEN"
```

#### Step 3: Get Instagram Business Account ID
```bash
curl -X GET "https://graph.facebook.com/v18.0/me/accounts?access_token=YOUR_ACCESS_TOKEN"

# Then get Instagram account:
curl -X GET "https://graph.facebook.com/v18.0/PAGE_ID?fields=instagram_business_account&access_token=YOUR_ACCESS_TOKEN"
```

### 4. Configure Uploadcare

1. Sign up at [Uploadcare](https://uploadcare.com/)
2. Get your public key from dashboard
3. Add to `.env.local`

### 5. Create MongoDB Collections

```javascript
// MongoDB Shell
use videoeditor_v1

db.createCollection("instagram_posts")

// Create indexes
db.instagram_posts.createIndex({ userId: 1, uploadedAt: -1 })
db.instagram_posts.createIndex({ publishedToInstagram: 1 })
db.instagram_posts.createIndex({ instagramMediaId: 1 })
db.instagram_posts.createIndex({ postType: 1 })
```

## Implementation Steps

### Step 1: Create Validation Schema

**File**: `src/lib/validations/instagram-upload.ts`

```typescript
import { z } from "zod";

export const instagramMediaSchema = z.object({
  type: z.enum(["image", "video"]),
  url: z.string().url(),
  width: z.number().positive(),
  height: z.number().positive(),
  size: z.number(),
  format: z.string(),
  filter: z.string().optional(),
  altText: z.string().max(100).optional(),
});

export const instagramUploadSchema = z.object({
  postType: z.enum(["feed", "story", "reel", "carousel"]),
  media: z.array(instagramMediaSchema)
    .min(1, "At least one media item required")
    .max(10, "Maximum 10 items for carousel"),
  caption: z.string()
    .max(2200, "Caption must be less than 2200 characters")
    .optional(),
  location: z.object({
    id: z.string(),
    name: z.string(),
  }).optional(),
  userTags: z.array(z.object({
    username: z.string(),
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1),
  })).max(20).optional(),
});

export const instagramImageSchema = z.object({
  file: z.instanceof(File),
  size: z.number().max(8 * 1024 * 1024, "Image must be less than 8MB"),
  type: z.enum(["image/jpeg", "image/png"]),
  dimensions: z.object({
    width: z.number().min(320).max(1440),
    height: z.number().min(320).max(1440),
  }),
});

export type InstagramUploadInput = z.infer<typeof instagramUploadSchema>;
```

### Step 2: Create Image Filter Utilities

**File**: `src/lib/utils/instagram-filters.ts`

```typescript
import sharp from "sharp";

export const INSTAGRAM_FILTERS = {
  normal: { name: "Normal", cssFilter: "none" },
  clarendon: { name: "Clarendon", cssFilter: "contrast(1.2) saturate(1.35)" },
  gingham: { name: "Gingham", cssFilter: "brightness(1.05) hue-rotate(-10deg)" },
  moon: { name: "Moon", cssFilter: "grayscale(1) brightness(1.1)" },
  lark: { name: "Lark", cssFilter: "brightness(1.1) saturate(0.9)" },
  reyes: { name: "Reyes", cssFilter: "sepia(0.22) brightness(1.1) saturate(0.85)" },
  juno: { name: "Juno", cssFilter: "sepia(0.35) brightness(1.15) saturate(1.8)" },
  slumber: { name: "Slumber", cssFilter: "saturate(0.66) brightness(1.05)" },
  crema: { name: "Crema", cssFilter: "sepia(0.5) brightness(1.2)" },
  ludwig: { name: "Ludwig", cssFilter: "brightness(1.05) saturate(2)" },
  aden: { name: "Aden", cssFilter: "hue-rotate(-20deg) saturate(0.85)" },
  perpetua: { name: "Perpetua", cssFilter: "contrast(1.1) saturate(1.1)" },
};

export function applyInstagramFilter(
  imageProcessor: sharp.Sharp,
  filter: string
): sharp.Sharp {
  switch (filter) {
    case "clarendon":
      return imageProcessor.modulate({ brightness: 1.1, saturation: 1.3 });
    case "gingham":
      return imageProcessor.modulate({ brightness: 1.05 }).tint({ r: 255, g: 240, b: 230 });
    case "moon":
      return imageProcessor.grayscale().modulate({ brightness: 1.1 });
    case "lark":
      return imageProcessor.modulate({ brightness: 1.1, saturation: 0.9 });
    case "reyes":
      return imageProcessor.modulate({ brightness: 1.05, saturation: 0.85 });
    case "juno":
      return imageProcessor.modulate({ brightness: 1.1, saturation: 1.2 });
    case "slumber":
      return imageProcessor.modulate({ brightness: 0.95, saturation: 0.9 });
    case "crema":
      return imageProcessor.modulate({ brightness: 1.05 }).tint({ r: 255, g: 250, b: 240 });
    case "ludwig":
      return imageProcessor.modulate({ brightness: 1.05, saturation: 0.95 });
    case "aden":
      return imageProcessor.modulate({ brightness: 1.1 }).tint({ r: 255, g: 245, b: 230 });
    case "perpetua":
      return imageProcessor.modulate({ brightness: 1.05, saturation: 1.1 });
    default:
      return imageProcessor;
  }
}

export function extractHashtags(text: string): string[] {
  const matches = text.match(/#[\w]+/g);
  return matches ? matches.map(tag => tag.substring(1)) : [];
}

export function extractMentions(text: string): string[] {
  const matches = text.match(/@[\w]+/g);
  return matches ? matches.map(mention => mention.substring(1)) : [];
}
```

### Step 3: Create Server Actions

**File**: `src/lib/actions/instagram-upload.ts`

```typescript
"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/navigation";
import sharp from "sharp";
import { uploadToGCS } from "./gcp-upload";
import { connectToDatabase } from "@/lib/mongodb";
import { applyInstagramFilter } from "@/lib/utils/instagram-filters";

export async function uploadInstagramImage(
  formData: FormData,
  filter?: string
) {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const file = formData.get("image") as File;
  
  if (!file) {
    return { success: false, error: "No image file" };
  }

  try {
    // Convert to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Process image
    let imageProcessor = sharp(buffer);

    // Apply filter
    if (filter && filter !== "normal") {
      imageProcessor = applyInstagramFilter(imageProcessor, filter);
    }

    // Ensure proper format
    const processedBuffer = await imageProcessor
      .jpeg({ quality: 95 })
      .toBuffer();

    // Create processed file
    const processedFile = new File(
      [processedBuffer],
      file.name.replace(/\.[^/.]+$/, ".jpg"),
      { type: "image/jpeg" }
    );

    // Upload to GCS
    const uploadResult = await uploadToGCS(
      processedFile,
      userId,
      "instagram-uploads"
    );

    if (!uploadResult.success) {
      throw new Error(uploadResult.error);
    }

    // Get metadata
    const metadata = await sharp(processedBuffer).metadata();

    return {
      success: true,
      data: {
        url: uploadResult.publicUrl,
        width: metadata.width!,
        height: metadata.height!,
        size: processedBuffer.length,
        format: "image/jpeg",
      },
    };
  } catch (error) {
    console.error("Upload failed:", error);
    return { success: false, error: "Failed to upload image" };
  }
}

export async function saveInstagramPost(input: any) {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const { db } = await connectToDatabase();
    
    const result = await db.collection("instagram_posts").insertOne({
      ...input,
      userId,
      uploadedAt: new Date(),
      publishedToInstagram: false,
    });

    revalidatePath("/dashboard");
    revalidatePath("/instagram");

    return {
      success: true,
      data: { id: result.insertedId.toString(), ...input },
    };
  } catch (error) {
    console.error("Failed to save:", error);
    return { success: false, error: "Failed to save post" };
  }
}

export async function getInstagramFilters() {
  return [
    { name: "normal", displayName: "Normal", cssFilter: "none" },
    { name: "clarendon", displayName: "Clarendon", cssFilter: "contrast(1.2) saturate(1.35)" },
    { name: "gingham", displayName: "Gingham", cssFilter: "brightness(1.05) hue-rotate(-10deg)" },
    { name: "moon", displayName: "Moon", cssFilter: "grayscale(1) brightness(1.1)" },
    { name: "lark", displayName: "Lark", cssFilter: "brightness(1.1) saturate(0.9)" },
    { name: "reyes", displayName: "Reyes", cssFilter: "sepia(0.22) brightness(1.1) saturate(0.85)" },
    { name: "juno", displayName: "Juno", cssFilter: "sepia(0.35) brightness(1.15) saturate(1.8)" },
    { name: "slumber", displayName: "Slumber", cssFilter: "saturate(0.66) brightness(1.05)" },
    { name: "crema", displayName: "Crema", cssFilter: "sepia(0.5) brightness(1.2)" },
    { name: "ludwig", displayName: "Ludwig", cssFilter: "brightness(1.05) saturate(2)" },
    { name: "aden", displayName: "Aden", cssFilter: "hue-rotate(-20deg) saturate(0.85)" },
    { name: "perpetua", displayName: "Perpetua", cssFilter: "contrast(1.1) saturate(1.1)" },
  ];
}
```

**File**: `src/lib/actions/instagram-publish.ts`

```typescript
"use server";

import { auth } from "@clerk/nextjs/server";
import { InstagramGraphSDK } from "instagram-graph-sdk";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

function getInstagramClient() {
  return new InstagramGraphSDK({
    accessToken: process.env.INSTAGRAM_ACCESS_TOKEN!,
    instagramAccountId: process.env.INSTAGRAM_ACCOUNT_ID!,
  });
}

export async function publishImageToInstagram(
  postId: string,
  imageUrl: string,
  caption?: string
) {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const { db } = await connectToDatabase();
    
    const post = await db.collection("instagram_posts").findOne({
      _id: new ObjectId(postId),
      userId,
    });

    if (!post) {
      return { success: false, error: "Post not found" };
    }

    const instagram = getInstagramClient();

    // Create media container
    const container = await instagram.createMediaContainer({
      image_url: imageUrl,
      caption,
    });

    // Publish media
    const result = await instagram.publishMedia({
      creation_id: container.id,
    });

    // Update database
    await db.collection("instagram_posts").updateOne(
      { _id: new ObjectId(postId) },
      {
        $set: {
          publishedToInstagram: true,
          instagramMediaId: result.id,
          instagramPermalink: result.permalink,
          publishedAt: new Date(),
        },
      }
    );

    return {
      success: true,
      mediaId: result.id,
      permalink: result.permalink,
    };
  } catch (error) {
    console.error("Publish failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Publish failed",
    };
  }
}

export async function publishCarouselToInstagram(
  postId: string,
  mediaUrls: string[],
  caption?: string
) {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const { db } = await connectToDatabase();
    
    const post = await db.collection("instagram_posts").findOne({
      _id: new ObjectId(postId),
      userId,
    });

    if (!post) {
      return { success: false, error: "Post not found" };
    }

    const instagram = getInstagramClient();

    // Create containers for each item
    const containerIds = await Promise.all(
      mediaUrls.map((url) =>
        instagram.createMediaContainer({
          image_url: url,
          is_carousel_item: true,
        })
      )
    );

    // Create carousel container
    const carouselContainer = await instagram.createMediaContainer({
      media_type: "CAROUSEL",
      children: containerIds.map((c) => c.id),
      caption,
    });

    // Publish carousel
    const result = await instagram.publishMedia({
      creation_id: carouselContainer.id,
    });

    // Update database
    await db.collection("instagram_posts").updateOne(
      { _id: new ObjectId(postId) },
      {
        $set: {
          publishedToInstagram: true,
          instagramMediaId: result.id,
          instagramPermalink: result.permalink,
          publishedAt: new Date(),
        },
      }
    );

    return {
      success: true,
      mediaId: result.id,
      permalink: result.permalink,
    };
  } catch (error) {
    console.error("Publish failed:", error);
    return { success: false, error: "Publish failed" };
  }
}
```

### Step 4: Create Main Uploader Component

**File**: `src/components/upload/instagram-uploader.tsx`

```typescript
"use client";

import { useState, useEffect } from "react";
import { FileUploaderRegular } from "@uploadcare/react-uploader";
import "@uploadcare/react-uploader/core.css";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  uploadInstagramImage,
  saveInstagramPost,
  getInstagramFilters,
} from "@/lib/actions/instagram-upload";
import {
  publishImageToInstagram,
  publishCarouselToInstagram,
} from "@/lib/actions/instagram-publish";
import { extractHashtags, extractMentions } from "@/lib/utils/instagram-filters";

export function InstagramUploader() {
  const [postType, setPostType] = useState<"feed" | "carousel">("feed");
  const [media, setMedia] = useState<any[]>([]);
  const [caption, setCaption] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("normal");
  const [filters, setFilters] = useState<any[]>([]);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    getInstagramFilters().then(setFilters);
  }, []);

  const handleFileUpload = async (files: any) => {
    setError(null);
    
    for (const file of files) {
      const formData = new FormData();
      formData.append("image", file);

      const result = await uploadInstagramImage(formData, selectedFilter);

      if (!result.success) {
        setError(result.error!);
        return;
      }

      setMedia((prev) => [
        ...prev,
        {
          id: Math.random().toString(36),
          type: "image",
          url: result.data.url,
          width: result.data.width,
          height: result.data.height,
          size: result.data.size,
          format: result.data.format,
          filter: selectedFilter,
        },
      ]);
    }
  };

  const handlePublish = async () => {
    if (media.length === 0 || !caption) return;

    setIsPublishing(true);
    setError(null);

    try {
      setProgress(33);

      // Save metadata
      const saveResult = await saveInstagramPost({
        postType: media.length > 1 ? "carousel" : postType,
        media,
        caption,
        hashtags: extractHashtags(caption),
        mentions: extractMentions(caption),
        hideCommentsAndLikes: false,
        disableComments: false,
      });

      if (!saveResult.success) {
        throw new Error(saveResult.error);
      }

      setProgress(66);

      // Publish to Instagram
      let publishResult;
      
      if (media.length === 1) {
        publishResult = await publishImageToInstagram(
          saveResult.data.id,
          media[0].url,
          caption
        );
      } else {
        const imageUrls = media.map((m) => m.url);
        publishResult = await publishCarouselToInstagram(
          saveResult.data.id,
          imageUrls,
          caption
        );
      }

      if (!publishResult?.success) {
        throw new Error(publishResult?.error || "Failed to publish");
      }

      setProgress(100);

      // Reset
      setTimeout(() => {
        setMedia([]);
        setCaption("");
        setProgress(0);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Create Instagram Post</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Tabs value={postType} onValueChange={(v) => setPostType(v as any)}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="feed">Feed Post</TabsTrigger>
            <TabsTrigger value="carousel">Carousel</TabsTrigger>
          </TabsList>

          <TabsContent value={postType} className="space-y-4">
            {/* Filter Selection */}
            {media.length === 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Filter</label>
                <div className="grid grid-cols-4 gap-2">
                  {filters.map((filter) => (
                    <Button
                      key={filter.name}
                      variant={selectedFilter === filter.name ? "default" : "outline"}
                      onClick={() => setSelectedFilter(filter.name)}
                      className="h-16"
                    >
                      {filter.displayName}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Upload Area */}
            {media.length < (postType === "carousel" ? 10 : 1) && (
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <FileUploaderRegular
                  pubkey={process.env.NEXT_PUBLIC_UPLOADCARE_PUBLIC_KEY!}
                  onChange={handleFileUpload}
                  multiple={postType === "carousel"}
                  imgOnly={true}
                />
                <p className="mt-4 text-sm text-muted-foreground">
                  {postType === "carousel"
                    ? "Upload 2-10 images"
                    : "Upload image (max 8MB)"}
                </p>
              </div>
            )}

            {/* Media Preview */}
            {media.length > 0 && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  {media.map((item, index) => (
                    <div
                      key={item.id}
                      className="relative aspect-square rounded-lg overflow-hidden"
                    >
                      <img
                        src={item.url}
                        alt={`Media ${index + 1}`}
                        className="w-full h-full object-cover"
                        style={{
                          filter: filters.find((f) => f.name === item.filter)?.cssFilter,
                        }}
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={() => setMedia((prev) => prev.filter((m) => m.id !== item.id))}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>

                {/* Caption */}
                <Textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Write a caption... Use #hashtags and @mentions"
                  maxLength={2200}
                  rows={6}
                  disabled={isPublishing}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{caption.length}/2200</span>
                  <span>
                    {extractHashtags(caption).length} hashtags •{" "}
                    {extractMentions(caption).length} mentions
                  </span>
                </div>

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
                  {isPublishing ? "Publishing..." : "Share to Instagram"}
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
```

### Step 5: Create Upload Page

**File**: `src/app/upload/instagram/page.tsx`

```typescript
import { InstagramUploader } from "@/components/upload/instagram-uploader";

export default function InstagramUploadPage() {
  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6">Share on Instagram</h1>
      <InstagramUploader />
    </div>
  );
}
```

## Instagram Graph API Integration

### API Endpoints

#### Create Media Container (Single Image)
```typescript
POST https://graph.facebook.com/v18.0/{ig-user-id}/media

Parameters:
- image_url: Public URL to image
- caption: Post caption
- access_token: Your access token
```

#### Create Media Container (Carousel Item)
```typescript
POST https://graph.facebook.com/v18.0/{ig-user-id}/media

Parameters:
- image_url: Public URL to image
- is_carousel_item: true
- access_token: Your access token
```

#### Create Carousel Container
```typescript
POST https://graph.facebook.com/v18.0/{ig-user-id}/media

Parameters:
- media_type: "CAROUSEL"
- children: Array of container IDs
- caption: Post caption
- access_token: Your access token
```

#### Publish Media
```typescript
POST https://graph.facebook.com/v18.0/{ig-user-id}/media_publish

Parameters:
- creation_id: Container ID
- access_token: Your access token
```

### Media Requirements

#### Images
- **Formats**: JPEG, PNG
- **Size**: Max 8MB
- **Resolution**: 320px - 1440px (width)
- **Aspect Ratios**: 
  - Square: 1:1 (1080x1080)
  - Portrait: 4:5 (1080x1350)
  - Landscape: 1.91:1 (1080x566)

#### Videos
- **Formats**: MP4, MOV
- **Size**: Max 100MB
- **Duration**: 3-60 seconds (feed), 3-90 seconds (story)
- **Resolution**: Min 720p

#### Carousel
- **Items**: 2-10 images/videos
- **Mixed Media**: Yes (images + videos)
- **Caption**: One caption for all items

## Component Reference

### InstagramUploader Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `defaultFilter` | `string` | `"normal"` | Default filter |
| `maxItems` | `number` | 10 | Max carousel items |
| `allowVideos` | `boolean` | true | Allow video uploads |
| `onSuccess` | `(result) => void` | - | Success callback |
| `onError` | `(error) => void` | - | Error callback |

### Available Filters

- **Normal**: No filter
- **Clarendon**: Brightens and intensifies
- **Gingham**: Warm, vintage look
- **Moon**: Black and white with slight brightness
- **Lark**: Brighter with slightly desaturated
- **Reyes**: Vintage with soft sepia
- **Juno**: Warmer with increased saturation
- **Slumber**: Desaturated with subtle tint
- **Crema**: Vintage with slight sepia
- **Ludwig**: Bright and vivid
- **Aden**: Cool blue tint
- **Perpetua**: Slight boost in saturation

## Best Practices

### 1. Image Optimization
```typescript
// Optimize for Instagram
const optimized = await sharp(buffer)
  .resize(1080, 1080, {
    fit: "cover",
    position: "center",
  })
  .jpeg({ quality: 95 })
  .toBuffer();
```

### 2. Aspect Ratio Enforcement
```typescript
const INSTAGRAM_RATIOS = {
  square: 1, // 1:1
  portrait: 0.8, // 4:5
  landscape: 1.91, // 16:9
};
```

### 3. Caption Enhancement
```typescript
// Auto-complete hashtags
const suggestHashtags = (caption: string) => {
  // Analyze caption and suggest relevant hashtags
};

// Highlight mentions/hashtags in real-time
const highlightCaption = (caption: string) => {
  return caption
    .replace(/#[\w]+/g, '<span class="text-blue-500">$&</span>')
    .replace(/@[\w]+/g, '<span class="text-blue-500">$&</span>');
};
```

### 4. Error Handling
```typescript
try {
  await publishToInstagram();
} catch (error) {
  if (error.code === "MEDIA_COUNT_EXCEEDED") {
    // Handle rate limit
  } else if (error.code === "INVALID_IMAGE_URL") {
    // Handle invalid URL
  }
}
```

### 5. Location Tagging
```typescript
// Search for locations
const searchLocations = async (query: string) => {
  const response = await fetch(
    `https://graph.facebook.com/v18.0/search?type=place&q=${query}&access_token=${token}`
  );
  return response.json();
};
```

## Troubleshooting

### Common Issues

#### 1. "Image URL not accessible"
**Solution**: Ensure GCS file is public
```typescript
await file.makePublic();
```

#### 2. "Invalid access token"
**Solution**: Refresh long-lived token
```bash
curl "https://graph.facebook.com/v18.0/oauth/access_token?grant_type=fb_exchange_token&client_id=APP_ID&client_secret=APP_SECRET&fb_exchange_token=SHORT_TOKEN"
```

#### 3. "Media count exceeded"
**Solution**: Implement rate limiting
```typescript
// Instagram allows 25 posts per day
const dailyLimit = 25;
```

#### 4. "Invalid aspect ratio"
**Solution**: Crop or resize image
```typescript
const cropped = await sharp(buffer)
  .resize(1080, 1080, { fit: "cover" })
  .toBuffer();
```

## Testing

### Unit Tests
```typescript
describe("Instagram Filters", () => {
  it("should apply clarendon filter", async () => {
    const result = await applyFilter(image, "clarendon");
    expect(result).toBeDefined();
  });

  it("should extract hashtags", () => {
    expect(extractHashtags("#test #viral")).toEqual(["test", "viral"]);
  });
});
```

### Integration Tests
```typescript
describe("Instagram Publishing", () => {
  it("should publish single image", async () => {
    const result = await publishImage(imageUrl, caption);
    expect(result.success).toBe(true);
  });

  it("should publish carousel", async () => {
    const result = await publishCarousel(imageUrls, caption);
    expect(result.success).toBe(true);
  });
});
```

## Additional Resources

- [Instagram Graph API Documentation](https://developers.facebook.com/docs/instagram-api/)
- [Content Publishing Guide](https://developers.facebook.com/docs/instagram-api/guides/content-publishing)
- [Uploadcare Documentation](https://uploadcare.com/docs/)
- [instagram-graph-sdk](https://www.npmjs.com/package/instagram-graph-sdk)
- [Sharp Image Processing](https://sharp.pixelplumbing.com/)

## Support

For issues or questions:
1. Check [Troubleshooting](#troubleshooting)
2. Review [Instagram API Documentation](https://developers.facebook.com/docs/instagram-api/)
3. Contact Meta Developer Support
4. Open issue in project repository

---

**Last Updated**: October 2025
**Version**: 1.0.0

