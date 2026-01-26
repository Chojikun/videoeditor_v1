/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { Webhook } from "svix";
import { WebhookEvent } from "@clerk/nextjs/server";
import { createOrUpdateUserSubscription } from "@/lib/actions/credit-actions";
import { SubscriptionPlan } from "@/db/user-subscription-schema";
import { connectToDatabase } from "@/db/connect";
import { SubscriptionChange } from "@/db/subscription-changes-schema";
import { APP_ENV } from "@/constanta/app_environment";

/**
 * Clerk Webhook Handler for Billing Events
 *
 * Handles subscription and billing-related events from Clerk
 * Automatically syncs subscription changes to MongoDB
 */
export async function POST(req: NextRequest) {
	// Get the headers
	const headerPayload = await headers();
	const svix_id = headerPayload.get("svix-id");
	const svix_timestamp = headerPayload.get("svix-timestamp");
	const svix_signature = headerPayload.get("svix-signature");

	// If there are no headers, error out
	if (!svix_id || !svix_timestamp || !svix_signature) {
		return new Response("Error occurred -- no svix headers", {
			status: 400,
		});
	}

	// Get the body
	const payload = await req.json();
	const body = JSON.stringify(payload);

	// Create a new Svix instance with your secret.
	const wh = new Webhook(APP_ENV.CLERK_WEBHOOK_SECRET);

	let evt: WebhookEvent;

	// Verify the payload with the headers
	try {
		evt = wh.verify(body, {
			"svix-id": svix_id,
			"svix-timestamp": svix_timestamp,
			"svix-signature": svix_signature,
		}) as WebhookEvent;
	} catch (err) {
		console.error("Error verifying webhook:", err);
		return new Response("Error occurred", {
			status: 400,
		});
	}

	// Handle the webhook
	const eventType = evt.type;
	console.log(`📬 Clerk webhook received: ${eventType}`);

	try {
		switch (eventType) {
			// User lifecycle events
			case "user.created":
				await handleUserCreated(evt);
				break;
			case "user.updated":
				await handleUserUpdated(evt);
				break;
			case "user.deleted":
				await handleUserDeleted(evt);
				break;

			// Billing subscription events
			case "subscription.created":
				await handleSubscriptionCreated(evt);
				break;
			case "subscription.updated":
				await handleSubscriptionUpdated(evt);
				break;
			case "subscription.active":
				await handleSubscriptionActive(evt);
				break;
			case "subscription.pastDue":
				await handleSubscriptionPastDue(evt);
				break;

			// Billing subscription item events
			case "subscriptionItem.active":
				await handleSubscriptionItemActive(evt);
				break;
			case "subscriptionItem.canceled":
				await handleSubscriptionItemCanceled(evt);
				break;
			case "subscriptionItem.ended":
				await handleSubscriptionItemEnded(evt);
				break;
			case "subscriptionItem.pastDue":
				await handleSubscriptionItemPastDue(evt);
				break;
			case "subscriptionItem.updated":
				await handleSubscriptionItemUpdated(evt);
				break;

			default:
				console.log(`🔕 Unhandled webhook event: ${eventType}`);
		}

		return NextResponse.json({
			success: true,
			message: `Webhook ${eventType} processed successfully`,
		});
	} catch (error) {
		console.error(`❌ Error processing webhook ${eventType}:`, error);
		return NextResponse.json(
			{
				success: false,
				error: "Failed to process webhook",
			},
			{ status: 500 },
		);
	}
}

/**
 * Handle user created event
 * Create initial subscription record with free plan
 */
async function handleUserCreated(evt: WebhookEvent) {
	// Ensure MongoDB connection
	await connectToDatabase();

	const userData = evt.data as Record<string, unknown> & { id: string };
	const userId = userData.id;

	console.log(`👤 Creating subscription for new user: ${userId}`);

	// Create initial free subscription
	const result = await createOrUpdateUserSubscription(
		userId,
		"free_user_plan",
		"active",
	);

	if (result.success) {
		console.log(`✅ Initial subscription created for user: ${userId}`);
	} else {
		console.error(
			`❌ Failed to create subscription for user ${userId}:`,
			result.error,
		);
		throw new Error(result.error);
	}
}

