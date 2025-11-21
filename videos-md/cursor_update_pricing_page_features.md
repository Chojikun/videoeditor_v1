# Update pricing page features
_Exported on 11/2/2025 at 10:50:50 PST from Cursor (2.0.43)_

---

**User**

Update pricing page table For each plans  features as follows:

1. **Free Plan ($0/month)**

   - 20 AI credits/month for trial

   - Entry point with limited features

   - Trial AI video generation enabled

   - AI generated storytelling

   - AI generated text to image

   - AI generated video 	

  

2. **Basic Plan ($40/month)**

   - 400 AI credits/month

   - Entry point for paid features

   - AI generated storytelling

   - AI generated text to image

   - AI generated video 

   - AI generated image	to video

   - Suitable for individual creators

   

3. **Growth Plan ($90/month)**

   - 800 AI credits/month

   - For growing channels/businesses

   - AI generated storytelling

   - AI generated text to image

   - AI generated video 

   - AI generated image	to video

   - Upload your own Video and Images

   - More credits (800/month)

4. **Pro Plan ($120/month)**

   - 1000 AI credits/month

   - Suitable for professionals and agencies

   - AI generated storytelling

   - AI generated text to image

   - AI generated video 

   - AI generated image	to video

   - Upload your own Video and Images

   - Social Media Uploader to YouTube , Instagram and TikTok

   - Scheduler to release automatic upload to YouTube , Instagram and TikTok

---

**Cursor**

I'll help you update the pricing page table with the new plan features. Let me first explore the codebase to find the existing pricing page.

Now I'll update the pricing page with your new plan features. I need to update both the billing constants to include the new features and then update the pricing table component.

```typescript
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


```

```typescript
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


```

```typescript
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


```

```typescript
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


```

```typescript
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


```

