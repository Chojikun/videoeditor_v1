# Google Cloud Storage Video Upload Setup

This guide explains how to set up Google Cloud Storage integration for video uploads in the video editor application.

## Prerequisites

1. Google Cloud Platform account
2. Existing project environment variables configured

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Note your **Project ID** (you'll need this for environment variables)

## Step 2: Enable Cloud Storage API

1. Navigate to "APIs & Services" > "Library"
2. Search for "Cloud Storage API"
3. Click "Enable"

## Step 3: Create Storage Bucket

1. Go to "Cloud Storage" > "Buckets"
2. Click "Create Bucket"
3. Configure bucket:
   - **Name**: Choose a globally unique name (e.g., `your-app-videos-bucket`)
   - **Location**: Choose region closest to your users
   - **Storage Class**: Standard
   - **Access Control**: Fine-grained
4. Note your **Bucket Name**

## Step 4: Create Service Account

1. Go to "IAM & Admin" > "Service Accounts"
2. Click "Create Service Account"
3. Fill in details:
   - **Name**: `video-editor-service`
   - **Description**: `Service account for video editor app`
4. Grant roles:
   - `Storage Object Admin` (for upload/delete)
   - `Storage Object Viewer` (for read access)

## Step 5: Generate Service Account Key

1. Click on the created service account
2. Go to "Keys" tab
3. Click "Add Key" > "Create New Key"
4. Choose "JSON" format
5. Download the key file
6. **Keep this file secure and never commit it to version control!**

## Step 6: Configure Environment Variables

Add these variables to your `.env.local` file:

```env
# Google Cloud Storage Configuration
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_CLOUD_BUCKET=your-bucket-name
GOOGLE_APPLICATION_CREDENTIALS=./path/to/your/service-account-key.json
```

Replace the values with your actual:
- Project ID from Step 1
- Bucket name from Step 3
- Path to the JSON key file from Step 5

## Step 7: Test Upload Functionality

1. Start your development server: `npm run dev`
2. Go to the Dashboard page
3. Click "Upload Video" button
4. Fill in the form and select a video file
5. Click "Upload Video"

The video should be uploaded to your GCP bucket and saved to your MongoDB database.

## File Organization

Videos are automatically organized in your bucket with this structure:
```
your-bucket-name/
└── videos/
    └── [userId]/
        ├── .gitkeep
        ├── timestamp-video-title.mp4
        └── timestamp-another-video.mp4
```

Each user gets their own folder based on their Clerk user ID.

## Security Notes

- Keep your service account key file secure
- Never commit `.env.local` or service account keys to version control
- Use different service accounts for development and production
- Consider implementing additional access controls for production use

## Troubleshooting

### Common Issues

1. **"Unauthorized" errors**: Check that your service account has the correct roles
2. **"Bucket not found"**: Verify bucket name in environment variables
3. **"File upload failed"**: Check file size (max 500MB) and type (video files only)

### Environment Validation

The app will automatically validate your GCP environment variables on startup. Check the console for any missing or invalid configuration.
