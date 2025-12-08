# Billing & Access Control - Developer Guide

This guide shows developers how to gate new features based on subscription plans.

---

## Quick Reference

### Check if User Has Feature Access

```typescript
// In Server Components or Server Actions
import { hasFeatureAccess, getUserPlan } from "@/lib/feature-access";
import { FEATURES, PLANS } from "@/lib/billing-constants";

// Check specific feature
const hasAccess = await hasFeatureAccess(FEATURES.AI_VIDEO_GEN);

// Get user's plan
const userPlan = await getUserPlan();

// Use convenience functions
import { 
  canUseTextToVideo,
  canAccessFullVideoEditor,
  canUseSocialMediaUploader 
} from "@/lib/feature-access";

const canGenerate = await canUseTextToVideo();
```

---

## Adding a New Protected Feature

### Step 1: Add Feature Constant

**File**: `src/lib/billing-constants.ts`

```typescript
export const FEATURES = {
  // Existing features...
  YOUR_NEW_FEATURE: 'your_new_feature_id',
} as const;
```

### Step 2: Add Feature to Plans

**File**: `src/lib/feature-access.ts`

```typescript
export const PLAN_FEATURES: Record<Plan, Feature[]> = {
  [PLANS.FREE]: [
    // Features for free plan...
  ],
  [PLANS.BASIC]: [
    // Features for basic plan...
    FEATURES.YOUR_NEW_FEATURE, // Add here if Basic+ should have it
  ],
  [PLANS.GROWTH]: [
    // Features for growth plan...
    FEATURES.YOUR_NEW_FEATURE, // Or here if Growth+ should have it
  ],
  [PLANS.PRO]: [
    // All features...
    FEATURES.YOUR_NEW_FEATURE,
  ],
};
```

### Step 3: Add Route Mapping (if new page)

**File**: `src/lib/feature-access.ts`

```typescript
export const ROUTE_FEATURES: Record<string, Feature> = {
  '/your-new-route': FEATURES.YOUR_NEW_FEATURE,
  // Other routes...
};
```

### Step 4: Protect the Page

**File**: `src/app/your-new-route/page.tsx`

```typescript
import { ProtectedRoute } from "@/components/billing/protected-route";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function YourNewFeaturePage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  return (
    <ProtectedRoute
      route="/your-new-route"
      featureName="Your New Feature"
      featureDescription="Description of your feature and which plan it requires."
    >
      {/* Your page content */}
      <div>Your feature content here</div>
    </ProtectedRoute>
  );
}
```

### Step 5: Add to Dashboard (Optional)

**File**: `src/app/dashboard/page.tsx`

```typescript
// Get feature access
const featureAccess = await getFeatureAccessSummary();

// Add button with conditional rendering
{featureAccess.features.yourNewFeature ? (
  <Link href="/your-new-route">
    <Button>Your New Feature</Button>
  </Link>
) : (
  <LockedFeatureOverlay requiredPlan={PLANS.BASIC}>
    <Button disabled>Your New Feature</Button>
  </LockedFeatureOverlay>
)}
```

### Step 6: Add Convenience Function (Optional)

**File**: `src/lib/feature-access.ts`

```typescript
export async function canUseYourNewFeature(): Promise<boolean> {
  return await hasFeatureAccess(FEATURES.YOUR_NEW_FEATURE);
}
```

---

## Common Patterns

### Pattern 1: Server Component with Access Check

```typescript
import { auth } from "@clerk/nextjs/server";
import { canUseYourFeature } from "@/lib/feature-access";
import { redirect } from "next/navigation";

export default async function YourPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  const hasAccess = await canUseYourFeature();
  
  if (!hasAccess) {
    // Show upgrade prompt or redirect
    return <UpgradePrompt />;
  }

  return <YourFeatureContent />;
}
```

### Pattern 2: Client Component with Server-Passed Flag

```typescript
// Server Component
export default async function Page() {
  const hasAccess = await canUseYourFeature();
  return <ClientComponent hasAccess={hasAccess} />;
}

// Client Component
'use client';
export function ClientComponent({ hasAccess }: { hasAccess: boolean }) {
  if (!hasAccess) {
    return <LockedFeatureBanner />;
  }
  return <div>Feature content</div>;
}
```

### Pattern 3: Conditional UI Elements

```typescript
// In Server Component
const featureAccess = await getFeatureAccessSummary();

return (
  <div>
    {/* Always visible */}
    <Button>Public Feature</Button>
    
    {/* Conditionally visible */}
    {featureAccess.features.yourFeature && (
      <Button>Premium Feature</Button>
    )}
    
    {/* Show locked version */}
    {!featureAccess.features.yourFeature && (
      <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
        <Button disabled>Premium Feature</Button>
      </LockedFeatureOverlay>
    )}
  </div>
);
```

