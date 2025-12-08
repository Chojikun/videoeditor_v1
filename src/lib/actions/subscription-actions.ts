"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { 
  updateSubscriptionSchema, 
  type UpdateSubscriptionInput 
} from "@/lib/validations";
import { PLANS } from "@/lib/billing-constants";
import type {
  PublicSubscriptionMetadata,
  PrivateSubscriptionDetails,
  BasicSubscriptionInfo,
  SubscriptionInfo,
  SubscriptionUpdateResult,
  SubscriptionStatus,
} from "@/types/subscription";
import { createOrUpdateUserSubscription } from "@/lib/services/subscription-service";

/**
 * Update user subscription plan
 * 
 * Updates the user's publicMetadata with the selected subscription plan.
 * This is used for plan management and feature gating throughout the application.
 * 
 * @param input - Subscription update input containing the plan to upgrade to
 * @returns Success result with updated plan or error
 */
export async function updateSubscription(input: UpdateSubscriptionInput) {
  // 1. Authenticate user
  const { userId } = await auth();
  
  if (!userId) {
    return {
      success: false as const,
      error: "Unauthorized - Please sign in to update your subscription",
    };
  }

  try {
    // 2. Validate input with Zod
    const validatedInput = updateSubscriptionSchema.parse(input);

    console.log("🔄 Updating subscription:", {
      userId,
      newPlan: validatedInput.plan,
      timestamp: new Date().toISOString(),
    });

    // 3. Update user's metadata using Clerk API
    const client = await clerkClient();
    const now = new Date().toISOString();
    
    // Prepare public metadata
    const publicMetadata: PublicSubscriptionMetadata = {
      subscriptionPlan: validatedInput.plan,
      subscriptionStatus: "active",
      subscriptionUpdatedAt: now,
    };
    
    // Prepare private metadata
    const privateSubscription: PrivateSubscriptionDetails = {
      plan: validatedInput.plan,
      status: "active",
      startDate: now,
      lastUpdated: now,
      billingCycle: "monthly",
    };
    
    await client.users.updateUser(userId, {
      // Public Metadata - accessible on client-side for UI decisions
      publicMetadata,
      // Private Metadata - server-side only for security-sensitive data
      privateMetadata: {
        subscription: privateSubscription,
      },
    });

    console.log("✅ Subscription updated successfully in Clerk:", {
      userId,
      plan: validatedInput.plan,
      timestamp: now,
    });

    // 4. Sync with MongoDB to update credits
    try {
      await createOrUpdateUserSubscription(
        userId,
        validatedInput.plan,
        "active"
      );
      console.log("✅ Credits synced to MongoDB successfully");
    } catch (mongoError) {
      console.error("⚠️ Failed to sync credits to MongoDB:", mongoError);
      // Don't fail the entire operation if MongoDB sync fails
      // The webhook will catch it later
    }

    // 5. Revalidate relevant paths to reflect changes
    revalidatePath("/dashboard");
    revalidatePath("/pricing");
    revalidatePath("/");

    const result: SubscriptionUpdateResult = {
      plan: validatedInput.plan,
      updatedAt: now,
    };

    return {
      success: true as const,
      data: result,
    };
  } catch (error) {
    console.error("❌ Subscription update failed:", error);

    // Handle Zod validation errors
    if (error && typeof error === "object" && "issues" in error) {
      return {
        success: false as const,
        error: "Invalid subscription plan selected",
      };
    }

    // Handle other errors
    return {
      success: false as const,
      error: "Failed to update subscription. Please try again.",
    };
  }
}

/**
 * Get current user subscription plan (basic info)
 * 
 * Retrieves the user's current subscription plan from their publicMetadata
 * 
 * @returns Current plan or free_user_plan as default
 */
export async function getCurrentSubscription() {
  const { userId } = await auth();
  
  if (!userId) {
    return {
      success: false as const,
      error: "Unauthorized",
    };
  }

  try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    
    const currentPlan = (user.publicMetadata?.subscriptionPlan as string) || PLANS.FREE;
    const status = (user.publicMetadata?.subscriptionStatus as string) || "active";
    const updatedAt = (user.publicMetadata?.subscriptionUpdatedAt as string) || null;

    const result: BasicSubscriptionInfo = {
      plan: currentPlan,
      status: status as SubscriptionStatus,
      updatedAt,
      userId,
    };

    return {
      success: true as const,
      data: result,
    };
  } catch (error) {
    console.error("Failed to fetch current subscription:", error);
    
    return {
      success: false as const,
      error: "Failed to fetch subscription details",
    };
  }
}

/**
 * Get full subscription details (including private metadata)
 * 
 * Retrieves comprehensive subscription information from both public and private metadata
 * Server-side only - includes sensitive subscription data
 * 
 * @returns Full subscription details
 */
export async function getFullSubscriptionDetails() {
  const { userId } = await auth();
  
  if (!userId) {
    return {
      success: false as const,
      error: "Unauthorized",
    };
  }

  try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    
    // Public metadata
    const publicPlan = (user.publicMetadata?.subscriptionPlan as string) || PLANS.FREE;
    const publicStatus = (user.publicMetadata?.subscriptionStatus as string) || "active";
    const publicUpdatedAt = (user.publicMetadata?.subscriptionUpdatedAt as string) || null;
    
    // Private metadata (server-side only)
    const privateSubscription = user.privateMetadata?.subscription as PrivateSubscriptionDetails | undefined;

    const result: SubscriptionInfo = {
      userId,
      // Public data
      plan: publicPlan,
      status: publicStatus as SubscriptionStatus,
      updatedAt: publicUpdatedAt,
      // Private data (if exists)
      subscription: privateSubscription || null,
    };

    return {
      success: true as const,
      data: result,
    };
  } catch (error) {
    console.error("Failed to fetch full subscription details:", error);
    
    return {
      success: false as const,
      error: "Failed to fetch subscription details",
    };
  }
}

/**
 * Downgrade to free plan
 * 
 * Allows users to downgrade their subscription to the free plan
 */
export async function downgradeToFree() {
  return updateSubscription({ plan: PLANS.FREE });
}

/**
 * Check if user can upgrade to a specific plan
 * 
 * Validates if the upgrade path is valid (e.g., not upgrading to free from paid)
 * 
 * @param targetPlan - The plan to upgrade to
 * @returns Whether the upgrade is valid
 */
export async function canUpgradeToPlan(targetPlan: string): Promise<boolean> {
  const currentSub = await getCurrentSubscription();
  
  if (!currentSub.success) {
    return false;
  }

  const currentPlan = currentSub.data.plan;
  
  // Define plan hierarchy
  const planHierarchy = [PLANS.FREE, PLANS.BASIC, PLANS.GROWTH, PLANS.PRO];
  const currentIndex = planHierarchy.indexOf(currentPlan);
  const targetIndex = planHierarchy.indexOf(targetPlan);
  
  // Can always upgrade to a higher tier or downgrade to free
  return targetIndex >= currentIndex || targetPlan === PLANS.FREE;
}

