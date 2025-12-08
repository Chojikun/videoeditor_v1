/**
 * Subscription Service
 * 
 * Provides utility functions for managing user subscriptions
 * Used by webhooks and other services for subscription operations
 */

import { UserSubscription, SubscriptionPlan } from "@/db/user-subscription-schema";
import { connectToDatabase } from "@/db/connect";
import { revalidatePath } from "next/cache";

/**
 * Get user subscription by userId
 * 
 * @param userId - Clerk user ID
 * @returns User subscription or null if not found
 */
export async function getUserSubscription(userId: string) {
  await connectToDatabase();
  
  const subscription = await UserSubscription.findOne({ userId });
  
  return subscription;
}

/**
 * Create or update user subscription
 * Used primarily by webhooks to sync subscription changes
 * 
 * @param userId - Clerk user ID
 * @param planType - Subscription plan type
 * @param status - Subscription status (optional, defaults to 'active')
 * @returns Updated subscription data
 */
export async function createOrUpdateUserSubscription(
  userId: string,
  planType: string = "free_user_plan",
  status?: string
) {
  await connectToDatabase();
  
  // Normalize plan type to match our enum
  const normalizedPlanType = normalizePlanType(planType);
  
  // Normalize status
  const normalizedStatus = status || "active";
  
  // Validate status
  const validStatuses = ['active', 'inactive', 'cancelled', 'expired'];
  if (!validStatuses.includes(normalizedStatus)) {
    throw new Error(`Invalid subscription status: ${normalizedStatus}`);
  }
  
  // Get credit allocation for plan
  const creditAllocation = getCreditAllocationForPlan(normalizedPlanType);
  
  // Find existing subscription
  let subscription = await UserSubscription.findOne({ userId });
  
  if (subscription) {
    // Update existing subscription
    const oldPlan = subscription.subscriptionPlan;
    
    subscription.subscriptionPlan = normalizedPlanType as SubscriptionPlan;
    subscription.subscriptionStatus = normalizedStatus as 'active' | 'inactive' | 'cancelled' | 'expired';
    subscription.totalCredits = creditAllocation;
    
    // Adjust remaining credits based on plan change
    if (oldPlan !== normalizedPlanType) {
      // If upgrading, give full credits for new plan
      if (getCreditAllocationForPlan(normalizedPlanType) > getCreditAllocationForPlan(oldPlan)) {
        subscription.remainingCredits = creditAllocation;
        subscription.usedCredits = 0;
      } else {
        // If downgrading, cap remaining credits
        subscription.remainingCredits = Math.min(
          subscription.remainingCredits,
          creditAllocation
        );
      }
    }
    
    subscription.updatedAt = new Date();
    await subscription.save();
    
    console.log(`✅ Subscription updated for user ${userId}:`, {
      plan: normalizedPlanType,
      status: normalizedStatus,
      credits: subscription.remainingCredits,
    });
    
    // Revalidate paths to trigger UI updates
    revalidatePath('/dashboard');
    revalidatePath('/');
  } else {
    // Create new subscription
    subscription = new UserSubscription({
      userId,
      subscriptionPlan: normalizedPlanType as SubscriptionPlan,
      subscriptionStatus: normalizedStatus as 'active' | 'inactive' | 'cancelled' | 'expired',
      totalCredits: creditAllocation,
      usedCredits: 0,
      remainingCredits: creditAllocation,
      subscriptionStartDate: new Date(),
      monthlyUsage: [
        {
          month: getCurrentMonth(),
          creditsUsed: 0,
          featuresUsed: [],
        },
      ],
    });
    
    await subscription.save();
    
    console.log(`✅ Subscription created for user ${userId}:`, {
      plan: normalizedPlanType,
      status: normalizedStatus,
      credits: creditAllocation,
    });
    
    // Revalidate paths to trigger UI updates
    revalidatePath('/dashboard');
    revalidatePath('/');
  }
  
  return {
    remainingCredits: subscription.remainingCredits,
    usedCredits: subscription.usedCredits,
    totalCredits: subscription.totalCredits,
  };
}

/**
 * Normalize plan type string to match our subscription plan enum
 * Handles various formats from Clerk or other sources
 */
function normalizePlanType(planType: string): string {
  const normalized = planType.toLowerCase().trim();
  
  // Map various plan names to our standard format
  if (normalized.includes('free')) {
    return 'free_user_plan';
  } else if (normalized.includes('basic')) {
    return 'basic_plan';
  } else if (normalized.includes('growth')) {
    return 'growth_plan';
  } else if (normalized.includes('pro')) {
    return 'pro_plan';
  }
  
  // If already in correct format, return as-is
  if (['free_user_plan', 'basic_plan', 'growth_plan', 'pro_plan'].includes(normalized)) {
    return normalized;
  }
  
  // Default to free plan if unknown
  console.warn(`⚠️ Unknown plan type: ${planType}, defaulting to free_user_plan`);
  return 'free_user_plan';
}

/**
 * Get credit allocation for a specific plan
 */
function getCreditAllocationForPlan(planType: string): number {
  const creditLimits: Record<string, number> = {
    'free_user_plan': 20,
    'basic_plan': 400,
    'growth_plan': 800,
    'pro_plan': 1000,
  };
  
  return creditLimits[planType] || 20;
}

/**
 * Helper function to get current month string in YYYY-MM format
 */
function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Check if user can access a specific feature based on their plan
 * 
 * @param userId - Clerk user ID
 * @param feature - Feature identifier
 * @returns True if user can access the feature
 */
export async function canUserAccessFeature(
  userId: string,
  feature: string
): Promise<boolean> {
  await connectToDatabase();
  
  const subscription = await UserSubscription.findOne({ userId });
  
  if (!subscription) {
    // Default to free plan features
    const freePlanFeatures = ['ai_storytelling', 'ai_text_to_image', 'ai_video_gen'];
    return freePlanFeatures.includes(feature);
  }
  
  return subscription.canUseFeature(feature);
}

/**
 * Get subscription status for a user
 * 
 * @param userId - Clerk user ID
 * @returns Subscription status or 'inactive' if not found
 */
export async function getSubscriptionStatus(userId: string): Promise<string> {
  await connectToDatabase();
  
  const subscription = await UserSubscription.findOne({ userId });
  
  return subscription?.subscriptionStatus || 'inactive';
}

/**
 * Update subscription status
 * 
 * @param userId - Clerk user ID
 * @param status - New subscription status
 */
export async function updateSubscriptionStatus(
  userId: string,
  status: 'active' | 'inactive' | 'cancelled' | 'expired'
): Promise<void> {
  await connectToDatabase();
  
  const subscription = await UserSubscription.findOne({ userId });
  
  if (subscription) {
    subscription.subscriptionStatus = status as 'active' | 'inactive' | 'cancelled' | 'expired';
    subscription.updatedAt = new Date();
    await subscription.save();
    
    console.log(`✅ Subscription status updated for user ${userId}: ${status}`);
  } else {
    console.warn(`⚠️ No subscription found for user ${userId} to update status`);
  }
}

