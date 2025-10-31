# Clerk Billing Implementation Summary

## Overview

This document summarizes the Clerk billing integration setup for the video editor application. All billing rules, constants, and examples have been created to ensure consistent implementation across the application.

## Files Created

### 1. `.cursor/rules/clerk-billing.mdc`
**Comprehensive billing integration guide** covering:
- Application-specific plans and features
- Access control patterns using `has()` and `<Protect>`
- Server-side and client-side implementation examples
- Credit tracking and limit enforcement
- Upgrade prompt patterns
- Error handling
- Security best practices
- Integration with existing video editor features

**When to use**: Reference this file when implementing any billing-related functionality.

### 2. `src/lib/billing-constants.ts`
**Centralized constants and helper functions** including:
- Type-safe plan identifiers (`PLANS`)
- Type-safe feature identifiers (`FEATURES`)
- Feature groupings (credit tiers, editor features, upload features)
- Credit limit mappings
- Display names and descriptions
- Helper functions for credit tier detection

**When to use**: Import these constants instead of using magic strings.

### 3. `CLERK_BILLING_QUICK_START.md`
**Quick reference guide** with:
- Ready-to-use code examples
- Common implementation patterns
- Testing checklist
- Do's and Don'ts
- Complete feature implementation example

**When to use**: When you need a quick example or pattern for implementing a billing feature.

### 4. `.cursorrules` (Updated)
**Main cursor rules updated** with:
- New "Billing & Subscriptions Rules" section
- Reference to clerk-billing rule
- Links to all feature-specific rules

## Application Plans

Your video editor has 4 subscription tiers:

| Plan ID | Display Name | Description |
|---------|--------------|-------------|
| `free_user_plan` | Free | Basic features, 3 video limit |
| `basic_plan` | Basic | Entry-level paid features |
| `growth_plan` | Growth | Advanced capabilities |
| `pro_plan` | Pro | Full feature access |

## Application Features

Your app has 11 features for fine-grained access control:

| Feature ID | Description | Category |
|------------|-------------|----------|
| `3_videos_limit` | Limit to 3 videos | Limit |
| `400_credits` | 400 AI credits | Credits |
| `600_credits` | 600 AI credits | Credits |
| `800_credits` | 800 AI credits | Credits |
| `1000_credits` | 1000 AI credits | Credits |
| `ai_video_gen` | AI video generation access | Core Feature |
| `limited_video_editor` | Basic editor features | Editor |
| `unlimited_video_editor` | Full editor features | Editor |
| `upload_video` | Video upload capability | Upload |
| `schedule_upload` | Scheduled uploads | Upload |

## Quick Usage Examples

### Check a Feature (Server)
```tsx
import { auth } from "@clerk/nextjs/server"
import { FEATURES } from "@/lib/billing-constants"

const { has } = await auth();
const canGenerate = has({ feature: FEATURES.AI_VIDEO_GEN });
```

### Check a Plan (Server)
```tsx
import { auth } from "@clerk/nextjs/server"
import { PLANS } from "@/lib/billing-constants"

const { has } = await auth();
const isProUser = has({ plan: PLANS.PRO });
```

### Protect a Component (Client)
```tsx
import { Protect } from "@clerk/nextjs"
import { FEATURES } from "@/lib/billing-constants"

<Protect 
  feature={FEATURES.AI_VIDEO_GEN}
  fallback={<UpgradePrompt />}
>
  <AIGenerator />
</Protect>
```

### Protect a Server Action
```tsx
"use server"
import { auth } from "@clerk/nextjs/server"
import { FEATURES } from "@/lib/billing-constants"

export async function generateVideo(prompt: string) {
  const { userId, has } = await auth();
  
  if (!userId) throw new Error("Unauthorized");
  
  if (!has({ feature: FEATURES.AI_VIDEO_GEN })) {
    return {
      success: false,
      error: "Upgrade required",
      upgradeRequired: true
    };
  }
  
  // Proceed with generation
}
```

## Integration Points

### Where to Add Billing Checks

1. **Dashboard** (`src/app/dashboard/page.tsx`)
   - Show available features based on plan
   - Display credit usage
   - Show upgrade prompts for locked features

2. **Video Generation** (`src/lib/actions/video-generation.ts`)
   - Check `ai_video_gen` feature
   - Enforce credit limits
   - Track credit usage

3. **Video Upload** (`src/lib/actions/video-upload.ts`)
   - Check `upload_video` feature
   - Enforce 3-video limit for free users
   - Check `schedule_upload` for scheduling

4. **Video Editor** (`src/app/editor/page.tsx`)
   - Show basic vs unlimited editor UI
   - Lock advanced features behind `unlimited_video_editor`
   - Display upgrade prompts for Pro features

5. **Video Lists** (`src/lib/actions/video-lists.ts`)
   - Enforce video count limits
   - Check creation permissions

## Recommended Implementation Order

Follow this order when implementing billing:

1. **Setup Billing in Clerk Dashboard**
   - Enable billing
   - Create plans with specified IDs
   - Add features to each plan

2. **Create Pricing Page**
   ```tsx
   // src/app/pricing/page.tsx
   import { PricingTable } from '@clerk/nextjs'
   
   export default function PricingPage() {
     return <PricingTable />
   }
   ```

3. **Add Billing Checks to Existing Features**
   - Start with AI video generation
   - Then video upload
   - Then video editor
   - Finally video list limits

