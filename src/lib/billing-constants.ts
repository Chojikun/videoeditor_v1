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
 * - FREE: Limited features, 3 video lists, 20 credits with trial AI generation
 * - BASIC: Entry-level paid plan with more features (600 credits)
 * - GROWTH: Mid-tier plan with additional capabilities (800 credits)
 * - PRO: Full-featured premium plan (1000 credits)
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
  CREDITS_20: '20_credits',      // Free plan trial credits
  CREDITS_400: '400_credits',    // Legacy (not used)
  CREDITS_600: '600_credits',    // Basic plan
  CREDITS_800: '800_credits',    // Growth plan
  CREDITS_1000: '1000_credits',  // Pro plan
  
  // Core Features
  AI_VIDEO_GEN: 'ai_video_gen',
  TRIAL_AI_VIDEO_GEN: 'trial_ai_video_gen', // Free plan trial feature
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
    FEATURES.CREDITS_20,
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
  AI_GENERATION: [
    FEATURES.TRIAL_AI_VIDEO_GEN,
    FEATURES.AI_VIDEO_GEN,
  ],
} as const;

/**
 * Credit Limits
 * 
 * Mapping of feature to credit amount for easy reference
 */
export const CREDIT_LIMITS = {
  [FEATURES.CREDITS_20]: 20,      // Free plan trial
  [FEATURES.CREDITS_400]: 400,    // Legacy (not used)
  [FEATURES.CREDITS_600]: 600,    // Basic plan
  [FEATURES.CREDITS_800]: 800,    // Growth plan
  [FEATURES.CREDITS_1000]: 1000,  // Pro plan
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
  [PLANS.FREE]: 'Get started with 20 credits and trial AI generation',
  [PLANS.BASIC]: 'Essential features for regular users (600 credits)',
  [PLANS.GROWTH]: 'Advanced features for growing needs (800 credits)',
  [PLANS.PRO]: 'Unlimited access to all features (1000 credits)',
} as const;

/**
 * Type Exports
 */
export type Plan = typeof PLANS[keyof typeof PLANS];
export type Feature = typeof FEATURES[keyof typeof FEATURES];
export type CreditFeature = typeof FEATURES.CREDITS_20 | typeof FEATURES.CREDITS_400 | typeof FEATURES.CREDITS_600 | typeof FEATURES.CREDITS_800 | typeof FEATURES.CREDITS_1000;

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