/**
 * Handle user updated event
 * Sync subscription plan changes from Clerk metadata
 */
async function handleUserUpdated(evt: WebhookEvent) {
	// Ensure MongoDB connection
	await connectToDatabase();

	const userData = evt.data as {
		id: string;
		public_metadata?: {
			subscriptionPlan?: SubscriptionPlan;
			subscriptionStatus?: "active" | "inactive" | "cancelled" | "expired";
		};
		[key: string]: any;
	};
	const userId = userData.id;

	console.log(`👤 Handling user update: ${userId}`);

	// Check if subscription plan changed in public metadata
	const newPlan = userData.public_metadata?.subscriptionPlan;
	const newStatus = userData.public_metadata?.subscriptionStatus;

	if (!newPlan) {
		console.log(`🔕 No subscription plan in metadata for user: ${userId}`);
		return;
	}

	// Validate plan
	const validPlans = [
		"free_user_plan",
		"basic_plan",
		"growth_plan",
		"pro_plan",
	];
	if (!validPlans.includes(newPlan)) {
		console.error(`❌ Invalid plan in metadata: ${newPlan}`);
		return;
	}

	// Get current subscription from MongoDB to compare
	const { getUserSubscription } =
		await import("@/lib/services/subscription-service");
	const currentSubscription = await getUserSubscription(userId as string);

	// Check if plan actually changed
	const planChanged =
		!currentSubscription || currentSubscription.subscriptionPlan !== newPlan;
	const statusChanged =
		!currentSubscription ||
		currentSubscription.subscriptionStatus !== (newStatus || "active");

	if (planChanged || statusChanged) {
		console.log(`🔄 Subscription change detected for user ${userId}:`, {
			oldPlan: currentSubscription?.subscriptionPlan || "none",
			newPlan,
			oldStatus: currentSubscription?.subscriptionStatus || "none",
			newStatus: newStatus || "active",
		});

		// Update subscription in MongoDB
		const result = await createOrUpdateUserSubscription(
			userId,
			newPlan,
			newStatus || "active",
		);

		if (result.success) {
			console.log(`✅ Subscription updated for user: ${userId}`);

			// Update credits based on new plan
			await updateCreditsForPlanChange(
				userId,
				currentSubscription?.subscriptionPlan,
				newPlan,
			);

			// Log the change for audit purposes
			await logSubscriptionChange(
				userId,
				currentSubscription?.subscriptionPlan,
				newPlan,
				"clerk_user_updated",
				{
					oldStatus: currentSubscription?.subscriptionStatus,
					newStatus: newStatus || "active",
					triggeredBy: "clerk_webhook",
				},
			);
		} else {
			console.error(
				`❌ Failed to update subscription for user ${userId}:`,
				result.error,
			);
			throw new Error(result.error);
		}
	} else {
		console.log(`🔕 No subscription changes detected for user: ${userId}`);
	}
}

/**
 * Handle user deleted event
 * Mark subscription as cancelled/inactive
 */
async function handleUserDeleted(evt: WebhookEvent) {
	// Ensure MongoDB connection
	await connectToDatabase();

	const userData = evt.data as { id: string; [key: string]: any };
	const userId = userData.id;

	console.log(`👤 Handling user deletion: ${userId}`);

	// Get current subscription
	const { getUserSubscription } =
		await import("@/lib/services/subscription-service");
	const subscription = await getUserSubscription(userId);

	if (subscription) {
		// Update subscription status to cancelled
		const result = await createOrUpdateUserSubscription(
			userId,
			subscription.subscriptionPlan,
			"cancelled",
		);

		if (result.success) {
			console.log(`✅ Subscription cancelled for deleted user: ${userId}`);
		} else {
			console.error(
				`❌ Failed to cancel subscription for user ${userId}:`,
				result.error,
			);
		}
	}
}

// ========================
// BILLING EVENT HANDLERS
// ========================

/**
 * Handle subscription created event
 * Called when a top-level subscription is created for a user
 */
