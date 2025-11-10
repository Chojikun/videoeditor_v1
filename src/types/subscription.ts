/**
 * Subscription Types
 * 
 * TypeScript types for subscription data stored in Clerk metadata
 */

import type { Plan } from "@/lib/billing-constants";

/**
 * Subscription Status
 */
export type SubscriptionStatus = "active" | "inactive" | "canceled" | "expired" | "trial";

/**
 * Billing Cycle
 */
export type BillingCycle = "monthly" | "yearly";

/**
 * Public Subscription Metadata
 * Stored in Clerk's publicMetadata - accessible on client-side
 */
export interface PublicSubscriptionMetadata {
  subscriptionPlan: Plan;
  plan: Plan; // Also include 'plan' for webhook compatibility
  subscriptionStatus: SubscriptionStatus;
  subscriptionUpdatedAt: string; // ISO 8601 timestamp
}

/**
 * Private Subscription Details
 * Stored in Clerk's privateMetadata - server-side only
 */
export interface PrivateSubscriptionDetails {
  plan: Plan;
  status: SubscriptionStatus;
  startDate: string; // ISO 8601 timestamp
  lastUpdated: string; // ISO 8601 timestamp
  billingCycle: BillingCycle;
}

/**
 * Complete Subscription Information
 * Combined public and private subscription data
 */
export interface SubscriptionInfo {
  userId: string;
  plan: Plan;
  status: SubscriptionStatus;
  updatedAt: string | null;
  subscription: PrivateSubscriptionDetails | null;
}

/**
 * Basic Subscription Information
 * Public subscription data only
 */
export interface BasicSubscriptionInfo {
  plan: Plan;
  status: SubscriptionStatus;
  updatedAt: string | null;
  userId: string;
}

/**
 * Subscription Update Result
 */
export interface SubscriptionUpdateResult {
  plan: Plan;
  updatedAt: string;
}

