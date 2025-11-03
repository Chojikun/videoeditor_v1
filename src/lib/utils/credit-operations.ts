"use server"

import { auth, currentUser } from "@clerk/nextjs/server";
import dbConnect from "@/db/mongoose";
import { Credit } from "@/db/credit-schema";
import { SpendingOperation } from "@/db/spending-operations-schema";
import { CREDIT_COSTS } from "@/lib/constants/credit-costs";

type PlanType = 'free_user_plan' | 'basic_plan' | 'growth_plan' | 'pro_plan';

/**
 * Credit Operations Utility
 * 
 * Handles credit checking, deduction, and operation tracking
 * These functions are used by generation pages to manage credits
 */

export type OperationType = 
  | 'storytelling'
  | 'text-to-image'
  | 'text-to-video'
  | 'image-to-video'
  | 'video-story-creation'
  | 'social-media'
  | 'upload-scheduler'
  | 'video-edit';

interface CreditCheckResult {
  hasEnough: boolean;
  available: number;
  required: number;
  shortfall: number;
  userEmail: string;
  userId: string;
  planType: string;
}

interface OperationResult {
  success: boolean;
  operationId?: string;
  creditsDeducted?: number;
  remainingCredits?: number;
  error?: string;
}

/**
 * Check if user has enough credits for an operation
 * Does NOT deduct credits - just checks availability
 */
export async function checkCreditsForOperation(
  operationType: OperationType,
  numberOfPrompts: number = 1
): Promise<CreditCheckResult> {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const user = await currentUser();
  if (!user || !user.primaryEmailAddress) {
    throw new Error("User email not found");
  }

  await dbConnect();

  // Get or initialize user credits
  let credits = await Credit.findOne({ 
    userEmail: user.primaryEmailAddress.emailAddress 
  });

  if (!credits) {
    const planType = (user.publicMetadata?.plan as string) || 'free_user_plan';
    credits = await Credit.initializeUserCredits(
      user.primaryEmailAddress.emailAddress,
      userId,
      planType as PlanType
    );
  }

  // Calculate required credits
  let required = 0;
  switch (operationType) {
    case 'storytelling':
      required = CREDIT_COSTS.STORYTELLING;
      break;
    case 'text-to-image':
      required = CREDIT_COSTS.TEXT_TO_IMAGE;
      break;
    case 'text-to-video':
      required = CREDIT_COSTS.TEXT_TO_VIDEO;
      break;
    case 'image-to-video':
      required = CREDIT_COSTS.IMAGE_TO_VIDEO;
      break;
    case 'video-story-creation':
      required = CREDIT_COSTS.VIDEO_STORY_CREATION * numberOfPrompts;
      break;
    case 'social-media':
      required = CREDIT_COSTS.SOCIAL_MEDIA;
      break;
    case 'upload-scheduler':
      required = CREDIT_COSTS.UPLOAD_SCHEDULER;
      break;
    case 'video-edit':
      required = CREDIT_COSTS.VIDEO_EDIT;
      break;
  }

  const hasEnough = credits.credits >= required;
  const shortfall = hasEnough ? 0 : required - credits.credits;

  return {
    hasEnough,
    available: credits.credits,
    required,
    shortfall,
    userEmail: user.primaryEmailAddress.emailAddress,
    userId,
    planType: credits.planType,
  };
}

/**
 * Start a credit operation
 * Creates a pending spending operation record
 * Returns operation ID to track the operation
 */