async function handleSubscriptionCreated(evt: WebhookEvent) {
	// Ensure MongoDB connection
	await connectToDatabase();

	const subscriptionData = evt.data as {
		id: string;
		payer: { id: string };
		[key: string]: any;
	};

	const userId = subscriptionData.payer.id;
	console.log(`💳 Subscription created for user: ${userId}`);

	// Initialize or update user subscription record
	const result = await createOrUpdateUserSubscription(
		userId,
		"free_user_plan",
		"active",
	);

	if (result.success) {
		console.log(`✅ Subscription record initialized for user: ${userId}`);

		// Initialize credits for new subscription
		await updateCreditsForPlanChange(userId, undefined, "free_user_plan");

		await logSubscriptionChange(
			userId,
			undefined,
			"free_user_plan",
			"subscription_created",
		);
	} else {
		console.error(`❌ Failed to create subscription record:`, result.error);
		throw new Error(result.error);
	}
}

/**
 * Handle subscription updated event
 * Called when subscription properties change (not status changes)
 */
async function handleSubscriptionUpdated(evt: WebhookEvent) {
	// Ensure MongoDB connection
	await connectToDatabase();

	const subscriptionData = evt.data as {
		id: string;
		payer: { id: string; user_id: string };
		status?: string;
		items?: Array<{
			plan: { id: string; name: string };
			status: string;
		}>;
		[key: string]: any;
	};

	const userId = subscriptionData.payer.user_id || subscriptionData.payer.id;
	console.log(`💳 Subscription updated for user: ${userId}`);
	console.log(`💳 Subscription data: ${JSON.stringify(subscriptionData)}`);

	try {
		// Get current subscription from MongoDB to compare
		const { getUserSubscription } =
			await import("@/lib/services/subscription-service");
		const currentSubscription = await getUserSubscription(userId);

		// Check if subscription has active items with plans
		const activeItems =
			subscriptionData.items?.filter((item) => item.status === "upcoming") ||
			[];

		if (activeItems.length > 0) {
			// Get the first active plan (assuming one active plan per user)
			const activePlan = activeItems[0];
			const planId = activePlan.plan.id;
			const planName = activePlan.plan.name;

			console.log(`🎯 Active plan found: ${planName} (${planId})`);

			// Map Clerk plan to our subscription plan
			const newSubscriptionPlan = mapClerkPlanToSubscriptionPlan(
				planId,
				planName,
			);

			if (newSubscriptionPlan) {
				// Check if plan actually changed
				const planChanged =
					!currentSubscription ||
					currentSubscription.subscriptionPlan !== newSubscriptionPlan;

				if (planChanged) {
					console.log(
						`🔄 Plan change detected: ${currentSubscription?.subscriptionPlan || "none"} → ${newSubscriptionPlan}`,
					);

					// Update subscription in MongoDB
					const result = await createOrUpdateUserSubscription(
						userId,
						newSubscriptionPlan,
						"active",
					);

					if (result.success) {
						console.log(`✅ Subscription updated for user: ${userId}`);

						// Update credits based on new plan
						await updateCreditsForPlanChange(
							userId,
							currentSubscription?.subscriptionPlan,
							newSubscriptionPlan,
						);

						// Log the change for audit purposes
						await logSubscriptionChange(
							userId,
							currentSubscription?.subscriptionPlan,
							newSubscriptionPlan,
							"subscription_updated",
							{
								planId,
								planName,
								triggeredBy: "clerk_webhook",
							},
						);
					} else {
						console.error(
							`❌ Failed to update subscription for user ${userId}:`,
							result.error,
						);
						throw new Error(result.error);
					}
				} else {
					console.log(`🔕 No plan changes detected for user: ${userId}`);

					// Even if plan didn't change, ensure subscription is active
					if (
						currentSubscription &&
						currentSubscription.subscriptionStatus !== "active"
					) {
						const result = await createOrUpdateUserSubscription(
							userId,
							currentSubscription.subscriptionPlan,
							"active",
						);

						if (result.success) {
							console.log(
								`✅ Subscription status updated to active for user: ${userId}`,
							);
						}
					}
				}
			} else {
				console.warn(`⚠️ Could not map plan: ${planName} (${planId})`);
			}
		} else {
			console.log(`🔕 No active subscription items found for user: ${userId}`);

			// If no active items, user might have cancelled - revert to free plan
			if (
				currentSubscription &&
				currentSubscription.subscriptionPlan !== "free_user_plan"
			) {
				console.log(
					`🔄 Reverting user ${userId} to free plan (no active items)`,
				);

				const result = await createOrUpdateUserSubscription(
					userId,
					"free_user_plan",
					"active",
				);

				if (result.success) {
					console.log(`✅ User ${userId} reverted to free plan`);

					// Update credits to free plan allocation
					await updateCreditsForPlanChange(
						userId,
						currentSubscription.subscriptionPlan,
						"free_user_plan",
					);

					await logSubscriptionChange(
						userId,
						currentSubscription.subscriptionPlan,
						"free_user_plan",
						"subscription_updated_no_active_items",
					);
				}
			}
		}
	} catch (error) {
		console.error(
			`❌ Error in handleSubscriptionUpdated for user ${userId}:`,
			error,
		);
		throw error;
	}
}