### Pattern 4: Server Action with Access Check

```typescript
"use server"

import { auth } from "@clerk/nextjs/server";
import { hasFeatureAccess } from "@/lib/feature-access";
import { FEATURES } from "@/lib/billing-constants";

export async function performPremiumAction(input: YourInput) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // Check feature access
  const hasAccess = await hasFeatureAccess(FEATURES.YOUR_FEATURE);
  if (!hasAccess) {
    throw new Error("This feature requires a premium plan");
  }

  // Proceed with action
  // ...
}
```

---

## UI Components

### LockedFeatureOverlay
Use for buttons and interactive elements:

```typescript
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";

<LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
  <Button disabled>Locked Feature</Button>
</LockedFeatureOverlay>
```

### LockedFeatureBanner
Use for inline notifications:

```typescript
import { LockedFeatureBanner } from "@/components/billing/locked-feature";

<LockedFeatureBanner
  featureName="Premium Feature"
  requiredPlan={PLANS.BASIC}
  currentPlan={userPlan}
  description="Upgrade to unlock this feature"
/>
```

### LockedFeatureCard
Use for feature grids:

```typescript
import { LockedFeatureCard } from "@/components/billing/locked-feature";

<LockedFeatureCard
  featureName="Premium Feature"
  requiredPlan={PLANS.GROWTH}
  currentPlan={userPlan}
  description="Full feature description"
/>
```

### UpgradePromptCard
Use for prominent upgrade CTAs:

```typescript
import { UpgradePromptCard } from "@/components/billing/locked-feature";

<UpgradePromptCard
  currentPlan={PLANS.FREE}
  recommendedPlan={PLANS.BASIC}
  reason="Unlock AI video generation"
  benefits={[
    "400 AI generation credits",
    "Text-to-Video generation",
    "Image-to-Video generation",
  ]}
/>
```

### ProtectedRoute
Use for entire pages:

```typescript
import { ProtectedRoute } from "@/components/billing/protected-route";

<ProtectedRoute
  route="/your-feature"
  featureName="Your Feature"
  featureDescription="Feature description and requirements"
>
  <YourFeatureContent />
</ProtectedRoute>
```

---

## Feature Access Summary

Get all feature access at once:

```typescript
import { getFeatureAccessSummary } from "@/lib/feature-access";

const featureAccess = await getFeatureAccessSummary();

// Returns:
// {
//   plan: 'basic_plan',
//   features: {
//     storytelling: true,
//     textToImage: true,
//     textToVideo: true,
//     imageToVideo: true,
//     uploadVideo: false,
//     uploadImage: false,
//     videoEditor: true,
//     fullVideoEditor: false,
//     socialMedia: false,
//     scheduleUpload: false,
//   }
// }

// Use in template:
{featureAccess.features.textToVideo && (
  <Link href="/generate">Generate Video</Link>
)}
```

---

## Plan Constants

Always use constants, never hardcode strings:

```typescript
import { PLANS, FEATURES } from "@/lib/billing-constants";

// ✅ CORRECT
if (userPlan === PLANS.BASIC) { }
await hasFeatureAccess(FEATURES.AI_VIDEO_GEN);

// ❌ WRONG
if (userPlan === 'basic_plan') { }
await hasFeatureAccess('ai_video_gen');
```

**Available Plans**:
- `PLANS.FREE` - Free plan
- `PLANS.BASIC` - Basic plan
- `PLANS.GROWTH` - Growth plan
- `PLANS.PRO` - Pro plan

**Common Features**:
- `FEATURES.AI_STORYTELLING`
- `FEATURES.AI_TEXT_TO_IMAGE`
- `FEATURES.AI_VIDEO_GEN`
- `FEATURES.AI_IMAGE_TO_VIDEO`
- `FEATURES.UPLOAD_VIDEO`
- `FEATURES.UPLOAD_IMAGES`
- `FEATURES.UNLIMITED_VIDEO_EDITOR`
- `FEATURES.SOCIAL_MEDIA_UPLOADER`
- `FEATURES.SCHEDULE_UPLOAD`

---

## Testing Your Feature

### Test with Different Plans

1. Go to Clerk Dashboard
2. Update user's `publicMetadata`:
   ```json
   {
     "subscriptionPlan": "basic_plan"
   }
   ```
3. Sign out and sign back in
4. Test feature access

### Checklist