```typescriptreact
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check, Sparkles, Zap, Rocket, Star } from "lucide-react";
import { PLANS } from "@/lib/billing-constants";
import Link from "next/link";

interface PricingTableProps {
  userId: string | null;
}

interface PlanFeature {
  text: string;
  included: boolean;
  highlight?: boolean;
}

interface PlanConfig {
  id: string;
  name: string;
  description: string;
  price: string;
  priceDetail: string;
  icon: React.ReactNode;
  badge?: string;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline";
  features: PlanFeature[];
  cta: string;
  ctaVariant?: "default" | "outline" | "secondary" | "ghost" | "destructive";
  popular?: boolean;
}

export function PricingTable({ userId }: PricingTableProps) {
  // const [billingInterval, setBillingInterval] = useState<"monthly" | "yearly">("monthly");

  const plans: PlanConfig[] = [
    {
      id: PLANS.FREE,
      name: "Free",
      description: "Entry point with limited features",
      price: "$0",
      priceDetail: "per month",
      icon: <Sparkles className="w-5 h-5" />,
      features: [
        { text: "20 AI credits/month for trial", included: true, highlight: true },
        { text: "AI generated storytelling", included: true },
        { text: "AI generated text to image", included: true },
        { text: "AI generated video", included: true },
        { text: "Trial AI video generation enabled", included: true },
        { text: "AI generated image to video", included: false },
        { text: "Upload your own Video and Images", included: false },
        { text: "Social Media Uploader", included: false },
        { text: "Scheduler for auto upload", included: false },
      ],
      cta: userId ? "Current Plan" : "Get Started",
      ctaVariant: "outline",
    },
    {
      id: PLANS.BASIC,
      name: "Basic",
      description: "Entry point for paid features",
      price: "$40",
      priceDetail: "per month",
      icon: <Zap className="w-5 h-5" />,
      badge: "Popular",
      badgeVariant: "default",
      features: [
        { text: "400 AI credits/month", included: true, highlight: true },
        { text: "AI generated storytelling", included: true },
        { text: "AI generated text to image", included: true },
        { text: "AI generated video", included: true },
        { text: "AI generated image to video", included: true, highlight: true },
        { text: "Suitable for individual creators", included: true },
        { text: "Upload your own Video and Images", included: false },
        { text: "Social Media Uploader", included: false },
        { text: "Scheduler for auto upload", included: false },
      ],
      cta: "Upgrade to Basic",
      ctaVariant: "default",
      popular: true,
    },
    {
      id: PLANS.GROWTH,
      name: "Growth",
      description: "For growing channels/businesses",
      price: "$90",
      priceDetail: "per month",
      icon: <Rocket className="w-5 h-5" />,
      features: [
        { text: "800 AI credits/month", included: true, highlight: true },
        { text: "AI generated storytelling", included: true },
        { text: "AI generated text to image", included: true },
        { text: "AI generated video", included: true },
        { text: "AI generated image to video", included: true },
        { text: "Upload your own Video and Images", included: true, highlight: true },
        { text: "More credits (800/month)", included: true },
        { text: "Social Media Uploader", included: false },
        { text: "Scheduler for auto upload", included: false },
      ],
      cta: "Upgrade to Growth",
      ctaVariant: "default",
    },
    {
      id: PLANS.PRO,
      name: "Pro",
      description: "Suitable for professionals and agencies",
      price: "$120",
      priceDetail: "per month",
      icon: <Star className="w-5 h-5" />,
      badge: "Best Value",
      badgeVariant: "secondary",
      features: [
        { text: "1000 AI credits/month", included: true, highlight: true },
        { text: "AI generated storytelling", included: true },
        { text: "AI generated text to image", included: true },
        { text: "AI generated video", included: true },
        { text: "AI generated image to video", included: true },
        { text: "Upload your own Video and Images", included: true },
        { text: "Social Media Uploader to YouTube, Instagram and TikTok", included: true, highlight: true },
        { text: "Scheduler to release automatic upload to YouTube, Instagram and TikTok", included: true, highlight: true },
      ],
      cta: "Upgrade to Pro",
      ctaVariant: "default",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Billing Toggle (Optional - can be removed if not needed) */}
      {/* <div className="flex justify-center mb-8">
        <div className="inline-flex items-center gap-2 p-1 bg-muted rounded-lg">
          <Button
            variant={billingInterval === "monthly" ? "default" : "ghost"}
            size="sm"
            onClick={() => setBillingInterval("monthly")}
          >
            Monthly
          </Button>
          <Button
            variant={billingInterval === "yearly" ? "default" : "ghost"}
            size="sm"
            onClick={() => setBillingInterval("yearly")}
          >
            Yearly
            <Badge variant="secondary" className="ml-2">Save 20%</Badge>
          </Button>
        </div>
      </div> */}

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => (
          <Card 
            key={plan.id} 
            className={`relative flex flex-col ${
              plan.popular ? "border-primary shadow-lg scale-105" : ""
            }`}
          >
            {plan.badge && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge variant={plan.badgeVariant}>{plan.badge}</Badge>
              </div>
            )}

            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  {plan.icon}
                </div>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
              </div>
              <CardDescription className="min-h-[40px]">
                {plan.description}
              </CardDescription>
              
              <div className="mt-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">/{plan.priceDetail}</span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex-1">
              <Separator className="mb-4" />
              
              <ul className="space-y-3">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    {feature.included ? (
                      <Check className={`w-5 h-5 shrink-0 mt-0.5 ${
                        feature.highlight ? "text-primary" : "text-green-600"
                      }`} />
                    ) : (
                      <div className="w-5 h-5 shrink-0 mt-0.5 text-muted-foreground">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </div>
                    )}
                    <span className={`text-sm ${
                      !feature.included ? "text-muted-foreground line-through" : ""
                    } ${feature.highlight ? "font-semibold" : ""}`}>
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>

            <CardFooter>
              {userId ? (
                <Link href="/dashboard" className="w-full">
                  <Button 
                    variant={plan.ctaVariant} 
                    className="w-full"
                    size="lg"
                  >
                    {plan.cta}
                  </Button>
                </Link>
              ) : (
                <Link href="/" className="w-full">
                  <Button 
                    variant={plan.ctaVariant} 
                    className="w-full"
                    size="lg"
                  >
                    {plan.cta}
                  </Button>
                </Link>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Features Comparison Note */}
      <div className="text-center mt-12">
        <p className="text-sm text-muted-foreground">
          All plans include access to our core video editing features. 
          Upgrade anytime to unlock additional capabilities.
        </p>
      </div>
    </div>
  );
}


```