/**
 * Handle subscription active event
 * Called when subscription becomes active
 */
async function handleSubscriptionActive(evt: WebhookEvent) {
	// Ensure MongoDB connection
	await connectToDatabase();

	const subscriptionData = evt.data as {
		id: string;
		payer: { id: string };
		[key: string]: any;
	};

	const userId = subscriptionData.payer.id;
	console.log(`💳 Subscription became active for user: ${userId}`);

	// Get current subscription and update status to active
	const { getUserSubscription } =
		await import("@/lib/services/subscription-service");
	const currentSubscription = await getUserSubscription(userId);

	if (currentSubscription) {
		const result = await createOrUpdateUserSubscription(
			userId,
			currentSubscription.subscriptionPlan,
			"active",
		);

		if (result.success) {
			console.log(
				`✅ Subscription status updated to active for user: ${userId}`,
			);
		}
	}
}

/**
 * Handle subscription past due event
 * Called when subscription has past due items
 */
async function handleSubscriptionPastDue(evt: WebhookEvent) {
	// Ensure MongoDB connection
	await connectToDatabase();

	const subscriptionData = evt.data as {
		id: string;
		payer: { id: string };
		[key: string]: any;
	};

	const userId = subscriptionData.payer.id;
	console.log(`⚠️ Subscription past due for user: ${userId}`);

	// Get current subscription and update status to past_due (we'll treat as inactive)
	const { getUserSubscription } =
		await import("@/lib/services/subscription-service");
	const currentSubscription = await getUserSubscription(userId);

	if (currentSubscription) {
		const result = await createOrUpdateUserSubscription(
			userId,
			currentSubscription.subscriptionPlan,
			"inactive",
		);

		if (result.success) {
			console.log(
				`✅ Subscription status updated to inactive (past due) for user: ${userId}`,
			);
		}
	}
}

// ================================
// SUBSCRIPTION ITEM EVENT HANDLERS
// ================================

/**
 * Handle subscription item active event
 * Called when a subscription item (plan) becomes active
 */
async function handleSubscriptionItemActive(evt: WebhookEvent) {
	// Ensure MongoDB connection
	await connectToDatabase();

	const itemData = evt.data as unknown as {
		id: string;
		subscription: { payer: { id: string } };
		plan: { id: string; name: string };
		status: string;
		[key: string]: any;
	};

	const userId = itemData.subscription?.payer?.id;
	const planId = itemData.plan?.id;
	const planName = itemData.plan?.name;

	if (!userId || !planId || !planName) {
		console.warn("⚠️ Missing required data in subscription item active event");
		return;
	}

	console.log(
		`🎯 Subscription item active - User: ${userId}, Plan: ${planName} (${planId})`,
	);

	// Map Clerk plan to our subscription plan
	const subscriptionPlan = mapClerkPlanToSubscriptionPlan(planId, planName);

	if (subscriptionPlan) {
		const result = await createOrUpdateUserSubscription(
			userId,
			subscriptionPlan,
			"active",
		);

		if (result.success) {
			console.log(
				`✅ User ${userId} subscription updated to ${subscriptionPlan}`,
			);

			// Update credits for new active plan
			await updateCreditsForPlanChange(userId, undefined, subscriptionPlan);

			await logSubscriptionChange(
				userId,
				undefined,
				subscriptionPlan,
				"subscription_item_active",
			);
		}
	}
}

