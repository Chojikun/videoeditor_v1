# Generated Image Functions - Complete Implementation

## Overview

Implementasi lengkap fungsi GeneratedImage untuk mengelola AI-generated images dari text-to-image generation, termasuk penyimpanan metadata, file management, dan operasi CRUD.

## Database Schema

### Generated Image Model

```typescript
interface IGeneratedImage {
	userId: string; // User yang generate image
	prompt: string; // Text prompt yang digunakan
	imageUrl: string; // URL image hasil generate
	gcpFileName?: string; // Filename di Google Cloud Storage
	gcpFolderPath?: string; // Folder path di GCS
	originalFileName: string; // Nama file asli
	fileSize: number; // Ukuran file dalam bytes
	contentType: string; // MIME type (image/jpeg, etc)
	width: number; // Lebar image
	height: number; // Tinggi image
	imageSize?: string; // Format size (square_hd, portrait, etc)
	numInferenceSteps?: number; // AI inference steps
	guidanceScale?: number; // AI guidance scale
	seed?: number; // Random seed untuk reproduksi
	outputFormat?: string; // Format output (webp, jpeg, png)
	requestId?: string; // FAL.ai request ID
	hasNsfwConcepts?: boolean; // NSFW content detection
	inferenceTime?: number; // Generation time
	createdAt: Date; // Timestamp created
	updatedAt: Date; // Timestamp updated
}
```

### Database Indexes

- ✅ `userId + createdAt` - Fast user queries
- ✅ `prompt` text index - Search functionality
- ✅ `hasNsfwConcepts` - Content filtering
- ✅ `imageSize` - Size-based queries

## Core Functions

### 1. Generate Text-to-Image

```typescript
generateTextToImage(input: GenerateImageInput): Promise<TextToImageResult>
```

#### Features:

- ✅ **AI Generation**: Uses FAL.ai FLUX.1 [dev] model
- ✅ **Cloud Storage**: Auto-upload to Google Cloud Storage
- ✅ **Metadata Storage**: Save details to MongoDB
- ✅ **User Folders**: Organized by userId in GCS
- ✅ **Public URLs**: Generate accessible image URLs
- ✅ **Validation**: Zod schema validation for inputs

#### Process Flow:

1. **Authentication** → Verify user logged in
2. **Input Validation** → Zod schema validation
3. **AI Generation** → FAL.ai API call with parameters
4. **Download Image** → Fetch generated image
5. **GCP Upload** → Store in user folder
6. **MongoDB Save** → Store metadata
7. **Return Results** → URLs and image details

### 2. Get User Generated Images

```typescript
getUserGeneratedImages(): Promise<{success: boolean, data: IGeneratedImage[]}>
```

#### Features:

- ✅ **User Filtering**: Only user's own images
- ✅ **Sorted Results**: Latest images first
- ✅ **Limit Control**: Max 50 images to prevent overload
- ✅ **Lean Queries**: Optimized MongoDB queries

### 3. Delete Generated Image

```typescript
deleteGeneratedImage(imageId: string): Promise<{success: boolean, error?: string}>
```

#### Features:

- ✅ **Ownership Verification**: Only owner can delete
- ✅ **GCP Cleanup**: Remove from cloud storage
- ✅ **Database Cleanup**: Remove metadata
- ✅ **Error Handling**: Continue even if GCP deletion fails
- ✅ **Cache Invalidation**: Revalidate affected paths

### 4. Get Image Details

```typescript
getGeneratedImageById(imageId: string): Promise<{success: boolean, data?: IGeneratedImage}>
```

#### Features:

- ✅ **Access Control**: User can only access own images
- ✅ **Complete Metadata**: Return full image details
- ✅ **Error Handling**: Proper error messages

### 5. Search Generated Images

```typescript
searchGeneratedImages(query: string): Promise<{success: boolean, data: IGeneratedImage[]}>
```

#### Features:

- ✅ **Text Search**: Search by prompt content
- ✅ **Case Insensitive**: Flexible search matching
- ✅ **User Scoped**: Only search user's own images
- ✅ **Result Limiting**: Max 20 results for performance

### 6. Get Storage Statistics

```typescript
getUserStorageStats(): Promise<{success: boolean, data: StorageStats}>
```

#### Features:

- ✅ **Total Images**: Count of generated images
- ✅ **Storage Usage**: Total file size used
- ✅ **Average Size**: Average file size
- ✅ **Format Analysis**: Used output formats
- ✅ **Size Distribution**: Image size categories

### 7. Update Image Metadata

```typescript
updateGeneratedImage(imageId: string, updates: {prompt?: string, originalFileName?: string})
```

#### Features:

- ✅ **Selective Updates**: Only update specified fields
- ✅ **Ownership Check**: User can only update own images
- ✅ **Timestamp Update**: Auto-update modifiedAt
- ✅ **Cache Invalidation**: Refresh affected pages

## Usage Examples

### Basic Image Generation

```typescript
const result = await generateTextToImage({
	prompt: "A beautiful sunset over the mountains",
	image_size: "square_hd",
	num_inference_steps: 28,
	guidance_scale: 3.5,
	output_format: "jpeg",
});

if (result.success) {
	console.log("Image generated:", result.imageUrl);
	console.log("GCP URL:", result.gcpImageUrl);
}
```

