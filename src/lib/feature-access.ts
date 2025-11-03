/**
 * Feature Access Control
 * 
 * Utilities for checking user subscription plans and feature access.
 * This module provides server-side utilities to check if users have
 * access to specific features based on their Clerk subscription plan.
 */

import { auth, clerkClient } from "@clerk/nextjs/server";
import { PLANS, FEATURES, type Plan, type Feature } from "./billing-constants";

/**
 * Feature Access Map
 * 
 * Defines which features are available for each subscription plan.
 * This is the single source of truth for feature gating.
 */
export const PLAN_FEATURES: Record<Plan, Feature[]> = {
  // FREE PLAN: Basic storytelling and image generation only
  // NO video generation or uploads
  [PLANS.FREE]: [
    FEATURES.CREDITS_20,
    FEATURES.AI_STORYTELLING,      // /storytelling - ENABLED
    FEATURES.AI_TEXT_TO_IMAGE,     // /text-to-image - ENABLED
    FEATURES.LIMITED_VIDEO_EDITOR, // View only access
    // /generate - DISABLED (no text-to-video)
    // /gen-image-to-video - DISABLED
    // /create-video-story - DISABLED
    // /social-media - DISABLED
    // Upload button - DISABLED
    // Lists button - DISABLED
    // Edit Video - DISABLED
  ],
  
  // BASIC PLAN: Adds AI video generation features
  // Still no uploads or full editor
  [PLANS.BASIC]: [
    FEATURES.CREDITS_400,
    FEATURES.AI_STORYTELLING,      // /storytelling - ENABLED
    FEATURES.AI_TEXT_TO_IMAGE,     // /text-to-image - ENABLED
    FEATURES.AI_VIDEO_GEN,         // /generate - ENABLED
    FEATURES.AI_IMAGE_TO_VIDEO,    // /gen-image-to-video - ENABLED
    FEATURES.LIMITED_VIDEO_EDITOR, // View only access
    // /create-video-story - DISABLED
    // /social-media - DISABLED
    // Upload button - DISABLED
    // Lists button - DISABLED
    // Edit Video - DISABLED
  ],
  
  // GROWTH PLAN: Adds uploads and full video editor
  // Can create video stories and edit videos
  [PLANS.GROWTH]: [
    FEATURES.CREDITS_800,
    FEATURES.AI_STORYTELLING,         // /storytelling - ENABLED
    FEATURES.AI_TEXT_TO_IMAGE,        // /text-to-image - ENABLED
    FEATURES.AI_VIDEO_GEN,            // /generate - ENABLED
    FEATURES.AI_IMAGE_TO_VIDEO,       // /gen-image-to-video - ENABLED
    FEATURES.UPLOAD_VIDEO,            // /create-video-story - ENABLED (uses uploads)
    FEATURES.UPLOAD_IMAGES,           // Upload button - ENABLED
    FEATURES.UNLIMITED_VIDEO_EDITOR,  // Edit Video - ENABLED
    // /social-media - DISABLED
    // Lists button - DISABLED
    // Upload Scheduler - DISABLED
    // Social Media Connector - DISABLED
  ],
  
  // PRO PLAN: Full access to all features including social media
  [PLANS.PRO]: [
    FEATURES.CREDITS_1000,
    FEATURES.AI_STORYTELLING,         // /storytelling - ENABLED
    FEATURES.AI_TEXT_TO_IMAGE,        // /text-to-image - ENABLED
    FEATURES.AI_VIDEO_GEN,            // /generate - ENABLED
    FEATURES.AI_IMAGE_TO_VIDEO,       // /gen-image-to-video - ENABLED
    FEATURES.UPLOAD_VIDEO,            // /create-video-story - ENABLED
    FEATURES.UPLOAD_IMAGES,           // Upload button - ENABLED
    FEATURES.UNLIMITED_VIDEO_EDITOR,  // Edit Video - ENABLED
    FEATURES.SOCIAL_MEDIA_UPLOADER,   // /social-media - ENABLED
    FEATURES.SCHEDULE_UPLOAD,         // Upload Scheduler - ENABLED
    FEATURES.AUTO_UPLOAD_YOUTUBE,     // Social Media Connector - ENABLED
    FEATURES.AUTO_UPLOAD_INSTAGRAM,   // Social Media Connector - ENABLED
    FEATURES.AUTO_UPLOAD_TIKTOK,      // Social Media Connector - ENABLED
    // Lists button - ENABLED (Pro exclusive)
  ],
};

