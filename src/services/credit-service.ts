import { CreditRepository } from "@/repositories/credit-repository";
import { AICategory } from "@/constanta/credit-costs";
import {
	CreditOperationResult,
	CreditCheckResult,
	UserCreditBalance,
	CreditUsageStats,
	CreditAlert,
} from "@/types/credit-types";

/**
 * Service layer untuk operasi credit dengan business logic
 */
export class CreditService {
	/**
	 * Pre-check credit sebelum operasi AI
	 * Digunakan untuk validasi sebelum menjalankan operasi yang menggunakan credit
	 */
	static async preCheckCredits(
		userId: string,
		category: AICategory,
		multiplier: number = 1,
	): Promise<CreditCheckResult> {
		try {
			const userCredits = await CreditRepository.getUserCredits(userId);
			const requiredCredits = CreditRepository.getCreditCost(
				category,
				multiplier,
			);

			if (!userCredits) {
				return {
					hasEnoughCredits: false,
					currentCredits: 0,
					requiredCredits,
					shortfall: requiredCredits,
					canProceed: false,
				};
			}

			const hasEnoughCredits = userCredits.credits >= requiredCredits;
			const shortfall = hasEnoughCredits
				? 0
				: requiredCredits - userCredits.credits;

			return {
				hasEnoughCredits,
				currentCredits: userCredits.credits,
				requiredCredits,
				shortfall,
				canProceed: hasEnoughCredits,
			};
		} catch (error) {
			console.error("Error in preCheckCredits:", error);
			return {
				hasEnoughCredits: false,
				currentCredits: 0,
				requiredCredits: CreditRepository.getCreditCost(category, multiplier),
				shortfall: CreditRepository.getCreditCost(category, multiplier),
				canProceed: false,
			};
		}
	}

	/**
	 * Execute operasi AI dengan automatic credit management
	 * Mengurangi credit dan track usage dalam satu operasi
	 */
	static async executeAIOperation(
		userId: string,
		category: AICategory,
		multiplier: number = 1,
		metadata?: Record<string, any>,
	): Promise<CreditOperationResult> {
		try {
			// Pre-check credit
			const checkResult = await this.preCheckCredits(
				userId,
				category,
				multiplier,
			);

			if (!checkResult.canProceed) {
				return {
					success: false,
					message: `Insufficient credits. Need ${checkResult.shortfall} more credits.`,
					data: checkResult,
				};
			}

			// Execute credit deduction and usage tracking
			const result = await CreditRepository.checkAndDeductCredits(
				userId,
				category,
				multiplier,
				`AI ${category} generation`,
				{
					...metadata,
					executedAt: new Date().toISOString(),
					operationType: "ai_generation",
				},
			);

			if (result.success) {
				// Update monthly usage tracking
				await CreditRepository.updateMonthlyUsage(userId, category, multiplier);

				// Check for low credit alerts
				await this.checkAndCreateAlerts(userId, result.remainingCredits || 0);
			}

			return {
				success: result.success,
				message: result.message || "Operation completed",
				data: {
					transaction: result.transaction,
					remainingCredits: result.remainingCredits,
					category,
					multiplier,
				},
			};
		} catch (error) {
			console.error("Error in executeAIOperation:", error);
			return {
				success: false,
				message: "Failed to execute AI operation",
				error: error instanceof Error ? error.message : "Unknown error",
			};
		}
	}

	/**
	 * Refund credit untuk operasi yang gagal
	 */
	static async handleFailedOperation(
		userId: string,
		transactionId: string,
		reason: string,
		metadata?: Record<string, any>,
	): Promise<CreditOperationResult> {
		try {
			const success = await CreditRepository.refundCredits(
				userId,
				transactionId,
				reason,
			);

			if (success) {
				return {
					success: true,
					message: "Credit refunded successfully",
					data: {
						transactionId,
						reason,
						refundedAt: new Date().toISOString(),
						...metadata,
					},
				};
			}

			return {
				success: false,
				message: "Failed to refund credits",
			};
		} catch (error) {
			console.error("Error in handleFailedOperation:", error);
			return {
				success: false,
				message: "Error processing refund",
				error: error instanceof Error ? error.message : "Unknown error",
			};
		}
	}

	/**
	 * Get comprehensive user credit information
	 */
	static async getUserCreditBalance(
		userId: string,
	): Promise<UserCreditBalance | null> {
		try {
			const userCredits = await CreditRepository.getUserCredits(userId);

			if (!userCredits) return null;

			// Calculate usage statistics
			const stats = await CreditRepository.getCreditStats(userId, "month");
			const monthlyUsed = stats?.totalUsed || userCredits.monthlyUsage;

			// Calculate dates for credit reset (assuming monthly reset on 1st)
			const now = new Date();
			const nextReset = new Date(now.getFullYear(), now.getMonth() + 1, 1);
			const lastReset = new Date(now.getFullYear(), now.getMonth(), 1);

			return {
				userId,
				totalCredits: userCredits.credits,
				usedCredits: monthlyUsed,
				remainingCredits: userCredits.credits,
				monthlyUsage: userCredits.monthlyUsage,
				plan: userCredits.plan as any,
				lastResetDate: lastReset,
				nextResetDate: nextReset,
			};
		} catch (error) {
			console.error("Error getting user credit balance:", error);
			return null;
		}
	}

