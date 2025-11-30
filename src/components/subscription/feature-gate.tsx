"use client"

import { useUser } from "@clerk/nextjs"
import { ReactNode } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Lock, ArrowUpRight } from "lucide-react"
import { PLANS, type Feature, type Plan } from "@/lib/billing-constants"
import { 
  hasFeatureAccess, 
  getRequiredPlanForFeature,
  getUpgradeMessage,
  PLAN_DETAILS
} from "@/lib/billing-helper"

interface FeatureGateProps {
  children: ReactNode;
  feature: Feature;
  featureName?: string;
  upgradeMessage?: string;
  fallback?: ReactNode;
  showUpgradeCard?: boolean;
}

/**
 * Feature Gate Component
 * 
 * Conditionally renders content based on user's subscription plan.
 * Shows upgrade prompt if user doesn't have access to the feature.
 * 
 * @example
 * ```tsx
 * <FeatureGate feature={FEATURES.AI_STORYTELLING} featureName="AI Storytelling">
 *   <AIStorytellingInterface />
 * </FeatureGate>
 * ```
 */
export function FeatureGate({
  children,
  feature,
  featureName,
  upgradeMessage,
  fallback,
  showUpgradeCard = true,
}: FeatureGateProps) {
  const { user, isLoaded } = useUser();
  
  // Loading state
  if (!isLoaded) {
    return (
      <Card className="border-dashed">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <p className="text-sm text-muted-foreground">Checking access...</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Not signed in
  if (!user) {
    return (
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-muted-foreground">
            <Lock className="w-5 h-5" />
            <span>Sign In Required</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Please sign in to access this feature.
          </p>
          <Button asChild>
            <a href="/">Sign In</a>
          </Button>
        </CardContent>
      </Card>
    );
  }
  
  const currentPlan = user.publicMetadata?.subscriptionPlan as Plan || PLANS.FREE;
  const hasAccess = hasFeatureAccess(currentPlan, feature);
  
  // User has access - show content
  if (hasAccess) {
    return <>{children}</>;
  }
  
  // Custom fallback
  if (fallback) {
    return <>{fallback}</>;
  }
  
  // Don't show upgrade card
  if (!showUpgradeCard) {
    return null;
  }
  
  // Show upgrade prompt
  const requiredPlan = getRequiredPlanForFeature(feature);
  const defaultMessage = getUpgradeMessage(feature);
  const planDetails = requiredPlan ? PLAN_DETAILS[requiredPlan] : null;
  
  return (
    <Card className="border-dashed border-2">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-muted-foreground">
            <Lock className="w-5 h-5" />
            <span>{featureName || 'Premium Feature'}</span>
          </span>
          {requiredPlan && (
            <Badge variant="secondary">
              {PLAN_DETAILS[requiredPlan]?.name || requiredPlan}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {upgradeMessage || defaultMessage}
        </p>
        
        {planDetails && (
          <div className="bg-muted/50 p-4 rounded-md space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">${planDetails.price}</span>
              <span className="text-sm text-muted-foreground">/month</span>
            </div>
            <div className="text-sm text-muted-foreground">
              {planDetails.credits} credits included
            </div>
          </div>
        )}
        
        <Button asChild className="w-full">
          <a href="/pricing" className="flex items-center gap-2">
            Upgrade Now
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </Button>
        
        <p className="text-xs text-center text-muted-foreground">
          View all plans and features on the pricing page
        </p>
      </CardContent>
    </Card>
  );
}

/**
 * Inline Feature Gate
 * 
 * Simpler version that just hides content without showing upgrade card.
 * Useful for hiding UI elements like buttons or menu items.
 * 
 * @example
 * ```tsx
 * <InlineFeatureGate feature={FEATURES.UPLOAD_VIDEO}>
 *   <UploadButton />
 * </InlineFeatureGate>
 * ```
 */
export function InlineFeatureGate({
  children,
  feature,
}: {
  children: ReactNode;
  feature: Feature;
}) {
  const { user, isLoaded } = useUser();
  
  if (!isLoaded || !user) {
    return null;
  }
  
  const currentPlan = user.publicMetadata?.subscriptionPlan as Plan || PLANS.FREE;
  const hasAccess = hasFeatureAccess(currentPlan, feature);
  
  if (!hasAccess) {
    return null;
  }
  
  return <>{children}</>;
}

/**
 * Feature Badge
 * 
 * Shows a badge indicating which plan is required for a feature.
 * Useful for feature lists and marketing pages.
 * 
 * @example
 * ```tsx
 * <div className="flex items-center gap-2">
 *   <span>AI Storytelling</span>
 *   <FeatureBadge feature={FEATURES.AI_STORYTELLING} />
 * </div>
 * ```
 */
export function FeatureBadge({ feature }: { feature: Feature }) {
  const requiredPlan = getRequiredPlanForFeature(feature);
  
  if (!requiredPlan || requiredPlan === PLANS.FREE) {
    return null;
  }
  
  const planName = PLAN_DETAILS[requiredPlan]?.name || requiredPlan;
  
  return (
    <Badge variant="secondary" className="text-xs">
      {planName}
    </Badge>
  );
}

