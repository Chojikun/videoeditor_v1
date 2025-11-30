/**
 * Billing Helper Functions
 * 
 * Utilities for checking subscription plans and feature access.
 * Use these functions to determine if a user has access to specific features.
 */

import { PLANS, FEATURES, type Plan, type Feature } from './billing-constants';

/**
 * Plan to Features Mapping
 * 
 * Defines which features are available for each subscription plan.
 * Each plan inherits features from lower tiers.
 */
export const PLAN_FEATURES: Record<Plan, readonly Feature[]> = {
  [PLANS.FREE]: [
    FEATURES.VIDEO_LIMIT_3,
    FEATURES.CREDITS_20,
    FEATURES.TRIAL_AI_VIDEO_GEN,
    FEATURES.LIMITED_VIDEO_EDITOR,
  ] as const,
  
  [PLANS.BASIC]: [
    // Inherits all FREE features
    FEATURES.VIDEO_LIMIT_3,
    FEATURES.LIMITED_VIDEO_EDITOR,
    FEATURES.TRIAL_AI_VIDEO_GEN,
    // New BASIC features
    FEATURES.CREDITS_400,
    FEATURES.AI_TEXT_TO_IMAGE,
    FEATURES.AI_IMAGE_TO_VIDEO,
  ] as const,
  
  [PLANS.GROWTH]: [
    // Inherits BASIC features
    FEATURES.VIDEO_LIMIT_3,
    FEATURES.LIMITED_VIDEO_EDITOR,
    FEATURES.TRIAL_AI_VIDEO_GEN,
    FEATURES.AI_TEXT_TO_IMAGE,
    FEATURES.AI_IMAGE_TO_VIDEO,
    // New GROWTH features
    FEATURES.CREDITS_800,
    FEATURES.UNLIMITED_VIDEO_EDITOR,
    FEATURES.UPLOAD_VIDEO,
    FEATURES.UPLOAD_IMAGES,
    FEATURES.AI_STORYTELLING,
    FEATURES.AI_VIDEO_GEN,
  ] as const,
  
  [PLANS.PRO]: [
    // Inherits GROWTH features
    FEATURES.VIDEO_LIMIT_3,
    FEATURES.LIMITED_VIDEO_EDITOR,
    FEATURES.TRIAL_AI_VIDEO_GEN,
    FEATURES.AI_TEXT_TO_IMAGE,
    FEATURES.AI_IMAGE_TO_VIDEO,
    FEATURES.UNLIMITED_VIDEO_EDITOR,
    FEATURES.UPLOAD_VIDEO,
    FEATURES.UPLOAD_IMAGES,
    FEATURES.AI_STORYTELLING,
    FEATURES.AI_VIDEO_GEN,
    // New PRO features
    FEATURES.CREDITS_1000,
    FEATURES.SOCIAL_MEDIA_UPLOADER,
    FEATURES.SCHEDULE_UPLOAD,
    FEATURES.AUTO_UPLOAD_YOUTUBE,
    FEATURES.AUTO_UPLOAD_INSTAGRAM,
    FEATURES.AUTO_UPLOAD_TIKTOK,
  ] as const,
} as const;

/**
 * Plan Details for Display
 */
export const PLAN_DETAILS = {
  [PLANS.FREE]: {
    name: 'Free',
    price: 0,
    credits: 20,
    features: [
      'Trial AI features',
      'Basic video editing',
      'Limited exports (up to 3 videos)',
    ],
  },
  [PLANS.BASIC]: {
    name: 'Basic',
    price: 40,
    credits: 400,
    features: [
      'AI image-to-video generation',
      'AI text-to-image creation',
      'Standard exports',
      'Email support',
    ],
  },
  [PLANS.GROWTH]: {
    name: 'Growth',
    price: 90,
    credits: 800,
    features: [
      'Upload videos & images',
      'AI storytelling & script generation',
      'Full AI video generation',
      'Unlimited video editor access',
      'Priority processing',
      'Advanced exports',
      'Priority support',
    ],
  },
  [PLANS.PRO]: {
    name: 'Pro',
    price: 120,
    credits: 1000,
    features: [
      'Social media integration',
      'Scheduled uploads to YouTube, Instagram, TikTok',
      'Auto-upload to all platforms',
      'Unlimited exports',
      'White-label options',
      'Dedicated support',
    ],
  },
} as const;

