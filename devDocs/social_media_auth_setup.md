# Social Media OAuth Setup Guide

This guide explains how to set up OAuth authentication for TikTok, YouTube, and Instagram in the video editor project.

## Table of Contents
1. [Overview](#overview)
2. [Environment Variables](#environment-variables)
3. [TikTok Setup](#tiktok-setup)
4. [YouTube Setup](#youtube-setup)
5. [Instagram Setup](#instagram-setup)
6. [MongoDB Setup](#mongodb-setup)
7. [Testing OAuth Flow](#testing-oauth-flow)
8. [Troubleshooting](#troubleshooting)

## Overview

The social media OAuth system allows users to:
- Connect their TikTok, YouTube, and Instagram accounts
- Publish content directly from the video editor
- Automatically refresh tokens before expiration
- Manage multiple connected accounts

### Architecture

```
User clicks "Connect" → OAuth Provider → Authorization Code → 
Server Exchange → Access/Refresh Tokens → MongoDB Storage → 
Automatic Token Refresh → Content Publishing
```

## Environment Variables

Add these variables to your `.env.local` file:

```env
# Application URL (required for OAuth callbacks)
NEXT_PUBLIC_APP_URL=http://localhost:3000  # Change to your production URL

# TikTok OAuth
TIKTOK_CLIENT_KEY=your_tiktok_client_key
TIKTOK_CLIENT_SECRET=your_tiktok_client_secret

# YouTube (Google OAuth)
YOUTUBE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
YOUTUBE_CLIENT_SECRET=your_google_client_secret

# Instagram (Facebook OAuth)
INSTAGRAM_APP_ID=your_facebook_app_id
INSTAGRAM_APP_SECRET=your_facebook_app_secret

# MongoDB (existing)
MONGODB_URI=your_mongodb_connection_string

# Clerk (existing)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
CLERK_SECRET_KEY=your_clerk_secret
```

## TikTok Setup

### 1. Create TikTok Developer Account

1. Go to [TikTok for Developers](https://developers.tiktok.com/)
2. Sign up or log in with your TikTok account
3. Complete the registration process

### 2. Create an App

1. Navigate to **Manage apps** in the developer portal
2. Click **Create app**
3. Fill in app details:
   - **App name**: Your Video Editor
   - **App category**: Social Media
   - **Description**: Video editor with social media publishing
   - **Privacy Policy URL**: Your privacy policy URL
   - **Terms of Service URL**: Your terms of service URL

### 3. Configure OAuth Settings

1. In your app settings, go to **Login Kit**
2. Enable **Login Kit**
3. Add redirect URIs:
   ```
   http://localhost:3000/api/auth/callback/tiktok
   https://yourdomain.com/api/auth/callback/tiktok
   ```

### 4. Request Permissions

Request these scopes in the **Permissions** section:
- `user.info.basic` - User profile information
- `video.upload` - Upload videos
- `video.publish` - Publish videos to TikTok

### 5. Get Credentials

1. Copy **Client Key** → Add to `TIKTOK_CLIENT_KEY`
2. Copy **Client Secret** → Add to `TIKTOK_CLIENT_SECRET`

### 6. Submit for Review

- TikTok requires app review before production use
- Test in development with your own account
- Submit for review when ready for production

## YouTube Setup

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **YouTube Data API v3**:
   - Navigate to **APIs & Services** > **Library**
   - Search for "YouTube Data API v3"
   - Click **Enable**

### 2. Configure OAuth Consent Screen

1. Go to **APIs & Services** > **OAuth consent screen**
2. Choose **External** user type
3. Fill in required information:
   - **App name**: Your Video Editor
   - **User support email**: Your email
   - **Developer contact**: Your email
4. Add scopes:
   - `https://www.googleapis.com/auth/youtube.upload`
   - `https://www.googleapis.com/auth/youtube.readonly`
   - `https://www.googleapis.com/auth/youtube`

### 3. Create OAuth Credentials

1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth client ID**
3. Choose **Web application**
4. Configure:
   - **Name**: Video Editor Web Client
   - **Authorized redirect URIs**:
     ```
     http://localhost:3000/api/auth/callback/youtube
     https://yourdomain.com/api/auth/callback/youtube
     ```
5. Click **Create**

### 4. Get Credentials

1. Copy **Client ID** → Add to `YOUTUBE_CLIENT_ID`
2. Copy **Client Secret** → Add to `YOUTUBE_CLIENT_SECRET`

### 5. Quota Management

YouTube API has daily quota limits:
- Default: 10,000 units per day
- Video upload: ~1,600 units
- Monitor usage in Google Cloud Console

## Instagram Setup

### 1. Create Facebook App

1. Go to [Facebook for Developers](https://developers.facebook.com/)
2. Click **My Apps** > **Create App**
3. Choose **Business** as app type
4. Fill in app details:
   - **App name**: Your Video Editor
   - **Contact email**: Your email

### 2. Add Instagram Product

1. In your app dashboard, click **Add Product**
2. Find **Instagram Graph API** and click **Set Up**
3. Complete the setup wizard

### 3. Configure OAuth Settings

1. Go to **Settings** > **Basic**
2. Add **App Domains**: `yourdomain.com`
3. Go to **Products** > **Instagram** > **Settings**
4. Add **Valid OAuth Redirect URIs**:
   ```
   http://localhost:3000/api/auth/callback/instagram
   https://yourdomain.com/api/auth/callback/instagram
   ```

### 4. Connect Instagram Business Account

**Requirements:**
- Instagram Professional Account (Business or Creator)
- Facebook Page connected to Instagram account

**Steps:**
1. Convert Instagram to Professional Account:
   - Settings > Account > Switch to Professional Account
2. Connect to Facebook Page:
   - Settings > Account > Linked Accounts > Facebook
   - Select your Facebook Page

### 5. Get Credentials

1. Copy **App ID** → Add to `INSTAGRAM_APP_ID`
2. Go to **Settings** > **Basic**
3. Copy **App Secret** → Add to `INSTAGRAM_APP_SECRET`

### 6. Request Permissions

In **App Review**, request these permissions:
- `instagram_basic` - Basic profile info
- `instagram_content_publish` - Publish content
- `pages_read_engagement` - Read page data
- `pages_show_list` - Show page list

### 7. Go Live

1. Switch app from **Development** to **Live** mode
2. Complete all required verification steps
3. Privacy Policy and Terms of Service required

## MongoDB Setup

### 1. Create Collections

The collections will be created automatically, but you can create them manually:

```javascript
// MongoDB Shell
use videoeditor_v1

// Create social media accounts collection
db.createCollection("social_media_accounts")

// Create token refresh logs collection
db.createCollection("token_refresh_logs")
```

### 2. Create Indexes

```javascript
// Social media accounts indexes
db.social_media_accounts.createIndex({ userId: 1, platform: 1 }, { unique: true })
db.social_media_accounts.createIndex({ userId: 1 })
db.social_media_accounts.createIndex({ platform: 1 })
db.social_media_accounts.createIndex({ expiresAt: 1 })
db.social_media_accounts.createIndex({ isActive: 1 })
db.social_media_accounts.createIndex({ platformUserId: 1 })

// Token refresh logs indexes
db.token_refresh_logs.createIndex({ userId: 1, timestamp: -1 })
db.token_refresh_logs.createIndex({ accountId: 1, timestamp: -1 })
db.token_refresh_logs.createIndex({ platform: 1, timestamp: -1 })
```

### 3. Data Structure

**social_media_accounts:**
```javascript
{
  _id: ObjectId,
  userId: String,           // Clerk user ID
  platform: String,         // "tiktok" | "youtube" | "instagram"
  accessToken: String,      // OAuth access token
  refreshToken: String,     // OAuth refresh token
  tokenType: String,        // Usually "Bearer"
  expiresAt: Date,         // Token expiration date
  scope: Array<String>,    // Granted permissions
  platformUserId: String,   // User ID on the platform
  platformUsername: String, // Username on the platform
  isActive: Boolean,        // Account status
  lastRefreshed: Date,     // Last token refresh
  createdAt: Date,
  updatedAt: Date,
  lastError: {             // Last error (if any)
    message: String,
    code: String,
    timestamp: Date
  }
}
```

## Testing OAuth Flow

### 1. Start Development Server

```bash
npm run dev
```

### 2. Navigate to Social Media Page

```
http://localhost:3000/dashboard/social-media
```

### 3. Test Connection Flow

1. Click **Connect TikTok/YouTube/Instagram**
2. You'll be redirected to the OAuth provider
3. Authorize the application
4. You'll be redirected back with success message
5. Account should appear in "Connected Accounts"

### 4. Test Token Refresh

1. Wait for token to near expiration (or manually set expiration in DB)
2. Click **Refresh Token** button
3. New expiration date should be set

### 5. Test Disconnect

1. Click **Disconnect** button
2. Confirm the action
3. Account should be removed from list

## Troubleshooting

### Common Issues

#### 1. "Redirect URI mismatch"

**Cause**: OAuth redirect URI doesn't match configured URI

**Solution**:
- Check `NEXT_PUBLIC_APP_URL` in `.env.local`
- Verify redirect URIs in platform settings
- Ensure no trailing slashes
- Use exact same protocol (http vs https)

#### 2. "Invalid client credentials"

**Cause**: Wrong API keys or secrets

**Solution**:
- Double-check all credentials in `.env.local`
- Regenerate credentials if necessary
- Ensure no extra spaces in environment variables

#### 3. "No Instagram Business Account found"

**Cause**: Instagram account not connected to Facebook Page

**Solution**:
1. Convert Instagram to Professional Account
2. Go to Instagram Settings > Account > Linked Accounts
3. Connect to Facebook Page with Business Manager access

#### 4. "YouTube channel not found"

**Cause**: User doesn't have a YouTube channel

**Solution**:
- Create a YouTube channel before connecting
- Use the account that owns the channel

#### 5. "Token refresh failed"

**Cause**: Refresh token expired or revoked

**Solution**:
- Disconnect and reconnect the account
- User may need to re-authorize
- Check platform token limits

### Debug Mode

Enable detailed logging in development:

```typescript
// In your OAuth utility file
const DEBUG = process.env.NODE_ENV === 'development';

if (DEBUG) {
  console.log('OAuth Request:', {
    platform,
    code: code.substring(0, 10) + '...',
    redirectUri,
  });
}
```

### Test Credentials

For development, you can use test credentials from platform sandboxes:
- TikTok: Developer sandbox with test accounts
- YouTube: Test mode with quota limits
- Instagram: Test users in App Dashboard

## Security Best Practices

### 1. Environment Variables

✅ **DO**:
- Store in `.env.local` (gitignored)
- Use different credentials for dev/prod
- Rotate secrets periodically
- Use environment variable validation

❌ **DON'T**:
- Commit secrets to git
- Share credentials publicly
- Use production keys in development
- Hardcode secrets in code

### 2. Token Storage

✅ **DO**:
- Encrypt tokens at rest (MongoDB encryption)
- Use HTTPS for all API calls
- Implement token expiration checks
- Log refresh attempts

❌ **DON'T**:
- Store tokens in localStorage/cookies
- Send tokens to client
- Use expired tokens
- Skip refresh logic

### 3. OAuth State Parameter

✅ **DO**:
- Generate cryptographically secure state
- Verify state on callback
- Use time-limited state values
- Include CSRF protection

❌ **DON'T**:
- Reuse state values
- Skip state verification
- Use predictable state values
- Store state client-side only

## Monitoring & Maintenance

### 1. Token Refresh Monitoring

Set up a cron job to automatically refresh expiring tokens:

```typescript
// Next.js API route: /api/cron/refresh-tokens
export async function GET(request: Request) {
  // Verify cron job authentication
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  // Refresh tokens expiring in next 7 days
  await refreshExpiredTokens();
  
  return Response.json({ success: true });
}
```

### 2. Error Tracking

Monitor OAuth errors in your logging system:
- Failed token exchanges
- Refresh failures
- Invalid credentials
- Rate limit errors

### 3. Usage Metrics

Track OAuth usage:
- Connected accounts per platform
- Token refresh frequency
- Failed authentication attempts
- Account disconnection rate

## Production Checklist

Before going live:

- [ ] All platform apps approved and live
- [ ] Production OAuth redirect URIs configured
- [ ] Environment variables set in production
- [ ] MongoDB indexes created
- [ ] HTTPS enabled
- [ ] Privacy policy and terms of service published
- [ ] Token refresh cron job configured
- [ ] Error monitoring enabled
- [ ] Rate limiting implemented
- [ ] Security audit completed

## Additional Resources

### Documentation
- [TikTok Login Kit](https://developers.tiktok.com/doc/login-kit-web)
- [YouTube Data API](https://developers.google.com/youtube/v3)
- [Instagram Graph API](https://developers.facebook.com/docs/instagram-api)
- [OAuth 2.0 Spec](https://oauth.net/2/)

### Support
- TikTok: [Developer Support](https://developers.tiktok.com/support)
- YouTube: [API Support](https://developers.google.com/youtube/v3/support)
- Instagram: [Platform Support](https://developers.facebook.com/support)

---

**Last Updated**: October 2025
**Version**: 1.0.0

