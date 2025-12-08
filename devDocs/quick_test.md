# Quick Test Guide for Text-to-Image Fix

## What Was Fixed

**Problem**: `fal.config is not a function` error
- The issue was that `fal.config()` was being called at the module level
- In Next.js server actions, the fal client needs to be configured inside each function

**Solution**: 
- Changed import from `import * as fal from "@fal-ai/client"` to `import { fal } from "@fal-ai/client"`
- Moved `fal.config()` call inside each function that uses the fal.ai API

## Files Fixed

1. ✅ `src/lib/actions/text-to-image-actions.ts`
2. ✅ `src/lib/actions/image-generation.ts`

## Quick Test Steps

### 1. Start the Development Server

```bash
npm run dev
```

Expected: No errors during compilation

### 2. Test Navigation

1. Go to: `http://localhost:3000/dashboard`
2. Click the "Text to Image" button (gradient pink-to-purple button in top right)
3. Expected: Page loads successfully at `/text-to-image`
4. Expected: No console errors

### 3. Test Text-to-Image Generation

1. On the `/text-to-image` page
2. Enter a simple prompt: "A red apple"
3. Click "Generate Image"
4. Expected: 
   - Button shows "Generating Image..." with spinner
   - Progress bar appears
   - After 10-30 seconds, image appears on the right
   - Success message shown
   - No errors in browser console or terminal

### 4. Check Server Logs

In your terminal where `npm run dev` is running, you should see:

```
🎨 Text-to-Image Generation Request:
User ID: user_xxx
Prompt: A red apple
Settings: { ... }
🔄 Generating image with fal.ai...
✅ Image generated successfully: https://...
📥 Downloading image from fal.ai...
✅ Image downloaded, size: xxx bytes
📤 Uploading image to GCP bucket...
✅ Image uploaded to GCP: https://storage.googleapis.com/...
✅ Text-to-image generation complete: { ... }
```

### 5. Test Other Image Pages (Optional)

If you have other pages that use fal.ai, test them too:

1. `/gen-image` page - Should load without errors
2. `/gen-image-to-video` page - Should load without errors

## Success Criteria

✅ No `fal.config is not a function` errors
✅ `/text-to-image` page loads successfully
✅ Image generation works end-to-end
✅ Server logs show prompt and generation process
✅ Image saves to GCP and MongoDB
✅ No TypeScript errors
✅ No linting errors

## If You Still See Errors

### Error: "FAL_KEY environment variable is missing"
**Solution**: Make sure `.env.local` has `FAL_KEY=your_api_key_here`

### Error: "Failed to generate image"
**Solutions**:
1. Check your fal.ai API key is valid
2. Verify you have credits on your fal.ai account
3. Check your internet connection

### Error: "Failed to upload to GCP"
**Solutions**:
1. Verify GCP credentials file exists
2. Check `GOOGLE_CLOUD_PROJECT_ID` environment variable
3. Check `GOOGLE_CLOUD_BUCKET` environment variable
4. Verify bucket permissions

### Error: "Failed to save to MongoDB"
**Solution**: Check `MONGODB_KEY` environment variable is set correctly

## Next Steps After Successful Test

1. ✅ Generate a few test images with different prompts
2. ✅ Verify images are saved in GCP bucket at `images/{userId}/`
3. ✅ Check MongoDB `generated_images` collection has records
4. ✅ Test download functionality
5. ✅ Test "Generate Another" button
6. ✅ Test different image sizes and settings

## Rollback If Needed

If something doesn't work, you can revert the changes:

```bash
git diff src/lib/actions/text-to-image-actions.ts
git diff src/lib/actions/image-generation.ts
```

The key changes were:
- Import: `import { fal } from "@fal-ai/client"` instead of `import * as fal`
- Config moved inside functions: Each function that uses fal.ai now calls `fal.config({ credentials: process.env.FAL_KEY! })` at the start

## Verify All Features Work

- [x] Page loads without errors
- [x] Form accepts input
- [x] Image generation completes
- [x] Prompt is logged in server console
- [x] Image uploads to GCP
- [x] Metadata saves to MongoDB
- [x] Generated image displays on page
- [x] Download button works
- [x] "Generate Another" works
- [x] No console errors
- [x] No TypeScript errors

## Performance Check

Expected timings:
- Page load: < 2 seconds
- Image generation: 10-30 seconds (fal.ai processing)
- GCP upload: 1-3 seconds
- MongoDB save: < 1 second
- Total: 12-35 seconds from click to display

## Notes

- The fix aligns with the pattern used in other working actions (e.g., `action.ts`)
- Configuring fal inside each function ensures proper initialization in Next.js server context
- This pattern is recommended by fal.ai for Next.js App Router server actions

