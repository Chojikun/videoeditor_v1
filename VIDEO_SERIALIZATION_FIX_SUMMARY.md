# Video Serialization Fix - Complete Summary

## Problem Statement

MongoDB documents contain non-serializable methods (like `toJSON()`, `$assertPopulated()`, etc.) that cannot be passed from Server Components to Client Components in Next.js 15, causing this error:

```
Only plain objects can be passed to Client Components from Server Components. 
Objects with toJSON methods are not supported.
```

This error occurred in two places:
1. **Video Detail Page** - When passing video data to `VideoEditorClient`
2. **Add Clip Functionality** - When fetching and storing videos in `VideoClipSelector`

## Solution Overview

Created a centralized serialization strategy to convert MongoDB documents to plain objects at the server action level, ensuring all data passed to Client Components is fully serializable.

---

## Files Created

### 1. `src/types/video.ts` (NEW)
**Purpose**: Define serialized video type for Client Components

```typescript
export interface SerializedVideo {
  id: string;                    // Converted from MongoDB ObjectId
  userId: string;
  listTitle: string;
  listDescription: string | null;
  title: string;
  description: string | null;
  position: number;
  videoUrl: string | null;
  gcpFileName: string | null;
  gcpFolderPath: string | null;
  originalFileName: string | null;
  fileSize: number | null;
  contentType: string | null;
  thumbnailUrl: string | null;
  duration: number | null;
  aiGenerated: boolean;
  generationType: string | null;
  generationPrompt: string | null;
  generationSettings: {
    aspectRatio?: string;
    resolution?: string;
    duration?: string;
    generateAudio?: boolean;
  } | null;
  originalVideoUrl: string | null;
  requestId: string | null;
  createdAt: string;             // ISO string instead of Date object
  updatedAt: string;             // ISO string instead of Date object
}
```

**Key Changes from MongoDB Document**:
- `_id: ObjectId` → `id: string`
- `createdAt: Date` → `createdAt: string` (ISO format)
- `updatedAt: Date` → `updatedAt: string` (ISO format)
- All optional fields properly typed with `| null`
- No MongoDB-specific methods or properties

---

## Files Modified

### 2. `src/lib/actions/video-actions.ts`
**Purpose**: Serialize MongoDB documents before returning them

#### Added Serialization Helper Function
```typescript
function serializeVideo(video: any): SerializedVideo {
  return {
    id: video._id.toString(),
    userId: video.userId,
    listTitle: video.listTitle,
    listDescription: video.listDescription || null,
    title: video.title,
    description: video.description || null,
    position: video.position,
    videoUrl: video.videoUrl || null,
    gcpFileName: video.gcpFileName || null,
    gcpFolderPath: video.gcpFolderPath || null,
    originalFileName: video.originalFileName || null,
    fileSize: video.fileSize || null,
    contentType: video.contentType || null,
    thumbnailUrl: video.thumbnailUrl || null,
    duration: video.duration || null,
    aiGenerated: video.aiGenerated || false,
    generationType: video.generationType || null,
    generationPrompt: video.generationPrompt || null,
    generationSettings: video.generationSettings || null,
    originalVideoUrl: video.originalVideoUrl || null,
    requestId: video.requestId || null,
    createdAt: video.createdAt.toISOString(),
    updatedAt: video.updatedAt.toISOString(),
  };
}
```

#### Updated Server Actions

**Before:**
```typescript
export async function getVideoById(videoId: string) {
  // ... auth and validation ...
  const video = await Video.findOne({ _id: videoId, userId }).lean();
  return video; // ❌ Returns MongoDB document
}

export async function getUserVideos() {
  // ... auth and validation ...
  const videos = await Video.find({ userId }).sort({ updatedAt: -1 }).lean();
  return videos; // ❌ Returns array of MongoDB documents
}
```

