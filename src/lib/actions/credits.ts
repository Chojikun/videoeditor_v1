"use server"

import { auth, currentUser } from "@clerk/nextjs/server"
import { revalidatePath } from "next/navigation"
import dbConnect from "@/db/mongoose"
import { Credit } from "@/db/credit-schema"
import { z } from "zod"

type PlanType = 'free_user_plan' | 'basic_plan' | 'growth_plan' | 'pro_plan';

/**
 * Credit Management Server Actions
 * 
 * Handles all credit-related operations:
 * - Initialize credits for new users
 * - Deduct credits for AI operations
 * - Purchase additional credits
 * - Update credits when subscription changes
 * - Monthly credit reset
 */

// ============================================================================
// Zod Validation Schemas
// ============================================================================

const deductCreditsSchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  operation: z.string().min(1, "Operation type is required"),
});

const purchaseCreditsSchema = z.object({
  credits: z.number().positive("Credits must be positive"),
  amount: z.number().positive("Amount must be positive"),
  paymentIntentId: z.string().min(1, "Payment intent ID is required"),
});

const updatePlanSchema = z.object({
  planType: z.enum(['free_user_plan', 'basic_plan', 'growth_plan', 'pro_plan']),
});

export type DeductCreditsInput = z.infer<typeof deductCreditsSchema>;
export type PurchaseCreditsInput = z.infer<typeof purchaseCreditsSchema>;
export type UpdatePlanInput = z.infer<typeof updatePlanSchema>;

// ============================================================================
// Credit Initialization
// ============================================================================

/**
 * Initialize credits for a new user based on their Clerk subscription plan
 * Called when user first signs in or creates an account
 */
export async function initializeUserCredits() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const user = await currentUser();
  if (!user || !user.primaryEmailAddress) {
    throw new Error("User email not found");
  }

  await dbConnect();

  // Get user's plan from Clerk public metadata
  const planType = (user.publicMetadata?.plan as string) || 'free_user_plan';
  
  // Validate plan type
  if (!['free_user_plan', 'basic_plan', 'growth_plan', 'pro_plan'].includes(planType)) {
    throw new Error("Invalid plan type");
  }

  // Initialize credits
  const credits = await Credit.initializeUserCredits(
    user.primaryEmailAddress.emailAddress,
    userId,
    planType as PlanType
  );

  revalidatePath("/dashboard");
  
  return { 
    success: true, 
    data: {
      credits: credits.credits,
      planCredits: credits.planCredits,
      planType: credits.planType,
    }
  };
}

// ============================================================================
// Get User Credits
// ============================================================================

/**
 * Get current credit balance for authenticated user
 */
export async function getUserCredits() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return {
        success: false,
        error: "Unauthorized",
        data: {
          credits: 0,
          planCredits: 0,
          purchasedCredits: 0,
          planType: 'free_user_plan' as const,
          creditsUsed: 0,
          totalCreditsUsed: 0,
          nextResetDate: new Date(),
        }
      };
    }

    const user = await currentUser();
    if (!user || !user.primaryEmailAddress) {
      return {
        success: false,
        error: "User email not found",
        data: {
          credits: 0,
          planCredits: 0,
          purchasedCredits: 0,
          planType: 'free_user_plan' as const,
          creditsUsed: 0,
          totalCreditsUsed: 0,
          nextResetDate: new Date(),
        }
      };
    }

    await dbConnect();

    let credits = await Credit.findOne({ 
      userEmail: user.primaryEmailAddress.emailAddress 
    }).lean();

    // If no credits exist, initialize them
    if (!credits) {
      const planType = (user.publicMetadata?.plan as string) || 'free_user_plan';
      credits = await Credit.initializeUserCredits(
        user.primaryEmailAddress.emailAddress,
        userId,
        planType as PlanType
      );
    }

    return {
      success: true,
      data: {
        credits: credits.credits ?? 0,
        planCredits: credits.planCredits ?? 0,
        purchasedCredits: credits.purchasedCredits ?? 0,
        planType: credits.planType,
        creditsUsed: credits.creditsUsed ?? 0,
        totalCreditsUsed: credits.totalCreditsUsed ?? 0,
        nextResetDate: credits.nextResetDate,
      }
    };
  } catch (error) {
    console.error("Error fetching user credits:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to fetch credits",
      data: {
        credits: 0,
        planCredits: 0,
        purchasedCredits: 0,
        planType: 'free_user_plan' as const,
        creditsUsed: 0,
        totalCreditsUsed: 0,
        nextResetDate: new Date(),
      }
    };
  }
}

// ============================================================================
// Deduct Credits
// ============================================================================

/**
 * Deduct credits for an operation (video generation, image generation, etc.)
 */
export async function deductCredits(input: DeductCreditsInput) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const user = await currentUser();
  if (!user || !user.primaryEmailAddress) {
    throw new Error("User email not found");
  }

  // Validate input
  const validatedInput = deductCreditsSchema.parse(input);

  await dbConnect();

  const credits = await Credit.findOne({ 
    userEmail: user.primaryEmailAddress.emailAddress 
  });

  if (!credits) {
    throw new Error("Credit record not found. Please contact support.");
  }

  // Check if user has enough credits
  if (!credits.hasEnoughCredits(validatedInput.amount)) {
    return {
      success: false,
      error: `Insufficient credits. Required: ${validatedInput.amount}, Available: ${credits.credits}`,
      data: {
        required: validatedInput.amount,
        available: credits.credits,
        shortfall: validatedInput.amount - credits.credits,
      }
    };
  }

  // Deduct credits
  await credits.deductCredits(validatedInput.amount);

  revalidatePath("/dashboard");

  return {
    success: true,
    data: {
      creditsDeducted: validatedInput.amount,
      remainingCredits: credits.credits,
      operation: validatedInput.operation,
    }
  };
}

