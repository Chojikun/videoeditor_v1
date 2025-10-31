/**
 * Clerk Billing Constants
 * 
 * Centralized constants for subscription plans and features.
 * Use these constants instead of magic strings to ensure consistency
 * and catch typos at compile time.
 */

/**
 * Subscription Plans
 * 
 * Available plans in the application:
 * - FREE: Limited features, 3 video limit, 400 credits
 * - BASIC: Entry-level paid plan with more features
 * - GROWTH: Mid-tier plan with additional capabilities
 * - PRO: Full-featured premium plan
 */
export const PLANS = {
  FREE: 'free_user_plan',
  BASIC: 'basic_plan',
  GROWTH: 'growth_plan',
  PRO: 'pro_plan',
} as const;

/**
 * Plan Features
 * 
 * Available features that can be gated based on subscription plan:
 * - Video Limits: Restrictions on number of videos
 * - Credit Tiers: AI generation credit allocations
 * - AI Video Generation: Access to AI-powered video creation
 * - Editor Access: Basic vs unlimited editor features
 * - Upload Features: Video upload and scheduling capabilities
 */
export const FEATURES = {
  // Video Limits
  VIDEO_LIMIT_3: '3_videos_limit',
  
  // Credit Tiers
  CREDITS_400: '400_credits',
  CREDITS_600: '600_credits',
  CREDITS_800: '800_credits',
  CREDITS_1000: '1000_credits',
  
  // Core Features
  AI_VIDEO_GEN: 'ai_video_gen',
  LIMITED_VIDEO_EDITOR: 'limited_video_editor',
  UNLIMITED_VIDEO_EDITOR: 'unlimited_video_editor',
  UPLOAD_VIDEO: 'upload_video',
  SCHEDULE_UPLOAD: 'schedule_upload',
} as const;

/**
 * Feature Groups
 * 
 * Logical groupings of related features for easier checking
 */
export const FEATURE_GROUPS = {
  CREDIT_TIERS: [
    FEATURES.CREDITS_400,
    FEATURES.CREDITS_600,
    FEATURES.CREDITS_800,
    FEATURES.CREDITS_1000,
  ],
  EDITOR_FEATURES: [
    FEATURES.LIMITED_VIDEO_EDITOR,
    FEATURES.UNLIMITED_VIDEO_EDITOR,
  ],
  UPLOAD_FEATURES: [
    FEATURES.UPLOAD_VIDEO,
    FEATURES.SCHEDULE_UPLOAD,
  ],
} as const;

/**
 * Credit Limits
 * 
 * Mapping of feature to credit amount for easy reference
 */
export const CREDIT_LIMITS = {
  [FEATURES.CREDITS_400]: 400,
  [FEATURES.CREDITS_600]: 600,
  [FEATURES.CREDITS_800]: 800,
  [FEATURES.CREDITS_1000]: 1000,
} as const;

/**
 * Plan Names (Display)
 * 
 * Human-readable plan names for UI display
 */
export const PLAN_NAMES = {
  [PLANS.FREE]: 'Free',
  [PLANS.BASIC]: 'Basic',
  [PLANS.GROWTH]: 'Growth',
  [PLANS.PRO]: 'Pro',
} as const;

/**
 * Plan Descriptions
 * 
 * Brief descriptions of each plan for UI display
 */
export const PLAN_DESCRIPTIONS = {
  [PLANS.FREE]: 'Get started with basic features',
  [PLANS.BASIC]: 'Essential features for regular users',
  [PLANS.GROWTH]: 'Advanced features for growing needs',
  [PLANS.PRO]: 'Unlimited access to all features',
} as const;

/**
 * Type Exports
 */
export type Plan = typeof PLANS[keyof typeof PLANS];
export type Feature = typeof FEATURES[keyof typeof FEATURES];
export type CreditFeature = typeof FEATURES.CREDITS_400 | typeof FEATURES.CREDITS_600 | typeof FEATURES.CREDITS_800 | typeof FEATURES.CREDITS_1000;

/**
 * Helper Functions
 */

/**
 * Get the credit limit for a given credit feature
 */
export function getCreditLimit(feature: CreditFeature): number {
  return CREDIT_LIMITS[feature];
}

/**
 * Get the highest credit tier from a list of features
 */
export function getHighestCreditTier(features: string[]): number {
  let highestCredit = 0;
  
  for (const tier of FEATURE_GROUPS.CREDIT_TIERS) {
    if (features.includes(tier)) {
      const credit = CREDIT_LIMITS[tier];
      if (credit > highestCredit) {
        highestCredit = credit;
      }
    }
  }
  
  return highestCredit;
}

/**
 * Get display name for a plan
 */
export function getPlanName(plan: Plan): string {
  return PLAN_NAMES[plan] || plan;
}

/**
 * Get description for a plan
 */
export function getPlanDescription(plan: Plan): string {
  return PLAN_DESCRIPTIONS[plan] || '';
}

/**
 * Check if a feature is a credit tier feature
 */
export function isCreditFeature(feature: string): feature is CreditFeature {
  return FEATURE_GROUPS.CREDIT_TIERS.includes(feature as any);
}

/**
 * Check if a feature is an editor feature
 */
export function isEditorFeature(feature: string): boolean {
  return FEATURE_GROUPS.EDITOR_FEATURES.includes(feature as any);
}

/**
 * Check if a feature is an upload feature
 */
export function isUploadFeature(feature: string): boolean {
  return FEATURE_GROUPS.UPLOAD_FEATURES.includes(feature as any);
}

