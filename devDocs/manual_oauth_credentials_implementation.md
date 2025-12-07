# Manual OAuth Credentials Implementation

This document describes the implementation of manual OAuth credential entry for TikTok, YouTube, and Instagram platforms.

## Overview

Instead of using automatic OAuth flows, users can now manually enter their OAuth credentials for each platform. This provides more flexibility and control over the authentication process.

## Architecture

### 1. Database Storage (MongoDB)

All credentials are stored in MongoDB using the existing `social_media_accounts` collection with the following structure:

```typescript
{
  userId: string,              // Clerk user ID
  platform: "tiktok" | "youtube" | "instagram",
  accessToken: string,
  refreshToken?: string,
  tokenType: string,
  expiresAt: Date,
  scope: string[],
  platformUserId: string,
  platformUsername?: string,
  // Platform-specific fields...
  isActive: boolean,
  lastRefreshed: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### 2. Validation Schemas (Zod)

Three new validation schemas were added in `src/lib/validations/social-media-auth.ts`:

#### TikTok Credentials Schema
```typescript
{
  clientKey: string,
  clientSecret: string,
  accessToken: string,
  refreshToken: string,
  openId: string,
  expiresIn: number (default: 86400)
}
```

#### YouTube Credentials Schema
```typescript
{
  clientId: string,
  clientSecret: string,
  accessToken: string,
  refreshToken: string,
  expiresIn: number (default: 3600)
}
```

#### Instagram Credentials Schema
```typescript
{
  appId: string,
  appSecret: string,
  accessToken: string,
  instagramBusinessAccountId: string,
  facebookPageId: string,
  expiresIn: number (default: 5184000)
}
```

### 3. Server Actions

Four new server actions were added in `src/lib/actions/social-media-auth.ts`:

#### `saveManualTikTokCredentials(input)`
- Validates and saves TikTok credentials to MongoDB
- Associates credentials with authenticated user
- Returns account ID for validation

#### `saveManualYouTubeCredentials(input)`
- Validates and saves YouTube credentials to MongoDB
- Fetches YouTube channel information using the access token
- Returns account ID and channel name

#### `saveManualInstagramCredentials(input)`
- Validates and saves Instagram credentials to MongoDB
- Fetches Instagram account information using the access token
- Returns account ID and username

#### `validatePlatformConnection(accountId, platform)`
- Validates OAuth credentials by making API calls to the respective platform
- Updates account status (isActive) based on validation result
- Returns validation result with success/error message

## Pages & Routes

### TikTok Connection Page
**Route:** `/dashboard/social-media/connect/tiktok`

**Features:**
- Instructions on how to get TikTok credentials
- Form to enter Client Key, Client Secret, Access Token, Refresh Token, and Open ID
- Save button to store credentials in MongoDB
- Validate button to test the connection
- Back button to return to social media dashboard

### YouTube Connection Page
**Route:** `/dashboard/social-media/connect/youtube`

**Features:**
- Instructions on how to get YouTube/Google OAuth credentials
- Form to enter Client ID, Client Secret, Access Token, and Refresh Token
- Save button to store credentials in MongoDB (also fetches channel info)
- Validate button to test the connection
- Back button to return to social media dashboard

### Instagram Connection Page
**Route:** `/dashboard/social-media/connect/instagram`

**Features:**
- Instructions on how to get Instagram/Facebook credentials
- Form to enter App ID, App Secret, Access Token, Instagram Business Account ID, and Facebook Page ID
- Save button to store credentials in MongoDB (also fetches account info)
- Validate button to test the connection
- Back button to return to social media dashboard

## Form Components

### TikTokCredentialsForm
**Location:** `src/components/social-media/tiktok-credentials-form.tsx`

**Features:**
- Client-side form with validation
- Save credentials functionality
- Validate connection functionality
- Real-time error and success feedback
- Disabled state during operations

### YouTubeCredentialsForm
**Location:** `src/components/social-media/youtube-credentials-form.tsx`

**Features:**
- Client-side form with validation
- Save credentials functionality (with channel info fetch)
- Validate connection functionality
- Real-time error and success feedback
- Disabled state during operations

### InstagramCredentialsForm
**Location:** `src/components/social-media/instagram-credentials-form.tsx`

**Features:**
- Client-side form with validation
- Save credentials functionality (with account info fetch)
- Validate connection functionality
- Real-time error and success feedback
- Disabled state during operations

## Updated Components

### PlatformConnectButton
**Location:** `src/components/social-media/platform-connect-button.tsx`

**Changes:**
- Removed automatic OAuth flow
- Now navigates to manual credential entry pages
- Updated for TikTok, YouTube, and Instagram platforms

## User Flow

### 1. Connect Platform
1. User navigates to `/dashboard/social-media`
2. User clicks "Connect TikTok", "Connect YouTube", or "Connect Instagram"
3. User is redirected to the respective credential entry page

### 2. Enter Credentials
1. User reads the instructions on how to obtain OAuth credentials
2. User fills in the credential form with their OAuth keys and tokens
3. User clicks "Save Credentials"
4. System validates input using Zod schema
5. System saves credentials to MongoDB associated with user ID
6. System shows success message with saved account information

### 3. Validate Connection
1. After saving credentials, "Validate Connection" button becomes enabled
2. User clicks "Validate Connection"
3. System makes API call to the platform using saved credentials
4. System updates account status based on validation result
5. System shows validation result (success or failure with error message)

### 4. Return to Dashboard
1. User clicks "Back to Social Media"
2. User is redirected to `/dashboard/social-media`
3. Connected accounts are displayed with status

## Security Features

### 1. Authentication
- All pages require Clerk authentication
- Only authenticated users can access credential entry pages
- User ID is automatically associated with saved credentials

### 2. Data Protection
- All credentials are stored in MongoDB with user association
- Access tokens are never exposed in client-side code
- Server actions validate user ownership before operations

### 3. Input Validation
- Zod schemas validate all input fields
- Required fields are enforced
- Type validation for all credential fields

### 4. Connection Validation
- Credentials are tested against platform APIs
- Invalid credentials are flagged in the database
- Account status is updated based on validation results

## API Endpoints Used

### TikTok
- **User Info:** `https://open.tiktokapis.com/v2/user/info/`
- Used to fetch user display name and validate access token