export async function startCreditOperation(
  operationType: OperationType,
  operationPath: string,
  numberOfPrompts: number = 1,
  metadata?: {
    promptLength?: number;
    resourceType?: 'video' | 'image' | 'story';
  }
): Promise<{ success: boolean; operationId?: string; error?: string }> {
  const { userId } = await auth();
  if (!userId) {
    return { success: false, error: "Unauthorized" };
  }

  const user = await currentUser();
  if (!user || !user.primaryEmailAddress) {
    return { success: false, error: "User email not found" };
  }

  await dbConnect();

  // Get user credits
  const credits = await Credit.findOne({ 
    userEmail: user.primaryEmailAddress.emailAddress 
  });

  if (!credits) {
    return { success: false, error: "Credit record not found" };
  }

  // Calculate credits to spend
  let creditsToSpend = 0;
  switch (operationType) {
    case 'storytelling':
      creditsToSpend = CREDIT_COSTS.STORYTELLING;
      break;
    case 'text-to-image':
      creditsToSpend = CREDIT_COSTS.TEXT_TO_IMAGE;
      break;
    case 'text-to-video':
      creditsToSpend = CREDIT_COSTS.TEXT_TO_VIDEO;
      break;
    case 'image-to-video':
      creditsToSpend = CREDIT_COSTS.IMAGE_TO_VIDEO;
      break;
    case 'video-story-creation':
      creditsToSpend = CREDIT_COSTS.VIDEO_STORY_CREATION * numberOfPrompts;
      break;
    case 'social-media':
      creditsToSpend = CREDIT_COSTS.SOCIAL_MEDIA;
      break;
    case 'upload-scheduler':
      creditsToSpend = CREDIT_COSTS.UPLOAD_SCHEDULER;
      break;
    case 'video-edit':
      creditsToSpend = CREDIT_COSTS.VIDEO_EDIT;
      break;
  }

  // Check if user has enough credits
  if (credits.credits < creditsToSpend) {
    return {
      success: false,
      error: `Insufficient credits. Required: ${creditsToSpend}, Available: ${credits.credits}`
    };
  }

  // Create pending spending operation
  const operation = await SpendingOperation.create({
    userId,
    userEmail: user.primaryEmailAddress.emailAddress,
    operationType,
    operationPath,
    creditsSpent: creditsToSpend,
    creditsBeforeOperation: credits.credits,
    creditsAfterOperation: credits.credits - creditsToSpend,
    status: 'pending',
    planType: credits.planType,
    numberOfPrompts,
    promptLength: metadata?.promptLength,
    resourceType: metadata?.resourceType,
    startedAt: new Date(),
  });

  return {
    success: true,
    operationId: operation._id.toString(),
  };
}

/**
 * Complete a credit operation successfully
 * Deducts credits and marks operation as successful
 * ONLY call this after the operation completes successfully (e.g., video generated)
 */
export async function completeCreditOperation(
  operationId: string,
  resourceId?: string,
  resourceUrl?: string,
  resourceType?: 'video' | 'image' | 'story'
): Promise<OperationResult> {
  const { userId } = await auth();
  if (!userId) {
    return { success: false, error: "Unauthorized" };
  }

  const user = await currentUser();
  if (!user || !user.primaryEmailAddress) {
    return { success: false, error: "User email not found" };
  }

  await dbConnect();

  // Get the pending operation
  const operation = await SpendingOperation.findById(operationId);
  
  if (!operation) {
    return { success: false, error: "Operation not found" };
  }

  if (operation.userId !== userId) {
    return { success: false, error: "Unauthorized - operation does not belong to user" };
  }

  if (operation.status !== 'pending') {
    return { success: false, error: `Operation already ${operation.status}` };
  }

  // Get user credits
  const credits = await Credit.findOne({ 
    userEmail: user.primaryEmailAddress.emailAddress 
  });

  if (!credits) {
    return { success: false, error: "Credit record not found" };
  }

  // Deduct credits from user account
  try {
    await credits.deductCredits(operation.creditsSpent);
  } catch (error) {
    // Mark operation as failed if deduction fails
    await operation.markAsFailed(
      error instanceof Error ? error.message : 'Credit deduction failed'
    );
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Credit deduction failed'
    };
  }

  // Mark operation as successful
  await operation.markAsSuccessful(resourceId, resourceUrl, resourceType);

  return {
    success: true,
    operationId: operation._id.toString(),
    creditsDeducted: operation.creditsSpent,
    remainingCredits: credits.credits,
  };
}

/**
 * Fail a credit operation
 * Marks operation as failed but does NOT deduct credits
 */
export async function failCreditOperation(
  operationId: string,
  errorMessage: string
): Promise<OperationResult> {
  const { userId } = await auth();
  if (!userId) {
    return { success: false, error: "Unauthorized" };
  }

  await dbConnect();

  // Get the pending operation
  const operation = await SpendingOperation.findById(operationId);
  
  if (!operation) {
    return { success: false, error: "Operation not found" };
  }

  if (operation.userId !== userId) {
    return { success: false, error: "Unauthorized" };
  }

  // Mark operation as failed
  await operation.markAsFailed(errorMessage);

  return {
    success: true,
    operationId: operation._id.toString(),
  };
}

/**
 * Get user's recent credit operations
 */
export async function getRecentCreditOperations(limit: number = 10) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const user = await currentUser();
  if (!user || !user.primaryEmailAddress) {
    throw new Error("User email not found");
  }

  await dbConnect();

  const operations = await SpendingOperation.find({
    userEmail: user.primaryEmailAddress.emailAddress
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  return operations;
}

/**
 * Get credit spending statistics
 */
export async function getCreditSpendingStats(
  startDate?: Date,
  endDate?: Date
) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const user = await currentUser();
  if (!user || !user.primaryEmailAddress) {
    throw new Error("User email not found");
  }

  await dbConnect();

  const stats = await SpendingOperation.getUserSpendingStats(
    user.primaryEmailAddress.emailAddress,
    startDate,
    endDate
  );

  return stats;
}

