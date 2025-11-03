/**
 * Credit Cost Constants
 * 
 * Defines how many credits each operation costs
 * These costs are deducted only AFTER successful operation completion
 */

export const CREDIT_COSTS = {
  // AI Generation Operations
  STORYTELLING: 2,              // /storytelling page
  TEXT_TO_IMAGE: 5,             // /text-to-image page
  TEXT_TO_VIDEO: 10,            // /generate page
  IMAGE_TO_VIDEO: 10,           // /gen-image-to-video page
  VIDEO_STORY_CREATION: 10,     // /create-video-story page (per prompt)
  SOCIAL_MEDIA: 5,              // /social-media page
  
  // Utility Operations
  UPLOAD_SCHEDULER: 1,          // Upload scheduling
  VIDEO_EDIT: 1,                // Video editor operations (per video)
} as const;

/**
 * Plan Credit Allocations
 * Monthly credit refresh amounts for each subscription plan
 */
export const PLAN_CREDITS = {
  free_user_plan: 20,
  basic_plan: 400,
  growth_plan: 800,
  pro_plan: 1000,
} as const;

/**
 * Credit Purchase Packages
 * Available credit packages for one-time purchase
 */
export const CREDIT_PURCHASE_PACKAGES = [
  {
    id: 'credits_100',
    credits: 100,
    price: 9.99,
    priceId: 'price_credits_100', // Stripe price ID
    popular: false,
  },
  {
    id: 'credits_500',
    credits: 500,
    price: 39.99,
    priceId: 'price_credits_500',
    popular: true,
  },
  {
    id: 'credits_1000',
    credits: 1000,
    price: 69.99,
    priceId: 'price_credits_1000',
    popular: false,
  },
  {
    id: 'credits_2000',
    credits: 2000,
    price: 119.99,
    priceId: 'price_credits_2000',
    popular: false,
  },
] as const;

/**
 * Operation Type Mapping
 * Maps URL paths to operation types for tracking
 */
export const OPERATION_TYPE_MAP = {
  '/storytelling': 'storytelling',
  '/text-to-image': 'text-to-image',
  '/generate': 'text-to-video',
  '/gen-image-to-video': 'image-to-video',
  '/create-video-story': 'video-story-creation',
  '/social-media': 'social-media',
  '/schedule-upload': 'upload-scheduler',
} as const;

/**
 * Get credit cost for an operation type
 */
export function getCreditCost(operationType: keyof typeof CREDIT_COSTS): number {
  return CREDIT_COSTS[operationType];
}

/**
 * Get plan credits for a subscription plan
 */
export function getPlanCredits(
  planType: keyof typeof PLAN_CREDITS
): number {
  return PLAN_CREDITS[planType] || PLAN_CREDITS.free_user_plan;
}

/**
 * Calculate total cost for video story creation
 * Video story creation costs 10 credits per prompt
 */
export function calculateVideoStoryCredit(numberOfPrompts: number): number {
  return CREDIT_COSTS.VIDEO_STORY_CREATION * numberOfPrompts;
}

/**
 * Format credits with comma separators
 */
export function formatCredits(credits: number | undefined | null): string {
  if (credits === undefined || credits === null || isNaN(credits)) {
    return '0';
  }
  return credits.toLocaleString();
}

/**
 * Get operation display name
 */
export function getOperationDisplayName(
  operationType: string
): string {
  const displayNames: Record<string, string> = {
    'storytelling': 'AI Storytelling',
    'text-to-image': 'Text to Image',
    'text-to-video': 'Text to Video',
    'image-to-video': 'Image to Video',
    'video-story-creation': 'Video Story Creation',
    'social-media': 'Social Media Generation',
    'upload-scheduler': 'Upload Scheduler',
    'video-edit': 'Video Editor',
  };
  
  return displayNames[operationType] || operationType;
}