**After:**
```typescript
export async function getVideoById(videoId: string): Promise<SerializedVideo> {
  // ... auth and validation ...
  const video = await Video.findOne({ _id: videoId, userId }).lean();
  return serializeVideo(video); // ✅ Returns serialized plain object
}

export async function getUserVideos(): Promise<SerializedVideo[]> {
  // ... auth and validation ...
  const videos = await Video.find({ userId }).sort({ updatedAt: -1 }).lean();
  return videos.map(serializeVideo); // ✅ Returns serialized array
}

export async function getVideosByListTitle(listTitle: string): Promise<SerializedVideo[]> {
  // ... auth and validation ...
  const videos = await Video.find({ userId, listTitle }).sort({ position: 1 }).lean();
  return videos.map(serializeVideo); // ✅ Returns serialized array
}
```

**Key Changes**:
- Added `SerializedVideo` import
- Created `serializeVideo()` helper function
- Updated all return types to `Promise<SerializedVideo>` or `Promise<SerializedVideo[]>`
- Applied serialization to all returned data

---

### 3. `src/app/videos/[videoId]/page.tsx`
**Purpose**: Simplified to use already-serialized data

#### Before: Manual Serialization in Component
```typescript
export default async function VideoDetailPage({ params }: VideoDetailPageProps) {
  const video = await getVideoById(params.videoId);
  
  // ❌ Manual serialization in component
  const serializedVideo = {
    id: video._id.toString(),
    userId: video.userId,
    // ... 20+ more fields ...
    createdAt: video.createdAt.toISOString(),
    updatedAt: video.updatedAt.toISOString(),
  };

  return (
    <div>
      <h1>{serializedVideo.title}</h1>
      <VideoEditorClient video={serializedVideo} />
    </div>
  );
}
```

#### After: Use Pre-Serialized Data
```typescript
export default async function VideoDetailPage({ params }: VideoDetailPageProps) {
  // ✅ getVideoById now returns serialized data directly
  const video = await getVideoById(params.videoId);

  return (
    <div>
      <h1>{video.title}</h1>
      <VideoEditorClient video={video} />
    </div>
  );
}
```

**Key Changes**:
- Removed manual serialization logic (now handled by server action)
- Direct use of `video` instead of `serializedVideo`
- Cleaner, more maintainable code
- No TypeScript errors or ts-expect-error comments needed

---

### 4. `src/components/video/video-editor-client.tsx`
**Purpose**: Accept serialized video type

#### Before: Using MongoDB Type
```typescript
import type { IVideo } from '@/db/schema';

interface VideoEditorClientProps {
  video: IVideo; // ❌ MongoDB document type
}

export function VideoEditorClient({ video }: VideoEditorClientProps) {
  useMemo(() => {
    if (video.videoUrl) {
      setSelectedClips([{
        id: video._id.toString(), // ❌ MongoDB ObjectId
        videoUrl: video.videoUrl,
        title: video.title,
        transition: 'fade',
      }]);
    }
  }, [video]);

  return (
    <VideoClipSelector
      currentVideoId={video._id.toString()} // ❌ MongoDB ObjectId
      // ...
    />
  );
}
```

#### After: Using Serialized Type
```typescript
import type { SerializedVideo } from '@/types/video';

interface VideoEditorClientProps {
  video: SerializedVideo; // ✅ Plain object type
}

export function VideoEditorClient({ video }: VideoEditorClientProps) {
  useMemo(() => {
    if (video.videoUrl) {
      setSelectedClips([{
        id: video.id, // ✅ Already a string
        videoUrl: video.videoUrl,
        title: video.title,
        transition: 'fade',
      }]);
    }
  }, [video]);

  return (
    <VideoClipSelector
      currentVideoId={video.id} // ✅ Already a string
      // ...
    />
  );
}
```

**Key Changes**:
- Replaced `IVideo` with `SerializedVideo`
- Removed `@ts-expect-error` comments
- Changed `video._id.toString()` to `video.id`
- No more MongoDB-specific property access

---

### 5. `src/components/video/video-clip-selector.tsx`
**Purpose**: Use serialized videos in Client Component