// ============================================================================
// Purchase Additional Credits
// ============================================================================

/**
 * Add purchased credits to user's account
 * Called after successful Stripe payment
 */
export async function purchaseAdditionalCredits(input: PurchaseCreditsInput) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const user = await currentUser();
  if (!user || !user.primaryEmailAddress) {
    throw new Error("User email not found");
  }

  // Validate input
  const validatedInput = purchaseCreditsSchema.parse(input);

  await dbConnect();

  const credits = await Credit.findOne({ 
    userEmail: user.primaryEmailAddress.emailAddress 
  });

  if (!credits) {
    throw new Error("Credit record not found. Please contact support.");
  }

  // Add purchased credits
  await credits.addPurchasedCredits(
    validatedInput.credits,
    validatedInput.amount
  );

  revalidatePath("/dashboard");

  return {
    success: true,
    data: {
      creditsPurchased: validatedInput.credits,
      totalCredits: credits.credits,
      amountPaid: validatedInput.amount,
      paymentIntentId: validatedInput.paymentIntentId,
    }
  };
}

// ============================================================================
// Update Plan Credits
// ============================================================================

/**
 * Update user credits when subscription plan changes
 * Called via Clerk webhook when user upgrades/downgrades
 */
export async function updateUserPlanCredits(input: UpdatePlanInput) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const user = await currentUser();
  if (!user || !user.primaryEmailAddress) {
    throw new Error("User email not found");
  }

  // Validate input
  const validatedInput = updatePlanSchema.parse(input);

  await dbConnect();

  let credits = await Credit.findOne({ 
    userEmail: user.primaryEmailAddress.emailAddress 
  });

  // If no credits exist, initialize with new plan
  if (!credits) {
    credits = await Credit.initializeUserCredits(
      user.primaryEmailAddress.emailAddress,
      userId,
      validatedInput.planType
    );
  } else {
    // Update existing credits to new plan
    await credits.updatePlanCredits(validatedInput.planType);
  }

  revalidatePath("/dashboard");

  return {
    success: true,
    data: {
      newPlanType: credits.planType,
      newPlanCredits: credits.planCredits,
      totalCredits: credits.credits,
      upgraded: true,
    }
  };
}

// ============================================================================
// Manual Reset (Admin/Testing)
// ============================================================================

/**
 * Manually reset monthly credits for current user
 * Useful for testing or admin operations
 */
export async function resetMonthlyCredits() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const user = await currentUser();
  if (!user || !user.primaryEmailAddress) {
    throw new Error("User email not found");
  }

  await dbConnect();

  const credits = await Credit.findOne({ 
    userEmail: user.primaryEmailAddress.emailAddress 
  });

  if (!credits) {
    throw new Error("Credit record not found");
  }

  await credits.resetMonthlyCredits();

  revalidatePath("/dashboard");

  return {
    success: true,
    data: {
      resetDate: credits.lastResetDate,
      nextResetDate: credits.nextResetDate,
      currentCredits: credits.credits,
      planCredits: credits.planCredits,
    }
  };
}

// ============================================================================
// Check Credit Sufficiency
// ============================================================================

/**
 * Check if user has enough credits for an operation WITHOUT deducting
 * Useful for UI validation before starting expensive operations
 */
export async function checkCreditSufficiency(requiredCredits: number) {
  const { userId } = await auth();
  if (!userId) {
    return {
      success: false,
      error: "Unauthorized",
      data: { hasEnough: false, available: 0, required: requiredCredits }
    };
  }

  const user = await currentUser();
  if (!user || !user.primaryEmailAddress) {
    return {
      success: false,
      error: "User email not found",
      data: { hasEnough: false, available: 0, required: requiredCredits }
    };
  }

  await dbConnect();

  const credits = await Credit.findOne({ 
    userEmail: user.primaryEmailAddress.emailAddress 
  });

  if (!credits) {
    return {
      success: false,
      error: "Credit record not found",
      data: { hasEnough: false, available: 0, required: requiredCredits }
    };
  }

  const hasEnough = credits.hasEnoughCredits(requiredCredits);

  return {
    success: true,
    data: {
      hasEnough,
      available: credits.credits,
      required: requiredCredits,
      shortfall: hasEnough ? 0 : requiredCredits - credits.credits,
    }
  };
}

// ============================================================================
// Get Credit Usage Statistics
// ============================================================================

/**
 * Get detailed credit usage statistics for the current user
 */
export async function getCreditUsageStats() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const user = await currentUser();
  if (!user || !user.primaryEmailAddress) {
    throw new Error("User email not found");
  }

  await dbConnect();

  const credits = await Credit.findOne({ 
    userEmail: user.primaryEmailAddress.emailAddress 
  }).lean();

  if (!credits) {
    throw new Error("Credit record not found");
  }

  // Calculate usage percentage
  const totalAllocated = credits.planCredits + credits.purchasedCredits;
  const usagePercentage = totalAllocated > 0 
    ? Math.round((credits.creditsUsed / totalAllocated) * 100)
    : 0;

  return {
    success: true,
    data: {
      current: credits.credits,
      planCredits: credits.planCredits,
      purchasedCredits: credits.purchasedCredits,
      used: credits.creditsUsed,
      totalUsed: credits.totalCreditsUsed,
      usagePercentage,
      planType: credits.planType,
      lastReset: credits.lastResetDate,
      nextReset: credits.nextResetDate,
      totalPurchaseAmount: credits.totalPurchaseAmount,
      lastPurchaseDate: credits.lastPurchaseDate,
    }
  };
}