### YouTube
- **Channel Info:** `https://www.googleapis.com/youtube/v3/channels`
- Used to fetch channel details and validate access token

### Instagram
- **Account Info:** `https://graph.facebook.com/v18.0/{account_id}`
- Used to fetch Instagram username and validate access token

## Error Handling

### Form Validation Errors
- Zod validation errors are displayed in the form
- Field-specific error messages guide the user

### Save Errors
- Network errors are caught and displayed
- Database errors are logged and user-friendly messages shown
- Invalid credentials result in error messages

### Validation Errors
- Platform API errors are caught and displayed
- Account status is updated to reflect connection status
- Error details are stored in the database for debugging

## Testing Guide

### TikTok Connection Test
1. Navigate to `/dashboard/social-media`
2. Click "Connect TikTok"
3. Enter valid TikTok credentials
4. Click "Save Credentials"
5. Verify success message appears
6. Click "Validate Connection"
7. Verify validation result shows success
8. Click "Back to Social Media"
9. Verify TikTok appears as connected

### YouTube Connection Test
1. Navigate to `/dashboard/social-media`
2. Click "Connect YouTube"
3. Enter valid YouTube/Google OAuth credentials
4. Click "Save Credentials"
5. Verify success message with channel name appears
6. Click "Validate Connection"
7. Verify validation result shows success
8. Click "Back to Social Media"
9. Verify YouTube appears as connected

### Instagram Connection Test
1. Navigate to `/dashboard/social-media`
2. Click "Connect Instagram"
3. Enter valid Instagram/Facebook credentials
4. Click "Save Credentials"
5. Verify success message with username appears
6. Click "Validate Connection"
7. Verify validation result shows success
8. Click "Back to Social Media"
9. Verify Instagram appears as connected

## Future Enhancements

### Potential Improvements
1. **OAuth Flow Integration:** Add automatic OAuth flow as an alternative to manual entry
2. **Token Refresh:** Implement automatic token refresh before expiration
3. **Multiple Accounts:** Allow users to connect multiple accounts per platform
4. **Credential Import:** Allow importing credentials from files
5. **Connection Status Dashboard:** Show real-time connection status for all platforms
6. **Webhook Integration:** Set up webhooks for platform events
7. **Analytics:** Track usage metrics for connected accounts

## Technical Notes

### Dependencies
- **MongoDB:** Native driver for credential storage
- **Zod:** Schema validation for input data
- **Clerk:** User authentication and authorization
- **Next.js 15:** App router for page routing
- **shadcn/ui:** UI components for forms and layouts

### Database Collections
- `social_media_accounts`: Stores OAuth credentials and metadata
- `token_refresh_logs`: Tracks token refresh operations (future use)

### Environment Variables Required
- `MONGODB_KEY`: MongoDB connection string
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Clerk public key
- `CLERK_SECRET_KEY`: Clerk secret key

## Conclusion

This implementation provides a flexible and secure way for users to manually enter and manage their OAuth credentials for TikTok, YouTube, and Instagram. The system validates credentials, stores them securely in MongoDB, and provides real-time validation feedback to ensure successful connections.