4. **Create Upgrade Prompts**
   - Reusable `UpgradePrompt` component
   - Credit usage display
   - Plan comparison UI

5. **Test All Plans**
   - Test as free user
   - Test as basic user
   - Test as growth user
   - Test as pro user

## Important Guidelines

### ✅ Always Do:
- Use constants from `@/lib/billing-constants`
- Check access server-side in server actions
- Use `<Protect>` for client components
- Show clear upgrade paths
- Handle errors gracefully
- Display current usage/limits

### ❌ Never Do:
- Use magic strings for plans/features
- Trust client-side checks alone
- Hide upgrade options
- Skip server validation
- Ignore billing errors
- Bypass checks for "admin" features

## Testing Checklist

Before deploying billing features:

- [ ] Billing enabled in Clerk Dashboard
- [ ] All plans created with correct IDs
- [ ] All features added to plans
- [ ] Pricing page displays correctly
- [ ] Free users blocked from paid features
- [ ] Credit limits enforced
- [ ] Video limits enforced
- [ ] Server actions validate access
- [ ] Upgrade prompts show correctly
- [ ] Error messages are user-friendly
- [ ] All plans tested manually

## Common Patterns

### Pattern 1: Feature-Gated Page
```tsx
// Server Component checks access, redirects if needed
export default async function FeaturePage() {
  const { userId, has } = await auth();
  if (!userId) redirect("/");
  if (!has({ feature: FEATURES.REQUIRED })) redirect("/pricing");
  return <FeatureContent />;
}
```

### Pattern 2: Progressive Feature Display
```tsx
// Show basic features, hide advanced with upgrade prompts
<>
  <BasicFeatures />
  <Protect feature={FEATURES.ADVANCED}>
    <AdvancedFeatures />
  </Protect>
</>
```

### Pattern 3: Server Action Validation
```tsx
// Always validate in server action
export async function action() {
  const { userId, has } = await auth();
  if (!userId) throw new Error("Unauthorized");
  if (!has({ feature: FEATURES.REQUIRED })) {
    return { success: false, upgradeRequired: true };
  }
  // Safe to proceed
}
```

### Pattern 4: Credit Tracking
```tsx
// Check credit tier, track usage
const creditLimit = getHighestCreditTier([...userFeatures]);
const creditsUsed = await getUserCreditsUsed(userId);
if (creditsUsed >= creditLimit) {
  return { error: "Credits exhausted", upgradeRequired: true };
}
```

## Next Steps

1. **Enable Billing**: Go to [Clerk Dashboard](https://dashboard.clerk.com/~/billing/settings)

2. **Create Plans**: Add the 4 plans with exact IDs from this document

3. **Add Features**: Add the 11 features to appropriate plans

4. **Create Pricing Page**: Use `<PricingTable />` component

5. **Implement Feature Checks**: Start with high-value features (AI generation)

6. **Add Upgrade Prompts**: Create reusable prompt components

7. **Test Thoroughly**: Test all plans and features

8. **Monitor Usage**: Track credit consumption and user upgrades

## Resources

- **Full Guide**: `.cursor/rules/clerk-billing.mdc`
- **Quick Start**: `CLERK_BILLING_QUICK_START.md`
- **Constants**: `src/lib/billing-constants.ts`
- **Clerk Docs**: https://clerk.com/docs/billing

## Support

If you need help implementing billing features:

1. Check the full guide (`.cursor/rules/clerk-billing.mdc`)
2. Review quick start examples (`CLERK_BILLING_QUICK_START.md`)
3. Reference the constants file (`src/lib/billing-constants.ts`)
4. Consult Clerk's official documentation

## Example: Complete Implementation

Here's how to implement a new paid feature from start to finish:

### 1. Define Feature Access
```tsx
// Feature already defined in constants
import { FEATURES } from "@/lib/billing-constants"
// Use FEATURES.AI_VIDEO_GEN
```

### 2. Create Server Action
```tsx
// src/lib/actions/my-feature.ts
"use server"
export async function useFeature() {
  const { userId, has } = await auth();
  if (!userId) throw new Error("Unauthorized");
  if (!has({ feature: FEATURES.AI_VIDEO_GEN })) {
    return { success: false, upgradeRequired: true };
  }
  // Your logic here
  return { success: true };
}
```

### 3. Create UI Component
```tsx
// src/components/my-feature.tsx
"use client"
export function MyFeature() {
  return (
    <Protect
      feature={FEATURES.AI_VIDEO_GEN}
      fallback={<UpgradePrompt />}
    >
      <MyFeatureContent />
    </Protect>
  );
}
```

### 4. Create Page
```tsx
// src/app/my-feature/page.tsx
export default async function MyFeaturePage() {
  const { userId, has } = await auth();
  if (!userId) redirect("/");
  if (!has({ feature: FEATURES.AI_VIDEO_GEN })) redirect("/pricing");
  return <MyFeature />;
}
```

### 5. Test
- Test as free user (should be blocked)
- Test as paid user (should work)
- Test server action directly (should validate)

---

## Summary

This billing implementation provides:
- ✅ Type-safe plan and feature identifiers
- ✅ Comprehensive documentation and examples
- ✅ Consistent patterns across the application
- ✅ Server-side security enforcement
- ✅ User-friendly upgrade flows
- ✅ Credit and limit tracking
- ✅ Integration with existing architecture

All billing code follows the project's existing patterns (Server Actions, shadcn/ui, TypeScript, Zod validation, Clerk auth) for maximum consistency and maintainability.