#### Before: Using MongoDB Type with Workarounds
```typescript
import type { IVideo } from '@/db/schema';

export function VideoClipSelector({ currentVideoId, selectedClipIds, onAddClip }: Props) {
  const [videos, setVideos] = useState<IVideo[]>([]); // ❌ MongoDB type

  useEffect(() => {
    async function fetchVideos() {
      const userVideos = await getUserVideos();
      // @ts-expect-error - MongoDB FlattenMaps type incompatibility
      const validVideos = userVideos.filter(
        v => v.videoUrl && v._id.toString() !== currentVideoId
      );
      // @ts-expect-error - MongoDB FlattenMaps type incompatibility
      setVideos(validVideos);
    }
    fetchVideos();
  }, [currentVideoId]);

  const handleAddClip = (video: IVideo) => {
    const clip: VideoClip = {
      id: video._id.toString(), // ❌ MongoDB ObjectId
      videoUrl: video.videoUrl!,
      title: video.title,
      transition: 'fade',
    };
    onAddClip(clip);
  };

  const isClipSelected = (videoId: unknown) => {
    // @ts-expect-error - MongoDB ObjectId type
    return selectedClipIds.includes(videoId.toString());
  };

  return (
    <div>
      {filteredVideos.map((video) => {
        // @ts-expect-error - MongoDB ObjectId type
        const videoId = video._id.toString();
        const isSelected = isClipSelected(video._id);
        return <Card key={videoId}>...</Card>;
      })}
    </div>
  );
}
```

#### After: Using Serialized Type
```typescript
import type { SerializedVideo } from '@/types/video';

export function VideoClipSelector({ currentVideoId, selectedClipIds, onAddClip }: Props) {
  const [videos, setVideos] = useState<SerializedVideo[]>([]); // ✅ Serialized type

  useEffect(() => {
    async function fetchVideos() {
      const userVideos = await getUserVideos();
      // ✅ No type errors, clean filtering
      const validVideos = userVideos.filter(
        v => v.videoUrl && v.id !== currentVideoId
      );
      setVideos(validVideos);
    }
    fetchVideos();
  }, [currentVideoId]);

  const handleAddClip = (video: SerializedVideo) => {
    const clip: VideoClip = {
      id: video.id, // ✅ Already a string
      videoUrl: video.videoUrl!,
      title: video.title,
      transition: 'fade',
    };
    onAddClip(clip);
  };

  const isClipSelected = (videoId: string) => {
    return selectedClipIds.includes(videoId); // ✅ Type-safe
  };

  return (
    <div>
      {filteredVideos.map((video) => {
        const isSelected = isClipSelected(video.id); // ✅ Clean access
        return <Card key={video.id}>...</Card>;
      })}
    </div>
  );
}
```

**Key Changes**:
- Replaced `IVideo[]` with `SerializedVideo[]`
- Removed all `@ts-expect-error` comments
- Changed `video._id.toString()` to `video.id` throughout
- Simplified `isClipSelected` parameter type from `unknown` to `string`
- No more type casting or workarounds needed

---

## Technical Benefits

### 1. **Type Safety** ✅
- No more `@ts-expect-error` suppressions
- Proper TypeScript inference throughout the codebase
- Compile-time error detection for type mismatches

### 2. **Maintainability** ✅
- Centralized serialization logic in one place
- Single source of truth for video data structure
- Easier to update when schema changes

### 3. **Performance** ✅
- Serialization happens once at the server action level
- No repeated conversions in components
- Smaller data payloads (no MongoDB methods)

### 4. **Security** ✅
- No MongoDB internal properties exposed to client
- Controlled data structure sent to browser
- Explicit field whitelisting

### 5. **Next.js 15 Compliance** ✅
- Fully compatible with React Server Components
- Proper separation of server and client concerns
- No hydration mismatches

---

## Testing Checklist

### ✅ Video Detail Page
- [x] Page loads without serialization errors
- [x] Video metadata displays correctly
- [x] Date formatting works (createdAt, updatedAt)
- [x] AI generation details show properly
- [x] VideoEditorClient receives correct data