/**
 * Handle subscription item canceled event
 * Called when a subscription item is canceled
 */
async function handleSubscriptionItemCanceled(evt: WebhookEvent) {
	// Ensure MongoDB connection
	await connectToDatabase();

	const itemData = evt.data as unknown as {
		id: string;
		subscription: { payer: { id: string } };
		plan: { id: string; name: string };
		[key: string]: any;
	};

	const userId = itemData.subscription?.payer?.id;
	const planName = itemData.plan?.name;

	if (!userId) {
		console.warn("⚠️ Missing user ID in subscription item canceled event");
		return;
	}

	console.log(
		`❌ Subscription item canceled - User: ${userId}, Plan: ${
			planName || "unknown"
		}`,
	);

	// Get current subscription
	const { getUserSubscription } =
		await import("@/lib/services/subscription-service");
	const currentSubscription = await getUserSubscription(userId);

	if (currentSubscription) {
		const result = await createOrUpdateUserSubscription(
			userId,
			currentSubscription.subscriptionPlan,
			"cancelled",
		);

		if (result.success) {
			console.log(`✅ Subscription cancelled for user: ${userId}`);

			// Update to free plan credits when subscription is cancelled
			await updateCreditsForPlanChange(
				userId,
				currentSubscription.subscriptionPlan,
				"free_user_plan",
			);

			await logSubscriptionChange(
				userId,
				currentSubscription.subscriptionPlan,
				undefined,
				"subscription_item_canceled",
			);
		}
	}
}

/**
 * Handle subscription item ended event
 * Called when a subscription item has ended
 */
async function handleSubscriptionItemEnded(evt: WebhookEvent) {
	// Ensure MongoDB connection
	await connectToDatabase();

	const itemData = evt.data as unknown as {
		id: string;
		subscription: { payer: { id: string } };
		plan: { id: string; name: string };
		[key: string]: any;
	};

	const userId = itemData.subscription?.payer?.id;
	const planName = itemData.plan?.name;

	if (!userId) {
		console.warn("⚠️ Missing user ID in subscription item ended event");
		return;
	}

	console.log(
		`🏁 Subscription item ended - User: ${userId}, Plan: ${
			planName || "unknown"
		}`,
	);

	// When a paid plan ends, user typically reverts to free plan
	const result = await createOrUpdateUserSubscription(
		userId,
		"free_user_plan",
		"active",
	);

	if (result.success) {
		console.log(
			`✅ User ${userId} reverted to free plan after subscription ended`,
		);

		// Reset credits to free plan allocation
		await updateCreditsForPlanChange(userId, planName, "free_user_plan");

		await logSubscriptionChange(
			userId,
			planName,
			"free_user_plan",
			"subscription_item_ended",
		);
	}
}

/**
 * Handle subscription item past due event
 * Called when a subscription item is past due
 */
async function handleSubscriptionItemPastDue(evt: WebhookEvent) {
	// Ensure MongoDB connection
	await connectToDatabase();

	const itemData = evt.data as unknown as {
		id: string;
		subscription: { payer: { id: string } };
		plan: { id: string; name: string };
		[key: string]: any;
	};

	const userId = itemData.subscription?.payer?.id;
	const planName = itemData.plan?.name;

	if (!userId) {
		console.warn("⚠️ Missing user ID in subscription item past due event");
		return;
	}

	console.log(
		`⚠️ Subscription item past due - User: ${userId}, Plan: ${
			planName || "unknown"
		}`,
	);

	// Get current subscription and mark as inactive
	const { getUserSubscription } =
		await import("@/lib/services/subscription-service");
	const currentSubscription = await getUserSubscription(userId);

	if (currentSubscription) {
		const result = await createOrUpdateUserSubscription(
			userId,
			currentSubscription.subscriptionPlan,
			"inactive",
		);

		if (result.success) {
			console.log(
				`✅ Subscription marked inactive (past due) for user: ${userId}`,
			);
		}
	}
}

/**
 * Handle subscription item updated event
 * Called when subscription item is updated (e.g., renewed)
 */
