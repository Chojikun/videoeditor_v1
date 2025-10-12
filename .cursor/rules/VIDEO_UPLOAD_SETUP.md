# Video Upload Setup Guide

## Environment Variables Required

Add these to your `.env.local` file:

```env
# Google Cloud Storage
GOOGLE_CLOUD_PROJECT_ID=your_project_id
GOOGLE_CLOUD_BUCKET=your_bucket_name
GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json
```

## Google Cloud Storage Setup

1. **Create a Google Cloud Project** (if you don't have one)
2. **Enable Cloud Storage API**
3. **Create a Storage Bucket**:
   - Go to Cloud Storage in Google Cloud Console
   - Create a new bucket
   - Set the bucket name in `GOOGLE_CLOUD_BUCKET`
4. **Create Service Account**:
   - Go to IAM & Admin > Service Accounts
   - Create a new service account
   - Grant "Storage Admin" role
   - Create and download the JSON key file
   - Set the path in `GOOGLE_APPLICATION_CREDENTIALS`

## How It Works

### Folder Organization
- Videos are organized by user in the bucket
- Folder name is based on Clerk username (or firstName, or userId as fallback)
- Structure: `bucketname/username/video-files`

### Upload Process
1. User selects a video file (max 500MB)
2. System checks if user folder exists in GCP bucket
3. If folder doesn't exist, creates it with a `.gitkeep` file
4. Uploads video to `bucketname/username/timestamp-filename`
5. Makes file publicly readable
6. Saves video record to database
7. Updates video list

### Features
- ✅ File type validation (video files only)
- ✅ File size validation (max 500MB)
- ✅ Progress tracking during upload
- ✅ Error handling and user feedback
- ✅ Automatic folder creation
- ✅ Public URL generation
- ✅ Database integration

## Usage

1. Go to Dashboard page
2. Click "Upload Video" button
3. Select a video list from dropdown
4. Enter video title and description
5. Choose video file
6. Click "Upload Video"

The video will be uploaded to Google Cloud Storage and added to your selected video list.
