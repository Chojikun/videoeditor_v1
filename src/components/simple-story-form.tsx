"use client"

import { useState, useTransition, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Copy, Check, Sparkles } from "lucide-react"
import { generateSimpleStory } from "@/lib/actions/story-generation"
import type { SimpleStoryInput } from "@/lib/validations/story-generation"
import { useCreditCheck } from "@/lib/hooks/use-credit-check"
import { InsufficientCreditsAlert } from "@/components/credits/insufficient-credits-alert"
import { PurchaseCreditsDialog } from "@/components/credits/purchase-credits-dialog"
import { CREDIT_COSTS } from "@/lib/constants/credit-costs"

export function SimpleStoryForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [story, setStory] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  
  // Credit checking
  const creditCheck = useCreditCheck('storytelling');

  // Check credits on component mount
  useEffect(() => {
    creditCheck.check();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setStory(null);
    setIsCopied(false);

    // Check credits before proceeding
    const hasEnough = await creditCheck.check();
    
    if (!hasEnough) {
      setError(`Insufficient credits. This operation requires ${creditCheck.required} credits, but you only have ${creditCheck.available}.`);
      return;
    }

    const input: SimpleStoryInput = {
      prompt: formData.get("prompt") as string,
    };

    startTransition(async () => {
      try {
        const result = await generateSimpleStory(input);
        if (result.success) {
          setStory(result.data.story);
          // Re-check credits after successful generation to update UI
          await creditCheck.check();
        }
      } catch (error) {
        setError("Failed to generate story. Please try again.");
      }
    });
  }

  async function handleCopyText() {
    if (!story) return;

    try {
      await navigator.clipboard.writeText(story);
      setIsCopied(true);
      
      // Reset the copied state after 2 seconds
      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy text:", error);
    }
  }

  return (
    <div className="space-y-6">
      <form action={handleSubmit} className="space-y-6">
        {/* Credit Cost Display */}
        <Card className="bg-muted/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Operation Cost:</span>
              </div>
              <Badge variant="secondary">
                {CREDIT_COSTS.STORYTELLING} credits
              </Badge>
            </div>
            {creditCheck.loading && (
              <p className="text-xs text-muted-foreground mt-2">Checking your balance...</p>
            )}
            {!creditCheck.loading && creditCheck.available > 0 && (
              <p className="text-xs text-muted-foreground mt-2">
                You have {creditCheck.available} credits available
              </p>
            )}
          </CardContent>
        </Card>

        <div>
          <Label htmlFor="prompt" className="text-lg font-medium">
            What kind of story would you like to generate?
          </Label>
          <Textarea
            id="prompt"
            name="prompt"
            placeholder="Example: A brave knight embarks on a quest to save a mystical kingdom from an ancient curse..."
            required
            disabled={isPending || creditCheck.loading}
            className="min-h-[120px] mt-2"
          />
          <p className="text-xs text-muted-foreground mt-2">
            Describe the story you want AI to generate. Be as detailed or simple as you like.
          </p>
        </div>

        {/* Insufficient Credits Alert */}
        {!creditCheck.hasEnough && !creditCheck.loading && (
          <InsufficientCreditsAlert
            required={creditCheck.required}
            available={creditCheck.available}
            operationName="AI Storytelling"
            onPurchaseClick={() => setShowPurchaseDialog(true)}
          />
        )}

        {error && (
          <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
            {error}
          </div>
        )}

        <Button 
          type="submit" 
          disabled={isPending || creditCheck.loading || !creditCheck.hasEnough} 
          className="w-full"
        >
          {isPending ? "Generating..." : "Generate Story"}
        </Button>
      </form>

      {/* Output Space Box */}
      {story && (
        <Card className="mt-8">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <h3 className="text-lg font-semibold">Generated Story:</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyText}
              className="gap-2"
            >
              {isCopied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Text
                </>
              )}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {story}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state when no story yet */}
      {!story && !isPending && (
        <Card className="mt-8 border-dashed">
          <CardContent className="pt-6">
            <div className="text-center text-muted-foreground py-8">
              <p className="text-sm">
                Your generated story will appear here...
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading state */}
      {isPending && (
        <Card className="mt-8">
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-muted rounded w-3/4 mx-auto"></div>
                <div className="h-4 bg-muted rounded w-full"></div>
                <div className="h-4 bg-muted rounded w-5/6 mx-auto"></div>
                <div className="h-4 bg-muted rounded w-4/5 mx-auto"></div>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                Generating your story...
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Purchase Credits Dialog */}
      <PurchaseCreditsDialog
        open={showPurchaseDialog}
        onOpenChange={setShowPurchaseDialog}
      />
    </div>
  );
}

