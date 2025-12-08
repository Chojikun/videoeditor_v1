# Credit System Implementation Guide

## Overview
This guide explains how to integrate the MongoDB-based credit system with AI generation pages. The system tracks credit usage, deducts credits only after successful operations, and maintains detailed spending records.

## Credit Costs by Operation

| Operation | Page | Cost | Notes |
|-----------|------|------|-------|
| AI Storytelling | `/storytelling` | 5 credits | Per generation |
| Text to Image | `/text-to-image` | 10 credits | Per image |
| Text to Video | `/generate` | 20 credits | Per video |
| Image to Video | `/gen-image-to-video` | 20 credits | Per video |
| Video Story Creation | `/create-video-story` | 80 credits | Per prompt (multiplied by number of scenes) |
| Social Media | `/social-media` | 5 credits | Per generation |
| Upload Scheduler | `/schedule-upload` | 5 credit | Per scheduled upload |
| Video Edit | Video editor | 5 credit | Per video edited |

## Plan Credit Allocations

| Plan | Monthly Credits | Best For |
|------|----------------|----------|
| Free | 20 credits | Testing and light usage |
| Basic | 400 credits | Regular content creators |
| Growth | 800 credits | Power users |
| Pro | 1000 credits | Professional studios |

## Integration Steps

### Step 1: Import Required Functions

```tsx
import { 
  startCreditOperation, 
  completeCreditOperation, 
  failCreditOperation,
  checkCreditsForOperation 
} from "@/lib/utils/credit-operations"
import { useCreditCheck } from "@/lib/hooks/use-credit-check"
import { InsufficientCreditsAlert } from "@/components/credits/insufficient-credits-alert"
import { CREDIT_COSTS } from "@/lib/constants/credit-costs"
```

### Step 2: Add Credit Check Before Operation

In your client component form:

```tsx
"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { useCreditCheck } from "@/lib/hooks/use-credit-check"
import { InsufficientCreditsAlert } from "@/components/credits/insufficient-credits-alert"
import { PurchaseCreditsDialog } from "@/components/credits/purchase-credits-dialog"

export function VideoGenerationForm() {
  const [isPending, startTransition] = useTransition()
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false)
  const creditCheck = useCreditCheck('text-to-video') // or your operation type

  async function handleSubmit(formData: FormData) {
    // 1. Check credits before starting operation
    const hasEnough = await creditCheck.check()
    
    if (!hasEnough) {
      // Don't proceed - user needs to buy credits
      return
    }

    // 2. Proceed with generation
    startTransition(async () => {
      await generateVideo(formData)
    })
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      {/* Show credit requirement */}
      <div className="text-sm text-muted-foreground">
        This operation costs {CREDIT_COSTS.TEXT_TO_VIDEO} credits
      </div>

      {/* Show insufficient credits alert if needed */}
      {!creditCheck.hasEnough && !creditCheck.loading && (
        <InsufficientCreditsAlert
          required={creditCheck.required}
          available={creditCheck.available}
          operationName="text-to-video generation"
          onPurchaseClick={() => setShowPurchaseDialog(true)}
        />
      )}

      {/* Your form fields here */}
      
      <Button 
        type="submit" 
        disabled={isPending || creditCheck.loading || !creditCheck.hasEnough}
      >
        {isPending ? "Generating..." : "Generate Video"}
      </Button>

      {/* Purchase Credits Dialog */}
      <PurchaseCreditsDialog
        open={showPurchaseDialog}
        onOpenChange={setShowPurchaseDialog}
      />
    </form>
  )
}
```

### Step 3: Integrate with Server Action

In your server action that handles the generation:

