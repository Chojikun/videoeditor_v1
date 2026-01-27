/**
 * Example usage of MongoDB-based Credit Repository
 * This file demonstrates how to use the credit system with MongoDB
 */

import { CreditRepository } from "@/repositories/credit-repository";
import { CreditService } from "@/services/credit-service";
import { AICategory } from "@/constanta/credit-costs";

/**
 * Example: Check and execute AI operation
 */
export async function executeAIGeneration(
	userId: string,
	category: AICategory,
	multiplier: number = 1,
) {
	try {
		// Method 1: Using CreditService (Recommended - includes business logic)
		const result = await CreditService.executeAIOperation(
			userId,
			category,
			multiplier,
			{
				requestId: `req_${Date.now()}`,
				source: "web_app",
			},
		);

		if (result.success) {
			console.log("✅ AI operation completed successfully");
			console.log(`Remaining credits: ${result.data.remainingCredits}`);
			return {
				success: true,
				transactionId: result.data.transaction?.id,
				remainingCredits: result.data.remainingCredits,
			};
		} else {
			console.log("❌ AI operation failed:", result.message);
			return { success: false, message: result.message };
		}
	} catch (error) {
		console.error("Error executing AI generation:", error);
		return { success: false, message: "Internal error" };
	}
}

/**
 * Example: Manual credit operations using repository directly
 */
export async function manualCreditOperations(userId: string) {
	try {
		// Get user credit info
		const userCredits = await CreditRepository.getUserCredits(userId);
		console.log("Current user credits:", userCredits);

		// Check if user has enough credits for text-to-video
		const hasEnoughCredits = await CreditRepository.checkSufficientCredits(
			userId,
			"text-to-video",
			1,
		);
		console.log("Has enough credits for text-to-video:", hasEnoughCredits);

		if (hasEnoughCredits) {
			// Deduct credits manually
			const transaction = await CreditRepository.deductCredits(
				userId,
				"text-to-video",
				1,
				"Manual text-to-video generation",
				{ source: "manual_operation" },
			);

			if (transaction) {
				console.log("✅ Credits deducted successfully:", transaction.id);

				// Update monthly usage
				await CreditRepository.updateMonthlyUsage(userId, "text-to-video", 1);

				return { success: true, transactionId: transaction.id };
			}
		}

		return { success: false, message: "Insufficient credits" };
	} catch (error) {
		console.error("Error in manual credit operations:", error);
		return { success: false, message: "Internal error" };
	}
}

/**
 * Example: Handle failed operation with refund
 */
export async function handleFailedGeneration(
	userId: string,
	transactionId: string,
	errorMessage: string,
) {
	try {
		// Refund credits for failed operation
		const refundSuccess = await CreditRepository.refundCredits(
			userId,
			transactionId,
			`Generation failed: ${errorMessage}`,
		);

		if (refundSuccess) {
			console.log("✅ Credits refunded successfully");

			// You might want to add bonus credits for the inconvenience
			await CreditRepository.addCredits(
				userId,
				1,
				"Compensation for failed generation",
				{ type: "compensation", originalError: errorMessage },
			);

			return { success: true, message: "Credits refunded with compensation" };
		}

		return { success: false, message: "Refund failed" };
	} catch (error) {
		console.error("Error handling failed generation:", error);
		return { success: false, message: "Internal error" };
	}
}

/**
 * Example: Get comprehensive user credit dashboard data
 */
export async function getUserCreditDashboard(userId: string) {
	try {
		// Get current balance
		const balance = await CreditService.getUserCreditBalance(userId);

		// Get usage stats for current month
		const monthlyStats = await CreditService.getCreditUsageStats(
			userId,
			"month",
		);

		// Get recent transaction history
		const recentHistory = await CreditService.getCreditHistory(userId, {
			limit: 10,
			offset: 0,
		});

		return {
			balance,
			monthlyStats,
			recentHistory,
			costInfo: {
				storytelling: CreditRepository.getCreditCost("storytelling"),
				textToImage: CreditRepository.getCreditCost("text-to-image"),
				textToVideo: CreditRepository.getCreditCost("text-to-video"),
				imageToVideo: CreditRepository.getCreditCost("image-to-video"),
				videoStoryCreation: CreditRepository.getCreditCost(
					"video-story-creation",
				),
			},
		};
	} catch (error) {
		console.error("Error getting user credit dashboard:", error);
		return null;
	}
}

/**
 * Example: Bulk credit estimation
 */
export async function estimateBulkOperations() {
	const operations = [
		{ category: "storytelling" as AICategory, multiplier: 1 },
		{ category: "text-to-image" as AICategory, multiplier: 3 },
		{ category: "text-to-video" as AICategory, multiplier: 1 },
		{ category: "video-story-creation" as AICategory, multiplier: 5 }, // 5 scenes
	];

	const estimation = CreditService.estimateBulkOperationCost(operations);

	console.log("Bulk operation cost estimation:");
	console.log(`Total cost: ${estimation.totalCost} credits`);
	console.log("Breakdown:", estimation.breakdown);

	return estimation;
}

/**
 * Example: MongoDB Collections Setup (run once for initialization)
 */
export async function setupCreditCollections() {
	try {
		const { db } = await import("@/lib/mongodb").then((m) =>
			m.connectToDatabase(),
		);

		// Create indexes for better performance
		await db.collection("users").createIndex({ userId: 1 }, { unique: true });
		await db.collection("credit_transactions").createIndex({ userId: 1 });
		await db.collection("credit_transactions").createIndex({ createdAt: -1 });
		await db.collection("credit_transactions").createIndex({ type: 1 });
		await db.collection("credit_transactions").createIndex({ category: 1 });

		console.log("✅ Credit collections and indexes created successfully");
		return true;
	} catch (error) {
		console.error("Error setting up credit collections:", error);
		return false;
	}
}
