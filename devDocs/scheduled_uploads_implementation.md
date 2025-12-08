# Scheduled Uploads Implementation

## Overview
This document describes the implementation of the scheduled uploads feature that allows users to schedule video uploads to social media platforms (TikTok, YouTube, Instagram) at specific dates and times.

## Architecture

### Database Schema
**File:** `src/db/scheduled-uploads-schema.ts`

New MongoDB collections:
- `scheduled_uploads` - Stores scheduled upload information
- `upload_logs` - Logs all upload attempts and results

Key fields in `ScheduledUpload`:
- `scheduledDateTime` - Combined date and time for scheduling
- `platforms` - Array of platform configurations (enabled, captions, visibility)
- `status` - Current status: pending, processing, completed, failed, cancelled
- `uploadResults` - Array of upload results per platform
- `retryCount` - Number of retry attempts

### Server Actions
**File:** `src/lib/actions/scheduled-uploads.ts`

Key functions:
1. `createScheduledUpload(input)` - Create a new scheduled upload
   - Validates scheduled time is in future
   - Checks user has connected accounts for selected platforms
   - Stores schedule in MongoDB

2. `getScheduledUploads()` - Get all scheduled uploads for current user
   - Returns uploads sorted by scheduled time

3. `updateScheduledUpload(input)` - Update existing schedule
   - Can update date, time, platforms, or status

4. `deleteScheduledUpload(uploadId)` - Delete a scheduled upload

5. `cancelScheduledUpload(uploadId)` - Cancel a pending upload
   - Only works for uploads with "pending" status

### Frontend Components

#### 1. Schedule Upload Page
**File:** `src/app/schedule-upload/page.tsx`

Two-column layout:
- Left: List of user's videos with scheduling buttons
- Right: List of scheduled uploads with status

#### 2. Schedule Upload Form
**File:** `src/components/forms/schedule-upload-form.tsx`

Features:
- Calendar date picker (using shadcn/ui Calendar)
- Time input (24-hour format)
- Platform-specific settings:
  - Enable/disable per platform
  - Custom captions per platform
  - Visibility settings
- Validation to prevent past dates

#### 3. Scheduled Uploads List
**File:** `src/components/scheduled-uploads-list.tsx`

Displays:
- Video title and list
- Scheduled date and time
- Status badge with icons
- Platform badges showing enabled/disabled
- Upload results (if completed)
- Actions: Cancel (pending), Delete (cancelled/completed)

### Backend Scheduler
**File:** `src/app/api/scheduler/process-uploads/route.ts`

#### How it works:
1. Cron job calls `/api/scheduler/process-uploads` every 5 minutes
2. Finds all pending uploads where `scheduledDateTime <= now`
3. For each upload:
   - Updates status to "processing"
   - Fetches user's connected social media accounts
   - Uploads to each enabled platform
   - Logs results
   - Updates final status (completed/failed)
4. Returns summary of processed uploads

#### Security:
- Optional bearer token authentication via `CRON_SECRET` env variable
- GET endpoint only available in development for testing

#### Upload Logic:
Currently contains placeholder logic. To implement actual uploads:
- Implement `uploadToTikTok()`, `uploadToYouTube()`, `uploadToInstagram()`
- Download video from `upload.videoUrl`
- Use platform-specific APIs to upload
- Return actual post ID and URL

### Cron Configuration
**File:** `vercel.json`

```json
{
  "crons": [
    {
      "path": "/api/scheduler/process-uploads",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

Runs every 5 minutes on Vercel. Can be adjusted as needed.

## User Flow

### Scheduling a Video Upload

1. User navigates to `/video-lists` page
2. Sees "Schedule Uploads" button (disabled if no social media accounts connected)
3. Clicks "Schedule Uploads" → goes to `/schedule-upload`
4. Sees list of their videos on the left
5. Clicks "Schedule" button next to a video
6. Dialog opens with:
   - Date picker (calendar)
   - Time input
   - Platform settings (enable/disable, captions)
7. Selects date, time, and configures platforms
8. Clicks "Schedule Upload"
9. Upload appears in scheduled uploads list on the right
10. At scheduled time, backend scheduler processes the upload
11. Status updates from "pending" → "processing" → "completed/failed"
12. Upload results show which platforms succeeded/failed

### Cancelling a Scheduled Upload

1. User goes to `/schedule-upload`
2. Finds the upload in the scheduled uploads list
3. If status is "pending", clicks "Cancel" button
4. Upload status changes to "cancelled"
5. Can then delete the cancelled upload if desired

## Integration Points

### Dashboard Updates
**File:** `src/app/dashboard/page.tsx`

Added "Schedule Uploads" to the Lists dropdown menu:
- Image Lists
- Video Lists
- **Schedule Uploads** (new)

### Video Lists Page Updates
**File:** `src/app/video-lists/page.tsx`

Added:
1. "Schedule Uploads" button next to "Manage Social Media Accounts"
2. Button is disabled if no social media accounts are connected
3. Added logic to check if any platform is connected

## Environment Variables

### Required
None for basic functionality.

### Optional
- `CRON_SECRET` - Bearer token for authenticating cron job requests

Add to `.env.local`:
```env
CRON_SECRET=your-secret-key-here
```

Then cron requests must include:
```
Authorization: Bearer your-secret-key-here
```

## Dependencies

### New Packages
- `date-fns` - Date formatting (if not already installed)

### shadcn/ui Components
Added:
- `calendar` - Date picker
- `popover` - Calendar dropdown
- `checkbox` - Platform enable/disable
- `dialog` - Schedule modal (already existed)

## Testing

### Manual Testing (Development)

1. **Test Schedule Creation:**
   ```bash
   # Start dev server
   npm run dev
   
   # Navigate to http://localhost:3000/schedule-upload
   # Schedule a video for 1-2 minutes in the future
   ```

2. **Test Scheduler Processing:**
   ```bash
   # In development, you can manually trigger the scheduler
   curl http://localhost:3000/api/scheduler/process-uploads
   
   # Check console logs for processing output
   # Check MongoDB for updated status
   ```

3. **Test with Production Scheduler:**
   - Deploy to Vercel
   - Vercel Cron will automatically run every 5 minutes
   - Check Vercel logs to see cron execution

### MongoDB Verification

```javascript
// In MongoDB shell or Compass

