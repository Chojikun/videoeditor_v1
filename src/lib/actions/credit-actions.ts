"use server";

import { auth } from "@clerk/nextjs/server";
import { UserSubscription } from "@/db/user-subscription-schema";
import { connectToDatabase } from "@/db/connect";
import { revalidatePath } from "next/cache";

/**
 * Credit management result types
 */
export interface CreditOperationResult {
	success: boolean;
	data?: {
		remainingCredits: number;
		usedCredits: number;
		totalCredits: number;
	};
	error?: string;
}

export interface CreditUsageResult {
	success: boolean;
	data?: {
		canProceed: boolean;
		subscriptionPlan?: string;
		remainingCredits: number;
		usedCredits: number;
		totalCredits: number;
	};
	error?: string;
}

/**
 * Check if user has enough credits for an operation
 *
 * @param userId - Clerk user ID
 * @param requiredCredits - Number of credits needed (default: 1)
 * @returns Result indicating if user can proceed and current credit status
 */
export async function checkUserCredits(
	userId: string,
	requiredCredits: number = 1,
): Promise<CreditUsageResult> {
	try {
		// Validate userId parameter
		if (!userId || userId.trim() === "") {
			return {
				success: false,
				error: "User ID is required",
			};
		}

		await connectToDatabase();

		let subscription = await UserSubscription.findOne({ userId });

		console.log("checkUserCredits - subscription:", subscription);

		// Create subscription if it doesn't exist (new user)
		if (!subscription) {
			subscription = new UserSubscription({
				userId,
				subscriptionPlan: "free_user_plan",
				subscriptionStatus: "active",
				totalCredits: 20,
				usedCredits: 0,
				remainingCredits: 20,
				monthlyUsage: [
					{
						month: getCurrentMonth(),
						creditsUsed: 0,
						featuresUsed: [],
					},
				],
			});
			await subscription.save();
		}

		const canProceed = subscription.hasCredits(requiredCredits);

		return {
			success: true,
			data: {
				canProceed,
				remainingCredits: subscription.remainingCredits,
				usedCredits: subscription.usedCredits,
				totalCredits: subscription.totalCredits,
				subscriptionPlan: subscription.subscriptionPlan,
			},
		};
	} catch (error) {
		console.error("❌ Failed to check user credits:", error);
		return {
			success: false,
			error: error instanceof Error ? error.message : "Failed to check credits",
		};
	}
}

/**
 * Deduct credits from user account
 *
 * @param userId - Clerk user ID
 * @param creditsToUse - Number of credits to deduct
 * @param feature - Feature name for tracking (e.g., 'ai_video_gen')
 * @returns Result with updated credit information
 */
export async function deductUserCredits(
	userId: string,
	creditsToUse: number = 1,
	feature?: string,
): Promise<CreditOperationResult> {
	try {
		await connectToDatabase();

		const subscription = await UserSubscription.findOne({ userId });

		if (!subscription) {
			return {
				success: false,
				error: "User subscription not found",
			};
		}

		// Check if user has enough credits
		if (!subscription.hasCredits(creditsToUse)) {
			return {
				success: false,
				error: `Insufficient credits. Required: ${creditsToUse}, Available: ${subscription.remainingCredits}`,
			};
		}

		// Deduct credits
		subscription.usedCredits += creditsToUse;
		subscription.remainingCredits = Math.max(
			0,
			subscription.totalCredits - subscription.usedCredits,
		);

		// Update monthly usage tracking
		const currentMonth = getCurrentMonth();
		const monthlyUsage = subscription.monthlyUsage.find(
			(usage) => usage.month === currentMonth,
		);

		if (monthlyUsage) {
			monthlyUsage.creditsUsed += creditsToUse;
			if (feature && !monthlyUsage.featuresUsed.includes(feature)) {
				monthlyUsage.featuresUsed.push(feature);
			}
		} else {
			subscription.monthlyUsage.push({
				month: currentMonth,
				creditsUsed: creditsToUse,
				featuresUsed: feature ? [feature] : [],
			});
		}

		await subscription.save();

		console.log("✅ Credits deducted:", {
			userId,
			creditsUsed: creditsToUse,
			remaining: subscription.remainingCredits,
			feature,
		});

		// Revalidate paths to trigger UI updates
		revalidatePath("/dashboard");
		revalidatePath("/");

		return {
			success: true,
			data: {
				remainingCredits: subscription.remainingCredits,
				usedCredits: subscription.usedCredits,
				totalCredits: subscription.totalCredits,
			},
		};
	} catch (error) {
		console.error("❌ Failed to deduct credits:", error);
		return {
			success: false,
			error:
				error instanceof Error ? error.message : "Failed to deduct credits",
		};
	}
}