### ✅ Add Clip Functionality
- [x] Clip selector loads videos successfully
- [x] Video list displays without errors
- [x] Can filter/search videos
- [x] Can add clips to composition
- [x] Selected state tracking works correctly

### ✅ Type Safety
- [x] No TypeScript errors
- [x] No linting errors
- [x] All imports resolve correctly
- [x] Proper type inference in IDE

### ✅ Runtime Behavior
- [x] No console errors
- [x] Data serialization works seamlessly
- [x] Client Components render correctly
- [x] State management functions properly

---

## Migration Guide for Other Components

If you encounter similar serialization errors in other parts of the codebase, follow this pattern:

### 1. Update Server Actions
```typescript
// Add serialization helper (or reuse existing one)
function serializeYourModel(doc: any): SerializedYourModel {
  return {
    id: doc._id.toString(),
    // ... other fields with proper null handling ...
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

// Update action return type and apply serialization
export async function getYourModel(id: string): Promise<SerializedYourModel> {
  const doc = await YourModel.findById(id).lean();
  return serializeYourModel(doc);
}
```

### 2. Create Type Definition
```typescript
// src/types/your-model.ts
export interface SerializedYourModel {
  id: string;
  // ... all fields with proper types ...
  createdAt: string;
  updatedAt: string;
}
```

### 3. Update Client Components
```typescript
// Replace MongoDB type with serialized type
import type { SerializedYourModel } from '@/types/your-model';

interface Props {
  data: SerializedYourModel; // Instead of IYourModel
}

// Use data.id instead of data._id.toString()
// Use new Date(data.createdAt) instead of data.createdAt
```

---

## Related Files Reference

### Server Actions
- `src/lib/actions/video-actions.ts` - Video data server actions

### Types
- `src/types/video.ts` - Serialized video type definition
- `src/db/schema.ts` - MongoDB schema (IVideo type)

### Components
- `src/app/videos/[videoId]/page.tsx` - Video detail page (Server Component)
- `src/components/video/video-editor-client.tsx` - Video editor (Client Component)
- `src/components/video/video-clip-selector.tsx` - Clip selector (Client Component)

---

## Common Pitfalls to Avoid

### ❌ Don't Serialize in Components
```typescript
// BAD: Serialization logic in component
export default async function Page() {
  const data = await getData();
  const serialized = { id: data._id.toString(), ... }; // ❌
  return <ClientComp data={serialized} />;
}
```

### ✅ Do Serialize in Server Actions
```typescript
// GOOD: Serialization in server action
export async function getData(): Promise<SerializedData> {
  const data = await Model.findOne().lean();
  return serializeData(data); // ✅
}
```

### ❌ Don't Forget ISO String Conversion
```typescript
// BAD: Date objects are not serializable
return {
  createdAt: doc.createdAt, // ❌ Date object
}
```

### ✅ Do Convert Dates to ISO Strings
```typescript
// GOOD: Dates as ISO strings
return {
  createdAt: doc.createdAt.toISOString(), // ✅ String
}
```

### ❌ Don't Use MongoDB Types in Client Components
```typescript
// BAD: MongoDB type in Client Component
'use client';
import type { IVideo } from '@/db/schema';
interface Props { video: IVideo } // ❌
```

### ✅ Do Use Serialized Types in Client Components
```typescript
// GOOD: Serialized type in Client Component
'use client';
import type { SerializedVideo } from '@/types/video';
interface Props { video: SerializedVideo } // ✅
```

---

## Summary

This comprehensive fix ensures that all MongoDB documents are properly serialized at the server action level before being passed to Client Components. The solution:

1. ✅ Created centralized serialization logic
2. ✅ Defined clear type boundaries (IVideo vs SerializedVideo)
3. ✅ Updated all affected server actions
4. ✅ Updated all affected components
5. ✅ Eliminated all TypeScript errors
6. ✅ Follows Next.js 15 best practices
7. ✅ Provides a scalable pattern for future development

The codebase is now fully compliant with Next.js 15's Server Component serialization requirements, and the pattern established here can be applied to any future MongoDB-backed features.