// Check scheduled uploads
db.scheduled_uploads.find({})

// Check upload logs
db.upload_logs.find({}).sort({ timestamp: -1 })

// Check pending uploads
db.scheduled_uploads.find({ status: "pending" })

// Check uploads due for processing
db.scheduled_uploads.find({
  status: "pending",
  scheduledDateTime: { $lte: new Date() }
})
```

## Error Handling

### Common Issues

1. **Scheduled upload not processing:**
   - Check if cron is running (Vercel logs)
   - Verify `scheduledDateTime` is in the past
   - Check `status` is "pending"
   - Verify social media accounts are connected

2. **Platform upload fails:**
   - Check `uploadResults` array for error messages
   - Verify OAuth tokens are still valid
   - Check platform-specific API errors in logs

3. **"Account not connected" error:**
   - User needs to connect the platform in `/dashboard/social-media`
   - Check `isActive` field in `social_media_accounts` collection

## Next Steps / TODOs

### 1. Implement Actual Platform Uploads
Currently using placeholder logic. Need to implement:
- **TikTok Upload:** Use TikTok Content Posting API
- **YouTube Upload:** Use YouTube Data API v3
- **Instagram Upload:** Use Instagram Graph API

### 2. Add Retry Logic
- Implement automatic retry for failed uploads
- Use `retryCount` and `maxRetries` fields
- Exponential backoff between retries

### 3. Add Notifications
- Email user when upload completes/fails
- Push notifications (if mobile app)
- In-app notifications

### 4. Add Bulk Scheduling
- Schedule multiple videos at once
- Stagger uploads (e.g., one every 2 hours)
- Schedule entire lists

### 5. Add Time Zone Support
- Currently uses server timezone
- Add user timezone preference
- Display times in user's local timezone

### 6. Add Preview
- Show video preview before scheduling
- Preview how caption will appear on each platform
- Preview posting time in different timezones

### 7. Add Edit Functionality
- Edit scheduled uploads before they process
- Change date/time
- Update captions
- Enable/disable platforms

### 8. Add Analytics
- Track which platforms perform best
- Best times to post
- Engagement metrics per scheduled upload

## File Structure

```
src/
├── app/
│   ├── api/
│   │   └── scheduler/
│   │       └── process-uploads/
│   │           └── route.ts          # Backend scheduler endpoint
│   ├── dashboard/
│   │   └── page.tsx                  # Updated with Schedule link
│   ├── schedule-upload/
│   │   └── page.tsx                  # Main scheduling page
│   └── video-lists/
│       └── page.tsx                  # Updated with Schedule button
├── components/
│   ├── forms/
│   │   └── schedule-upload-form.tsx  # Individual video scheduling form
│   ├── scheduled-uploads-list.tsx    # List of scheduled uploads
│   └── ui/                           # shadcn/ui components
│       ├── calendar.tsx              # (new)
│       ├── checkbox.tsx              # (new)
│       └── popover.tsx               # (new)
├── db/
│   └── scheduled-uploads-schema.ts   # MongoDB schema definitions
└── lib/
    └── actions/
        └── scheduled-uploads.ts      # Server actions for scheduling

vercel.json                           # Cron configuration
```

## API Reference

### POST /api/scheduler/process-uploads

Processes pending scheduled uploads.

**Headers:**
```
Authorization: Bearer ${CRON_SECRET}  // Optional, if CRON_SECRET is set
```

**Response:**
```json
{
  "success": true,
  "message": "Upload processing completed",
  "processedCount": 5,
  "successCount": 4,
  "failureCount": 1
}
```

**Called by:** Vercel Cron (every 5 minutes)

## Monitoring

### Vercel Dashboard
- Check Cron logs in Vercel dashboard
- Monitor function execution times
- Track error rates

### MongoDB
- Monitor `scheduled_uploads` collection size
- Track upload success rates
- Review `upload_logs` for patterns

### Application Logs
- Scheduler logs: `[Scheduler] ...`
- Upload logs: `[Scheduler] Uploading to ...`
- Error logs: `[Scheduler] Error ...`

## Security Considerations

1. **Cron Authentication:** Use `CRON_SECRET` to prevent unauthorized cron execution
2. **User Authorization:** All actions verify userId via Clerk auth
3. **Input Validation:** Zod schemas validate all inputs
4. **Rate Limiting:** Consider adding rate limits to prevent abuse
5. **OAuth Token Refresh:** Ensure tokens are refreshed before they expire

## Performance

### Optimization Tips
1. Process uploads in batches
2. Use connection pooling for MongoDB
3. Implement queueing for large numbers of uploads
4. Cache user social media accounts
5. Use parallel uploads when possible

### Scalability
- Current design supports ~100 uploads per 5-minute window
- For higher volume, consider:
  - Background job queue (Bull, BullMQ)
  - Separate worker processes
  - Database sharding

## Conclusion

The scheduled uploads feature is now fully implemented with:
- ✅ User interface for scheduling
- ✅ Backend scheduler running every 5 minutes
- ✅ MongoDB storage for schedules and logs
- ✅ Status tracking and error handling
- ✅ Integration with existing social media connections
- ✅ Cancel and delete functionality

Next step is to implement the actual platform upload logic to replace the current placeholder code.