/**
 * Add bonus credits to user account (for promotions, upgrades, etc.)
 *
 * @param userId - Clerk user ID
 * @param bonusCredits - Number of credits to add
 * @param reason - Reason for bonus credits (for tracking)
 * @returns Result with updated credit information
 */
export async function addBonusCredits(
	userId: string,
	bonusCredits: number,
	reason?: string,
): Promise<CreditOperationResult> {
	try {
		await connectToDatabase();

		const subscription = await UserSubscription.findOne({ userId });

		if (!subscription) {
			return {
				success: false,
				error: "User subscription not found",
			};
		}

		// Add bonus credits to both total and remaining
		subscription.totalCredits += bonusCredits;
		subscription.remainingCredits += bonusCredits;

		await subscription.save();

		console.log("✅ Bonus credits added:", {
			userId,
			bonusCredits,
			newTotal: subscription.totalCredits,
			remaining: subscription.remainingCredits,
			reason,
		});

		return {
			success: true,
			data: {
				remainingCredits: subscription.remainingCredits,
				usedCredits: subscription.usedCredits,
				totalCredits: subscription.totalCredits,
			},
		};
	} catch (error) {
		console.error("❌ Failed to add bonus credits:", error);
		return {
			success: false,
			error:
				error instanceof Error ? error.message : "Failed to add bonus credits",
		};
	}
}

/**
 * Get user's current credit status
 *
 * @param userId - Clerk user ID (optional, uses current user if not provided)
 * @returns Current credit information
 */
export async function getUserCreditStatus(
	userId?: string,
): Promise<CreditOperationResult> {
	try {
		await connectToDatabase();

		let targetUserId = userId;

		if (!targetUserId) {
			const { userId: currentUserId } = await auth();
			if (!currentUserId) {
				return {
					success: false,
					error: "User not authenticated",
				};
			}
			targetUserId = currentUserId;
		}

		let subscription = await UserSubscription.findOne({ userId: targetUserId });

		// Create subscription if it doesn't exist (new user)
		if (!subscription) {
			subscription = new UserSubscription({
				userId: targetUserId,
				subscriptionPlan: "free_user_plan",
				subscriptionStatus: "active",
				totalCredits: 20,
				usedCredits: 0,
				remainingCredits: 20,
				monthlyUsage: [
					{
						month: getCurrentMonth(),
						creditsUsed: 0,
						featuresUsed: [],
					},
				],
			});
			await subscription.save();
		}

		return {
			success: true,
			data: {
				remainingCredits: subscription.remainingCredits,
				usedCredits: subscription.usedCredits,
				totalCredits: subscription.totalCredits,
			},
		};
	} catch (error) {
		console.error("❌ Failed to get credit status:", error);
		return {
			success: false,
			error:
				error instanceof Error ? error.message : "Failed to get credit status",
		};
	}
}

/**
 * Use credits with authentication and validation
 * This is the main function to call when a user performs a credit-consuming action
 *
 * @param creditsToUse - Number of credits needed
 * @param feature - Feature being used (for tracking)
 * @returns Result indicating success and remaining credits
 */
export async function useCredits(
	creditsToUse: number = 1,
	feature?: string,
): Promise<CreditOperationResult> {
	// 1. Authenticate user
	const { userId } = await auth();

	if (!userId) {
		return {
			success: false,
			error: "Unauthorized - Please sign in to use credits",
		};
	}

	// 2. Check if user has enough credits
	const creditCheck = await checkUserCredits(userId, creditsToUse);

	if (!creditCheck.success) {
		return {
			success: false,
			error: creditCheck.error,
		};
	}

	if (!creditCheck.data?.canProceed) {
		return {
			success: false,
			error: `Insufficient credits. You need ${creditsToUse} credits but only have ${
				creditCheck.data?.remainingCredits || 0
			}`,
		};
	}

	// 3. Deduct credits
	return await deductUserCredits(userId, creditsToUse, feature);
}

/**
 * Get monthly usage statistics for a user
 *
 * @param userId - Clerk user ID (optional, uses current user if not provided)
 * @param monthsBack - Number of months back to retrieve (default: 6)
 * @returns Monthly usage data
 */
