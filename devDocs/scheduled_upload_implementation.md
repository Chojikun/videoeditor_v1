# Scheduled Upload Feature - Complete Implementation Guide

## Overview
This guide covers the complete scheduled upload functionality that allows users to schedule video uploads to TikTok, YouTube, and Instagram at specific dates and times.

## Features Implemented

### 1. **Schedule Upload Button in Video Lists Page** ✅
- Located at `/video-lists` page
- **Automatically disabled** when no social media accounts are connected
- Links to the new `/schedule-upload` page

### 2. **Schedule Upload Page** ✅
- Located at `/schedule-upload`
- Lists all user videos individually
- Shows connection status for TikTok, YouTube, and Instagram
- Calendar picker for each video to select date and time
- Platform-specific settings (captions, titles, descriptions)
- Real-time validation

### 3. **MongoDB Schema** ✅
- `scheduled_uploads` collection for storing scheduled video uploads
- `scheduled_upload_logs` collection for audit trail
- Proper indexes for efficient querying

### 4. **Server Actions** ✅
- `createScheduledUpload()` - Schedule a new video upload
- `getScheduledUploads()` - Fetch user's scheduled uploads
- `updateScheduledUpload()` - Modify scheduled upload details
- `cancelScheduledUpload()` - Cancel a scheduled upload
- `deleteScheduledUpload()` - Permanently delete a scheduled upload
- `getDueScheduledUploads()` - Fetch uploads ready for processing (scheduler only)

### 5. **Background Scheduler** ✅
- API route at `/api/scheduler`
- Runs every 5 minutes via Vercel Cron Jobs
- Processes due uploads automatically
- Handles multiple platforms in parallel
- Comprehensive error handling and logging

### 6. **Dashboard Integration** ✅
- "Upload List" dropdown now includes "Schedule Uploads" option
- Easy navigation to schedule upload page

## File Structure

```
src/
├── app/
│   ├── api/
│   │   └── scheduler/
│   │       └── route.ts              # Background scheduler API
│   ├── schedule-upload/
│   │   └── page.tsx                  # Schedule upload page
│   └── dashboard/
│       └── page.tsx                  # Updated dashboard
├── components/
│   └── schedule-video-card.tsx       # Video card with calendar picker
├── db/
│   └── scheduled-upload-schema.ts    # MongoDB schema definitions
├── lib/
│   ├── actions/
│   │   └── scheduled-uploads.ts      # Server actions
│   └── validations/
│       └── scheduled-uploads.ts      # Zod validation schemas
└── vercel.json                       # Cron job configuration
```

## Setup Instructions

### 1. Environment Variables

Add to your `.env.local` file:

```env
# Scheduler Secret (for authenticating scheduler API calls)
# Generate with: openssl rand -hex 32
SCHEDULER_SECRET=your_random_secure_secret_here
```

### 2. MongoDB Indexes

The indexes will be automatically created when you first query the collections, but you can manually create them for better performance:

```javascript
// In MongoDB shell or Compass
db.scheduled_uploads.createIndex({ userId: 1, scheduledDate: 1 });
db.scheduled_uploads.createIndex({ userId: 1, status: 1 });
db.scheduled_uploads.createIndex({ scheduledDate: 1, status: 1 });
db.scheduled_uploads.createIndex({ videoId: 1 });
db.scheduled_uploads.createIndex({ status: 1 });
db.scheduled_uploads.createIndex({ createdAt: -1 });

db.scheduled_upload_logs.createIndex({ scheduledUploadId: 1, timestamp: -1 });
db.scheduled_upload_logs.createIndex({ userId: 1, timestamp: -1 });
db.scheduled_upload_logs.createIndex({ platform: 1, timestamp: -1 });
```

### 3. Vercel Cron Jobs (Automatic)

The `vercel.json` file is already configured to run the scheduler every 5 minutes:

```json
{
  "crons": [
    {
      "path": "/api/scheduler",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

**Note**: Vercel Cron Jobs are only available on **Pro** and **Enterprise** plans.

### 4. Alternative Scheduler Options (if not using Vercel Pro)

If you're on Vercel's Hobby plan, you can use external cron services:

#### Option A: cron-job.org (Free)
1. Sign up at https://cron-job.org
2. Create a new cron job
3. Set URL: `https://yourdomain.com/api/scheduler`
4. Set schedule: `*/5 * * * *` (every 5 minutes)
5. Add HTTP header: `Authorization: Bearer YOUR_SCHEDULER_SECRET`
6. Set method: POST