```tsx
"use server"

import { auth, currentUser } from "@clerk/nextjs/server"
import { revalidatePath } from "next/navigation"
import { 
  startCreditOperation, 
  completeCreditOperation, 
  failCreditOperation 
} from "@/lib/utils/credit-operations"

export async function generateVideo(input: VideoGenerationInput) {
  // 1. Authenticate
  const { userId } = await auth()
  if (!userId) {
    throw new Error("Unauthorized")
  }

  // 2. Start credit operation (creates pending record)
  const operationResult = await startCreditOperation(
    'text-to-video',
    '/generate',
    1, // number of prompts
    {
      promptLength: input.prompt.length,
      resourceType: 'video',
    }
  )

  if (!operationResult.success) {
    return {
      success: false,
      error: operationResult.error,
    }
  }

  const operationId = operationResult.operationId!

  try {
    // 3. Perform the actual AI generation
    const videoResult = await fal.subscribe("fal-ai/veo3/fast", {
      input: {
        prompt: input.prompt,
        // ... other settings
      },
    })

    // 4. If generation succeeded, complete the operation (deduct credits)
    const completionResult = await completeCreditOperation(
      operationId,
      videoResult.data.video.url, // resourceId
      videoResult.data.video.url, // resourceUrl
      'video' // resourceType
    )

    if (!completionResult.success) {
      throw new Error(completionResult.error)
    }

    // 5. Save video to database
    // ... your video saving logic

    revalidatePath("/dashboard")

    return {
      success: true,
      data: {
        videoUrl: videoResult.data.video.url,
        creditsDeducted: completionResult.creditsDeducted,
        remainingCredits: completionResult.remainingCredits,
      },
    }

  } catch (error) {
    // 6. If generation failed, mark operation as failed (NO credit deduction)
    await failCreditOperation(
      operationId,
      error instanceof Error ? error.message : "Generation failed"
    )

    return {
      success: false,
      error: error instanceof Error ? error.message : "Generation failed",
    }
  }
}
```

### Step 4: Handle Multiple Prompts (Video Story Creation)

For operations that use multiple prompts:

```tsx
// In client component
const creditCheck = useCreditCheck('video-story-creation', numberOfScenes)

async function handleSubmit(formData: FormData) {
  const scenes = parseInt(formData.get("scenes") as string) || 5
  
  // Check credits for all scenes
  const hasEnough = await creditCheck.check(scenes)
  
  if (!hasEnough) {
    return // Show insufficient credits alert
  }

  // Proceed with generation...
}

// In server action
const operationResult = await startCreditOperation(
  'video-story-creation',
  '/create-video-story',
  numberOfScenes, // This multiplies the cost: 10 credits × numberOfScenes
  {
    resourceType: 'story',
  }
)
```

## Display Credit Balance

Add the credit balance display to your dashboard or navigation:

```tsx
import { CreditBalanceDisplay } from "@/components/credits/credit-balance-display"
import { PurchaseCreditsDialog } from "@/components/credits/purchase-credits-dialog"
import { useState } from "react"

export function DashboardHeader() {
  const [showPurchase, setShowPurchase] = useState(false)

  return (
    <div className="flex justify-between items-center">
      <h1>Dashboard</h1>
      
      <CreditBalanceDisplay
        showDetails={true}
        showPurchaseButton={true}
        onPurchaseClick={() => setShowPurchase(true)}
      />

      <PurchaseCreditsDialog
        open={showPurchase}
        onOpenChange={setShowPurchase}
      />
    </div>
  )
}
```

## Credit Initialization

Credits are automatically initialized when:

1. **User signs up**: Via Clerk webhook at `/api/webhooks/clerk-subscription`
2. **User first loads app**: Via `initializeUserCredits()` action

The system checks the user's Clerk `publicMetadata.plan` to determine initial credits:

```tsx
// In Clerk dashboard, set user metadata:
{
  "plan": "basic_plan" // or "free_user_plan", "growth_plan", "pro_plan"
}
```

## Monthly Credit Reset

Credits reset automatically via cron job:

1. Set up cron job to call `/api/cron/reset-credits` daily
2. Set `CRON_SECRET` environment variable for security

**Vercel Cron Configuration** (`vercel.json`):

```json
{
  "crons": [
    {
      "path": "/api/cron/reset-credits",
      "schedule": "0 0 * * *"
    }
  ]
}
```

**Environment Variables**:

```env
CRON_SECRET=your-secret-token-here
CLERK_WEBHOOK_SECRET=whsec_xxxxx
MONGODB_URI=mongodb+srv://...
```