export async function getMonthlyUsage(
	userId?: string,
	monthsBack: number = 6,
): Promise<{
	success: boolean;
	data?: {
		monthlyUsage: Array<{
			month: string;
			creditsUsed: number;
			featuresUsed: string[];
		}>;
		totalCreditsUsed: number;
	};
	error?: string;
}> {
	try {
		await connectToDatabase();

		let targetUserId = userId;

		if (!targetUserId) {
			const { userId: currentUserId } = await auth();
			if (!currentUserId) {
				return {
					success: false,
					error: "User not authenticated",
				};
			}
			targetUserId = currentUserId;
		}

		const subscription = await UserSubscription.findOne({
			userId: targetUserId,
		});

		if (!subscription) {
			return {
				success: true,
				data: {
					monthlyUsage: [],
					totalCreditsUsed: 0,
				},
			};
		}

		// Get last N months
		const months = generateLastNMonths(monthsBack);
		const relevantUsage = subscription.monthlyUsage.filter((usage) =>
			months.includes(usage.month),
		);

		const totalCreditsUsed = relevantUsage.reduce(
			(total, usage) => total + usage.creditsUsed,
			0,
		);

		return {
			success: true,
			data: {
				monthlyUsage: relevantUsage,
				totalCreditsUsed,
			},
		};
	} catch (error) {
		console.error("❌ Failed to get monthly usage:", error);
		return {
			success: false,
			error:
				error instanceof Error ? error.message : "Failed to get monthly usage",
		};
	}
}

/**
 * Helper function to get current month string
 */
