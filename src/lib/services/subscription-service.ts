import { connectToDatabase } from "@/lib/mongodb";
import {
	UserSubscription,
	SubscriptionPlan,
	SubscriptionStatus,
} from "@/db/user-subscription-schema";
import { PLANS } from "@/lib/billing-constants";
import { auth, clerkClient } from "@clerk/nextjs/server";

/**
 * Service for managing user subscriptions
 * Handles database operations and Clerk metadata synchronization
 */

/**
 * Create or update user subscription
 */
export async function createOrUpdateUserSubscription(
	userId: string,
	planType: string = SubscriptionPlan.FREE,
	status: string = SubscriptionStatus.ACTIVE
): Promise<any> {
	try {
		await connectToDatabase();

		// Validate plan type
		if (
			!Object.values(SubscriptionPlan).includes(planType as SubscriptionPlan)
		) {
			throw new Error(`Invalid plan type: ${planType}`);
		}

		// Find existing subscription
		let subscription = await UserSubscription.findOne({ userId });

		if (subscription) {
			// Update existing subscription
			const oldPlan = subscription.subscriptionPlan;
			subscription.subscriptionPlan = planType as SubscriptionPlan;
			subscription.subscriptionStatus = status as SubscriptionStatus;

			// Update credits based on new plan
			const planDetails = PLANS[planType as keyof typeof PLANS];
			if (planDetails) {
				subscription.totalCredits = planDetails.credits;
				subscription.remainingCredits = planDetails.credits;
				subscription.usedCredits = 0;
				subscription.planDetails = planDetails;
			}

			// Update reset date to next month
			subscription.creditResetDate = new Date(
				new Date().getFullYear(),
				new Date().getMonth() + 1,
				1
			);

			subscription.updatedAt = new Date();
			await subscription.save();

			console.log(
				`✅ Updated subscription for user ${userId}: ${oldPlan} → ${planType}`
			);
		} else {
			// Create new subscription
			const planDetails = PLANS[planType as keyof typeof PLANS];

			subscription = new UserSubscription({
				userId,
				subscriptionPlan: planType as SubscriptionPlan,
				subscriptionStatus: status as SubscriptionStatus,
				totalCredits: planDetails?.credits || 0,
				remainingCredits: planDetails?.credits || 0,
				usedCredits: 0,
				planDetails: planDetails || null,
				creditResetDate: new Date(
					new Date().getFullYear(),
					new Date().getMonth() + 1,
					1
				),
			});

			await subscription.save();
			console.log(
				`✅ Created new subscription for user ${userId}: ${planType}`
			);
		}

		// Sync metadata to Clerk
		await syncSubscriptionToClerk(userId, planType, status);

		return subscription;
	} catch (error) {
		console.error("❌ Error creating/updating subscription:", error);
		throw error;
	}
}

/**
 * Get user subscription
 */
export async function getUserSubscription(userId: string): Promise<any | null> {
	try {
		await connectToDatabase();

		const subscription = await UserSubscription.findOne({ userId });
		return subscription;
	} catch (error) {
		console.error("❌ Error getting user subscription:", error);
		throw error;
	}
}

/**
 * Update user subscription plan
 */
export async function updateUserSubscriptionPlan(
	userId: string,
	newPlan: string
): Promise<{ success: boolean; data?: any; error?: string }> {
	try {
		await connectToDatabase();

		// Validate plan
		if (
			!Object.values(SubscriptionPlan).includes(newPlan as SubscriptionPlan)
		) {
			return {
				success: false,
				error: "Invalid subscription plan",
			};
		}

		// Find existing subscription
		let subscription = await UserSubscription.findOne({ userId });

		if (!subscription) {
			// Create new subscription if doesn't exist
			subscription = await createOrUpdateUserSubscription(userId, newPlan);
		} else {
			// Update existing subscription
			subscription = await createOrUpdateUserSubscription(
				userId,
				newPlan,
				subscription.subscriptionStatus
			);
		}

		return {
			success: true,
			data: subscription,
		};
	} catch (error) {
		console.error("❌ Error updating subscription plan:", error);
		return {
			success: false,
			error:
				error instanceof Error
					? error.message
					: "Failed to update subscription plan",
		};
	}
}

/**
 * Sync subscription metadata to Clerk
 */
async function syncSubscriptionToClerk(
	userId: string,
	plan: string,
	status: string
): Promise<void> {
	try {
		const client = await clerkClient();

		await client.users.updateUserMetadata(userId, {
			privateMetadata: {
				subscriptionPlan: plan,
				subscriptionStatus: status,
				lastUpdated: new Date().toISOString(),
			},
		});

		console.log(`✅ Synced subscription metadata to Clerk for user: ${userId}`);
	} catch (error) {
		console.error("❌ Error syncing to Clerk:", error);
		// Don't throw error for metadata sync failures
	}
}
