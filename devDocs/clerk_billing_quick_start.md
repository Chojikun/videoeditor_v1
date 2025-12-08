# Clerk Billing Quick Start Guide

This guide provides quick examples for implementing Clerk billing in your video editor features.

## Table of Contents
- [Basic Setup](#basic-setup)
- [Quick Examples](#quick-examples)
- [Common Patterns](#common-patterns)
- [Testing](#testing)

## Basic Setup

### 1. Enable Billing
Enable billing in the [Clerk Dashboard](https://dashboard.clerk.com/~/billing/settings).

### 2. Import Constants
Always use the centralized constants:

```tsx
import { PLANS, FEATURES } from "@/lib/billing-constants"
```

### 3. Import Clerk Helpers
```tsx
// Server-side
import { auth } from "@clerk/nextjs/server"

// Client-side
import { Protect } from "@clerk/nextjs"
```

## Quick Examples

### Example 1: Protect a Server Component Page

```tsx
// src/app/generate/page.tsx
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { FEATURES } from "@/lib/billing-constants"
import { AIVideoGenerator } from "@/components/video/ai-video-generator"

export default async function GeneratePage() {
  const { userId, has } = await auth();
  
  if (!userId) redirect("/");

  // Check if user has AI video generation feature
  const canGenerateAI = has({ feature: FEATURES.AI_VIDEO_GEN });

  if (!canGenerateAI) {
    return (
      <div className="container mx-auto py-12 text-center">
        <h1 className="text-2xl font-bold mb-4">Upgrade Required</h1>
        <p className="mb-6">AI video generation is available on paid plans.</p>
        <Link href="/pricing">
          <Button>View Plans</Button>
        </Link>
      </div>
    );
  }

  return <AIVideoGenerator />;
}
```

### Example 2: Protect a Client Component

```tsx
// src/components/video/video-uploader.tsx
"use client"

import { Protect } from "@clerk/nextjs"
import { FEATURES } from "@/lib/billing-constants"
import { UpgradePrompt } from "@/components/billing/upgrade-prompt"

export function VideoUploader() {
  return (
    <Protect
      feature={FEATURES.UPLOAD_VIDEO}
      fallback={
        <UpgradePrompt 
          title="Upload Feature Locked"
          description="Video upload is available on Basic plan and above."
          requiredFeature={FEATURES.UPLOAD_VIDEO}
        />
      }
    >
      <VideoUploaderContent />
    </Protect>
  );
}

function VideoUploaderContent() {
  // Your upload component
  return <div>Upload interface here</div>;
}
```

### Example 3: Server Action with Feature Check

```tsx
// src/lib/actions/videos.ts
"use server"

import { auth } from "@clerk/nextjs/server"
import { FEATURES } from "@/lib/billing-constants"
import { db } from "@/db"
import { videosTable } from "@/db/schema"

export async function uploadVideo(videoData: FormData) {
  const { userId, has } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // Check upload permission
  const canUpload = has({ feature: FEATURES.UPLOAD_VIDEO });
  
  if (!canUpload) {
    return {
      success: false,
      error: "Video upload requires Basic plan or higher",
      upgradeRequired: true,
      requiredFeature: FEATURES.UPLOAD_VIDEO
    };
  }

  // Check video limit for free users
  const hasVideoLimit = has({ feature: FEATURES.VIDEO_LIMIT_3 });
  
  if (hasVideoLimit) {
    const videoCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(videosTable)
      .where(eq(videosTable.userId, userId));

    if (videoCount[0].count >= 3) {
      return {
        success: false,
        error: "Free plan limited to 3 videos",
        upgradeRequired: true,
        currentCount: videoCount[0].count,
        limit: 3
      };
    }
  }

  // Proceed with upload
  try {
    // Your upload logic here
    const result = await processUpload(videoData);
    
    return { 
      success: true, 
      data: result 
    };
  } catch (error) {
    throw new Error("Upload failed");
  }
}
```

### Example 4: Check Multiple Plans/Features

```tsx
// src/app/dashboard/page.tsx
import { auth } from "@clerk/nextjs/server"
import { PLANS, FEATURES } from "@/lib/billing-constants"

export default async function DashboardPage() {
  const { userId, has } = await auth();
  
  if (!userId) redirect("/");

  // Check plan
  const isProPlan = has({ plan: PLANS.PRO });
  const isGrowthPlan = has({ plan: PLANS.GROWTH });
  
  // Check multiple features
  const canGenerateAI = has({ feature: FEATURES.AI_VIDEO_GEN });
  const canSchedule = has({ feature: FEATURES.SCHEDULE_UPLOAD });
  const hasUnlimitedEditor = has({ feature: FEATURES.UNLIMITED_VIDEO_EDITOR });

  return (
    <div>
      <h1>Dashboard</h1>
      
      {/* Conditionally show features */}
      {canGenerateAI && <AIVideoSection />}
      {canSchedule && <ScheduleSection />}
      
      {/* Show upgrade prompt for Pro features */}
      {!isProPlan && (
        <Card>
          <CardHeader>
            <CardTitle>Upgrade to Pro</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Unlock unlimited editor features and more!</p>
            <Link href="/pricing">
              <Button>Upgrade Now</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
```

### Example 5: Credit Tracking

```tsx
// src/lib/actions/ai-generation.ts
"use server"

import { auth } from "@clerk/nextjs/server"
import { FEATURES, CREDIT_LIMITS, getHighestCreditTier } from "@/lib/billing-constants"

export async function generateWithAI(prompt: string) {
  const { userId, has } = await auth();
  
  if (!userId) throw new Error("Unauthorized");

  // Check AI generation access
  if (!has({ feature: FEATURES.AI_VIDEO_GEN })) {
    return {
      success: false,
      error: "AI generation requires a paid plan",
      upgradeRequired: true
    };
  }

  // Determine user's credit limit
  const userFeatures = [];
  if (has({ feature: FEATURES.CREDITS_400 })) userFeatures.push(FEATURES.CREDITS_400);
  if (has({ feature: FEATURES.CREDITS_600 })) userFeatures.push(FEATURES.CREDITS_600);
  if (has({ feature: FEATURES.CREDITS_800 })) userFeatures.push(FEATURES.CREDITS_800);
  if (has({ feature: FEATURES.CREDITS_1000 })) userFeatures.push(FEATURES.CREDITS_1000);
  
  const creditLimit = getHighestCreditTier(userFeatures);

  if (creditLimit === 0) {
    return {
      success: false,
      error: "No credits available",
      upgradeRequired: true
    };
  }

  // Check current usage
  const creditsUsed = await getUserCreditsUsed(userId);
  
  if (creditsUsed >= creditLimit) {
    return {
      success: false,
      error: `You've used all ${creditLimit} credits`,
      upgradeRequired: true,
      creditsUsed,
      creditLimit
    };
  }

  // Generate video
  try {
    const result = await performAIGeneration(prompt);
    await incrementUserCredits(userId);
    
    return {
      success: true,
      data: result,
      creditsRemaining: creditLimit - (creditsUsed + 1)
    };
  } catch (error) {
    throw new Error("Generation failed");
  }
}
```

## Common Patterns

### Pattern 1: Show Feature-Based UI

```tsx
const { has } = await auth();

const canGenerateAI = has({ feature: FEATURES.AI_VIDEO_GEN });
const canUpload = has({ feature: FEATURES.UPLOAD_VIDEO });
const canSchedule = has({ feature: FEATURES.SCHEDULE_UPLOAD });

return (
  <div className="grid grid-cols-3 gap-4">
    {canGenerateAI && <AIGeneratorCard />}
    {canUpload && <UploadCard />}
    {canSchedule && <ScheduleCard />}
  </div>
);
```

### Pattern 2: Progressive Feature Display

```tsx
<div>
  {/* Available to all authenticated users */}
  <BasicEditor />
  
  {/* Only for users with unlimited editor */}
  <Protect feature={FEATURES.UNLIMITED_VIDEO_EDITOR}>
    <AdvancedEditor />
  </Protect>
  
  {/* Only for Pro plan users */}
  <Protect plan={PLANS.PRO}>
    <ProOnlyFeatures />
  </Protect>
</div>
```

### Pattern 3: Graceful Degradation

```tsx
const { has } = await auth();
const hasUnlimitedEditor = has({ feature: FEATURES.UNLIMITED_VIDEO_EDITOR });

return (
  <Editor 
    maxTracks={hasUnlimitedEditor ? Infinity : 3}
    allowEffects={hasUnlimitedEditor}
    allowTransitions={hasUnlimitedEditor}
  />
);
```

### Pattern 4: Upgrade Prompts

```tsx
// Reusable upgrade prompt component
export function FeatureLockedCard({ 
  feature, 
  title, 
  description 
}: { 
  feature: string; 
  title: string; 
  description: string; 
}) {
  return (
    <Card className="opacity-60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LockIcon className="w-4 h-4" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          {description}
        </p>
        <Link href="/pricing">
          <Button variant="outline" className="w-full">
            Unlock Feature
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

// Usage
{!canGenerateAI && (
  <FeatureLockedCard
    feature={FEATURES.AI_VIDEO_GEN}
    title="AI Video Generation"
    description="Generate videos from text prompts using AI"
  />
)}
```

## Testing

### Development Testing

1. **Enable billing** in Clerk Dashboard for your development instance
2. **Use Clerk development gateway** for test payments
3. **Test all plans** by subscribing to different tiers
4. **Verify access control** works correctly

### Testing Checklist

- [ ] Free users cannot access paid features
- [ ] Basic plan users have correct feature access
- [ ] Growth plan users have correct feature access  
- [ ] Pro plan users have full access
- [ ] Credit limits are enforced correctly
- [ ] Video limits work for free users
- [ ] Upgrade prompts appear correctly
- [ ] Server-side checks prevent API bypass
- [ ] Error messages are user-friendly
- [ ] Pricing page displays correctly

### Manual Testing Flow

1. **As Free User:**
   - Try to generate AI video → Should show upgrade prompt
   - Upload 3 videos → 4th should be blocked
   - Access basic editor → Should work
   - Access advanced editor → Should show upgrade prompt

2. **As Basic User:**
   - Generate AI video → Should work up to 400 credits
   - Upload videos → Should work without limit
   - Access advanced editor → Verify based on plan features

3. **As Pro User:**
   - All features should be accessible
   - No limits on videos or editor features
   - Maximum credits available

## Tips & Best Practices

### ✅ DO:
- Always use constants from `@/lib/billing-constants`
- Check features server-side in server actions
- Provide clear upgrade paths
- Show users their current limits/usage
- Use `<Protect>` for UI elements
- Use `has()` for server-side logic

### ❌ DON'T:
- Use magic strings for plans/features
- Trust client-side checks alone
- Hide upgrade options
- Show cryptic error messages
- Skip server-side validation
- Bypass billing checks for "admin" routes

## Need Help?

- **Full Documentation**: See `.cursor/rules/clerk-billing.mdc`
- **Constants Reference**: See `src/lib/billing-constants.ts`
- **Clerk Docs**: https://clerk.com/docs/billing

## Quick Command Reference

```bash
# Install required package (already installed)
npm install @clerk/nextjs

# Check current user's plan (in development console)
const { has } = await auth();
console.log('Has Pro plan:', has({ plan: 'pro_plan' }));
console.log('Has AI generation:', has({ feature: 'ai_video_gen' }));
```

## Example: Complete Feature Implementation

Here's a complete example of implementing a new paid feature:

```tsx
// 1. Server Action (src/lib/actions/feature.ts)
"use server"
import { auth } from "@clerk/nextjs/server"
import { FEATURES } from "@/lib/billing-constants"

export async function useNewFeature() {
  const { userId, has } = await auth();
  
  if (!userId) throw new Error("Unauthorized");
  
  if (!has({ feature: FEATURES.AI_VIDEO_GEN })) {
    return { 
      success: false, 
      error: "This feature requires AI Video Generation access",
      upgradeRequired: true 
    };
  }
  
  // Your feature logic
  return { success: true };
}

// 2. Client Component (src/components/feature/new-feature.tsx)
"use client"
import { Protect } from "@clerk/nextjs"
import { FEATURES } from "@/lib/billing-constants"

export function NewFeature() {
  return (
    <Protect
      feature={FEATURES.AI_VIDEO_GEN}
      fallback={<UpgradePrompt requiredFeature={FEATURES.AI_VIDEO_GEN} />}
    >
      <NewFeatureContent />
    </Protect>
  );
}

// 3. Page (src/app/new-feature/page.tsx)
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { FEATURES } from "@/lib/billing-constants"

export default async function NewFeaturePage() {
  const { userId, has } = await auth();
  
  if (!userId) redirect("/");
  
  const hasAccess = has({ feature: FEATURES.AI_VIDEO_GEN });
  
  if (!hasAccess) {
    redirect("/pricing");
  }
  
  return <NewFeature />;
}
```

This covers the most common scenarios you'll encounter when implementing billing-gated features!

