# Video Story API Integration & GCP Upload

This document describes the integration of fal.ai video generation API with GCP bucket upload for the create-video-story feature.

## Overview

The create-video-story page now generates real AI videos using the fal.ai API, automatically uploads them to Google Cloud Storage (GCP), saves metadata to MongoDB, and provides download buttons for each generated video.

## Implementation Details

### 1. Server Action for Video Story Generation

**File**: `src/lib/actions/video-story-generation.ts`

#### Key Functions

##### `generateVideoStory(input: CreateVideoStoryInput)`
Main function that orchestrates the entire video story generation process:

1. **Authentication** - Verifies user with Clerk
2. **Validation** - Validates input with Zod schema
3. **Scene Generation Loop** - For each scene:
   - Calls fal.ai text-to-video API (`fal-ai/veo3/fast`)
   - Waits for video generation (8 seconds per scene)
   - Downloads generated video from fal.ai CDN
   - Uploads video to GCP bucket
   - Saves metadata to MongoDB
   - Returns GCP public URL
4. **Error Handling** - Continues even if individual scenes fail
5. **Progress Tracking** - Logs progress for each scene

#### Scene Generation Process

```typescript
// For each scene:
1. Generate video with fal.ai API
   - Prompt: Scene description
   - Duration: 8 seconds (fixed)
   - Aspect Ratio: 16:9, 9:16, or 1:1
   - Resolution: 720p or 1080p
   - Audio: Optional

2. Upload to GCP
   - Fetch video from fal.ai URL
   - Upload to user folder: videos/{userId}/{timestamp}-{title}.mp4
   - Make file public
   - Generate public URL

3. Save to MongoDB
   - Video metadata
   - Generation settings
   - Scene information
   - GCP file path
   - AI generation metadata

4. Return result
   - GCP URL for download
   - Video ID from MongoDB
   - Request ID from fal.ai
   - Status (success/error)
```

##### `regenerateScene()`
Utility function for regenerating individual failed scenes without re-running the entire story.

### 2. GCP Upload Integration

**File**: `src/lib/actions/gcp-upload.ts` (existing)

The existing `uploadGeneratedVideoToGCP()` function handles:
- Downloading video from fal.ai URL
- Uploading to GCP bucket with metadata
- Making file publicly accessible
- Saving to MongoDB with AI generation metadata
- Returning public GCP URL

### 3. UI Updates

**File**: `src/components/video-story-creator.tsx`

#### State Management
```typescript
const [generatedScenes, setGeneratedScenes] = useState<SceneGenerationResult[]>([])
const [generationComplete, setGenerationComplete] = useState(false)
```

#### User Flow

1. **User Input**
   - Video title
   - 3-20 scene prompts
   - Settings (aspect ratio, resolution, audio)

2. **Generate Button Click**
   - Shows Remotion preview immediately
   - Calls `generateVideoStory()` server action
   - Shows loading indicator

3. **During Generation**
   - Remotion preview plays (conceptual animation)
   - Progress indicator shows status
   - Each scene processes sequentially

4. **After Generation**
   - Success message displayed
   - Generated videos list appears
   - Download buttons for each scene
   - "Download All" button for bulk download

#### Generated Videos Display

Each generated scene shows:
- ✅ **Success State**
  - Green checkmark icon
  - Scene number and duration
  - Prompt text
  - "Uploaded to cloud storage" badge
  - Individual download button
  
- ❌ **Error State**
  - Red X icon
  - Error message
  - Scene still listed but no download

#### Download Functionality

**Individual Download**
```typescript
<Button onClick={() => {
  const link = document.createElement('a');
  link.href = sceneResult.gcpUrl!;
  link.download = `scene-${sceneResult.sceneNumber}.mp4`;
  link.click();
}}>
  Download
</Button>
```

**Bulk Download**
```typescript
<Button onClick={() => {
  generatedScenes
    .filter(s => s.status === 'success' && s.gcpUrl)
    .forEach((scene, index) => {
      setTimeout(() => {
        const link = document.createElement('a');
        link.href = scene.gcpUrl!;
        link.download = `${videoTitle}-scene-${scene.sceneNumber}.mp4`;
        link.click();
      }, index * 500); // Stagger downloads by 500ms
    });
}}>
  Download All Scenes
</Button>
```

## Features Implemented

### ✅ API Integration
- fal.ai text-to-video API (`fal-ai/veo3/fast`)
- Scene-by-scene video generation
- Configurable settings (aspect ratio, resolution, audio)
- Error handling for API failures
- Request tracking with fal.ai request IDs

