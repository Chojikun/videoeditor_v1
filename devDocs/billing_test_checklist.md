# Billing & Access Control - Test Checklist

## Setup: How to Test Different Plans

### Change User Plan in Clerk
1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Navigate to **Users**
3. Select your test user
4. Click on **Metadata** tab
5. Update `publicMetadata`:
   ```json
   {
     "subscriptionPlan": "free_user_plan"
   }
   ```
6. Save changes
7. Sign out and sign back in to the app

**Available Plans**:
- `free_user_plan` - Free Plan
- `basic_plan` - Basic Plan
- `growth_plan` - Growth Plan
- `pro_plan` - Pro Plan

---

## Test Checklist

### ✅ Free Plan Testing

**What Should Work**:
- [ ] Can access `/storytelling` page
- [ ] Can access `/text-to-image` page
- [ ] Can view videos on dashboard
- [ ] Can click on video to view details

**What Should Be Locked**:
- [ ] `/generate` page shows upgrade prompt (requires Basic+)
- [ ] `/gen-image-to-video` page shows upgrade prompt (requires Basic+)
- [ ] `/create-video-story` page shows upgrade prompt (requires Growth+)
- [ ] `/social-media` page shows upgrade prompt (requires Pro)
- [ ] Dashboard: Upload button shows lock icon with "Growth+" badge
- [ ] Dashboard: Lists button shows lock icon with "Pro" badge
- [ ] Dashboard: "Create Video Story" button shows lock with "Growth+" badge
- [ ] Dashboard: Text-to-Video button shows lock with "Basic+" badge
- [ ] Dashboard: Image-to-Video button shows lock with "Basic+" badge
- [ ] Video detail page: Shows "View Only" badge on editor
- [ ] Video detail page: Shows upgrade prompt for full editor
- [ ] Video detail page: Only "Preview" tab is visible
- [ ] Plan badge shows "Free Plan"

---

### ✅ Basic Plan Testing

**What Should Work**:
- [ ] Can access `/storytelling` page
- [ ] Can access `/text-to-image` page
- [ ] Can access `/generate` page (text-to-video)
- [ ] Can access `/gen-image-to-video` page
- [ ] Can generate AI videos from text
- [ ] Can generate AI videos from images
- [ ] Can view videos on dashboard
- [ ] Dashboard: Text-to-Video button is enabled
- [ ] Dashboard: Image-to-Video button is enabled

**What Should Be Locked**:
- [ ] `/create-video-story` page shows upgrade prompt (requires Growth+)
- [ ] `/social-media` page shows upgrade prompt (requires Pro)
- [ ] Dashboard: Upload button shows lock icon with "Growth+" badge
- [ ] Dashboard: Lists button shows lock icon with "Pro" badge
- [ ] Dashboard: "Create Video Story" button shows lock with "Growth+" badge
- [ ] Video detail page: Shows "View Only" badge on editor
- [ ] Video detail page: Shows upgrade prompt for full editor
- [ ] Video detail page: Only "Preview" tab is visible
- [ ] Plan badge shows "Basic Plan"

---

### ✅ Growth Plan Testing

**What Should Work**:
- [ ] Can access `/storytelling` page
- [ ] Can access `/text-to-image` page
- [ ] Can access `/generate` page (text-to-video)
- [ ] Can access `/gen-image-to-video` page
- [ ] Can access `/create-video-story` page
- [ ] Can generate AI videos from text
- [ ] Can generate AI videos from images
- [ ] Can create multi-scene video stories
- [ ] Dashboard: Upload button is enabled
- [ ] Dashboard: Can upload images
- [ ] Dashboard: Can upload videos
- [ ] Dashboard: "Create Video Story" button is enabled
- [ ] Video detail page: NO "View Only" badge
- [ ] Video detail page: Shows all 3 tabs (Preview, Add Clips, Edit)
- [ ] Video detail page: Can add clips to video
- [ ] Video detail page: Can reorder clips
- [ ] Video detail page: Can remove clips
- [ ] Video detail page: Can export edited video
- [ ] Plan badge shows "Growth Plan"

**What Should Be Locked**:
- [ ] `/social-media` page shows upgrade prompt (requires Pro)
- [ ] Dashboard: Lists button shows lock icon with "Pro" badge
- [ ] Dashboard: Social Media card shows locked overlay with "Pro Plan Required"

---

### ✅ Pro Plan Testing

