# Credit System - Quick Start Integration Guide

## 🚀 Integrate Credits in 5 Minutes

This quick guide shows you how to add credit checking and deduction to any AI generation page.

## Example: Adding to Your Generation Page

### 1. Update Your Client Component Form

```tsx
"use client"

import { useState, useTransition, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Sparkles } from "lucide-react"

// ✅ Add these imports
import { useCreditCheck } from "@/lib/hooks/use-credit-check"
import { InsufficientCreditsAlert } from "@/components/credits/insufficient-credits-alert"
import { PurchaseCreditsDialog } from "@/components/credits/purchase-credits-dialog"
import { CREDIT_COSTS } from "@/lib/constants/credit-costs"

export function YourGenerationForm() {
  const [isPending, startTransition] = useTransition()
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false)
  
  // ✅ Add credit check hook (change 'text-to-video' to your operation type)
  const creditCheck = useCreditCheck('text-to-video')

  // ✅ Check credits on mount
  useEffect(() => {
    creditCheck.check()
  }, [])

  // ✅ Update submit handler
  async function handleSubmit(formData: FormData) {
    // Check credits before proceeding
    const hasEnough = await creditCheck.check()
    
    if (!hasEnough) {
      return // Don't proceed
    }

    startTransition(async () => {
      const result = await yourGenerationAction(formData)
      
      // Refresh credit balance after successful operation
      if (result.success) {
        await creditCheck.check()
      }
    })
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      {/* ✅ Add credit cost display */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">Operation Cost:</span>
            </div>
            <Badge variant="secondary">
              {CREDIT_COSTS.TEXT_TO_VIDEO} credits
            </Badge>
          </div>
          {!creditCheck.loading && creditCheck.available > 0 && (
            <p className="text-xs text-muted-foreground mt-2">
              You have {creditCheck.available} credits available
            </p>
          )}
        </CardContent>
      </Card>

      {/* Your form fields here */}
      
      {/* ✅ Add insufficient credits alert */}
      {!creditCheck.hasEnough && !creditCheck.loading && (
        <InsufficientCreditsAlert
          required={creditCheck.required}
          available={creditCheck.available}
          operationName="Video Generation"
          onPurchaseClick={() => setShowPurchaseDialog(true)}
        />
      )}

      {/* ✅ Update button to disable when insufficient credits */}
      <Button 
        type="submit" 
        disabled={isPending || creditCheck.loading || !creditCheck.hasEnough}
      >
        {isPending ? "Generating..." : "Generate"}
      </Button>

      {/* ✅ Add purchase dialog */}
      <PurchaseCreditsDialog
        open={showPurchaseDialog}
        onOpenChange={setShowPurchaseDialog}
      />
    </form>
  )
}
```

### 2. Update Your Server Action

```tsx
"use server"

import { auth } from "@clerk/nextjs/server"
// ✅ Add these imports
import { 
  startCreditOperation, 
  completeCreditOperation, 
  failCreditOperation 
} from "@/lib/utils/credit-operations"

export async function yourGenerationAction(input: YourInput) {
  // 1. Authenticate
  const { userId } = await auth()
  if (!userId) {
    throw new Error("Unauthorized")
  }

  // 2. Validate input
  const validatedInput = yourSchema.parse(input)

  // ✅ 3. Start credit operation (change operation type to match your feature)
  const operationResult = await startCreditOperation(
    'text-to-video', // Change to: 'storytelling', 'text-to-image', etc.
    '/generate',     // Your page path
    1,               // Number of prompts (for video-story-creation, pass scene count)
    {
      promptLength: validatedInput.prompt?.length,
      resourceType: 'video', // or 'image', 'story'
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
    // ✅ 4. Perform your AI generation
    const result = await performAIGeneration(validatedInput)

    // ✅ 5. If successful, complete operation (deducts credits)
    const completionResult = await completeCreditOperation(
      operationId,
      result.id,    // Resource ID
      result.url,   // Resource URL
      'video'       // Resource type
    )

    if (!completionResult.success) {
      console.error("Credit deduction failed:", completionResult.error)
    }

    return {
      success: true,
      data: {
        ...result,
        creditsDeducted: completionResult.creditsDeducted,
        remainingCredits: completionResult.remainingCredits,
      },
    }

  } catch (error) {
    // ✅ 6. If failed, mark operation as failed (NO credit deduction)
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

## Operation Types Reference

Use the correct operation type for your feature:

```typescript
'storytelling'            // /storytelling (2 credits)
'text-to-image'          // /text-to-image (5 credits)
'text-to-video'          // /generate (10 credits)
'image-to-video'         // /gen-image-to-video (10 credits)
'video-story-creation'   // /create-video-story (10 credits × scenes)
'social-media'           // /social-media (5 credits)
'upload-scheduler'       // /schedule-upload (1 credit)
'video-edit'             // Video editor (1 credit per video)
```

## For Multiple Prompts (Video Story Creation)

If your operation generates multiple items:

```tsx
// Client component
const numberOfScenes = 5
const creditCheck = useCreditCheck('video-story-creation', numberOfScenes)

// Check with dynamic count
const hasEnough = await creditCheck.check(numberOfScenes)

// Server action
const operationResult = await startCreditOperation(
  'video-story-creation',
  '/create-video-story',
  numberOfScenes, // This multiplies: 10 credits × 5 = 50 credits
  {
    resourceType: 'story',
  }
)
```

## That's It! 🎉

Your page now:
- ✅ Checks credits before operations
- ✅ Shows credit cost to users
- ✅ Blocks insufficient credit operations
- ✅ Deducts credits only on success
- ✅ Tracks all operations in database
- ✅ Offers purchase options

## Testing

1. **Test with low credits**: Manually reduce user credits in MongoDB
2. **Test success flow**: Generate content and verify credit deduction
3. **Test failure flow**: Force generation failure and verify no deduction
4. **Test UI**: Verify alerts and dialogs work correctly

## Common Issues

### Credits not deducting
- Ensure `completeCreditOperation()` is called after success
- Check MongoDB connection
- Verify operation ID matches

### Button not disabling
- Ensure `creditCheck.hasEnough` is checked
- Verify `disabled={!creditCheck.hasEnough}` in Button props

### Alerts not showing
- Verify `!creditCheck.hasEnough` condition
- Check that credit check has completed (not loading)

## Need Help?

- Full documentation: `CREDIT_SYSTEM_IMPLEMENTATION_GUIDE.md`
- Example: `src/components/simple-story-form.tsx`
- Server action example: `src/lib/actions/story-generation.ts`