### Get User's Images

```typescript
const images = await getUserGeneratedImages();
if (images.success) {
	console.log(`Found ${images.data.length} images`);
	images.data.forEach((img) => {
		console.log(`- ${img.prompt.substring(0, 50)}...`);
	});
}
```

### Search Images

```typescript
const searchResults = await searchGeneratedImages("sunset");
if (searchResults.success) {
	console.log(`Found ${searchResults.data.length} sunset images`);
}
```

### Delete Image

```typescript
const deleteResult = await deleteGeneratedImage(imageId);
if (deleteResult.success) {
	console.log("Image deleted successfully");
}
```

### Get Storage Stats

```typescript
const stats = await getUserStorageStats();
if (stats.success) {
	console.log(`Total images: ${stats.data.totalImages}`);
	console.log(
		`Storage used: ${(stats.data.totalSize / 1024 / 1024).toFixed(2)} MB`
	);
}
```

## File Storage Structure

### GCP Bucket Organization

```
bucket-name/
├── images/
│   ├── user123/
│   │   ├── .gitkeep
│   │   ├── 1698765432-beautiful_sunset.jpg
│   │   ├── 1698765500-mountain_landscape.png
│   │   └── ...
│   ├── user456/
│   │   ├── .gitkeep
│   │   └── ...
│   └── ...
```

### Filename Convention

```
{timestamp}-{sanitized_prompt}.{extension}
```

Example: `1698765432-beautiful_sunset_over_mountains.jpg`

## Error Handling

### Common Error Scenarios

```typescript
// Authentication errors
{ success: false, error: "Unauthorized" }

// Validation errors
{ success: false, error: "Invalid input", fieldErrors: {...} }

// API errors
{ success: false, error: "Failed to generate image. Please try again." }

// Storage errors
{ success: false, error: "Failed to upload image" }

// Not found errors
{ success: false, error: "Image not found" }
```

### Graceful Degradation

- ✅ Continue processing even if GCP operations fail
- ✅ Provide fallback error messages
- ✅ Log detailed errors for debugging
- ✅ Don't expose internal system details

## Performance Optimizations

### Database Queries

- ✅ **Indexes**: Optimized for common query patterns
- ✅ **Lean Queries**: Use `.lean()` for read-only operations
- ✅ **Aggregation**: Efficient stats calculations
- ✅ **Limits**: Prevent large result sets

### File Operations

- ✅ **Streaming**: Handle large files efficiently
- ✅ **Parallel Operations**: Concurrent GCP and MongoDB operations
- ✅ **Connection Pooling**: Reuse database connections
- ✅ **Error Recovery**: Retry failed operations

### Caching

- ✅ **Path Revalidation**: Update Next.js cache after changes
- ✅ **MongoDB Indexes**: Fast query execution
- ✅ **GCP CDN Ready**: Public URLs can use CDN

## Security Features

### Access Control

- ✅ **User Authentication**: Clerk auth required
- ✅ **Ownership Verification**: Users only access own images
- ✅ **Input Validation**: Zod schema validation
- ✅ **NSFW Detection**: Content safety checks

### Data Protection

- ✅ **Private Storage**: User-specific folders
- ✅ **Secure URLs**: GCP signed URLs available
- ✅ **Data Validation**: Type-safe operations
- ✅ **Error Sanitization**: No sensitive data in errors

## Monitoring & Analytics

### Logging

```typescript
// Generation logs
console.log("🎨 Text-to-Image Generation Request:", {
	userId,
	prompt,
	settings,
});

// Success logs
console.log("✅ Image generated successfully:", imageUrl);

// Error logs
console.error("❌ Text-to-image generation failed:", error);
```

### Metrics to Track

- ✅ **Generation Success Rate**: API call success/failure ratio
- ✅ **Storage Usage**: Per-user storage consumption
- ✅ **Popular Prompts**: Most used prompt patterns
- ✅ **Performance**: Generation and upload times

## Integration with Credit System

### Credit Consumption

```typescript
// Each generation consumes user credits
// Integration with subscription system
// Automatic credit deduction
// Usage tracking and limits
```

### Credit Verification

- ✅ Check user has sufficient credits
- ✅ Deduct credits on successful generation
- ✅ Refund credits on generation failure
- ✅ Track usage analytics

## Files Structure

```
src/
├── db/
│   └── generated-image-schema.ts       # MongoDB schema
├── views/ai_generate/text_to_image/
│   └── components/
│       └── text-to-image-actions.ts    # Server actions
├── lib/
│   └── validations/
│       └── image-generation.ts         # Input validation
└── types/
    └── image-generation.ts             # Type definitions
```

## Next Steps

1. **UI Components**: Create React components for image display
2. **Gallery View**: Build image gallery with search/filter
3. **Bulk Operations**: Add bulk delete/download features
4. **Analytics Dashboard**: User storage and usage analytics
5. **Image Editing**: Basic editing capabilities (crop, resize)
6. **Social Sharing**: Share generated images
7. **Collections**: Organize images into collections/albums

The GeneratedImage functionality is complete and provides a robust foundation for AI image generation, storage, and management within the application! 🎨✨