/**
 * Route Access Map
 * 
 * Maps application routes to required features.
 * Used for protecting entire pages/routes.
 */
export const ROUTE_FEATURES: Record<string, Feature> = {
  '/storytelling': FEATURES.AI_STORYTELLING,
  '/text-to-image': FEATURES.AI_TEXT_TO_IMAGE,
  '/generate': FEATURES.AI_VIDEO_GEN,
  '/gen-image-to-video': FEATURES.AI_IMAGE_TO_VIDEO,
  '/create-video-story': FEATURES.UPLOAD_VIDEO, // Requires upload capability
  '/social-media': FEATURES.SOCIAL_MEDIA_UPLOADER,
  '/schedule-upload': FEATURES.SCHEDULE_UPLOAD,
};

/**
 * Get User's Current Subscription Plan
 * 
 * Fetches the user's active subscription plan from Clerk.
 * Defaults to FREE plan if no subscription is found.
 */
export async function getUserPlan(): Promise<Plan> {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return PLANS.FREE;
    }

    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    
    // Get the active subscription from Clerk metadata
    const activePlan = user.publicMetadata?.subscriptionPlan as Plan;
    
    // Validate that the plan exists, otherwise default to FREE
    if (activePlan && Object.values(PLANS).includes(activePlan)) {
      return activePlan;
    }
    
    return PLANS.FREE;
  } catch (error) {
    console.error("Error fetching user plan:", error);
    return PLANS.FREE;
  }
}

/**
 * Get Features for User's Plan
 * 
 * Returns all features available to the user based on their subscription plan.
 */
export async function getUserFeatures(): Promise<Feature[]> {
  const plan = await getUserPlan();
  return PLAN_FEATURES[plan] || [];
}

/**
 * Check if User Has Access to a Specific Feature
 * 
 * @param feature - The feature to check access for
 * @returns true if user has access, false otherwise
 */
export async function hasFeatureAccess(feature: Feature): Promise<boolean> {
  const userFeatures = await getUserFeatures();
  return userFeatures.includes(feature);
}

/**
 * Check if User Has Access to Multiple Features
 * 
 * @param features - Array of features to check
 * @param requireAll - If true, user must have ALL features. If false, user needs at least ONE.
 * @returns true if access granted based on requireAll flag
 */
export async function hasAnyFeatureAccess(
  features: Feature[], 
  requireAll = false
): Promise<boolean> {
  const userFeatures = await getUserFeatures();
  
  if (requireAll) {
    return features.every(feature => userFeatures.includes(feature));
  }
  
  return features.some(feature => userFeatures.includes(feature));
}

/**
 * Check if User Has Access to a Specific Route
 * 
 * @param route - The route to check access for
 * @returns true if user has access, false otherwise
 */
export async function hasRouteAccess(route: string): Promise<boolean> {
  const requiredFeature = ROUTE_FEATURES[route];
  
  if (!requiredFeature) {
    // Route not protected, allow access
    return true;
  }
  
  return await hasFeatureAccess(requiredFeature);
}

/**
 * Get Minimum Required Plan for a Feature
 * 
 * Returns the lowest-tier plan that includes the specified feature.
 * Useful for displaying upgrade prompts.
 */
export function getMinimumPlanForFeature(feature: Feature): Plan | null {
  const planOrder: Plan[] = [PLANS.FREE, PLANS.BASIC, PLANS.GROWTH, PLANS.PRO];
  
  for (const plan of planOrder) {
    if (PLAN_FEATURES[plan].includes(feature)) {
      return plan;
    }
  }
  
  return null;
}

/**
 * Get Minimum Required Plan for a Route
 * 
 * Returns the lowest-tier plan that grants access to the specified route.
 */
export function getMinimumPlanForRoute(route: string): Plan | null {
  const requiredFeature = ROUTE_FEATURES[route];
  
  if (!requiredFeature) {
    return PLANS.FREE;
  }
  
  return getMinimumPlanForFeature(requiredFeature);
}

/**
 * Check Specific Feature Access - Convenience Functions
 * 
 * These are shorthand functions for common feature checks.
 */

export async function canUseAIStorytelling(): Promise<boolean> {
  return await hasFeatureAccess(FEATURES.AI_STORYTELLING);
}

export async function canUseTextToImage(): Promise<boolean> {
  return await hasFeatureAccess(FEATURES.AI_TEXT_TO_IMAGE);
}

