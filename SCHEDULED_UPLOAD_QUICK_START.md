# Scheduled Upload Feature - Quick Reference

## Key Files Modified/Created

### Created Files ✅
1. **`/src/db/scheduled-upload-schema.ts`** - MongoDB schema for scheduled uploads
2. **`/src/lib/validations/scheduled-uploads.ts`** - Zod validation schemas
3. **`/src/lib/actions/scheduled-uploads.ts`** - Server actions (create, read, update, cancel, delete)
4. **`/src/app/schedule-upload/page.tsx`** - Main schedule upload page
5. **`/src/components/schedule-video-card.tsx`** - Video card with calendar picker
6. **`/src/app/api/scheduler/route.ts`** - Background scheduler API
7. **`/vercel.json`** - Cron job configuration

### Modified Files ✅
1. **`/src/app/video-lists/page.tsx`** - Already has Schedule Upload button (lines 146-157)
2. **`/src/app/dashboard/page.tsx`** - Already has Schedule Uploads in dropdown (lines 84-89)

## Quick Start

### 1. Setup Environment Variable
```bash
# Generate a secure secret
openssl rand -hex 32

# Add to .env.local
SCHEDULER_SECRET=your_generated_secret_here
```

### 2. Test Locally
```bash
# Start dev server
npm run dev

# In another terminal, trigger scheduler manually
curl -X POST http://localhost:3000/api/scheduler \
  -H "Authorization: Bearer YOUR_SCHEDULER_SECRET"
```

### 3. User Flow
1. Connect social media account: **Dashboard** → **Social Media Accounts**
2. Schedule upload: **Dashboard** → **Lists** → **Schedule Uploads**
3. Click **Schedule Upload** on any video
4. Select date, time, and platforms
5. Add captions/descriptions
6. Click **Schedule**

### 4. Scheduler Operation
- Runs every 5 minutes (configured in `vercel.json`)
- Checks for uploads where `scheduledDate <= now` and `status = "scheduled"`
- Updates status to "processing" → "completed" or "failed"
- Logs all operations to `scheduled_upload_logs` collection

## MongoDB Collections

### `scheduled_uploads`
Stores scheduled video uploads with platform settings and status.

### `scheduled_upload_logs`
Audit trail of all scheduling operations.

## API Endpoints

### `POST /api/scheduler`
**Description**: Process due scheduled uploads
**Auth**: Requires `Authorization: Bearer SCHEDULER_SECRET` header
**Trigger**: Vercel Cron every 5 minutes

### `GET /api/scheduler`
**Description**: Health check
**Auth**: Requires `Authorization: Bearer SCHEDULER_SECRET` header
**Response**:
```json
{
  "status": "healthy",
  "timestamp": "2025-11-02T...",
  "pendingUploads": 5,
  "dueUploads": 2
}
```

## Server Actions

### `createScheduledUpload(input)`
Create a new scheduled upload.

### `getScheduledUploads(filters?)`
Get all scheduled uploads for authenticated user.

### `updateScheduledUpload(input)`
Update scheduled upload date/time or platforms.

### `cancelScheduledUpload(input)`
Cancel a scheduled upload (sets status to "cancelled").

### `deleteScheduledUpload(id)`
Permanently delete a scheduled upload.

### `getDueScheduledUploads()`
Get uploads ready for processing (scheduler use only).

## Upload Status Flow

```
scheduled → processing → completed
                      ↘ failed
                      
cancelled (manual user action)
```

## Platform Integration (TODO)

Current implementation has **placeholders** for actual API calls:
- TikTok: Line 77 in `/api/scheduler/route.ts`
- YouTube: Line 101 in `/api/scheduler/route.ts`
- Instagram: Line 125 in `/api/scheduler/route.ts`

Replace with actual API integration using respective platform SDKs.

## Vercel Deployment

### With Vercel Pro Plan
- Cron jobs automatically configured via `vercel.json`
- No additional setup required

### Without Vercel Pro (Hobby Plan)
Use external cron service:
- **cron-job.org** (Free)
- **GitHub Actions** (Free)
- **EasyCron** (Freemium)

See `SCHEDULED_UPLOAD_IMPLEMENTATION.md` for detailed setup.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Scheduler not running | Check SCHEDULER_SECRET, verify Vercel Pro plan or external cron |
| Uploads not processing | Check social media OAuth tokens, review logs |
| Calendar not showing | Install date-fns: `npm install date-fns` |
| Unauthorized error | Verify Authorization header format: `Bearer SECRET` |

## Security Features

✅ Scheduler API requires secret token
✅ User ownership verification on all operations
✅ Input validation with Zod schemas
✅ OAuth tokens encrypted in MongoDB
✅ Timezone-aware scheduling

## Next Implementation Steps

1. Integrate actual TikTok upload API
2. Integrate actual YouTube upload API
3. Integrate actual Instagram upload API
4. Add retry mechanism for failed uploads
5. Implement email notifications
6. Add bulk scheduling feature

---

For full documentation, see `SCHEDULED_UPLOAD_IMPLEMENTATION.md`