/**
 * Plan Hierarchy
 * Order matters: higher index = higher tier
 */
const PLAN_HIERARCHY: readonly Plan[] = [
  PLANS.FREE,
  PLANS.BASIC,
  PLANS.GROWTH,
  PLANS.PRO,
] as const;

/**
 * Check if a user's plan has access to a specific feature
 * 
 * @param userPlan - The user's current subscription plan
 * @param feature - The feature to check access for
 * @returns true if the user has access to the feature
 * 
 * @example
 * ```tsx
 * if (hasFeatureAccess(userPlan, FEATURES.AI_STORYTELLING)) {
 *   // Show AI storytelling interface
 * }
 * ```
 */
export function hasFeatureAccess(userPlan: Plan | undefined | null, feature: Feature): boolean {
  if (!userPlan) {
    userPlan = PLANS.FREE;
  }
  
  const planFeatures = PLAN_FEATURES[userPlan];
  return planFeatures.includes(feature);
}

/**
 * Get the minimum plan required for a feature
 * 
 * @param feature - The feature to check
 * @returns The minimum plan that includes this feature, or undefined if not found
 * 
 * @example
 * ```tsx
 * const requiredPlan = getRequiredPlanForFeature(FEATURES.AI_STORYTELLING);
 * // Returns PLANS.GROWTH
 * ```
 */
export function getRequiredPlanForFeature(feature: Feature): Plan | undefined {
  for (const plan of PLAN_HIERARCHY) {
    if (hasFeatureAccess(plan, feature)) {
      return plan;
    }
  }
  return undefined;
}

/**
 * Check if a plan can be upgraded to another plan
 * 
 * @param currentPlan - The user's current plan
 * @param targetPlan - The plan to upgrade to
 * @returns true if upgrade is possible (target plan is higher tier)
 * 
 * @example
 * ```tsx
 * if (canUpgradeToPlan(PLANS.FREE, PLANS.BASIC)) {
 *   // Show upgrade button
 * }
 * ```
 */
export function canUpgradeToPlan(currentPlan: Plan | undefined | null, targetPlan: Plan): boolean {
  if (!currentPlan) {
    currentPlan = PLANS.FREE;
  }
  
  const currentIndex = PLAN_HIERARCHY.indexOf(currentPlan);
  const targetIndex = PLAN_HIERARCHY.indexOf(targetPlan);
  
  return targetIndex > currentIndex;
}

/**
 * Get the credit limit for a plan
 * 
 * @param plan - The subscription plan
 * @returns The number of credits for the plan
 * 
 * @example
 * ```tsx
 * const credits = getCreditsForPlan(PLANS.BASIC);
 * // Returns 400
 * ```
 */
export function getCreditsForPlan(plan: Plan | undefined | null): number {
  if (!plan) {
    return PLAN_DETAILS[PLANS.FREE].credits;
  }
  
  return PLAN_DETAILS[plan]?.credits || 0;
}

/**
 * Get all features available for a plan
 * 
 * @param plan - The subscription plan
 * @returns Array of features available for the plan
 * 
 * @example
 * ```tsx
 * const features = getFeaturesForPlan(PLANS.GROWTH);
 * // Returns array of all features available in Growth plan
 * ```
 */
export function getFeaturesForPlan(plan: Plan | undefined | null): readonly Feature[] {
  if (!plan) {
    return PLAN_FEATURES[PLANS.FREE];
  }
  
  return PLAN_FEATURES[plan] || PLAN_FEATURES[PLANS.FREE];
}