```typescriptreact
import { auth } from "@clerk/nextjs/server";
import { PricingTable } from "@/components/pricing/pricing-table";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const metadata = {
  title: "Pricing Plans | Video Editor",
  description: "Choose the perfect plan for your video creation needs",
};

export default async function PricingPage() {
  const { userId } = await auth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Select the perfect plan for your video creation needs. 
            All plans include access to our powerful video editor.
          </p>
        </div>

        {/* Pricing Table */}
        <PricingTable userId={userId} />

        {/* FAQ Section */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">
            Frequently Asked Questions
          </h2>
          
          <div className="space-y-6">
            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                What are AI credits?
              </h3>
              <p className="text-muted-foreground">
                AI credits are used for AI-powered features like text-to-video generation 
                and image-to-video conversion. Each generation typically uses 1 credit. 
                Credits reset monthly. Free plan includes 20 credits for trial AI video generation.
              </p>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                Can I upgrade or downgrade my plan?
              </h3>
              <p className="text-muted-foreground">
                Yes! You can upgrade or downgrade your plan at any time. 
                When upgrading, you&apos;ll get immediate access to new features. 
                When downgrading, changes take effect at the end of your billing period.
              </p>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                What&apos;s included in the Free plan?
              </h3>
              <p className="text-muted-foreground">
                The Free plan includes 20 AI credits per month for trial AI generation, 
                AI storytelling, text-to-image, and basic AI video generation. To unlock 
                image-to-video, uploads, and social media features, upgrade to a paid plan.
              </p>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                Do unused credits roll over?
              </h3>
              <p className="text-muted-foreground">
                No, credits reset at the beginning of each billing cycle. 
                We recommend choosing a plan that matches your monthly usage.
              </p>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                Can I cancel my subscription?
              </h3>
              <p className="text-muted-foreground">
                Yes, you can cancel your subscription at any time. You&apos;ll continue to have 
                access to your paid features until the end of your billing period.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-20 text-center">
          <div className="border rounded-lg p-8 max-w-2xl mx-auto bg-card">
            <h2 className="text-2xl font-bold mb-4">
              Still have questions?
            </h2>
            <p className="text-muted-foreground mb-6">
              Not sure which plan is right for you? Start with our Free plan 
              and upgrade anytime as your needs grow.
            </p>
            {!userId ? (
              <Link href="/">
                <Button size="lg">
                  Get Started Free
                </Button>
              </Link>
            ) : (
              <Link href="/dashboard">
                <Button size="lg">
                  Go to Dashboard
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


```

```typescriptreact
import { auth } from "@clerk/nextjs/server";
import { PricingTable } from "@/components/pricing/pricing-table";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const metadata = {
  title: "Pricing Plans | Video Editor",
  description: "Choose the perfect plan for your video creation needs",
};

export default async function PricingPage() {
  const { userId } = await auth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Select the perfect plan for your video creation needs. 
            All plans include access to our powerful video editor.
          </p>
        </div>

        {/* Pricing Table */}
        <PricingTable userId={userId} />

        {/* FAQ Section */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">
            Frequently Asked Questions
          </h2>
          
          <div className="space-y-6">
            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                What are AI credits?
              </h3>
              <p className="text-muted-foreground">
                AI credits are used for AI-powered features like storytelling generation, 
                text-to-image, video generation, and image-to-video conversion. Each generation 
                typically uses 1 credit. Credits reset monthly and don't roll over to the next month.
              </p>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                Can I upgrade or downgrade my plan?
              </h3>
              <p className="text-muted-foreground">
                Yes! You can upgrade or downgrade your plan at any time. 
                When upgrading, you&apos;ll get immediate access to new features. 
                When downgrading, changes take effect at the end of your billing period.
              </p>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                What&apos;s included in the Free plan?
              </h3>
              <p className="text-muted-foreground">
                The Free plan includes 20 AI credits per month for trial AI generation, 
                AI storytelling, text-to-image, and basic AI video generation. To unlock 
                image-to-video, uploads, and social media features, upgrade to a paid plan.
              </p>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                Do unused credits roll over?
              </h3>
              <p className="text-muted-foreground">
                No, credits reset at the beginning of each billing cycle. 
                We recommend choosing a plan that matches your monthly usage.
              </p>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                Can I cancel my subscription?
              </h3>
              <p className="text-muted-foreground">
                Yes, you can cancel your subscription at any time. You&apos;ll continue to have 
                access to your paid features until the end of your billing period.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-20 text-center">
          <div className="border rounded-lg p-8 max-w-2xl mx-auto bg-card">
            <h2 className="text-2xl font-bold mb-4">
              Still have questions?
            </h2>
            <p className="text-muted-foreground mb-6">
              Not sure which plan is right for you? Start with our Free plan 
              and upgrade anytime as your needs grow.
            </p>
            {!userId ? (
              <Link href="/">
                <Button size="lg">
                  Get Started Free
                </Button>
              </Link>
            ) : (
              <Link href="/dashboard">
                <Button size="lg">
                  Go to Dashboard
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


```

