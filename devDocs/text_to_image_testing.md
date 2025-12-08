# Text-to-Image Generation - Testing Guide

## Prerequisites

Before testing, ensure these environment variables are set:

```env
FAL_KEY=your_fal_api_key_here
GOOGLE_CLOUD_PROJECT_ID=your_project_id
GOOGLE_APPLICATION_CREDENTIALS=/path/to/credentials.json
GOOGLE_CLOUD_BUCKET=your_bucket_name
MONGODB_KEY=mongodb://your_connection_string
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
CLERK_SECRET_KEY=your_clerk_secret
```

## Manual Testing Steps

### 1. Navigation Test
1. Start the development server: `npm run dev`
2. Navigate to dashboard: `http://localhost:3000/dashboard`
3. Verify "Text to Image" button appears in:
   - Top right header (gradient pink-to-purple button)
   - Middle section below "Your Videos" heading
4. Click the "Text to Image" button
5. Verify navigation to `/text-to-image` page

### 2. UI/UX Test
On the text-to-image page, verify:
- [x] Two-column layout (form left, result right)
- [x] Breadcrumb navigation (Back to Dashboard, Home)
- [x] Large textarea for prompt input
- [x] Image size dropdown with 6 options
- [x] Advanced settings section with sliders
- [x] Output format selector
- [x] Safety checker checkbox
- [x] Tips card with 4 tips
- [x] Example prompts card with 3 examples
- [x] "No image generated yet" placeholder on right side

### 3. Basic Generation Test

**Test Case 1: Simple Prompt**
1. Enter prompt: "A red apple on a wooden table"
2. Keep default settings
3. Click "Generate Image"
4. Expected results:
   - Button shows "Generating Image..." with spinner
   - Progress bar appears
   - After 10-30 seconds, image appears on right side
   - Success message: "Image Generated Successfully!"
   - Image displays in full width
   - Metadata shows: dimensions, file size, seed, "Saved to GCP ✓"
   - Download button appears

**Test Case 2: Detailed Prompt**
1. Enter prompt: "A majestic dragon flying over a misty mountain range at sunset, detailed scales, cinematic lighting, fantasy art, 4k"
2. Set image size: "Square HD (1024x1024)"
3. Set inference steps: 35
4. Set guidance scale: 5.0
5. Set output format: PNG
6. Click "Generate Image"
7. Verify successful generation
8. Verify larger file size due to PNG format

### 4. Server-Side Logging Test

Check server logs (terminal where `npm run dev` is running):

Should see logs like:
```
🎨 Text-to-Image Generation Request:
User ID: user_xxx
Prompt: A red apple on a wooden table
Settings: { image_size: 'landscape_16_9', num_inference_steps: 28, ... }
🔄 Generating image with fal.ai...
✅ Image generated successfully: https://...
📥 Downloading image from fal.ai...
✅ Image downloaded, size: 1234567 bytes
📤 Uploading image to GCP bucket...
✅ Image uploaded to GCP: https://storage.googleapis.com/...
✅ Text-to-image generation complete: { imageId: '...', ... }
```

### 5. GCP Storage Verification

1. Go to Google Cloud Console
2. Navigate to Cloud Storage > Buckets
3. Open your bucket
4. Navigate to `images/{userId}/`
5. Verify:
   - Folder exists with `.gitkeep` file
   - Image file exists with format: `{timestamp}-{prompt-slug}.{ext}`
   - File is publicly accessible
   - File metadata includes custom fields

### 6. MongoDB Verification

Using MongoDB Compass or mongo shell:

```javascript
// Connect to your database
use your_database_name

// Query generated images collection
db.generated_images.find({ userId: "user_xxx" }).sort({ createdAt: -1 }).limit(5)
```

Verify document contains:
- `userId`
- `prompt` (exact text entered)
- `imageUrl` (GCP public URL)
- `gcpFileName` (full path)
- `gcpFolderPath` (images/userId)
- `width`, `height` (image dimensions)
- `fileSize` (in bytes)
- `contentType` (image/jpeg or image/png)
- `numInferenceSteps`, `guidanceScale`, `seed`
- `requestId` (fal.ai tracking)
- `createdAt`, `updatedAt` (timestamps)

### 7. Error Handling Tests

**Test Case 1: Empty Prompt**
1. Leave prompt empty
2. Click "Generate Image"
3. Expected: HTML5 validation prevents submission (required field)

**Test Case 2: Too Long Prompt**
1. Enter prompt > 2000 characters
2. Click "Generate Image"
3. Expected: Error message about character limit

**Test Case 3: Invalid API Key**
1. Temporarily set `FAL_KEY` to invalid value
2. Try to generate image
3. Expected: Error message "Failed to generate image. Please try again."
4. Server logs show API error

**Test Case 4: Network Error**
1. Disconnect internet
2. Try to generate image
3. Expected: Appropriate error message

### 8. Download Functionality Test

1. Generate an image successfully
2. Click "Download Image" button
3. Expected: Image opens in new tab at GCP URL
4. User can right-click save or browser downloads

### 9. Multiple Generations Test

1. Generate first image
2. Click "Generate Another" button
3. Verify:
   - Previous image disappears
   - Form is ready for new input
   - Can generate another image
4. Check MongoDB for multiple records

### 10. Different Image Sizes Test