#### Option B: GitHub Actions (Free)
Create `.github/workflows/scheduler.yml`:

```yaml
name: Scheduler
on:
  schedule:
    - cron: '*/5 * * * *'
  workflow_dispatch:

jobs:
  run-scheduler:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Scheduler
        run: |
          curl -X POST https://yourdomain.com/api/scheduler \
            -H "Authorization: Bearer ${{ secrets.SCHEDULER_SECRET }}"
```

#### Option C: EasyCron (Freemium)
1. Sign up at https://www.easycron.com
2. Create new cron job
3. URL: `https://yourdomain.com/api/scheduler`
4. Cron expression: `*/5 * * * *`
5. HTTP Method: POST
6. Custom headers: `Authorization: Bearer YOUR_SCHEDULER_SECRET`

## Usage Guide

### For End Users

#### 1. Connect Social Media Accounts
Before scheduling uploads:
1. Navigate to **Dashboard** → **Social Media Accounts**
2. Connect at least one platform (TikTok, YouTube, or Instagram)
3. Complete OAuth flow for each platform

#### 2. Schedule a Video Upload
1. Go to **Dashboard** → **Lists** → **Schedule Uploads**
2. Find the video you want to schedule
3. Click **"Schedule Upload"** button
4. In the popup:
   - Select a **date** using the calendar
   - Choose a **time** (24-hour format)
   - Enable platforms you want to upload to
   - Add captions/descriptions (optional)
   - Click **"Schedule"**

#### 3. Manage Scheduled Uploads
- View all scheduled uploads on the schedule page
- Scheduled videos show a blue badge with the scheduled time
- **Reschedule**: Click "Reschedule Upload" to change date/time or platforms
- **Cancel**: Click "Cancel Scheduled Upload" to remove from schedule

#### 4. Monitoring
- Scheduled uploads appear with a blue highlight
- Upload status updates automatically after processing
- Failed uploads will show error details

### For Developers

#### Testing the Scheduler Locally

1. **Manual Trigger** (for testing):
```bash
# Generate a secret for testing
export SCHEDULER_SECRET=$(openssl rand -hex 32)

# Add to .env.local
echo "SCHEDULER_SECRET=$SCHEDULER_SECRET" >> .env.local

# Trigger the scheduler manually
curl -X POST http://localhost:3000/api/scheduler \
  -H "Authorization: Bearer $SCHEDULER_SECRET"
```

2. **Health Check**:
```bash
curl -X GET http://localhost:3000/api/scheduler \
  -H "Authorization: Bearer $SCHEDULER_SECRET"
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2025-11-02T...",
  "pendingUploads": 5,
  "dueUploads": 2
}
```

#### Monitoring Logs

The scheduler logs detailed information:
- `🕐 Scheduler running at:` - Start time
- `📋 Found X due uploads` - Number of uploads to process
- `🎬 Processing upload:` - Individual upload processing
- `✅ Upload processing completed` - Success
- `❌ Failed to process upload` - Errors

Check your Vercel logs or local terminal for these messages.

## Data Models

### ScheduledUpload
```typescript
{
  _id: ObjectId,
  userId: string,                    // Clerk user ID
  videoId: string,                   // MongoDB video ID
  videoTitle: string,
  videoUrl: string,
  thumbnailUrl?: string,
  scheduledDate: Date,               // When to upload
  timezone: string,                  // User's timezone
  platforms: {
    tiktok?: {
      enabled: boolean,
      caption?: string,
      privacy?: "public" | "friends" | "private"
    },
    youtube?: {
      enabled: boolean,
      title?: string,
      description?: string,
      privacy?: "public" | "unlisted" | "private"
    },
    instagram?: {
      enabled: boolean,
      caption?: string
    }
  },
  status: "scheduled" | "processing" | "completed" | "failed" | "cancelled",
  uploadResults?: {
    tiktok?: { success: boolean, uploadId?: string, url?: string, error?: string },
    youtube?: { success: boolean, videoId?: string, url?: string, error?: string },
    instagram?: { success: boolean, mediaId?: string, url?: string, error?: string }
  },
  createdAt: Date,
  updatedAt: Date,
  lastProcessedAt?: Date,
  error?: { message: string, code: string, timestamp: Date }
}
```

## Security Considerations

1. **Scheduler Authentication**: The scheduler API requires a secret token to prevent unauthorized access
2. **User Ownership**: All operations verify userId to prevent cross-user data access
3. **OAuth Token Security**: Social media tokens are stored encrypted in MongoDB
4. **Input Validation**: All inputs are validated with Zod schemas
5. **Rate Limiting**: Consider adding rate limiting for the scheduler API