/**
 * Get upgrade message for a feature
 * 
 * @param feature - The feature that requires an upgrade
 * @returns User-friendly message about upgrading
 * 
 * @example
 * ```tsx
 * const message = getUpgradeMessage(FEATURES.AI_STORYTELLING);
 * // Returns "Upgrade to Growth plan to access AI Storytelling"
 * ```
 */
export function getUpgradeMessage(feature: Feature): string {
  const requiredPlan = getRequiredPlanForFeature(feature);
  
  if (!requiredPlan) {
    return 'This feature is not available';
  }
  
  const planName = PLAN_DETAILS[requiredPlan]?.name || requiredPlan;
  const featureName = getFeatureName(feature);
  
  return `Upgrade to ${planName} plan to access ${featureName}`;
}

/**
 * Get human-readable feature name
 * 
 * @param feature - The feature constant
 * @returns User-friendly feature name
 */
export function getFeatureName(feature: Feature): string {
  const featureNames: Record<Feature, string> = {
    [FEATURES.VIDEO_LIMIT_3]: 'Video Limits',
    [FEATURES.CREDITS_20]: '20 Credits',
    [FEATURES.CREDITS_400]: '400 Credits',
    [FEATURES.CREDITS_600]: '600 Credits',
    [FEATURES.CREDITS_800]: '800 Credits',
    [FEATURES.CREDITS_1000]: '1000 Credits',
    [FEATURES.AI_STORYTELLING]: 'AI Storytelling',
    [FEATURES.AI_TEXT_TO_IMAGE]: 'AI Text-to-Image',
    [FEATURES.AI_VIDEO_GEN]: 'AI Video Generation',
    [FEATURES.AI_IMAGE_TO_VIDEO]: 'AI Image-to-Video',
    [FEATURES.TRIAL_AI_VIDEO_GEN]: 'Trial AI Video',
    [FEATURES.LIMITED_VIDEO_EDITOR]: 'Basic Video Editor',
    [FEATURES.UNLIMITED_VIDEO_EDITOR]: 'Unlimited Video Editor',
    [FEATURES.UPLOAD_VIDEO]: 'Video Upload',
    [FEATURES.UPLOAD_IMAGES]: 'Image Upload',
    [FEATURES.SOCIAL_MEDIA_UPLOADER]: 'Social Media Upload',
    [FEATURES.SCHEDULE_UPLOAD]: 'Scheduled Upload',
    [FEATURES.AUTO_UPLOAD_YOUTUBE]: 'YouTube Auto-Upload',
    [FEATURES.AUTO_UPLOAD_INSTAGRAM]: 'Instagram Auto-Upload',
    [FEATURES.AUTO_UPLOAD_TIKTOK]: 'TikTok Auto-Upload',
  };
  
  return featureNames[feature] || feature;
}

/**
 * Check if user is on free plan
 */
export function isFreePlan(plan: Plan | undefined | null): boolean {
  return !plan || plan === PLANS.FREE;
}

/**
 * Check if user is on a paid plan
 */
export function isPaidPlan(plan: Plan | undefined | null): boolean {
  return plan !== PLANS.FREE && plan !== undefined && plan !== null;
}

/**
 * Get plan tier level (0 = FREE, 1 = BASIC, 2 = GROWTH, 3 = PRO)
 */
export function getPlanTier(plan: Plan | undefined | null): number {
  if (!plan) {
    return 0;
  }
  
  return PLAN_HIERARCHY.indexOf(plan);
}

/**
 * Compare two plans
 * @returns negative if plan1 < plan2, 0 if equal, positive if plan1 > plan2
 */
export function comparePlans(plan1: Plan | undefined | null, plan2: Plan | undefined | null): number {
  return getPlanTier(plan1) - getPlanTier(plan2);
}

