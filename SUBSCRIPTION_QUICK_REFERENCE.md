# Quick Reference: Subscription Logic Implementation

## 🚀 Quick Start

### Check if User Has Feature Access

**Server Component:**
```tsx
import { hasFeatureAccess } from "@/lib/feature-access";
import { FEATURES } from "@/lib/billing-constants";

const canGenerate = await hasFeatureAccess(FEATURES.AI_VIDEO_GEN);
```

**Client Component:**
```tsx
import { useUser } from "@clerk/nextjs";
import { hasFeatureAccess } from "@/lib/billing-helper";
import { FEATURES, PLANS } from "@/lib/billing-constants";

const { user } = useUser();
const plan = user?.publicMetadata?.subscriptionPlan as Plan || PLANS.FREE;
const canGenerate = hasFeatureAccess(plan, FEATURES.AI_VIDEO_GEN);
```

### Protect a Page (Server Component)

```tsx
import { ProtectedRoute } from "@/components/billing/protected-route";
import { AppRouting } from "@/constanta/app_routing";

export default async function MyFeaturePage() {
  return (
    <ProtectedRoute
      route="/my-feature"
      featureName="My Feature"
      featureDescription="Description of what this feature does."
    >
      <MyFeatureContent />
    </ProtectedRoute>
  );
}
```

### Protect a Component Section (Client Component)

```tsx
import { FeatureGate } from "@/components/subscription/feature-gate";
import { FEATURES } from "@/lib/billing-constants";

export function MyComponent() {
  return (
    <FeatureGate 
      feature={FEATURES.AI_STORYTELLING}
      featureName="AI Storytelling"
    >
      <StorytellingInterface />
    </FeatureGate>
  );
}
```

### Hide UI Elements Based on Plan

```tsx
import { InlineFeatureGate } from "@/components/subscription/feature-gate";
import { FEATURES } from "@/lib/billing-constants";

export function MyNavigation() {
  return (
    <nav>
      <InlineFeatureGate feature={FEATURES.UPLOAD_VIDEO}>
        <Button>Upload Video</Button>
      </InlineFeatureGate>
    </nav>
  );
}
```

## 📋 Available Features

```typescript
import { FEATURES, PLANS } from "@/lib/billing-constants";

// Credit Tiers
FEATURES.CREDITS_20      // Free: 20 credits
FEATURES.CREDITS_400     // Basic: 400 credits
FEATURES.CREDITS_800     // Growth: 800 credits
FEATURES.CREDITS_1000    // Pro: 1000 credits

// AI Generation
FEATURES.AI_STORYTELLING      // Free+: AI story generation
FEATURES.AI_TEXT_TO_IMAGE     // Free+: Text-to-image
FEATURES.AI_VIDEO_GEN         // Basic+: Text-to-video
FEATURES.AI_IMAGE_TO_VIDEO    // Basic+: Image-to-video

// Editor Features
FEATURES.LIMITED_VIDEO_EDITOR    // Free+: View-only editor
FEATURES.UNLIMITED_VIDEO_EDITOR  // Growth+: Full editing

// Upload Features
FEATURES.UPLOAD_VIDEO    // Growth+: Video uploads
FEATURES.UPLOAD_IMAGES   // Growth+: Image uploads

// Social Media (Pro Only)
FEATURES.SOCIAL_MEDIA_UPLOADER   // Pro: Social media publishing
FEATURES.SCHEDULE_UPLOAD         // Pro: Scheduled uploads
FEATURES.AUTO_UPLOAD_YOUTUBE     // Pro: YouTube auto-upload
FEATURES.AUTO_UPLOAD_INSTAGRAM   // Pro: Instagram auto-upload
FEATURES.AUTO_UPLOAD_TIKTOK      // Pro: TikTok auto-upload
```

## 💰 Plan Hierarchy

```typescript
import { PLANS } from "@/lib/billing-constants";

PLANS.FREE    // $0/month  - 20 credits  - 3 video limit
PLANS.BASIC   // $40/month - 400 credits - AI video gen
PLANS.GROWTH  // $90/month - 800 credits - Uploads + full editor
PLANS.PRO     // $120/month - 1000 credits - Social media
```

## 🔧 Helper Functions

### Check Feature Access
```typescript
import { hasFeatureAccess } from "@/lib/billing-helper";
import { FEATURES, PLANS } from "@/lib/billing-constants";

// Check if a plan has access to a feature
const hasAccess = hasFeatureAccess(PLANS.BASIC, FEATURES.AI_VIDEO_GEN);
// Returns: true
```

### Get Required Plan
```typescript
import { getRequiredPlanForFeature } from "@/lib/billing-helper";
import { FEATURES } from "@/lib/billing-constants";

// Get minimum plan needed for a feature
const requiredPlan = getRequiredPlanForFeature(FEATURES.AI_STORYTELLING);
// Returns: PLANS.FREE
```

### Get Credits for Plan
```typescript
import { getCreditsForPlan } from "@/lib/billing-helper";
import { PLANS } from "@/lib/billing-constants";

// Get credit limit for a plan
const credits = getCreditsForPlan(PLANS.BASIC);
// Returns: 400
```

### Check if Can Upgrade
```typescript
import { canUpgradeToPlan } from "@/lib/billing-helper";
import { PLANS } from "@/lib/billing-constants";

// Check if upgrade is possible
const canUpgrade = canUpgradeToPlan(PLANS.FREE, PLANS.BASIC);
// Returns: true
```