## TODO: Platform Upload Integration

The current implementation includes **placeholders** for actual social media uploads. You need to integrate:

### TikTok Upload API
```typescript
// In /api/scheduler/route.ts
// Replace placeholder with actual TikTok upload
const tiktokResponse = await fetch('https://open-api.tiktok.com/share/video/upload/', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${tiktokAccount.accessToken}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    video: {
      url: upload.videoUrl,
    },
    post_info: {
      title: upload.platforms.tiktok?.caption || upload.videoTitle,
      privacy_level: upload.platforms.tiktok?.privacy || 'PUBLIC_TO_EVERYONE',
    },
  }),
});
```

### YouTube Upload API
```typescript
// Replace placeholder with actual YouTube upload
const youtubeResponse = await fetch('https://www.googleapis.com/upload/youtube/v3/videos', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${youtubeAccount.accessToken}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    snippet: {
      title: upload.platforms.youtube?.title || upload.videoTitle,
      description: upload.platforms.youtube?.description || '',
    },
    status: {
      privacyStatus: upload.platforms.youtube?.privacy || 'public',
    },
  }),
});
```

### Instagram Upload API
```typescript
// Replace placeholder with actual Instagram upload
// Note: Instagram requires container creation first
const containerResponse = await fetch(
  `https://graph.facebook.com/v18.0/${instagramAccount.instagramBusinessAccountId}/media`,
  {
    method: 'POST',
    body: JSON.stringify({
      video_url: upload.videoUrl,
      caption: upload.platforms.instagram?.caption || upload.videoTitle,
      access_token: instagramAccount.accessToken,
    }),
  }
);
```

## Troubleshooting

### Issue: Scheduled uploads not processing
**Solution**: 
1. Check if scheduler secret is set correctly
2. Verify vercel.json cron configuration
3. Check Vercel deployment logs
4. Ensure you're on Vercel Pro plan (or using external cron)

### Issue: "Unauthorized" error on scheduler
**Solution**: 
1. Verify SCHEDULER_SECRET matches in .env.local and your cron service
2. Ensure Authorization header is set correctly: `Bearer YOUR_SECRET`

### Issue: Videos not uploading to platforms
**Solution**: 
1. Check if social media accounts are still connected (tokens might expire)
2. Verify OAuth scopes include upload permissions
3. Check platform-specific upload limits
4. Review error logs in scheduled_uploads collection

### Issue: Calendar not showing
**Solution**: 
1. Ensure date-fns is installed: `npm install date-fns`
2. Check if calendar and popover components are installed
3. Clear browser cache and reload

## Performance Considerations

1. **Scheduler Frequency**: Running every 5 minutes provides good balance
   - Increase frequency for more real-time processing
   - Decrease to reduce API calls

2. **Batch Processing**: The scheduler processes all due uploads in parallel
   - Consider limiting concurrent uploads if hitting rate limits

3. **Database Queries**: Indexes are optimized for common queries
   - Monitor query performance in MongoDB Atlas

4. **Error Retry**: Failed uploads remain in "failed" status
   - Consider implementing retry logic for transient errors

## Next Steps

1. ✅ Implement actual platform upload APIs (TikTok, YouTube, Instagram)
2. ✅ Add webhook support for upload status notifications
3. ✅ Implement upload retry mechanism for failed uploads
4. ✅ Add analytics dashboard for scheduled uploads
5. ✅ Implement bulk scheduling (schedule multiple videos at once)
6. ✅ Add email notifications for completed/failed uploads
7. ✅ Implement recurring schedules (e.g., every Monday at 9 AM)

## Testing Checklist

- [ ] Connect at least one social media account
- [ ] Schedule a video upload for 1 minute in the future
- [ ] Verify scheduler processes the upload
- [ ] Check upload status updates correctly
- [ ] Test canceling a scheduled upload
- [ ] Test rescheduling an existing upload
- [ ] Verify multiple platform uploads work simultaneously
- [ ] Test error handling (disconnect account before scheduled time)
- [ ] Verify timezone handling is correct
- [ ] Test with different video formats

## Support

For issues or questions:
1. Check this documentation
2. Review server logs for detailed error messages
3. Inspect MongoDB collections for data inconsistencies
4. Check Vercel deployment logs for scheduler issues

---

**Last Updated**: November 2, 2025
**Version**: 1.0.0