	/**
	 * Get detailed credit usage statistics
	 */
	static async getCreditUsageStats(
		userId: string,
		period: "day" | "week" | "month" | "year" = "month",
	): Promise<CreditUsageStats | null> {
		try {
			return await CreditRepository.getCreditStats(userId, period);
		} catch (error) {
			console.error("Error getting credit usage stats:", error);
			return null;
		}
	}

	/**
	 * Check and create alerts for low credits
	 */
	private static async checkAndCreateAlerts(
		userId: string,
		remainingCredits: number,
	): Promise<void> {
		try {
			const userCredits = await CreditRepository.getUserCredits(userId);
			if (!userCredits) return;

			const alerts: CreditAlert[] = [];
			const now = new Date();

			// Check for low credit thresholds
			if (remainingCredits <= 0) {
				alerts.push({
					userId,
					alertType: "no_credits",
					threshold: 0,
					currentValue: remainingCredits,
					message: "No credits remaining. Please upgrade your plan.",
					severity: "error",
					isActive: true,
					createdAt: now,
				});
			} else if (remainingCredits <= 10) {
				alerts.push({
					userId,
					alertType: "low_credits",
					threshold: 10,
					currentValue: remainingCredits,
					message: "Low credit balance. Consider upgrading your plan.",
					severity: "warning",
					isActive: true,
					createdAt: now,
				});
			}

			// TODO: Store alerts in database or send notifications
			if (alerts.length > 0) {
				console.log("Credit alerts created:", alerts);
			}
		} catch (error) {
			console.error("Error creating credit alerts:", error);
		}
	}

	/**
	 * Validate operation parameters
	 */
	static validateOperation(
		userId: string,
		category: AICategory,
		multiplier: number,
	): { isValid: boolean; message?: string } {
		if (!userId) {
			return { isValid: false, message: "User ID is required" };
		}

		if (!category) {
			return { isValid: false, message: "AI category is required" };
		}

		if (multiplier < 1 || multiplier > 100) {
			return {
				isValid: false,
				message: "Multiplier must be between 1 and 100",
			};
		}

		// Check if category supports multiplier
		if (multiplier > 1 && !CreditRepository.supportsMultiplier(category)) {
			return {
				isValid: false,
				message: `Category '${category}' does not support multiplier > 1`,
			};
		}

		return { isValid: true };
	}

	/**
	 * Estimate credit costs for multiple operations
	 */
	static estimateBulkOperationCost(
		operations: Array<{ category: AICategory; multiplier: number }>,
	): { totalCost: number; breakdown: Record<string, number> } {
		let totalCost = 0;
		const breakdown: Record<string, number> = {};

		for (const operation of operations) {
			const cost = CreditRepository.getCreditCost(
				operation.category,
				operation.multiplier,
			);
			totalCost += cost;

			const key = `${operation.category}_x${operation.multiplier}`;
			breakdown[key] = (breakdown[key] || 0) + cost;
		}

		return { totalCost, breakdown };
	}

	/**
	 * Get credit transaction history with filtering
	 */
	static async getCreditHistory(
		userId: string,
		options: {
			limit?: number;
			offset?: number;
			category?: AICategory;
			type?: "deduct" | "add" | "refund";
			dateFrom?: Date;
			dateTo?: Date;
		} = {},
	) {
		try {
			const { limit = 50, offset = 0 } = options;
			const history = await CreditRepository.getCreditHistory(
				userId,
				limit,
				offset,
			);

			// Apply client-side filtering if needed
			let filteredHistory = history;

			if (options.category) {
				filteredHistory = filteredHistory.filter(
					(tx) => tx.category === options.category,
				);
			}

			if (options.type) {
				filteredHistory = filteredHistory.filter(
					(tx) => tx.type === options.type,
				);
			}

			if (options.dateFrom) {
				filteredHistory = filteredHistory.filter(
					(tx) => new Date(tx.createdAt) >= options.dateFrom!,
				);
			}

			if (options.dateTo) {
				filteredHistory = filteredHistory.filter(
					(tx) => new Date(tx.createdAt) <= options.dateTo!,
				);
			}

			return filteredHistory;
		} catch (error) {
			console.error("Error getting credit history:", error);
			return [];
		}
	}
}
