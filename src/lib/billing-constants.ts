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
 * - FREE: Limited features, 20 credits with trial AI generation
 * - BASIC: Entry-level paid plan for individual creators (400 credits)
 * - GROWTH: Mid-tier plan for growing businesses (800 credits)
 * - PRO: Full-featured premium plan for professionals (1000 credits)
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
 * - AI Features: AI-powered content generation
 * - Editor Access: Basic vs unlimited editor features
 * - Upload Features: Video upload and scheduling capabilities
 * - Social Media: Integration with social platforms
 */
export const FEATURES = {
  // Video Limits
  VIDEO_LIMIT_3: '3_videos_limit',
  
  // Credit Tiers
  CREDITS_20: '20_credits',      // Free plan trial credits
  CREDITS_400: '400_credits',    // Basic plan
  CREDITS_600: '600_credits',    // Legacy (not used)
  CREDITS_800: '800_credits',    // Growth plan
  CREDITS_1000: '1000_credits',  // Pro plan
  
  // AI Generation Features
  AI_STORYTELLING: 'ai_storytelling',
  AI_TEXT_TO_IMAGE: 'ai_text_to_image',
  AI_VIDEO_GEN: 'ai_video_gen',
  AI_IMAGE_TO_VIDEO: 'ai_image_to_video',
  TRIAL_AI_VIDEO_GEN: 'trial_ai_video_gen', // Free plan trial feature
  
  // Editor Features
  LIMITED_VIDEO_EDITOR: 'limited_video_editor',
  UNLIMITED_VIDEO_EDITOR: 'unlimited_video_editor',
  
  // Upload Features
  UPLOAD_VIDEO: 'upload_video',
  UPLOAD_IMAGES: 'upload_images',
  
  // Social Media Features
  SOCIAL_MEDIA_UPLOADER: 'social_media_uploader',
  SCHEDULE_UPLOAD: 'schedule_upload',
  AUTO_UPLOAD_YOUTUBE: 'auto_upload_youtube',
  AUTO_UPLOAD_INSTAGRAM: 'auto_upload_instagram',
  AUTO_UPLOAD_TIKTOK: 'auto_upload_tiktok',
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
    FEATURES.UPLOAD_IMAGES,
  ],
  AI_GENERATION: [
    FEATURES.AI_STORYTELLING,
    FEATURES.AI_TEXT_TO_IMAGE,
    FEATURES.AI_VIDEO_GEN,
    FEATURES.AI_IMAGE_TO_VIDEO,
    FEATURES.TRIAL_AI_VIDEO_GEN,
  ],
  SOCIAL_MEDIA: [
    FEATURES.SOCIAL_MEDIA_UPLOADER,
    FEATURES.SCHEDULE_UPLOAD,
    FEATURES.AUTO_UPLOAD_YOUTUBE,
    FEATURES.AUTO_UPLOAD_INSTAGRAM,
    FEATURES.AUTO_UPLOAD_TIKTOK,
  ],
} as const;

/**
 * Credit Limits
 * 
 * Mapping of feature to credit amount for easy reference
 */
export const CREDIT_LIMITS = {
  [FEATURES.CREDITS_20]: 20,      // Free plan trial
  [FEATURES.CREDITS_400]: 400,    // Basic plan
  [FEATURES.CREDITS_600]: 600,    // Legacy (not used)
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
  [PLANS.FREE]: 'Perfect for getting started with 20 AI credits and trial features',
  [PLANS.BASIC]: 'Entry point for paid features - 400 AI credits for individual creators',
  [PLANS.GROWTH]: 'For growing channels/businesses - 800 AI credits with uploads',
  [PLANS.PRO]: 'For professionals and agencies - 1000 AI credits with social media integration',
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
  return (FEATURE_GROUPS.CREDIT_TIERS as readonly string[]).includes(feature);
}

/**
 * Check if a feature is an editor feature
 */
export function isEditorFeature(feature: string): boolean {
  return (FEATURE_GROUPS.EDITOR_FEATURES as readonly string[]).includes(feature);
}

/**
 * Check if a feature is an upload feature
 */
export function isUploadFeature(feature: string): boolean {
  return (FEATURE_GROUPS.UPLOAD_FEATURES as readonly string[]).includes(feature);
}