### Get Upgrade Message
```typescript
import { getUpgradeMessage } from "@/lib/billing-helper";
import { FEATURES } from "@/lib/billing-constants";

// Get user-friendly upgrade message
const message = getUpgradeMessage(FEATURES.AI_STORYTELLING);
// Returns: "Upgrade to Free plan to access AI Storytelling"
```

## 🎨 Display Components

### Subscription Status Widget
```tsx
import { SubscriptionStatusWidget } from "@/components/subscription/subscription-status-widget";

// Show detailed subscription status
<SubscriptionStatusWidget 
  userCredits={{
    credits: 250,
    planCredits: 400,
    purchasedCredits: 50
  }}
  videoCount={2}
/>
```

### Subscription Badge
```tsx
import { SubscriptionBadge } from "@/components/subscription/subscription-status-widget";

// Show compact plan badge in navigation
<SubscriptionBadge />
```

### Feature Badge
```tsx
import { FeatureBadge } from "@/components/subscription/feature-gate";
import { FEATURES } from "@/lib/billing-constants";

// Show required plan badge next to feature
<FeatureBadge feature={FEATURES.AI_STORYTELLING} />
```

## 📍 Common Patterns

### Pattern 1: Server Page with Feature Check
```tsx
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { hasFeatureAccess } from "@/lib/feature-access";
import { FEATURES } from "@/lib/billing-constants";

export default async function MyPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");
  
  const canAccess = await hasFeatureAccess(FEATURES.AI_VIDEO_GEN);
  
  if (!canAccess) {
    return <UpgradePrompt />;
  }
  
  return <PageContent />;
}
```

### Pattern 2: Client Component with Conditional Rendering
```tsx
"use client"
import { useUser } from "@clerk/nextjs";
import { hasFeatureAccess } from "@/lib/billing-helper";
import { FEATURES, PLANS, type Plan } from "@/lib/billing-constants";

export function VideoGenerationButton() {
  const { user } = useUser();
  const plan = user?.publicMetadata?.subscriptionPlan as Plan || PLANS.FREE;
  
  if (!hasFeatureAccess(plan, FEATURES.AI_VIDEO_GEN)) {
    return <UpgradeButton />;
  }
  
  return <GenerateButton />;
}
```

### Pattern 3: Server Action with Plan Check
```tsx
"use server"
import { auth, clerkClient } from "@clerk/nextjs/server";
import { hasFeatureAccess } from "@/lib/feature-access";
import { FEATURES } from "@/lib/billing-constants";

export async function generateVideo(input: GenerateVideoInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  
  // Check feature access
  const canGenerate = await hasFeatureAccess(FEATURES.AI_VIDEO_GEN);
  if (!canGenerate) {
    return { 
      success: false, 
      error: "This feature requires a paid plan" 
    };
  }
  
  // Proceed with generation...
  return { success: true, data: video };
}
```

## 🔍 Debugging

### Check User's Current Plan
```tsx
import { auth, clerkClient } from "@clerk/nextjs/server";

const { userId } = await auth();
const client = await clerkClient();
const user = await client.users.getUser(userId);

console.log("Plan:", user.publicMetadata?.subscriptionPlan);
console.log("Status:", user.publicMetadata?.subscriptionStatus);
```

### List All Available Features for Plan
```tsx
import { getFeaturesForPlan } from "@/lib/billing-helper";
import { PLANS } from "@/lib/billing-constants";

const features = getFeaturesForPlan(PLANS.BASIC);
console.log("Basic plan features:", features);
```

## ⚠️ Common Mistakes to Avoid

### ❌ Don't trust client-side checks for security
```tsx
// WRONG - can be bypassed
"use client"
export function DeleteButton() {
  const { user } = useUser();
  if (user?.publicMetadata?.subscriptionPlan === PLANS.PRO) {
    return <button onClick={deleteAccount}>Delete</button>;
  }
}
```

### ✅ Always verify server-side
```tsx
// CORRECT - server-side verification
"use server"
export async function deleteAccount() {
  const { userId } = await auth();
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  
  if (user.publicMetadata?.subscriptionPlan === PLANS.PRO) {
    // Safe to proceed
  }
}
```

### ❌ Don't hardcode plan IDs
```tsx
// WRONG
if (plan === "pro_plan") { ... }
```

### ✅ Use constants
```tsx
// CORRECT
import { PLANS } from "@/lib/billing-constants";
if (plan === PLANS.PRO) { ... }
```

## 📚 Additional Resources

- **Full Integration Guide**: `.cursor/rules/clerk-subscription-management.mdc`
- **Billing Constants**: `/src/lib/billing-constants.ts`
- **Helper Functions**: `/src/lib/billing-helper.ts`
- **Server Access Control**: `/src/lib/feature-access.ts`
- **Implementation Summary**: `/SUBSCRIPTION_LOGIC_IMPLEMENTATION.md`

## 🆘 Need Help?

1. Check if feature is defined in `billing-constants.ts`
2. Verify plan-to-feature mapping in `billing-helper.ts`
3. Ensure route is registered in `app_routing.ts`
4. Check Clerk Dashboard for user's metadata
5. Review console logs for subscription updates

## 🎯 Testing Checklist

- [ ] User can see their current plan
- [ ] Feature gates work correctly
- [ ] Upgrade prompts appear when needed
- [ ] Credit balance displays correctly
- [ ] Video limits enforced (Free plan)
- [ ] Social media access restricted (Pro only)
- [ ] Server-side checks prevent unauthorized access
- [ ] Upgrade flow works from pricing page

---

**Last Updated**: Implementation Complete
**Version**: 1.0.0