## Spending Operations Tracking

Every operation is tracked in the `spending_operations` collection:

```typescript
{
  userId: "user_xxx",
  userEmail: "user@example.com",
  operationType: "text-to-video",
  operationPath: "/generate",
  creditsSpent: 10,
  creditsBeforeOperation: 100,
  creditsAfterOperation: 90,
  status: "success", // or "pending", "failed", "refunded"
  resourceId: "video_123",
  resourceUrl: "https://...",
  resourceType: "video",
  planType: "basic_plan",
  startedAt: "2025-01-01T00:00:00Z",
  completedAt: "2025-01-01T00:01:30Z",
  duration: 90000, // milliseconds
}
```

## Viewing Credit History

Users can view their credit usage:

```tsx
import { getRecentCreditOperations } from "@/lib/utils/credit-operations"

export async function CreditHistoryPage() {
  const operations = await getRecentCreditOperations(20) // last 20 operations

  return (
    <div>
      {operations.map(op => (
        <div key={op._id}>
          <span>{op.operationType}</span>
          <span>{op.creditsSpent} credits</span>
          <span>{op.status}</span>
          <span>{new Date(op.createdAt).toLocaleDateString()}</span>
        </div>
      ))}
    </div>
  )
}
```

## Purchasing Additional Credits

Users can purchase credit packages via Stripe:

1. User clicks "Buy Credits" button
2. `PurchaseCreditsDialog` opens with available packages
3. User selects package → redirects to Stripe checkout
4. After successful payment, webhook calls `purchaseAdditionalCredits()`
5. Credits are instantly added to user's account

**Available Packages**:

- 100 credits: $9.99
- 500 credits: $39.99 (Most Popular)
- 1000 credits: $69.99
- 2000 credits: $119.99

Purchased credits:
- Never expire
- Stack with monthly plan credits
- Are used after plan credits run out

## Error Handling

### Insufficient Credits

```tsx
if (!creditCheck.hasEnough) {
  return (
    <InsufficientCreditsAlert
      required={creditCheck.required}
      available={creditCheck.available}
      operationName="Video Generation"
      onPurchaseClick={() => setShowPurchaseDialog(true)}
    />
  )
}
```

### Failed Operations

When an operation fails, credits are NOT deducted:

```tsx
await failCreditOperation(operationId, errorMessage)
// User keeps their credits
```

### Refunds

If needed, operations can be refunded:

```tsx
const operation = await SpendingOperation.findById(operationId)
await operation.refundCredits()
// Credits are returned to user
```

## Testing

### Manual Credit Reset

For testing, you can manually reset a user's credits:

```tsx
import { resetMonthlyCredits } from "@/lib/actions/credits"

// In a test page or debug tool
await resetMonthlyCredits()
```

### Check Credit Balance

```tsx
import { getUserCredits } from "@/lib/actions/credits"

const result = await getUserCredits()
console.log(result.data.credits) // Current balance
```

## Best Practices

1. **Always check credits before starting expensive operations**
2. **Only deduct credits after successful completion**
3. **Show clear credit costs to users before they start**
4. **Handle insufficient credits gracefully**
5. **Track all operations for auditing**
6. **Never expose credit operations to client-side manipulation**
7. **Use server actions for all credit operations**
8. **Validate user authentication before any credit operation**

## Common Issues

### Credits not initializing

- Check Clerk webhook is configured
- Verify `CLERK_WEBHOOK_SECRET` is set
- Check user's `publicMetadata.plan` in Clerk dashboard

### Credits not deducting

- Ensure `completeCreditOperation()` is called after success
- Check MongoDB connection
- Verify user authentication

### Monthly reset not working

- Verify cron job is running
- Check `CRON_SECRET` is set correctly
- Monitor `/api/cron/reset-credits` logs

## Support

For issues or questions:
1. Check MongoDB logs for credit operation errors
2. Review spending_operations collection for audit trail
3. Verify Clerk webhook delivery in Clerk dashboard
4. Check Vercel cron job logs for reset issues