async function handleSubscriptionItemUpdated(evt: WebhookEvent) {
	// Ensure MongoDB connection
	await connectToDatabase();

	const itemData = evt.data as unknown as {
		id: string;
		subscription: { payer: { id: string } };
		plan: { id: string; name: string };
		period_start: number;
		period_end: number;
		[key: string]: any;
	};

	const userId = itemData.subscription?.payer?.id;
	const planName = itemData.plan?.name;

	if (!userId) {
		console.warn("⚠️ Missing user ID in subscription item updated event");
		return;
	}

	console.log(
		`🔄 Subscription item updated - User: ${userId}, Plan: ${
			planName || "unknown"
		}`,
	);

	// This typically happens on renewal - ensure subscription is still active
	const { getUserSubscription } =
		await import("@/lib/services/subscription-service");
	const currentSubscription = await getUserSubscription(userId);

	if (currentSubscription) {
		const result = await createOrUpdateUserSubscription(
			userId,
			currentSubscription.subscriptionPlan,
			"active",
		);

		if (result.success) {
			console.log(`✅ Subscription renewed for user: ${userId}`);

			// Reset credits for subscription renewal/update
			await resetCreditsForRenewal(
				userId,
				currentSubscription.subscriptionPlan,
			);

			await logSubscriptionChange(
				userId,
				undefined,
				undefined,
				"subscription_item_updated",
			);
		}
	}
}

// ========================
// HELPER FUNCTIONS
// ========================

/**
 * Map Clerk plan ID/name to our subscription plan enum
 */
function mapClerkPlanToSubscriptionPlan(
	planId: string,
	planName: string,
): SubscriptionPlan | null {
	// Convert to lowercase for comparison
	const lowerPlanId = planId.toLowerCase();
	const lowerPlanName = planName.toLowerCase();

	// Map based on plan ID or name patterns
	if (lowerPlanId.includes("free") || lowerPlanName.includes("free")) {
		return "free_user_plan";
	} else if (lowerPlanId.includes("basic") || lowerPlanName.includes("basic")) {
		return "basic_plan";
	} else if (
		lowerPlanId.includes("growth") ||
		lowerPlanName.includes("growth")
	) {
		return "growth_plan";
	} else if (lowerPlanId.includes("pro") || lowerPlanName.includes("pro")) {
		return "pro_plan";
	}

	console.warn(`⚠️ Unknown plan mapping: ID=${planId}, Name=${planName}`);
	return null;
}

/**
 * Get credit allocation for a specific plan
 */
function getCreditAllocationForPlan(planType: string): number {
	const creditLimits: Record<string, number> = {
		free_user_plan: 20,
		basic_plan: 400,
		growth_plan: 800,
		pro_plan: 1000,
	};

	return creditLimits[planType] || 20;
}

/**
 * Update credits when subscription plan changes
 */