**What Should Work** (Everything):
- [ ] Can access `/storytelling` page
- [ ] Can access `/text-to-image` page
- [ ] Can access `/generate` page (text-to-video)
- [ ] Can access `/gen-image-to-video` page
- [ ] Can access `/create-video-story` page
- [ ] Can access `/social-media` page
- [ ] Can generate AI videos from text
- [ ] Can generate AI videos from images
- [ ] Can create multi-scene video stories
- [ ] Dashboard: Upload button is enabled
- [ ] Dashboard: Lists button is enabled with dropdown menu
- [ ] Dashboard: Can access Image Lists
- [ ] Dashboard: Can access Video Lists
- [ ] Dashboard: Can access Schedule Uploads
- [ ] Dashboard: Social Media card is fully accessible
- [ ] Dashboard: Can connect TikTok account
- [ ] Dashboard: Can connect YouTube account
- [ ] Dashboard: Can connect Instagram account
- [ ] Video detail page: Shows all 3 tabs (Preview, Add Clips, Edit)
- [ ] Video detail page: Full editor functionality
- [ ] Plan badge shows "Pro Plan"

**No Features Should Be Locked**

---

## Visual Indicators to Check

### Lock Icons
- [ ] Locked features show lock icon (🔒)
- [ ] Locked features show required plan badge (e.g., "Growth+", "Pro")
- [ ] Locked buttons are semi-transparent/grayed out

### Upgrade Prompts
- [ ] Locked pages show full-page upgrade prompt with:
  - Feature name
  - Required plan badge
  - Description
  - Upgrade button linking to `/pricing`
  - Feature preview (blurred)

### Dashboard Cards
- [ ] Plan badge displays correct plan in header
- [ ] Locked features have overlay with:
  - Lock icon
  - Required plan text
  - "Upgrade" button

### Video Editor
- [ ] Free/Basic: "View Only" badge visible
- [ ] Free/Basic: Upgrade prompt card shows:
  - List of locked features
  - "Upgrade to Growth Plan" button
- [ ] Growth/Pro: No "View Only" badge
- [ ] Growth/Pro: All tabs visible and functional

---

## Navigation Tests

### From Dashboard
- [ ] Clicking enabled features navigates to feature page
- [ ] Clicking locked features shows overlay (doesn't navigate)
- [ ] Upgrade buttons link to `/pricing`

### From Feature Pages
- [ ] "Back to Dashboard" button works
- [ ] Protected routes redirect to upgrade prompt if no access
- [ ] Protected routes show content if has access

---

## Edge Cases

### Plan Changes
- [ ] After changing plan in Clerk, sign out and sign in
- [ ] New plan permissions take effect immediately
- [ ] Previously locked features become accessible
- [ ] Previously accessible features become locked (if downgraded)

### Video Access
- [ ] Can view any video regardless of plan
- [ ] Editor functionality depends on plan (view-only vs full)
- [ ] AI-generated videos show generation details
- [ ] Manually uploaded videos (when available) work correctly

---

## Common Issues & Solutions

### "Feature still locked after plan upgrade"
**Solution**: 
1. Sign out completely
2. Clear browser cache (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)
3. Sign back in
4. Verify plan in Clerk Dashboard matches intended plan

### "Plan badge not updating"
**Solution**:
- Check `publicMetadata` in Clerk Dashboard
- Ensure exact plan ID is used: `free_user_plan`, `basic_plan`, `growth_plan`, or `pro_plan`
- Sign out and sign back in

### "Video editor always view-only"
**Solution**:
- Verify plan is `growth_plan` or `pro_plan`
- Check that `canAccessFullVideoEditor()` returns true
- Refresh the video detail page

---

## Success Criteria

### Free Plan
✅ Can use storytelling and text-to-image only
✅ All other features show upgrade prompts
✅ Clear indication of plan limitations

### Basic Plan  
✅ Can use AI video generation (text & image-to-video)
✅ Upload and full editor still locked
✅ Clear path to Growth plan upgrade

### Growth Plan
✅ Can use uploads and full video editor
✅ Social media still locked
✅ Full creative workflow unlocked

### Pro Plan
✅ All features accessible
✅ No locked indicators
✅ Complete platform access

---

## Automated Test Script (Optional)

If you have a testing framework, you can automate these checks:

```typescript
describe('Billing Access Control', () => {
  describe('Free Plan', () => {
    beforeEach(() => {
      // Set user plan to free_user_plan
      cy.setUserPlan('free_user_plan');
      cy.login();
    });

    it('should allow access to storytelling', () => {
      cy.visit('/storytelling');
      cy.contains('AI Story Generator').should('be.visible');
    });

    it('should block access to generate', () => {
      cy.visit('/generate');
      cy.contains('Basic Plan Required').should('be.visible');
    });

    // Add more tests...
  });

  // Add tests for other plans...
});
```

---

## Notes

- Plan changes require sign out/sign in to take effect
- Some features may take a few seconds to update after plan change
- Test with real user accounts in development, not production
- Keep test accounts separate from production users
- Document any bugs or unexpected behavior

## Report Issues

If you find any issues during testing:
1. Note the current plan
2. Note the feature/page affected
3. Note expected vs actual behavior
4. Check browser console for errors
5. Verify plan in Clerk Dashboard

Happy testing! 🚀