export async function canUseTextToVideo(): Promise<boolean> {
  // Only BASIC+ plans have text-to-video generation
  // FREE plan does NOT have access to /generate
  return await hasFeatureAccess(FEATURES.AI_VIDEO_GEN);
}

export async function canUseImageToVideo(): Promise<boolean> {
  return await hasFeatureAccess(FEATURES.AI_IMAGE_TO_VIDEO);
}

export async function canUploadVideos(): Promise<boolean> {
  return await hasFeatureAccess(FEATURES.UPLOAD_VIDEO);
}

export async function canUploadImages(): Promise<boolean> {
  return await hasFeatureAccess(FEATURES.UPLOAD_IMAGES);
}

export async function canAccessVideoEditor(): Promise<boolean> {
  return await hasAnyFeatureAccess([
    FEATURES.LIMITED_VIDEO_EDITOR,
    FEATURES.UNLIMITED_VIDEO_EDITOR,
  ]);
}

export async function canAccessFullVideoEditor(): Promise<boolean> {
  return await hasFeatureAccess(FEATURES.UNLIMITED_VIDEO_EDITOR);
}

export async function canUseSocialMediaUploader(): Promise<boolean> {
  return await hasFeatureAccess(FEATURES.SOCIAL_MEDIA_UPLOADER);
}

export async function canScheduleUploads(): Promise<boolean> {
  return await hasFeatureAccess(FEATURES.SCHEDULE_UPLOAD);
}

/**
 * Access Control Result
 * 
 * A structured result for feature access checks with helpful metadata.
 */
export interface AccessControlResult {
  hasAccess: boolean;
  currentPlan: Plan;
  requiredPlan: Plan | null;
  requiredFeature?: Feature;
  message?: string;
}

/**
 * Comprehensive Access Check with Metadata
 * 
 * Returns detailed access information including upgrade path.
 * Useful for showing upgrade prompts with specific plan recommendations.
 */
export async function checkFeatureAccessWithDetails(
  feature: Feature
): Promise<AccessControlResult> {
  const currentPlan = await getUserPlan();
  const hasAccess = await hasFeatureAccess(feature);
  const requiredPlan = getMinimumPlanForFeature(feature);
  
  return {
    hasAccess,
    currentPlan,
    requiredPlan,
    requiredFeature: feature,
    message: hasAccess
      ? `You have access to this feature with your ${currentPlan} plan.`
      : `This feature requires the ${requiredPlan} plan or higher. Upgrade to unlock.`,
  };
}

/**
 * Comprehensive Route Access Check with Metadata
 */
export async function checkRouteAccessWithDetails(
  route: string
): Promise<AccessControlResult> {
  const currentPlan = await getUserPlan();
  const hasAccess = await hasRouteAccess(route);
  const requiredPlan = getMinimumPlanForRoute(route);
  const requiredFeature = ROUTE_FEATURES[route];
  
  return {
    hasAccess,
    currentPlan,
    requiredPlan,
    requiredFeature,
    message: hasAccess
      ? `You have access to this page with your ${currentPlan} plan.`
      : `This page requires the ${requiredPlan} plan or higher. Upgrade to unlock.`,
  };
}

/**
 * Feature Access Summary
 * 
 * Returns a summary of all feature access for the current user.
 * Useful for dashboard display and debugging.
 */
export interface FeatureAccessSummary {
  plan: Plan;
  features: {
    storytelling: boolean;
    textToImage: boolean;
    textToVideo: boolean;
    imageToVideo: boolean;
    uploadVideo: boolean;
    uploadImage: boolean;
    videoEditor: boolean;
    fullVideoEditor: boolean;
    socialMedia: boolean;
    scheduleUpload: boolean;
  };
}

export async function getFeatureAccessSummary(): Promise<FeatureAccessSummary> {
  const plan = await getUserPlan();
  
  return {
    plan,
    features: {
      storytelling: await canUseAIStorytelling(),
      textToImage: await canUseTextToImage(),
      textToVideo: await canUseTextToVideo(),
      imageToVideo: await canUseImageToVideo(),
      uploadVideo: await canUploadVideos(),
      uploadImage: await canUploadImages(),
      videoEditor: await canAccessVideoEditor(),
      fullVideoEditor: await canAccessFullVideoEditor(),
      socialMedia: await canUseSocialMediaUploader(),
      scheduleUpload: await canScheduleUploads(),
    },
  };
}