- [ ] Feature is in `FEATURES` constant
- [ ] Feature is added to appropriate plans in `PLAN_FEATURES`
- [ ] Route is added to `ROUTE_FEATURES` (if applicable)
- [ ] Page uses `ProtectedRoute` wrapper
- [ ] Dashboard shows feature with lock icon if needed
- [ ] Convenience function added (if applicable)
- [ ] Tested with all plan levels
- [ ] Upgrade prompts show correct required plan
- [ ] Server actions check feature access

---

## Security Checklist

When adding a new feature, ensure:

✅ Access checks are performed **server-side**
✅ User authentication is verified
✅ Database queries filter by `userId`
✅ Client components receive boolean flags, not full plan data
✅ Server actions verify feature access before proceeding
✅ Error messages don't expose plan structure
✅ Locked features don't expose functionality in HTML
✅ API routes (if any) check feature access

---

## Common Mistakes to Avoid

### ❌ Client-Side Only Checks
```typescript
// WRONG - can be bypassed
'use client';
export function Feature() {
  const hasAccess = checkLocalStorage(); // Insecure!
  if (!hasAccess) return <Locked />;
  return <FeatureContent />;
}
```

### ✅ Server-Side Checks
```typescript
// CORRECT - secure
export default async function Feature() {
  const hasAccess = await canUseFeature(); // Server-side!
  if (!hasAccess) return <Locked />;
  return <FeatureContent />;
}
```

### ❌ Hardcoded Plan Strings
```typescript
// WRONG
if (userPlan === 'basic_plan') { }
```

### ✅ Using Constants
```typescript
// CORRECT
import { PLANS } from "@/lib/billing-constants";
if (userPlan === PLANS.BASIC) { }
```

### ❌ Missing Route Protection
```typescript
// WRONG - page is accessible directly
export default async function PremiumPage() {
  return <PremiumContent />;
}
```

### ✅ Proper Route Protection
```typescript
// CORRECT - page checks access
export default async function PremiumPage() {
  return (
    <ProtectedRoute route="/premium" featureName="Premium">
      <PremiumContent />
    </ProtectedRoute>
  );
}
```

---

## Debugging Access Issues

### Check User's Plan
```typescript
import { getUserPlan, getUserFeatures } from "@/lib/feature-access";

const plan = await getUserPlan();
const features = await getUserFeatures();

console.log('User plan:', plan);
console.log('Available features:', features);
```

### Check Specific Feature Access
```typescript
import { checkFeatureAccessWithDetails } from "@/lib/feature-access";

const accessResult = await checkFeatureAccessWithDetails(FEATURES.YOUR_FEATURE);

console.log('Has access:', accessResult.hasAccess);
console.log('Current plan:', accessResult.currentPlan);
console.log('Required plan:', accessResult.requiredPlan);
console.log('Message:', accessResult.message);
```

### Check Route Access
```typescript
import { checkRouteAccessWithDetails } from "@/lib/feature-access";

const routeAccess = await checkRouteAccessWithDetails('/your-route');

console.log('Route access:', routeAccess);
```

---

## Performance Considerations

### Cache Feature Access in Page Props
```typescript
// Fetch once in parent
export default async function Layout() {
  const featureAccess = await getFeatureAccessSummary();
  return <ChildComponents featureAccess={featureAccess} />;
}

// Reuse in children
function ChildComponent({ featureAccess }) {
  if (!featureAccess.features.yourFeature) return <Locked />;
  return <Content />;
}
```

### Avoid Repeated Checks
```typescript
// ❌ BAD - multiple checks
const canVideo = await canUseTextToVideo();
const canImage = await canUseImageToVideo();
const canUpload = await canUploadVideos();

// ✅ GOOD - single check
const access = await getFeatureAccessSummary();
const canVideo = access.features.textToVideo;
const canImage = access.features.imageToVideo;
const canUpload = access.features.uploadVideo;
```

---

## Migration Guide

If you have existing features that need to be gated:

1. **Add feature to constants**
2. **Add to plan features map**
3. **Wrap page with ProtectedRoute**
4. **Update dashboard to show lock icon**
5. **Test with all plans**
6. **Deploy and verify**

---

## Resources

- Feature Access Code: `src/lib/feature-access.ts`
- Billing Constants: `src/lib/billing-constants.ts`
- Protected Route Component: `src/components/billing/protected-route.tsx`
- Locked Feature Components: `src/components/billing/locked-feature.tsx`
- Example Dashboard: `src/app/dashboard/page.tsx`
- Clerk Billing Rule: `.cursor/rules/clerk-billing.mdc`

---

## Questions?

If you need help:
1. Check the existing implementations in `src/app/dashboard/page.tsx`
2. Review `src/lib/feature-access.ts` for available functions
3. Look at protected pages like `src/app/generate/page.tsx`
4. Refer to the Clerk billing rule in `.cursor/rules/clerk-billing.mdc`

Happy coding! 🚀