### ✅ GCP Bucket Upload
- Automatic upload after generation
- User-specific folder structure: `videos/{userId}/`
- Public URLs for direct access
- File metadata preservation
- Timestamp-based naming for uniqueness

### ✅ MongoDB Integration
- Video metadata storage
- AI generation settings
- Scene information
- User ownership tracking
- Dashboard integration (auto-revalidation)

### ✅ Download Functionality
- Individual scene downloads
- Bulk download all scenes
- Staggered downloads to prevent browser issues
- Custom filenames with video title
- Direct GCP URL access

### ✅ User Experience
- Remotion preview (conceptual visualization)
- Real-time progress indicators
- Success/error feedback per scene
- Cloud upload confirmation
- Professional UI with shadcn/ui components

## Data Flow

```
User Input (Form)
    ↓
Validation (Zod)
    ↓
Server Action: generateVideoStory()
    ↓
For Each Scene:
    ├─ Call fal.ai API
    │   └─ Generate 8s video
    ├─ Download from fal.ai CDN
    ├─ Upload to GCP Bucket
    │   └─ Generate public URL
    ├─ Save to MongoDB
    │   └─ Video metadata
    └─ Return Scene Result
        ├─ GCP URL
        ├─ Video ID
        └─ Status
    ↓
All Scenes Complete
    ↓
Display Results
    ├─ Remotion Preview
    ├─ Generated Videos List
    └─ Download Buttons
```

## File Structure

```
src/
├── lib/
│   ├── actions/
│   │   ├── video-story-generation.ts  ✨ NEW - Main API integration
│   │   ├── gcp-upload.ts             (existing - reused)
│   │   └── action.ts                 (existing - reference)
│   └── validations.ts                (existing - schemas)
├── components/
│   ├── video-story-creator.tsx        ✨ UPDATED - API integration
│   └── video/
│       └── video-story-player.tsx     (existing - Remotion player)
└── remotion/
    └── compositions/
        └── VideoStoryComposition.tsx  (existing - preview)
```

## API Details

### fal.ai Text-to-Video API

**Endpoint**: `fal-ai/veo3/fast`

**Input Parameters**:
```typescript
{
  prompt: string;              // Scene description
  aspect_ratio: "16:9" | "9:16" | "1:1";
  duration: "8s";              // Fixed for consistency
  resolution: "720p" | "1080p";
  generate_audio: boolean;
  enhance_prompt: true;        // AI prompt enhancement
  auto_fix: true;              // Automatic fixes
}
```

**Output**:
```typescript
{
  data: {
    video: {
      url: string;             // CDN URL for download
      content_type: string;    // video/mp4
      file_name: string;
      file_size: number;
    }
  },
  requestId: string;           // Tracking ID
}
```

### GCP Storage

**Bucket Structure**:
```
{BUCKET_NAME}/
└── videos/
    └── {userId}/
        ├── .gitkeep
        ├── {timestamp}-{title}_Scene_1.mp4
        ├── {timestamp}-{title}_Scene_2.mp4
        └── {timestamp}-{title}_Scene_N.mp4
```

**File Metadata**:
- Original fal.ai URL
- User ID
- Upload timestamp
- Video title
- Generation settings
- Scene information

**Public URLs**:
```
https://storage.googleapis.com/{BUCKET_NAME}/videos/{userId}/{filename}
```

## MongoDB Schema

Generated videos are saved with the following metadata:

```typescript
{
  _id: ObjectId,
  userId: string,              // Clerk user ID
  listTitle: string,           // "Video Story: {Title}"
  listDescription: string,     // Scene count info
  title: string,               // "{Title} - Scene N"
  description: string,         // Scene prompt
  videoUrl: string,            // GCP public URL
  gcpFileName: string,         // Full GCP path
  gcpFolderPath: string,       // User folder path
  originalFileName: string,
  fileSize: number,
  contentType: string,
  position: number,
  
  // AI Generation Metadata
  aiGenerated: true,
  generationType: "text-to-video",
  generationPrompt: string,    // Original scene prompt
  generationSettings: {
    aspectRatio: string,
    resolution: string,
    duration: string,
    generateAudio: boolean,
  },
  originalVideoUrl: string,    // fal.ai URL
  requestId: string,           // fal.ai request ID
  duration: 8,
  
  createdAt: Date,
  updatedAt: Date,
}
```

