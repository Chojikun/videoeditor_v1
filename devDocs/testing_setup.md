# Testing Video Upload Functionality

This guide helps you test the Google Cloud Storage video upload feature after fixing the `revalidatePath` import issue.

## Quick Test Setup

### 1. Environment Configuration

Create a `.env.local` file with the following variables:

```env
# Existing variables (keep your existing values)
FAL_KEY=your_fal_ai_key
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
CLERK_SECRET_KEY=your_clerk_secret
MONGODB_KEY=your_mongodb_connection

# GCP Configuration (add these)
GOOGLE_CLOUD_PROJECT_ID=your-gcp-project-id
GOOGLE_CLOUD_BUCKET=your-bucket-name
GOOGLE_APPLICATION_CREDENTIALS=./path/to/service-account.json
```

### 2. GCP Service Account Setup

Download your service account JSON key file from Google Cloud Console:
1. Go to IAM & Admin > Service Accounts
2. Find your service account
3. Click "Keys" tab
4. Create and download JSON key
5. Place it in your project root
6. Update `GOOGLE_APPLICATION_CREDENTIALS` path in `.env.local`

### 3. Test Pages Available

#### A. Configuration Debug Page
Visit: `http://localhost:3000/debug/gcp`

This page will show:
- ✅/❌ Environment variables status
- ✅/❌ GCP connection status
- Bucket information if connected
- Setup instructions

#### B. Upload Test Page
Visit: `http://localhost:3000/test-upload`

This page provides:
- Full upload form for testing
- Step-by-step testing instructions
- Expected results checklist

#### C. Dashboard Page
Visit: `http://localhost:3000/dashboard`

Production upload interface:
- Green "Upload Video" button in header
- "Upload Video" button in videos section
- Modal dialog interface

## Fixed Issues

### ✅ `revalidatePath` Import Error

**Problem:** `TypeError: revalidatePath is not a function`

**Solution:** Changed import from:
```typescript
import { revalidatePath } from "next/navigation"  // ❌ Wrong
```

To:
```typescript
import { revalidatePath } from "next/cache"       // ✅ Correct
```

## Testing Steps

### 1. Check Configuration
```bash
# Start dev server
npm run dev

# Visit debug page
open http://localhost:3000/debug/gcp
```

### 2. Test Upload
1. Sign in with Clerk authentication
2. Go to `/test-upload` or `/dashboard`
3. Click "Upload Video" button
4. Fill in form:
   - Video List Title: "Test Videos"
   - Video Title: "My Test Video"
   - Select a video file (< 500MB)
5. Click "Upload Video"
6. Watch progress bar and success message

### 3. Verify Results

**In GCP Console:**
- Check your bucket for folder: `videos/[clerk-user-id]/`
- Verify video file is uploaded
- Check file is publicly accessible

**In MongoDB:**
- New document in `videos` collection
- Contains GCP file paths and metadata
- Includes user ID and video information

**In Application:**
- Success message shows video URL
- Page refreshes with new video in list
- No console errors

## Common Issues & Solutions

### Environment Variables Not Found
- Ensure `.env.local` is in project root
- Restart dev server after changes
- Check spelling of variable names

### GCP Authentication Errors
- Verify service account key file exists
- Check file path in `GOOGLE_APPLICATION_CREDENTIALS`
- Ensure service account has Storage Admin role

### Bucket Access Denied
- Verify bucket name is correct
- Check bucket permissions
- Ensure bucket exists in correct project

### File Upload Fails
- Verify file is < 500MB
- Ensure file type is video/*
- Check network connectivity

## Success Indicators

When everything works correctly:

1. **Debug page shows:** ✅ Valid environment, ✅ Connected to GCP
2. **Upload process:** Progress bar → Success message → Video URL
3. **Database:** New record with GCP metadata
4. **Storage:** File in `videos/[userId]/timestamp-filename.ext`
5. **No errors:** Clean console logs, no TypeScript errors

## Test Video Recommendations

For testing, use small video files:
- **Format:** MP4, WebM, or MOV
- **Size:** < 50MB for quick testing
- **Duration:** 10-30 seconds
- **Resolution:** 720p or lower for faster uploads

## Environment Template

Copy this template to your `.env.local`:

```env
# Copy your existing values
FAL_KEY=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
MONGODB_KEY=

# Add these GCP variables
GOOGLE_CLOUD_PROJECT_ID=
GOOGLE_CLOUD_BUCKET=
GOOGLE_APPLICATION_CREDENTIALS=
```

## Need Help?

1. Check `/debug/gcp` page for configuration status
2. Review `GCP_SETUP_INSTRUCTIONS.md` for detailed setup
3. Verify all environment variables are set
4. Test with small video files first
5. Check browser console for JavaScript errors
6. Review server logs for detailed error messages