function getCurrentMonth(): string {
	const now = new Date();
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Update user subscription plan with authentication and validation
 * This is the main function to call when updating subscription plans
 *
 * @param targetPlan - Target subscription plan
 * @returns Result with updated subscription or error
 */
export async function updateSubscriptionPlan(
	targetPlan: string,
): Promise<CreditOperationResult & { subscriptionData?: any }> {
	// 1. Authenticate user
	const { userId } = await auth();

	if (!userId) {
		return {
			success: false,
			error: "Unauthorized - Please sign in to update subscription",
		};
	}

	// 2. Validate plan
	const validPlans = [
		"free_user_plan",
		"basic_plan",
		"growth_plan",
		"pro_plan",
	];
	if (!validPlans.includes(targetPlan)) {
		return {
			success: false,
			error: "Invalid subscription plan",
		};
	}

	try {
		await connectToDatabase();

		// 3. Get current subscription
		let subscription = await UserSubscription.findOne({ userId });

		// Create if doesn't exist
		if (!subscription) {
			subscription = new UserSubscription({
				userId,
				subscriptionPlan: "free_user_plan",
				subscriptionStatus: "active",
				totalCredits: 20,
				usedCredits: 0,
				remainingCredits: 20,
				monthlyUsage: [
					{
						month: getCurrentMonth(),
						creditsUsed: 0,
						featuresUsed: [],
					},
				],
			});
		}

		const oldPlan = subscription.subscriptionPlan;

		// 4. Get credit allocation for new plan
		const getCreditAllocation = (plan: string): number => {
			switch (plan) {
				case "free_user_plan":
					return 20;
				case "basic_plan":
					return 400;
				case "growth_plan":
					return 800;
				case "pro_plan":
					return 1000;
				default:
					return 20;
			}
		};

		const newCreditAllocation = getCreditAllocation(targetPlan);

		// 5. Update subscription plan
		subscription.subscriptionPlan = targetPlan as any;
		subscription.subscriptionStatus = "active";

		// 6. Handle credit allocation based on plan change
		const isUpgrade =
			getCreditAllocation(targetPlan) > getCreditAllocation(oldPlan);

		if (isUpgrade) {
			// For upgrades, add the difference to remaining credits
			const creditDifference = newCreditAllocation - subscription.totalCredits;
			subscription.totalCredits = newCreditAllocation;
			subscription.remainingCredits = Math.min(
				subscription.remainingCredits + creditDifference,
				newCreditAllocation,
			);
		} else {
			// For downgrades, cap at new limit
			subscription.totalCredits = newCreditAllocation;
			subscription.remainingCredits = Math.min(
				subscription.remainingCredits,
				newCreditAllocation,
			);
		}

		// 7. Set next reset date if needed
		if (
			!subscription.creditResetDate ||
			subscription.creditResetDate <= new Date()
		) {
			const nextReset = new Date();
			nextReset.setMonth(nextReset.getMonth() + 1);
			nextReset.setDate(1);
			nextReset.setHours(0, 0, 0, 0);
			subscription.creditResetDate = nextReset;
		}

		await subscription.save();

		console.log("✅ Subscription updated:", {
			userId,
			oldPlan,
			newPlan: targetPlan,
			newCredits: subscription.remainingCredits,
			totalCredits: subscription.totalCredits,
		});

		// 8. Update Clerk metadata
		try {
			const { clerkClient } = await import("@clerk/nextjs/server");
			const client = await clerkClient();

			await client.users.updateUser(userId, {
				publicMetadata: {
					subscriptionPlan: targetPlan,
					subscriptionStatus: "active",
					subscriptionUpdatedAt: new Date().toISOString(),
				},
			});

			console.log("✅ Clerk metadata updated");
		} catch (clerkError) {
			console.warn("⚠️ Failed to update Clerk metadata:", clerkError);
		}

		return {
			success: true,
			data: {
				remainingCredits: subscription.remainingCredits,
				usedCredits: subscription.usedCredits,
				totalCredits: subscription.totalCredits,
			},
			subscriptionData: {
				subscriptionPlan: subscription.subscriptionPlan,
				subscriptionStatus: subscription.subscriptionStatus,
				totalCredits: subscription.totalCredits,
				usedCredits: subscription.usedCredits,
				remainingCredits: subscription.remainingCredits,
				creditResetDate: subscription.creditResetDate,
				subscriptionStartDate: subscription.subscriptionStartDate,
			},
		};
	} catch (error) {
		console.error("❌ Failed to update subscription:", error);
		return {
			success: false,
			error:
				error instanceof Error
					? error.message
					: "Failed to update subscription",
		};
	}
}

/**
 * Get user subscription data with credit information
 *
 * @param userId - Clerk user ID (optional, uses current user if not provided)
 * @returns Subscription data with credit information
 */
export async function getSubscriptionData(
	userId?: string,
): Promise<CreditOperationResult & { subscriptionData?: any }> {
	try {
		await connectToDatabase();

		let targetUserId = userId;

		if (!targetUserId) {
			const { userId: currentUserId } = await auth();
			if (!currentUserId) {
				return {
					success: false,
					error: "User not authenticated",
				};
			}
			targetUserId = currentUserId;
		}

		let subscription = await UserSubscription.findOne({ userId: targetUserId });

		// Create subscription if it doesn't exist
		if (!subscription) {
			subscription = new UserSubscription({
				userId: targetUserId,
				subscriptionPlan: "free_user_plan",
				subscriptionStatus: "active",
				totalCredits: 20,
				usedCredits: 0,
				remainingCredits: 20,
				monthlyUsage: [
					{
						month: getCurrentMonth(),
						creditsUsed: 0,
						featuresUsed: [],
					},
				],
			});
			await subscription.save();
		}

		return {
			success: true,
			data: {
				remainingCredits: subscription.remainingCredits,
				usedCredits: subscription.usedCredits,
				totalCredits: subscription.totalCredits,
			},
			subscriptionData: {
				subscriptionPlan: subscription.subscriptionPlan,
				subscriptionStatus: subscription.subscriptionStatus,
				totalCredits: subscription.totalCredits,
				usedCredits: subscription.usedCredits,
				remainingCredits: subscription.remainingCredits,
				creditResetDate: subscription.creditResetDate,
				subscriptionStartDate: subscription.subscriptionStartDate,
				billingCycle: subscription.billingCycle,
			},
		};
	} catch (error) {
		console.error("❌ Failed to get subscription data:", error);
		return {
			success: false,
			error:
				error instanceof Error
					? error.message
					: "Failed to get subscription data",
		};
	}
}

/**
 * Helper function to generate last N months
 */
function generateLastNMonths(monthsBack: number): string[] {
	const months = [];
	const now = new Date();

	for (let i = 0; i < monthsBack; i++) {
		const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
		months.push(
			`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
		);
	}

	return months;
}

/**
 * Create or update user subscription (for webhook usage)
 */
export async function createOrUpdateUserSubscription(
	userId: string,
	planType: string = "FREE",
	status?: string,
): Promise<CreditOperationResult> {
	try {
		// Call subscription service function
		const { createOrUpdateUserSubscription: serviceFunction } =
			await import("@/lib/services/subscription-service");
		const subscription = await serviceFunction(userId, planType, status);

		return {
			success: true,
			data: subscription,
		};
	} catch (error) {
		console.error("❌ Create/update subscription error:", error);
		return {
			success: false,
			error:
				error instanceof Error
					? error.message
					: "Failed to create/update subscription",
		};
	}
}

/**
 * Get user subscription by userId (for webhook usage)
 */
export async function getUserSubscriptionById(
	userId: string,
): Promise<CreditOperationResult & { subscriptionData?: any }> {
	try {
		// Call subscription service function
		const { getUserSubscription } =
			await import("@/lib/services/subscription-service");
		const subscription = await getUserSubscription(userId);

		if (!subscription) {
			return {
				success: false,
				error: "Subscription not found",
			};
		}

		return {
			success: true,
			data: subscription,
			subscriptionData: subscription, // Also include in subscriptionData for compatibility
		};
	} catch (error) {
		console.error("❌ Get user subscription error:", error);
		return {
			success: false,
			error:
				error instanceof Error
					? error.message
					: "Failed to get user subscription",
		};
	}
}
