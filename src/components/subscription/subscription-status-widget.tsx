"use client"

import { useUser } from "@clerk/nextjs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { 
  Crown, 
  Sparkles, 
  Check, 
  ArrowUpRight,
  Clock
} from "lucide-react"
import { PLAN_DETAILS, type Plan } from "@/lib/billing-helper"
import { PLANS } from "@/lib/billing-constants"
import type { PublicSubscriptionMetadata } from "@/types/subscription"

interface SubscriptionStatusWidgetProps {
  userCredits?: {
    credits: number;
    planCredits: number;
    purchasedCredits?: number;
  } | null;
  videoCount?: number;
}

/**
 * Subscription Status Widget for Dashboard
 * 
 * Shows current plan, credits, features, and upgrade path
 */
export function SubscriptionStatusWidget({ 
  userCredits,
  videoCount = 0
}: SubscriptionStatusWidgetProps) {
  const { user, isLoaded } = useUser();
  
  if (!isLoaded || !user) {
    return null;
  }

  const metadata = user.publicMetadata as Partial<PublicSubscriptionMetadata>;
  const plan = (metadata?.subscriptionPlan as Plan) || PLANS.FREE;
  const status = metadata?.subscriptionStatus || 'active';
  const planDetails = PLAN_DETAILS[plan];
  
  const isFreePlan = plan === PLANS.FREE;
  const isPro = plan === PLANS.PRO;
  
  // Calculate credit usage percentage
  const creditPercentage = userCredits 
    ? Math.min(100, (userCredits.credits / userCredits.planCredits) * 100)
    : 0;
    
  const isLowCredits = creditPercentage < 25;

  return (
    <Card className={`${isPro ? 'border-amber-300 bg-gradient-to-br from-amber-50 to-white' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            {isPro && <Crown className="h-5 w-5 text-amber-500" />}
            Current Plan
          </CardTitle>
          <Badge 
            variant={status === 'active' ? 'default' : 'secondary'}
            className={isPro ? 'bg-amber-500 hover:bg-amber-600' : ''}
          >
            {status}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Plan Name and Price */}
        <div className="space-y-1">
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl font-bold">{planDetails.name}</h3>
            <span className="text-lg font-semibold text-muted-foreground">
              ${planDetails.price}
            </span>
            <span className="text-sm text-muted-foreground">/month</span>
          </div>
        </div>

        <Separator />

        {/* Credits Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-600" />
              <span className="text-sm font-medium">AI Credits</span>
            </div>
            <span className="text-sm font-bold">
              {userCredits?.credits || 0} / {planDetails.credits}
            </span>
          </div>
          
          <Progress 
            value={creditPercentage} 
            className={isLowCredits ? 'bg-red-100' : 'bg-violet-100'}
          />
          
          {isLowCredits && (
            <p className="text-xs text-red-600 font-medium">
              ⚠️ Running low on credits
            </p>
          )}
          
          {userCredits && userCredits.purchasedCredits > 0 && (
            <p className="text-xs text-green-600 font-medium">
              +{userCredits.purchasedCredits} bonus credits purchased
            </p>
          )}
        </div>

        {/* Videos Count (for Free plan - show limit) */}
        {isFreePlan && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Videos</span>
              <span className="text-sm font-bold">
                {videoCount} / 3
              </span>
            </div>
            <Progress value={(videoCount / 3) * 100} />
            {videoCount >= 3 && (
              <p className="text-xs text-amber-600 font-medium">
                ⚠️ Video limit reached - upgrade to create more
              </p>
            )}
          </div>
        )}

        <Separator />

        {/* Key Features */}
        <div className="space-y-2">
          <p className="text-sm font-medium">Plan Features:</p>
          <div className="space-y-1">
            {planDetails.features.slice(0, 3).map((feature, index) => (
              <div key={index} className="flex items-start gap-2">
                <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-xs text-muted-foreground">{feature}</span>
              </div>
            ))}
            {planDetails.features.length > 3 && (
              <p className="text-xs text-muted-foreground pl-6">
                +{planDetails.features.length - 3} more features
              </p>
            )}
          </div>
        </div>

        {/* Upgrade CTA */}
        {!isPro && (
          <>
            <Separator />
            <div className="space-y-2">
              <Button 
                asChild 
                className="w-full"
                variant={isFreePlan ? "default" : "outline"}
              >
                <a href="/pricing" className="flex items-center gap-2">
                  {isFreePlan ? 'Upgrade to Unlock More' : 'View All Plans'}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </Button>
              {isFreePlan && (
                <p className="text-xs text-center text-muted-foreground">
                  Start from $40/month
                </p>
              )}
            </div>
          </>
        )}

        {/* Cancellation Notice (if canceled) */}
        {status === 'canceled' && metadata?.subscriptionUpdatedAt && (
          <>
            <Separator />
            <div className="bg-amber-50 p-3 rounded-md border border-amber-200">
              <div className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-amber-600 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-medium text-amber-900">
                    Subscription Canceled
                  </p>
                  <p className="text-xs text-amber-700">
                    Access continues until end of billing period
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Compact Subscription Badge for Navigation
 * 
 * Shows plan name with icon, suitable for navbars
 */
export function SubscriptionBadge() {
  const { user, isLoaded } = useUser();
  
  if (!isLoaded || !user) {
    return null;
  }

  const metadata = user.publicMetadata as Partial<PublicSubscriptionMetadata>;
  const plan = (metadata?.subscriptionPlan as Plan) || PLANS.FREE;
  const planDetails = PLAN_DETAILS[plan];
  const isPro = plan === PLANS.PRO;
  
  return (
    <Badge 
      variant={isPro ? "default" : "secondary"}
      className={`${isPro ? 'bg-amber-500 hover:bg-amber-600' : ''} cursor-pointer`}
      asChild
    >
      <a href="/pricing" className="flex items-center gap-1">
        {isPro && <Crown className="h-3 w-3" />}
        {planDetails.name}
      </a>
    </Badge>
  );
}