## ✅ Pricing Page Updated Successfully

I have successfully updated your pricing page table with all the new plan features you specified. Here's a summary of the changes made:

### 📋 Files Updated

1. **`src/lib/billing-constants.ts`** - Added new AI and social media features
2. **`src/components/pricing/pricing-table.tsx`** - Updated plan configurations and features
3. **`src/app/pricing/page.tsx`** - Updated FAQ section to reflect new features

### 🎯 Plan Feature Updates

#### **Free Plan ($0/month)**
- ✅ 20 AI credits/month for trial
- ✅ AI generated storytelling
- ✅ AI generated text to image
- ✅ AI generated video
- ✅ Trial AI video generation enabled
- ❌ AI generated image to video (requires upgrade)
- ❌ Upload your own Video and Images (requires upgrade)
- ❌ Social Media features (requires upgrade)

#### **Basic Plan ($40/month)**
- ✅ 400 AI credits/month (updated from 600)
- ✅ All AI generation features including image-to-video
- ✅ Suitable for individual creators
- ❌ Upload features (requires Growth plan)
- ❌ Social Media features (requires Pro plan)

#### **Growth Plan ($90/month)**
- ✅ 800 AI credits/month
- ✅ All AI generation features
- ✅ Upload your own Video and Images
- ✅ Perfect for growing channels/businesses
- ❌ Social Media features (requires Pro plan)

#### **Pro Plan ($120/month)**
- ✅ 1000 AI credits/month
- ✅ All features included
- ✅ Social Media Uploader to YouTube, Instagram and TikTok
- ✅ Scheduler for automatic uploads
- ✅ Suitable for professionals and agencies

### 🔧 Technical Changes Made

**New Features Added to Constants:**
- `AI_STORYTELLING`
- `AI_TEXT_TO_IMAGE` 
- `AI_IMAGE_TO_VIDEO`
- `UPLOAD_IMAGES`
- `SOCIAL_MEDIA_UPLOADER`
- `AUTO_UPLOAD_YOUTUBE`
- `AUTO_UPLOAD_INSTAGRAM`
- `AUTO_UPLOAD_TIKTOK`

**Credit Allocation Updates:**
- Basic plan changed from 600 to 400 credits
- Updated all plan descriptions to reflect new positioning
- Organized features into logical groups (AI, Social Media, etc.)

**UI Improvements:**
- Clear visual distinction between included/excluded features
- Highlighted key differentiating features for each plan
- Updated FAQ section to reflect new feature structure
- Maintained shadcn/ui design consistency

### 🎨 Design Features

- ✅ **Popular Badge** on Basic plan
- ✅ **Best Value Badge** on Pro plan
- ✅ **Feature Highlighting** for key differentiators
- ✅ **Clear Visual Hierarchy** with check/cross icons
- ✅ **Responsive Design** for all screen sizes
- ✅ **Call-to-Action Buttons** tailored per plan

The pricing page now accurately reflects your new AI-focused video editor platform with clear progression from free trial to professional agency-level features. All components use shadcn/ui and follow your project's TypeScript and authentication patterns.

