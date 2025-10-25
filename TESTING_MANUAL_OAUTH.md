# Testing Manual OAuth Credentials Implementation

## ✅ Fixed Issues
- **Next.js 15 searchParams:** Updated to properly await `searchParams` as a Promise
- **All linter errors:** Resolved - no errors found

## 🚀 Development Server
The dev server should be running at: `http://localhost:3000`

## 🧪 Testing Steps

### Test 1: Navigate to Social Media Page
1. Open browser: `http://localhost:3000`
2. Sign in with Clerk (if not already signed in)
3. Navigate to: `http://localhost:3000/dashboard/social-media`
4. **Expected Result:** You should see the Social Media Accounts page with platform connection buttons

---

### Test 2: TikTok Connection Flow

#### Step 1: Navigate to TikTok Credentials Page
1. Click "Connect TikTok" button
2. **Expected Result:** You should be redirected to `/dashboard/social-media/connect/tiktok`
3. **Expected Result:** Page shows instructions and a form with fields:
   - Client Key
   - Client Secret
   - Access Token
   - Refresh Token
   - Open ID
   - Expires In

#### Step 2: Enter Test Credentials (Mock Data)
Use these test values to verify the form works:
```
Client Key: test_tiktok_client_key_123
Client Secret: test_tiktok_client_secret_456
Access Token: test_tiktok_access_token_789
Refresh Token: test_tiktok_refresh_token_abc
Open ID: test_tiktok_open_id_xyz
Expires In: 86400
```

#### Step 3: Save Credentials
1. Fill in all fields with test data
2. Click "Save Credentials" button
3. **Expected Result:** 
   - Button shows "Saving..." during operation
   - Success message appears: "TikTok credentials saved successfully!"
   - "Validate Connection" button becomes enabled

#### Step 4: Validate Connection
1. Click "Validate Connection" button
2. **Expected Result:**
   - Button shows "Validating..." during operation
   - Validation result appears (will likely fail with test credentials)
   - If fail: Shows error message with API response
   - If success (with real credentials): Shows "✅ tiktok connection is valid"

#### Step 5: Return to Dashboard
1. Click "Back to Social Media" button
2. **Expected Result:** Redirected to `/dashboard/social-media`
3. **Expected Result:** TikTok should appear in connected accounts list

---

### Test 3: YouTube Connection Flow

#### Step 1: Navigate to YouTube Credentials Page
1. On Social Media page, click "Connect YouTube" button
2. **Expected Result:** Redirected to `/dashboard/social-media/connect/youtube`
3. **Expected Result:** Page shows instructions and form with fields:
   - Client ID
   - Client Secret
   - Access Token
   - Refresh Token
   - Expires In

#### Step 2: Enter Test Credentials (Mock Data)
```
Client ID: test_youtube_client_id_123.apps.googleusercontent.com
Client Secret: test_youtube_client_secret_456
Access Token: test_youtube_access_token_789
Refresh Token: test_youtube_refresh_token_abc
Expires In: 3600
```

#### Step 3: Save Credentials
1. Fill in all fields with test data
2. Click "Save Credentials" button
3. **Expected Result:**
   - Success message appears with channel name (or "Unknown" for test data)
   - "Validate Connection" button becomes enabled

#### Step 4: Validate Connection
1. Click "Validate Connection" button
2. **Expected Result:**
   - Validation result appears
   - Will likely fail with test credentials showing API error

#### Step 5: Return to Dashboard
1. Click "Back to Social Media"
2. **Expected Result:** YouTube appears in connected accounts

---

### Test 4: Instagram Connection Flow

#### Step 1: Navigate to Instagram Credentials Page
1. On Social Media page, click "Connect Instagram" button
2. **Expected Result:** Redirected to `/dashboard/social-media/connect/instagram`
3. **Expected Result:** Page shows instructions and form with fields:
   - App ID
   - App Secret
   - Access Token
   - Instagram Business Account ID
   - Facebook Page ID
   - Expires In

#### Step 2: Enter Test Credentials (Mock Data)
```
App ID: test_instagram_app_id_123
App Secret: test_instagram_app_secret_456
Access Token: test_instagram_access_token_789
Instagram Business Account ID: test_ig_business_account_xyz
Facebook Page ID: test_fb_page_id_abc
Expires In: 5184000
```

#### Step 3: Save Credentials
1. Fill in all fields with test data
2. Click "Save Credentials" button
3. **Expected Result:**
   - Success message appears with username (or "Unknown" for test data)
   - "Validate Connection" button becomes enabled

#### Step 4: Validate Connection
1. Click "Validate Connection" button
2. **Expected Result:**
   - Validation result appears
   - Will likely fail with test credentials showing API error

#### Step 5: Return to Dashboard
1. Click "Back to Social Media"
2. **Expected Result:** Instagram appears in connected accounts

---

## 📊 Database Verification

### Check MongoDB for Saved Credentials

After saving credentials, you can verify they're in MongoDB:

1. Connect to your MongoDB database
2. Find the `social_media_accounts` collection
3. Look for documents with your `userId`