Test each image size option:
- Square HD (1024x1024)
- Square (512x512)
- Portrait 4:3
- Portrait 16:9
- Landscape 4:3
- Landscape 16:9

For each:
1. Generate image
2. Verify correct dimensions in metadata
3. Verify image aspect ratio matches selection

### 11. Advanced Settings Test

**Test Case 1: Low Inference Steps**
1. Set inference steps to 10
2. Generate image
3. Expected: Faster generation, possibly lower quality

**Test Case 2: High Inference Steps**
1. Set inference steps to 50
2. Generate image
3. Expected: Slower generation, higher quality

**Test Case 3: Different Guidance Scales**
1. Test with scale = 1.0 (more creative)
2. Test with scale = 10.0 (strict prompt following)
3. Compare results

### 12. Safety Checker Test

**Test Case 1: Safe Content**
1. Prompt: "A beautiful sunset landscape"
2. Safety checker enabled
3. Expected: Image generates successfully
4. MongoDB field `hasNsfwConcepts: false`

**Test Case 2: Potentially Unsafe Content**
1. Try prompt that might trigger safety checker
2. Safety checker enabled
3. Expected: May be rejected or flagged
4. Check MongoDB field `hasNsfwConcepts`

### 13. Mobile Responsiveness Test

1. Open in mobile viewport (DevTools)
2. Verify:
   - Two-column layout becomes single column on mobile
   - Form is usable on small screens
   - Buttons are appropriately sized
   - Generated image fits mobile screen

### 14. Performance Test

1. Generate 5 images in succession
2. Verify:
   - Each generation completes successfully
   - No memory leaks
   - GCP folder fills correctly
   - MongoDB records increase
   - Page remains responsive

### 15. Authentication Test

**Test Case 1: Authenticated User**
1. Sign in with Clerk
2. Navigate to text-to-image page
3. Expected: Page loads, generation works

**Test Case 2: Unauthenticated User**
1. Sign out
2. Try to access `/text-to-image`
3. Expected: Redirect to sign-in page

### 16. Path Revalidation Test

1. Open dashboard in one tab
2. Open text-to-image in another tab
3. Generate image in text-to-image tab
4. Refresh dashboard tab
5. Expected: Data updates (if dashboard shows image count)

## Automated Testing (Future)

### Unit Tests
```typescript
// Example test structure
describe('generateTextToImage', () => {
  it('should generate image successfully', async () => {
    const result = await generateTextToImage({
      prompt: "Test prompt",
      image_size: "landscape_16_9",
      num_inference_steps: 28,
      guidance_scale: 3.5,
      num_images: 1,
      enable_safety_checker: true,
      output_format: "jpeg",
    });
    
    expect(result.success).toBe(true);
    expect(result.imageUrl).toBeDefined();
    expect(result.gcpImageUrl).toContain('storage.googleapis.com');
  });
  
  it('should log prompt', async () => {
    const consoleSpy = jest.spyOn(console, 'log');
    await generateTextToImage({ /* ... */ });
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('Prompt:')
    );
  });
});
```

### Integration Tests
- Test full flow from form submission to MongoDB storage
- Verify GCP upload and public URL accessibility
- Test error scenarios

### E2E Tests (Playwright/Cypress)
- User clicks button, fills form, generates image
- Verify image appears and download works
- Test error states and loading states

## Performance Benchmarks

Expected timings:
- Image generation: 10-30 seconds (depends on fal.ai queue)
- GCP upload: 1-3 seconds
- MongoDB save: < 1 second
- Total user wait time: 12-35 seconds

## Troubleshooting Common Issues

### Issue: "Unauthorized" error
**Solution**: Check Clerk authentication, ensure user is signed in

### Issue: Image generation fails
**Solutions**:
- Verify `FAL_KEY` is correct
- Check fal.ai account has credits
- Check network connectivity

### Issue: GCP upload fails
**Solutions**:
- Verify GCP credentials file exists and is valid
- Check bucket permissions
- Verify project ID and bucket name

### Issue: MongoDB save fails
**Solutions**:
- Check MongoDB connection string
- Verify database is accessible
- Check for schema validation errors

### Issue: Prompt not logged
**Solution**: Check server logs, ensure console.log is not disabled

### Issue: Image doesn't display
**Solutions**:
- Check browser console for errors
- Verify image URL is accessible
- Check CORS settings

## Success Criteria

All tests pass when:
- ✅ User can navigate to text-to-image page from dashboard
- ✅ Form accepts input and validates correctly
- ✅ Image generates successfully via fal.ai
- ✅ Image uploads to GCP in correct folder structure
- ✅ Metadata saves to MongoDB with all fields
- ✅ Prompt is logged on every request
- ✅ Generated image displays on the page
- ✅ Download functionality works
- ✅ Error states handled gracefully
- ✅ Loading states provide feedback
- ✅ Multiple generations work correctly
- ✅ Authentication protects the route
- ✅ Mobile responsive layout works
- ✅ No console errors or warnings

## Next Steps After Testing

1. Monitor production logs for errors
2. Set up alerts for failed generations
3. Track GCP storage usage
4. Monitor MongoDB collection growth
5. Collect user feedback
6. Optimize based on usage patterns
7. Consider adding image gallery view
8. Implement rate limiting if needed