async function updateCreditsForPlanChange(
	userId: string,
	oldPlan: string | undefined,
	newPlan: string,
) {
	try {
		// Ensure MongoDB connection
		await connectToDatabase();

		// Get credit allocation for plans
		const creditAllocation = getCreditAllocationForPlan(newPlan);
		const oldCreditAllocation = oldPlan
			? getCreditAllocationForPlan(oldPlan)
			: 0;

		console.log(
			`🔄 Updating credits for user ${userId}: ${
				oldPlan || "none"
			} → ${newPlan}`,
		);

		// Import UserSubscription model
		const { UserSubscription } = await import("@/db/user-subscription-schema");

		// Find user subscription
		const subscription = await UserSubscription.findOne({ userId });

		if (subscription) {
			// Store current usage before updating
			const currentUsedCredits = subscription.usedCredits;

			// Update plan details
			subscription.subscriptionPlan = newPlan as SubscriptionPlan;
			subscription.totalCredits = creditAllocation;

			// Handle credit allocation based on plan change
			if (!oldPlan || oldPlan === "free_user_plan") {
				// Upgrading from free or new subscription - give full credits
				subscription.remainingCredits = creditAllocation;
				subscription.usedCredits = 0; // Reset usage on upgrade
				console.log(
					`✅ Credits reset for upgrade: ${creditAllocation} credits allocated`,
				);
			} else {
				// Plan change between paid plans
				if (creditAllocation > oldCreditAllocation) {
					// Upgrading to higher plan - add difference in credits
					const creditDifference = creditAllocation - oldCreditAllocation;
					subscription.remainingCredits += creditDifference;
					console.log(
						`✅ Credits added for upgrade: +${creditDifference} credits (${subscription.remainingCredits} total remaining)`,
					);
				} else if (creditAllocation < oldCreditAllocation) {
					// Downgrading to lower plan - cap remaining credits
					const maxAllowedCredits = creditAllocation - currentUsedCredits;
					subscription.remainingCredits = Math.max(
						0,
						Math.min(subscription.remainingCredits, maxAllowedCredits),
					);
					console.log(
						`✅ Credits capped for downgrade: ${subscription.remainingCredits} remaining credits`,
					);
				} else {
					// Same tier - just refresh to new limit
					const newRemainingCredits = Math.max(
						0,
						creditAllocation - currentUsedCredits,
					);
					subscription.remainingCredits = newRemainingCredits;
					console.log(
						`✅ Credits adjusted for plan change: ${newRemainingCredits} remaining credits`,
					);
				}
			}

			// Update reset date to next month
			subscription.creditResetDate = new Date(
				new Date().getFullYear(),
				new Date().getMonth() + 1,
				1,
			);

			subscription.updatedAt = new Date();
			await subscription.save();

			console.log(`✅ Credits updated successfully for user ${userId}:`, {
				plan: newPlan,
				totalCredits: subscription.totalCredits,
				remainingCredits: subscription.remainingCredits,
				usedCredits: subscription.usedCredits,
			});
		} else {
			console.warn(`⚠️ No subscription found for user ${userId}`);
		}
	} catch (error) {
		console.error("❌ Failed to update credits for plan change:", error);
		// Don't throw error to prevent webhook failure
	}
}

/**
 * Reset credits for subscription renewal
 */
async function resetCreditsForRenewal(userId: string, planType: string) {
	try {
		// Ensure MongoDB connection
		await connectToDatabase();

		// Get credit allocation for plan
		const creditAllocation = getCreditAllocationForPlan(planType);

		console.log(
			`🔄 Resetting credits for renewal - User: ${userId}, Plan: ${planType}`,
		);

		// Import UserSubscription model
		const { UserSubscription } = await import("@/db/user-subscription-schema");

		// Find user subscription
		const subscription = await UserSubscription.findOne({ userId });

		if (subscription) {
			// Reset credits for new billing period
			subscription.totalCredits = creditAllocation;
			subscription.remainingCredits = creditAllocation;
			subscription.usedCredits = 0;

			// Update reset date to next month
			subscription.creditResetDate = new Date(
				new Date().getFullYear(),
				new Date().getMonth() + 1,
				1,
			);

			subscription.updatedAt = new Date();
			await subscription.save();

			console.log(`✅ Credits reset for renewal - User: ${userId}`, {
				totalCredits: creditAllocation,
				remainingCredits: creditAllocation,
				resetDate: subscription.creditResetDate,
			});
		} else {
			console.warn(`⚠️ No subscription found for renewal: ${userId}`);
		}
	} catch (error) {
		console.error("❌ Failed to reset credits for renewal:", error);
		// Don't throw error to prevent webhook failure
	}
}

/**
 * Log subscription changes for audit purposes
 */
async function logSubscriptionChange(
	userId: string,
	oldPlan: string | undefined,
	newPlan: string | undefined,
	source: string,
	metadata?: Record<string, any>,
) {
	try {
		// Ensure MongoDB connection
		await connectToDatabase();

		console.log(`📝 Subscription Change Log:`, {
			userId,
			oldPlan: oldPlan || "none",
			newPlan: newPlan || "unchanged",
			source,
			timestamp: new Date().toISOString(),
		});

		// Save subscription change log to MongoDB using Mongoose model
		const subscriptionChange = new SubscriptionChange({
			userId,
			oldPlan: oldPlan || null,
			newPlan: newPlan || null,
			source,
			timestamp: new Date(),
			metadata: metadata || {},
		});

		await subscriptionChange.save();

		console.log(`✅ Subscription change logged to MongoDB for user: ${userId}`);
	} catch (error) {
		console.error("❌ Failed to log subscription change:", error);
		// Don't throw error to prevent webhook failure
	}
}