**Expected Document Structure:**
```json
{
  "_id": ObjectId("..."),
  "userId": "user_...",
  "platform": "tiktok" | "youtube" | "instagram",
  "accessToken": "test_...",
  "refreshToken": "test_...",
  "tokenType": "Bearer",
  "expiresAt": ISODate("..."),
  "scope": [...],
  "platformUserId": "...",
  "isActive": true,
  "lastRefreshed": ISODate("..."),
  "createdAt": ISODate("..."),
  "updatedAt": ISODate("...")
}
```

---

## ✅ Expected Behaviors

### Form Validation
- **Empty Fields:** Form won't submit if required fields are empty
- **Invalid Expires In:** Zod validates it must be a positive number
- **Type Validation:** All fields validated by Zod schemas

### Save Operation
- **During Save:** Button shows "Saving..." and is disabled
- **Success:** Green success message appears
- **Error:** Red error message appears with details
- **MongoDB:** Credentials are saved with userId association

### Validate Operation
- **Before Save:** Button is disabled until credentials are saved
- **During Validate:** Button shows "Validating..." and is disabled
- **Valid Credentials:** Green success message with "✅"
- **Invalid Credentials:** Red error message with "❌" and API error details
- **Account Status:** `isActive` flag updated in database

### Navigation
- **Connect Button:** Navigates to credential entry page
- **Back Button:** Returns to `/dashboard/social-media`
- **After Save:** User stays on page to validate
- **Browser Back:** Works normally

---

## 🧪 Real Credentials Testing

### To Test with Real TikTok Credentials:
1. Go to https://developers.tiktok.com
2. Create an app and get credentials
3. Complete OAuth flow to get tokens
4. Enter real credentials in the form
5. Validation should succeed

### To Test with Real YouTube Credentials:
1. Go to https://console.cloud.google.com
2. Create project and enable YouTube Data API v3
3. Create OAuth 2.0 credentials
4. Complete OAuth flow to get tokens
5. Enter real credentials in the form
6. Validation should succeed and show channel name

### To Test with Real Instagram Credentials:
1. Go to https://developers.facebook.com
2. Create app and add Instagram product
3. Connect Instagram Business Account
4. Complete OAuth flow to get tokens
5. Enter real credentials in the form
6. Validation should succeed and show username

---

## 🐛 Common Issues & Solutions

### Issue: "Failed to save credentials"
- **Check:** MongoDB connection string in `.env`
- **Check:** User is authenticated with Clerk
- **Check:** All required fields are filled

### Issue: Validation always fails
- **Expected:** Test credentials will fail validation
- **Solution:** Use real OAuth credentials from platform
- **Check:** Access token is valid and not expired

### Issue: Can't see saved accounts
- **Check:** Browser console for errors
- **Check:** MongoDB has the documents
- **Check:** `getSocialMediaAccounts()` is working

### Issue: Page not found
- **Check:** Server is running
- **Check:** Routes exist in `src/app/dashboard/social-media/connect/`
- **Clear:** Next.js cache and restart server

---

## 📝 Testing Checklist

Use this checklist to verify all functionality:

### TikTok
- [ ] Navigate to TikTok credential page
- [ ] Form displays correctly with all fields
- [ ] Instructions are clear and helpful
- [ ] Can enter test credentials
- [ ] Save button works and shows loading state
- [ ] Success message appears after save
- [ ] Validate button becomes enabled after save
- [ ] Validate button works and shows result
- [ ] Back button returns to dashboard
- [ ] TikTok appears in connected accounts

### YouTube
- [ ] Navigate to YouTube credential page
- [ ] Form displays correctly with all fields
- [ ] Instructions are clear and helpful
- [ ] Can enter test credentials
- [ ] Save button works and shows loading state
- [ ] Success message appears with channel info
- [ ] Validate button becomes enabled after save
- [ ] Validate button works and shows result
- [ ] Back button returns to dashboard
- [ ] YouTube appears in connected accounts

### Instagram
- [ ] Navigate to Instagram credential page
- [ ] Form displays correctly with all fields
- [ ] Instructions are clear and helpful
- [ ] Can enter test credentials
- [ ] Save button works and shows loading state
- [ ] Success message appears with username
- [ ] Validate button becomes enabled after save
- [ ] Validate button works and shows result
- [ ] Back button returns to dashboard
- [ ] Instagram appears in connected accounts

### General
- [ ] All pages require authentication
- [ ] UI uses shadcn/ui components
- [ ] Forms are responsive
- [ ] Error messages are helpful
- [ ] Success messages are clear
- [ ] Loading states work correctly
- [ ] No console errors
- [ ] No linter errors
- [ ] MongoDB saves credentials correctly
- [ ] User can only see their own credentials

---

## 🎉 Success Criteria

The implementation is successful when:

1. ✅ All three platforms have working credential entry pages
2. ✅ Forms accept and validate input correctly
3. ✅ Credentials save to MongoDB with proper user association
4. ✅ Validation feature tests credentials against platform APIs
5. ✅ UI provides clear feedback for all operations
6. ✅ Navigation works smoothly between pages
7. ✅ No errors in console or terminal
8. ✅ Real credentials can be validated successfully
9. ✅ All security measures are in place
10. ✅ Documentation is complete and accurate

---

## 📞 Support

If you encounter issues:
1. Check browser console for errors
2. Check terminal for server errors
3. Verify MongoDB connection
4. Verify Clerk authentication
5. Review `MANUAL_OAUTH_CREDENTIALS_IMPLEMENTATION.md` for details
6. Check that all dependencies are installed: `npm install`

