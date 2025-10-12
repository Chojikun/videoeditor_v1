# Next.js Google Cloud Storage Integration Guide

## Overview
This guide provides comprehensive instructions for integrating Google Cloud Storage (GCP) with Next.js for video file upload and display functionality in the video editor application.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [GCP Setup](#gcp-setup)
3. [Next.js Configuration](#nextjs-configuration)
4. [Implementation Guide](#implementation-guide)
5. [Security Best Practices](#security-best-practices)
6. [Performance Optimization](#performance-optimization)
7. [Testing](#testing)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software
- Node.js 18+ 
- Next.js 15+
- Google Cloud Platform account
- Git

### Required Dependencies
```bash
npm install @google-cloud/storage
npm install formidable
npm install @types/formidable
npm install zod
```

## GCP Setup

### 1. Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Note your Project ID

### 2. Enable Cloud Storage API
1. Navigate to "APIs & Services" > "Library"
2. Search for "Cloud Storage API"
3. Click "Enable"

### 3. Create Storage Bucket
1. Go to "Cloud Storage" > "Buckets"
2. Click "Create Bucket"
3. Configure bucket settings:
   - **Name**: `your-video-editor-bucket` (must be globally unique)
   - **Location**: Choose region closest to your users
   - **Storage Class**: Standard
   - **Access Control**: Fine-grained
   - **Protection Tools**: Enable as needed

### 4. Create Service Account
1. Go to "IAM & Admin" > "Service Accounts"
2. Click "Create Service Account"
3. Fill in details:
   - **Name**: `video-editor-service`
   - **Description**: `Service account for video editor app`
4. Grant roles:
   - `Storage Object Admin` (for upload/delete)
   - `Storage Object Viewer` (for read access)
5. Click "Done"

### 5. Generate Service Account Key
1. Click on the created service account
2. Go to "Keys" tab
3. Click "Add Key" > "Create New Key"
4. Choose "JSON" format
5. Download the key file (keep it secure!)

## Next.js Configuration

### 1. Environment Variables
Create `.env.local` file in your project root:

```env
# GCP Configuration
GCP_PROJECT_ID=your-project-id
GCP_BUCKET_NAME=your-video-editor-bucket
GCP_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
GCP_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
GCP_STORAGE_BASE_URL=https://storage.googleapis.com

# Existing Clerk configuration
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
```

### 2. Environment Validation
Create `src/lib/env-validation.ts`:

```typescript
import { z } from "zod"

export const gcpEnvSchema = z.object({
  GCP_PROJECT_ID: z.string().min(1, "GCP Project ID is required"),
  GCP_BUCKET_NAME: z.string().min(1, "GCP Bucket name is required"),
  GCP_CLIENT_EMAIL: z.string().email("Valid GCP client email is required"),
  GCP_PRIVATE_KEY: z.string().min(1, "GCP private key is required"),
})

export function validateGCPEnv() {
  try {
    return gcpEnvSchema.parse(process.env)
  } catch (error) {
    console.error("GCP environment validation failed:", error)
    throw new Error("Invalid GCP configuration")
  }
}
```

## Implementation Guide

### 1. Database Schema Updates

Update your database schema to include GCP-specific fields:

```typescript
// src/db/schema.ts
export const videosTable = pgTable("videos", {
  id: serial("id").primaryKey(),
  videoListId: integer("video_list_id").references(() => videoListsTable.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  videoUrl: varchar("video_url", { length: 500 }), // GCP public URL
  gcpFileName: varchar("gcp_file_name", { length: 500 }), // GCP storage path
  thumbnailUrl: varchar("thumbnail_url", { length: 500 }),
  duration: integer("duration"), // in seconds
  fileSize: bigint("file_size", { mode: "number" }), // in bytes
  contentType: varchar("content_type", { length: 100 }), // video/mp4, etc.
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})
```

### 2. Server Actions for Upload

Create `src/lib/actions/gcp-upload.ts`:

```typescript
"use server"

import { auth } from "@clerk/nextjs/server"
import { Storage } from '@google-cloud/storage'
import { revalidatePath } from "next/navigation"
import { z } from "zod"
import { validateGCPEnv } from "@/lib/env-validation"

const videoUploadSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => file.size <= 100 * 1024 * 1024, "File size must be less than 100MB")
    .refine(
      (file) => ["video/mp4", "video/webm", "video/quicktime"].includes(file.type),
      "File must be a video (MP4, WebM, or MOV)"
    ),
  title: z.string().min(1, "Title is required").max(255, "Title too long"),
  description: z.string().max(1000, "Description too long").optional(),
  videoListId: z.number().positive("Invalid video list ID"),
})

export async function uploadVideoToGCP(formData: FormData) {
  // 1. Authenticate user
  const { userId } = await auth()
  if (!userId) {
    throw new Error("Unauthorized")
  }

  // 2. Validate environment
  const config = validateGCPEnv()

  // 3. Parse and validate form data
  const file = formData.get('video') as File
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const videoListId = parseInt(formData.get('videoListId') as string)

  const validatedData = videoUploadSchema.parse({
    file,
    title,
    description,
    videoListId,
  })

  // 4. Initialize GCP Storage
  const storage = new Storage({
    projectId: config.GCP_PROJECT_ID,
    credentials: {
      client_email: config.GCP_CLIENT_EMAIL,
      private_key: config.GCP_PRIVATE_KEY.replace(/\\n/g, '\n'),
    },
  })

  const bucket = storage.bucket(config.GCP_BUCKET_NAME)

  try {
    // 5. Generate unique filename
    const timestamp = Date.now()
    const sanitizedTitle = validatedData.title.replace(/[^a-zA-Z0-9]/g, '_')
    const fileName = `videos/${userId}/${timestamp}-${sanitizedTitle}.${file.name.split('.').pop()}`
    
    // 6. Upload to GCP
    const fileBuffer = Buffer.from(await file.arrayBuffer())
    const fileUpload = bucket.file(fileName)
    
    await fileUpload.save(fileBuffer, {
      metadata: {
        contentType: file.type,
        metadata: {
          originalName: file.name,
          uploadedBy: userId,
          uploadedAt: new Date().toISOString(),
          title: validatedData.title,
        },
      },
    })

    // 7. Make file publicly accessible
    await fileUpload.makePublic()

    // 8. Generate public URL
    const publicUrl = `https://storage.googleapis.com/${config.GCP_BUCKET_NAME}/${fileName}`

    // 9. Save to database
    const { saveVideoToDatabase } = await import('./gcp-videos')
    await saveVideoToDatabase({
      videoListId: validatedData.videoListId,
      title: validatedData.title,
      description: validatedData.description,
      videoUrl: publicUrl,
      gcpFileName: fileName,
      fileSize: file.size,
      contentType: file.type,
    })

    // 10. Revalidate paths
    revalidatePath("/dashboard")
    revalidatePath(`/lists/${validatedData.videoListId}`)

    return {
      success: true,
      videoUrl: publicUrl,
      fileName: fileName,
      fileSize: file.size,
      contentType: file.type,
    }
  } catch (error) {
    console.error('GCP upload failed:', error)
    throw new Error("Failed to upload video to GCP")
  }
}
```

### 3. Video Management Server Actions

Create `src/lib/actions/gcp-videos.ts`:

```typescript
"use server"

import { auth } from "@clerk/nextjs/server"
import { db } from "@/db"
import { videosTable, videoListsTable } from "@/db/schema"
import { eq, and } from "drizzle-orm"
import { revalidatePath } from "next/navigation"
import { Storage } from '@google-cloud/storage'
import { validateGCPEnv } from "@/lib/env-validation"

export async function saveVideoToDatabase(videoData: {
  videoListId: number
  title: string
  description?: string
  videoUrl: string
  gcpFileName: string
  fileSize: number
  contentType: string
  duration?: number
}) {
  const { userId } = await auth()
  if (!userId) {
    throw new Error("Unauthorized")
  }

  // Verify video list ownership
  const videoList = await db
    .select({ id: videoListsTable.id })
    .from(videoListsTable)
    .where(
      and(
        eq(videoListsTable.id, videoData.videoListId),
        eq(videoListsTable.userId, userId)
      )
    )

  if (videoList.length === 0) {
    throw new Error("Video list not found or access denied")
  }

  const [newVideo] = await db
    .insert(videosTable)
    .values({
      videoListId: videoData.videoListId,
      title: videoData.title,
      description: videoData.description,
      videoUrl: videoData.videoUrl,
      gcpFileName: videoData.gcpFileName,
      fileSize: videoData.fileSize,
      contentType: videoData.contentType,
      duration: videoData.duration,
    })
    .returning()

  revalidatePath("/dashboard")
  revalidatePath(`/lists/${videoData.videoListId}`)

  return { success: true, data: newVideo }
}

export async function deleteVideoFromGCP(videoId: number) {
  const { userId } = await auth()
  if (!userId) {
    throw new Error("Unauthorized")
  }

  // Get video details
  const video = await db
    .select({
      id: videosTable.id,
      gcpFileName: videosTable.gcpFileName,
      videoListId: videosTable.videoListId,
    })
    .from(videosTable)
    .innerJoin(
      videoListsTable,
      and(
        eq(videosTable.videoListId, videoListsTable.id),
        eq(videoListsTable.userId, userId)
      )
    )
    .where(eq(videosTable.id, videoId))

  if (video.length === 0) {
    throw new Error("Video not found or access denied")
  }

  // Delete from GCP
  const config = validateGCPEnv()
  const storage = new Storage({
    projectId: config.GCP_PROJECT_ID,
    credentials: {
      client_email: config.GCP_CLIENT_EMAIL,
      private_key: config.GCP_PRIVATE_KEY.replace(/\\n/g, '\n'),
    },
  })

  const bucket = storage.bucket(config.GCP_BUCKET_NAME)
  await bucket.file(video[0].gcpFileName).delete()

  // Delete from database
  await db.delete(videosTable).where(eq(videosTable.id, videoId))

  revalidatePath("/dashboard")
  revalidatePath(`/lists/${video[0].videoListId}`)

  return { success: true }
}
```

### 4. API Route for Video Serving

Create `src/app/api/videos/[videoId]/route.ts`:

```typescript
import { auth } from "@clerk/nextjs/server"
import { Storage } from '@google-cloud/storage'
import { NextRequest, NextResponse } from "next/server"
import { validateGCPEnv } from "@/lib/env-validation"

export async function GET(
  request: NextRequest,
  { params }: { params: { videoId: string } }
) {
  // 1. Authenticate user
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    // 2. Initialize GCP Storage
    const config = validateGCPEnv()
    const storage = new Storage({
      projectId: config.GCP_PROJECT_ID,
      credentials: {
        client_email: config.GCP_CLIENT_EMAIL,
        private_key: config.GCP_PRIVATE_KEY.replace(/\\n/g, '\n'),
      },
    })

    const bucket = storage.bucket(config.GCP_BUCKET_NAME)
    const fileName = `videos/${userId}/${params.videoId}`

    // 3. Check if file exists and user has access
    const [exists] = await bucket.file(fileName).exists()
    if (!exists) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 })
    }

    // 4. Generate signed URL for secure access
    const [signedUrl] = await bucket.file(fileName).getSignedUrl({
      action: 'read',
      expires: Date.now() + 3600 * 1000, // 1 hour
    })

    return NextResponse.json({ videoUrl: signedUrl })
  } catch (error) {
    console.error('Error fetching video:', error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
```

### 5. Client Components

#### Upload Form Component

Create `src/components/forms/gcp-video-upload-form.tsx`:

```typescript
"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { uploadVideoToGCP } from "@/lib/actions/gcp-upload"
import { useUserVideoLists } from "@/hooks/use-user-video-lists"

export function GCPVideoUploadForm() {
  const [isPending, startTransition] = useTransition()
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadStatus, setUploadStatus] = useState<string>("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  
  const { data: videoLists, isLoading } = useUserVideoLists()

  function handleSubmit(formData: FormData) {
    setUploadStatus("Uploading...")
    setUploadProgress(0)

    startTransition(async () => {
      try {
        const result = await uploadVideoToGCP(formData)
        
        if (result.success) {
          setUploadStatus(`Upload successful! Video URL: ${result.videoUrl}`)
          setUploadProgress(100)
          setSelectedFile(null)
          // Reset form
          const form = document.getElementById('upload-form') as HTMLFormElement
          form?.reset()
        }
      } catch (error) {
        setUploadStatus(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
        setUploadProgress(0)
      }
    })
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setUploadStatus("")
    }
  }

  if (isLoading) {
    return <div>Loading video lists...</div>
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Upload Video to GCP</CardTitle>
      </CardHeader>
      <CardContent>
        <form id="upload-form" action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="video">Video File</Label>
            <Input
              id="video"
              name="video"
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              required
              disabled={isPending}
            />
            {selectedFile && (
              <p className="text-sm text-muted-foreground">
                Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="Video title"
              required
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Video description (optional)"
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="videoListId">Video List</Label>
            <Select name="videoListId" required disabled={isPending}>
              <SelectTrigger>
                <SelectValue placeholder="Select a video list" />
              </SelectTrigger>
              <SelectContent>
                {videoLists?.map((list) => (
                  <SelectItem key={list.id} value={list.id.toString()}>
                    {list.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {uploadProgress > 0 && (
            <div className="space-y-2">
              <Progress value={uploadProgress} className="w-full" />
              <p className="text-sm text-muted-foreground">
                {uploadProgress}% uploaded
              </p>
            </div>
          )}
          
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? "Uploading..." : "Upload Video"}
          </Button>
          
          {uploadStatus && (
            <p className="text-sm text-muted-foreground">
              {uploadStatus}
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
```

#### Video Player Component

Create `src/components/gcp-video-player.tsx`:

```typescript
"use client"

import { useState, useEffect } from "react"
import { Video } from "next-video"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface GCPVideoPlayerProps {
  videoId: string
  title?: string
  width?: number
  height?: number
}

export function GCPVideoPlayer({ 
  videoId, 
  title = "Video Player",
  width = 800,
  height = 450 
}: GCPVideoPlayerProps) {
  const [videoUrl, setVideoUrl] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>("")

  useEffect(() => {
    const fetchVideoUrl = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/videos/${videoId}`)
        
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || "Failed to fetch video")
        }
        
        const data = await response.json()
        setVideoUrl(data.videoUrl)
      } catch (error) {
        setError(error instanceof Error ? error.message : "Unknown error")
      } finally {
        setLoading(false)
      }
    }

    fetchVideoUrl()
  }, [videoId])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Progress value={undefined} className="w-full" />
            <p className="text-sm text-muted-foreground">Loading video...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertDescription>
              Error loading video: {error}
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => window.location.reload()}
                className="ml-2"
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Video
          src={videoUrl}
          width={width}
          height={height}
          controls
          className="w-full"
        />
      </CardContent>
    </Card>
  )
}
```

## Security Best Practices

### 1. Environment Variable Security
- Never commit `.env.local` to version control
- Use different service accounts for development and production
- Rotate service account keys regularly
- Use least privilege principle for service account roles

### 2. File Upload Security
- Validate file types and sizes
- Scan uploaded files for malware (consider Cloud Security Scanner)
- Implement rate limiting for uploads
- Use signed URLs for secure access

### 3. Access Control
- Always verify user ownership before operations
- Use signed URLs instead of public URLs
- Implement proper CORS policies
- Log all access attempts

## Performance Optimization

### 1. Chunked Upload for Large Files
For files larger than 100MB, implement chunked upload:

```typescript
// src/lib/utils/gcp-chunked-upload.ts
import { Storage } from '@google-cloud/storage'

export async function uploadLargeVideo(
  file: File,
  bucketName: string,
  fileName: string,
  onProgress?: (progress: number) => void
) {
  const storage = new Storage({
    projectId: process.env.GCP_PROJECT_ID!,
    credentials: {
      client_email: process.env.GCP_CLIENT_EMAIL!,
      private_key: process.env.GCP_PRIVATE_KEY!.replace(/\\n/g, '\n'),
    },
  })

  const bucket = storage.bucket(bucketName)
  const fileUpload = bucket.file(fileName)

  const stream = fileUpload.createWriteStream({
    metadata: {
      contentType: file.type,
    },
    resumable: true,
  })

  return new Promise((resolve, reject) => {
    let uploadedBytes = 0
    const totalBytes = file.size

    stream.on('error', reject)
    stream.on('finish', () => {
      resolve(`https://storage.googleapis.com/${bucketName}/${fileName}`)
    })

    // Progress tracking
    const progressInterval = setInterval(() => {
      if (onProgress) {
        onProgress(Math.round((uploadedBytes / totalBytes) * 100))
      }
    }, 100)

    // Read file in chunks
    const reader = file.stream().getReader()
    const pump = async () => {
      const { done, value } = await reader.read()
      if (done) {
        stream.end()
        clearInterval(progressInterval)
        return
      }
      uploadedBytes += value.length
      stream.write(value)
      pump()
    }
    pump()
  })
}
```

### 2. CDN Integration
Consider using Google Cloud CDN for better performance:

1. Enable Cloud CDN in your GCP project
2. Configure your bucket for CDN
3. Update your video URLs to use CDN endpoints

### 3. Video Optimization
- Compress videos before upload
- Generate multiple quality versions
- Use adaptive streaming for large videos

## Testing

### 1. Unit Tests
Create `src/__tests__/gcp-integration.test.ts`:

```typescript
import { uploadVideoToGCP } from "@/lib/actions/gcp-upload"

// Mock GCP Storage
jest.mock('@google-cloud/storage', () => ({
  Storage: jest.fn().mockImplementation(() => ({
    bucket: jest.fn().mockReturnValue({
      file: jest.fn().mockReturnValue({
        save: jest.fn().mockResolvedValue(undefined),
        makePublic: jest.fn().mockResolvedValue(undefined),
      }),
    }),
  })),
}))

describe('GCP Video Upload', () => {
  it('should upload video successfully', async () => {
    const formData = new FormData()
    const mockFile = new File(['video content'], 'test.mp4', { type: 'video/mp4' })
    formData.append('video', mockFile)
    formData.append('title', 'Test Video')
    formData.append('videoListId', '1')

    const result = await uploadVideoToGCP(formData)
    
    expect(result.success).toBe(true)
    expect(result.videoUrl).toContain('storage.googleapis.com')
  })
})
```

### 2. Integration Tests
Test the complete flow from upload to display:

```typescript
// src/__tests__/gcp-integration-flow.test.ts
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { GCPVideoUploadForm } from '@/components/forms/gcp-video-upload-form'

describe('GCP Integration Flow', () => {
  it('should complete upload and display flow', async () => {
    render(<GCPVideoUploadForm />)
    
    // Test file selection
    const fileInput = screen.getByLabelText(/video file/i)
    const file = new File(['video content'], 'test.mp4', { type: 'video/mp4' })
    fireEvent.change(fileInput, { target: { files: [file] } })
    
    // Test form submission
    const submitButton = screen.getByRole('button', { name: /upload video/i })
    fireEvent.click(submitButton)
    
    // Wait for upload completion
    await waitFor(() => {
      expect(screen.getByText(/upload successful/i)).toBeInTheDocument()
    })
  })
})
```

## Troubleshooting

### Common Issues

#### 1. Authentication Errors
**Error**: `The caller does not have permission`
**Solution**: 
- Verify service account has correct roles
- Check environment variables are correct
- Ensure private key is properly formatted

#### 2. Upload Failures
**Error**: `Failed to upload video to GCP`
**Solution**:
- Check bucket permissions
- Verify file size limits
- Ensure network connectivity

#### 3. Video Display Issues
**Error**: `Video not found`
**Solution**:
- Verify video exists in bucket
- Check user ownership
- Ensure signed URL generation

### Debug Steps

1. **Check Environment Variables**:
   ```bash
   node -e "console.log(process.env.GCP_PROJECT_ID)"
   ```

2. **Test GCP Connection**:
   ```typescript
   import { Storage } from '@google-cloud/storage'
   
   const storage = new Storage({
     projectId: process.env.GCP_PROJECT_ID,
     credentials: {
       client_email: process.env.GCP_CLIENT_EMAIL,
       private_key: process.env.GCP_PRIVATE_KEY.replace(/\\n/g, '\n'),
     },
   })
   
   // Test bucket access
   const bucket = storage.bucket(process.env.GCP_BUCKET_NAME!)
   const [files] = await bucket.getFiles({ maxResults: 1 })
   console.log('GCP connection successful')
   ```

3. **Check Logs**:
   - Monitor GCP Console for errors
   - Check Next.js server logs
   - Verify network requests in browser dev tools

### Performance Monitoring

1. **Set up monitoring**:
   - Use Google Cloud Monitoring
   - Track upload success rates
   - Monitor storage usage

2. **Cost optimization**:
   - Set up storage lifecycle policies
   - Monitor bandwidth usage
   - Use appropriate storage classes

## Conclusion

This guide provides a comprehensive approach to integrating Google Cloud Storage with Next.js for video file handling. The implementation follows security best practices, includes proper error handling, and provides a scalable solution for video upload and display functionality.

Remember to:
- Keep your service account credentials secure
- Monitor your GCP usage and costs
- Test thoroughly in development before deploying
- Implement proper error handling and user feedback
- Consider performance optimization for large files

For additional support, refer to the [Google Cloud Storage documentation](https://cloud.google.com/storage/docs) and [Next.js documentation](https://nextjs.org/docs).
