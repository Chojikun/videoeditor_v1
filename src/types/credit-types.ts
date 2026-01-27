/**
 * Types and interfaces for credit management system
 */

import { AICategory } from "@/constanta/credit-costs";

/**
 * User subscription plan types
 */
export type SubscriptionPlan =
	| "free_user_plan"
	| "basic_plan"
	| "growth_plan"
	| "pro_plan";

/**
 * Credit transaction types
 */
export type TransactionType = "deduct" | "add" | "refund";

/**
 * Credit transaction status
 */
export type TransactionStatus = "pending" | "completed" | "failed";

/**
 * Credit operation result
 */
export interface CreditOperationResult {
	success: boolean;
	message: string;
	data?: any;
	error?: string;
}

/**
 * User credit balance information
 */
export interface UserCreditBalance {
	userId: string;
	totalCredits: number;
	usedCredits: number;
	remainingCredits: number;
	monthlyUsage: number;
	plan: SubscriptionPlan;
	lastResetDate: Date;
	nextResetDate: Date;
}

/**
 * Credit usage statistics
 */
export interface CreditUsageStats {
	period: "day" | "week" | "month" | "year";
	totalUsed: number;
	usageByCategory: Record<AICategory, number>;
	transactionCount: number;
	averagePerDay: number;
	startDate: Date;
	endDate: Date;
}

/**
 * Plan limits and features
 */
export interface PlanLimits {
	plan: SubscriptionPlan;
	monthlyCredits: number;
	maxCreditsPerOperation: number;
	allowedCategories: AICategory[];
	features: string[];
	resetDay: number; // Day of month when credits reset
}

/**
 * Credit check result
 */
export interface CreditCheckResult {
	hasEnoughCredits: boolean;
	currentCredits: number;
	requiredCredits: number;
	shortfall: number;
	canProceed: boolean;
	planLimit?: PlanLimits;
}

/**
 * Bulk credit operation
 */
export interface BulkCreditOperation {
	userId: string;
	operations: Array<{
		category: AICategory;
		multiplier: number;
		description?: string;
		metadata?: Record<string, any>;
	}>;
	totalCredits: number;
	batchId?: string;
}

/**
 * Credit alert thresholds
 */
export interface CreditAlert {
	userId: string;
	alertType: "low_credits" | "no_credits" | "plan_limit" | "usage_spike";
	threshold: number;
	currentValue: number;
	message: string;
	severity: "info" | "warning" | "error";
	isActive: boolean;
	createdAt: Date;
}

/**
 * Monthly credit summary
 */
export interface MonthlyCreditSummary {
	userId: string;
	month: number;
	year: number;
	startingCredits: number;
	creditsAdded: number;
	creditsUsed: number;
	endingCredits: number;
	usageByCategory: Record<
		AICategory,
		{
			operations: number;
			creditsUsed: number;
		}
	>;
	planChanges: Array<{
		fromPlan: SubscriptionPlan;
		toPlan: SubscriptionPlan;
		date: Date;
	}>;
}

/**
 * Credit webhook event types
 */
export type CreditWebhookEvent =
	| "credit.deducted"
	| "credit.added"
	| "credit.refunded"
	| "credit.low_balance"
	| "credit.plan_changed"
	| "credit.monthly_reset";

/**
 * Credit webhook payload
 */
export interface CreditWebhookPayload {
	event: CreditWebhookEvent;
	userId: string;
	timestamp: Date;
	data: {
		transactionId?: string;
		amount?: number;
		category?: AICategory;
		previousBalance?: number;
		newBalance?: number;
		plan?: SubscriptionPlan;
		metadata?: Record<string, any>;
	};
}