## Error Handling

### Scene-Level Errors
- Individual scene failures don't stop the entire process
- Failed scenes are marked with error status
- Error messages displayed to user
- User can regenerate failed scenes (future enhancement)

### API Errors
- Invalid API key → Clear error message
- Rate limits → Retry suggestion
- Quota exceeded → Check balance message
- Network errors → Connection check prompt

### Upload Errors
- GCP upload failures logged but don't fail generation
- Videos still accessible via fal.ai URL (temporary)
- Retry mechanism can be implemented

## Performance Considerations

### Generation Time
- **Per Scene**: ~30-60 seconds (fal.ai processing)
- **3 Scenes**: ~2-3 minutes
- **10 Scenes**: ~5-10 minutes
- **20 Scenes**: ~10-20 minutes

### Optimization
- Sequential processing (to manage API rate limits)
- Progress indicators for user feedback
- Immediate Remotion preview (no waiting)
- Async upload during generation

### Browser Considerations
- Staggered downloads prevent browser blocking
- 500ms delay between bulk downloads
- Download limit handled by browser settings

## Environment Variables Required

```bash
# fal.ai API
FAL_KEY=your_fal_api_key_here

# Google Cloud Storage
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_CLOUD_BUCKET=your-bucket-name
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_xxx
CLERK_SECRET_KEY=sk_xxx

# MongoDB
MONGODB_URI=mongodb+srv://...
```

## Testing Checklist

- ✅ User authentication (Clerk)
- ✅ Form validation (Zod)
- ✅ API call to fal.ai
- ✅ Video generation (3 scenes minimum)
- ✅ GCP upload
- ✅ MongoDB save
- ✅ Download buttons
- ✅ Individual downloads
- ✅ Bulk download
- ✅ Error handling
- ✅ Progress indicators
- ✅ Remotion preview
- ✅ Dashboard integration

## Usage Example

### User Workflow

1. **Navigate to Create Video Story**
   ```
   /create-video-story
   ```

2. **Fill Form**
   - Title: "A Day in Nature"
   - Scene 1: "Sunrise over mountains with birds flying"
   - Scene 2: "A deer drinking from a crystal clear lake"
   - Scene 3: "Sunset with golden light through trees"

3. **Click Generate**
   - Remotion preview shows immediately
   - API generates 3 videos (8 seconds each)
   - Each video uploads to GCP
   - Download buttons appear

4. **Download Videos**
   - Individual: Click download on each scene
   - Bulk: Click "Download All Scenes (3 videos)"

5. **Result**
   - 3 MP4 files downloaded
   - Each 8 seconds, 1080p (or chosen resolution)
   - Stored in GCP bucket
   - Accessible from dashboard

## Future Enhancements

### Potential Improvements

1. **Scene Regeneration**
   - Retry individual failed scenes
   - Different prompts for same scene
   - A/B testing variations

2. **Video Compilation**
   - Stitch all scenes into single video
   - Add transitions between scenes
   - Export complete story as one file

3. **Progress Tracking**
   - Real-time scene generation updates
   - WebSocket for live progress
   - Queue position information

4. **Advanced Settings**
   - Custom duration per scene
   - Scene-specific aspect ratios
   - Transition effects

5. **Asset Library**
   - Save favorite scenes
   - Reuse scenes in new stories
   - Scene templates

## Troubleshooting

### Common Issues

**Issue**: "API configuration is missing"
- **Solution**: Check `FAL_KEY` environment variable

**Issue**: "Unauthorized"
- **Solution**: User not signed in, redirect to homepage

**Issue**: Scene generation fails
- **Solution**: Check API quota, rate limits, or network

**Issue**: GCP upload fails
- **Solution**: Verify GCP credentials and bucket permissions

**Issue**: Download button not working
- **Solution**: Check browser popup blocker settings

## Summary

The video story API integration provides:
- ✅ **Real AI Video Generation** using fal.ai
- ✅ **Automatic GCP Upload** for persistent storage
- ✅ **MongoDB Integration** for metadata tracking
- ✅ **Download Functionality** for all generated videos
- ✅ **Professional UX** with progress indicators and error handling
- ✅ **Remotion Preview** for immediate visual feedback

The implementation is production-ready and handles:
- Multiple scenes (3-20)
- Error recovery
- Progress tracking
- File management
- User ownership
- Cloud storage
- Direct downloads

Users can now generate complete video stories with AI and download each scene individually or all at once! 🎬✨

