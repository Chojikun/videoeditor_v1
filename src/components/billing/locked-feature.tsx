/**
 * Locked Feature Components
 * 
 * UI components for displaying locked features and upgrade prompts.
 * Uses shadcn/ui components exclusively.
 */

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LockIcon, ZapIcon, ArrowRightIcon } from "lucide-react";
import { getPlanName, type Plan } from "@/lib/billing-constants";

interface LockedFeatureProps {
  featureName: string;
  requiredPlan: Plan;
  currentPlan: Plan;
  description?: string;
  className?: string;
}

/**
 * Locked Feature Banner
 * 
 * Inline banner that shows when a feature is locked.
 * Displays upgrade prompt with link to pricing.
 */
export function LockedFeatureBanner({ 
  featureName, 
  requiredPlan, 
  currentPlan,
  description,
  className 
}: LockedFeatureProps) {
  const requiredPlanName = getPlanName(requiredPlan);
  const currentPlanName = getPlanName(currentPlan);

  return (
    <div className={`bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-4 ${className || ''}`}>
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
            <LockIcon className="h-5 w-5 text-amber-600" />
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-gray-900">{featureName}</h3>
            <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-300">
              {requiredPlanName} Plan Required
            </Badge>
          </div>
          <p className="text-sm text-gray-600 mb-3">
            {description || `This feature requires the ${requiredPlanName} plan or higher. You're currently on the ${currentPlanName} plan.`}
          </p>
          <Link href="/pricing">
            <Button size="sm" className="gap-2">
              <ZapIcon className="h-4 w-4" />
              Upgrade to {requiredPlanName}
              <ArrowRightIcon className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Locked Feature Card
 * 
 * Full card component for locked features.
 * Used in dashboard and feature grids.
 */
export function LockedFeatureCard({ 
  featureName, 
  requiredPlan, 
  description,
  className 
}: Omit<LockedFeatureProps, 'currentPlan'>) {
  const requiredPlanName = getPlanName(requiredPlan);

  return (
    <Card className={`relative overflow-hidden ${className || ''}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100 opacity-90" />
      <CardHeader className="relative">
        <div className="flex items-center justify-between mb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <LockIcon className="h-5 w-5 text-gray-500" />
            {featureName}
          </CardTitle>
          <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-300">
            {requiredPlanName}+
          </Badge>
        </div>
        <CardDescription>
          {description || `Unlock this feature by upgrading to ${requiredPlanName} or higher.`}
        </CardDescription>
      </CardHeader>
      <CardContent className="relative">
        <Link href="/pricing">
          <Button className="w-full gap-2">
            <ZapIcon className="h-4 w-4" />
            Upgrade Now
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

/**
 * Locked Feature Overlay
 * 
 * Semi-transparent overlay for locked buttons and links.
 * Prevents interaction and shows lock icon.
 */
interface LockedFeatureOverlayProps {
  requiredPlan: Plan;
  children: React.ReactNode;
  showTooltip?: boolean;
}

export function LockedFeatureOverlay({ 
  requiredPlan, 
  children,
  showTooltip = true 
}: LockedFeatureOverlayProps) {
  const requiredPlanName = getPlanName(requiredPlan);

  return (
    <div className="relative group">
      <div className="opacity-50 pointer-events-none">
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-[1px]">
        <div className="flex items-center gap-2 bg-white/95 px-3 py-1.5 rounded-full shadow-sm border border-gray-200">
          <LockIcon className="h-4 w-4 text-gray-600" />
          <span className="text-xs font-medium text-gray-700">
            {requiredPlanName}+
          </span>
        </div>
      </div>
      {showTooltip && (
        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
          <div className="bg-gray-900 text-white text-xs px-3 py-2 rounded-md whitespace-nowrap">
            Requires {requiredPlanName} plan
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Upgrade Prompt Card
 * 
 * Prominent upgrade call-to-action card.
 * Used in dashboard and settings.
 */
interface UpgradePromptCardProps {
  currentPlan: Plan;
  recommendedPlan: Plan;
  reason?: string;
  benefits?: string[];
  className?: string;
}

export function UpgradePromptCard({ 
  currentPlan, 
  recommendedPlan, 
  reason,
  benefits,
  className 
}: UpgradePromptCardProps) {
  const currentPlanName = getPlanName(currentPlan);
  const recommendedPlanName = getPlanName(recommendedPlan);

  const defaultBenefits = [
    "More AI generation credits",
    "Advanced features unlocked",
    "Priority support",
    "No feature restrictions",
  ];

  return (
    <Card className={`bg-gradient-to-br from-violet-50 to-purple-50 border-violet-200 ${className || ''}`}>
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <ZapIcon className="h-5 w-5 text-violet-600" />
          <CardTitle className="text-xl">Upgrade Your Plan</CardTitle>
        </div>
        <CardDescription className="text-base">
          {reason || `You&apos;re currently on the ${currentPlanName} plan. Upgrade to ${recommendedPlanName} to unlock more features.`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">What you&apos;ll get:</p>
          <ul className="space-y-2">
            {(benefits || defaultBenefits).map((benefit, index) => (
              <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                <div className="h-5 w-5 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0">
                  <ArrowRightIcon className="h-3 w-3 text-violet-600" />
                </div>
                {benefit}
              </li>
            ))}
          </ul>
        </div>
        <Link href="/pricing">
          <Button size="lg" className="w-full gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
            <ZapIcon className="h-4 w-4" />
            Upgrade to {recommendedPlanName}
            <ArrowRightIcon className="h-4 w-4" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

/**
 * Feature Access Badge
 * 
 * Small badge that shows if a feature is available or locked.
 * Used in feature lists and navigation.
 */
interface FeatureAccessBadgeProps {
  hasAccess: boolean;
  requiredPlan?: Plan;
}

export function FeatureAccessBadge({ hasAccess, requiredPlan }: FeatureAccessBadgeProps) {
  if (hasAccess) {
    return (
      <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
        Available
      </Badge>
    );
  }

  const requiredPlanName = requiredPlan ? getPlanName(requiredPlan) : "Premium";

  return (
    <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-300 flex items-center gap-1">
      <LockIcon className="h-3 w-3" />
      {requiredPlanName}+
    </Badge>
  );
}

