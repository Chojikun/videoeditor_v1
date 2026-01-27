"use server";

import {
	CreditRepository,
	type CreditTransaction,
} from "@/repositories/credit-repository";
import { auth } from "@clerk/nextjs/server";
import { AICategory } from "@/constanta/credit-costs";

/**
 * Server action untuk mendapatkan riwayat transaksi credit
 */
export async function getCreditHistory(
	limit: number = 20,
	offset: number = 0,
): Promise<{
	success: boolean;
	transactions: CreditTransaction[];
	error?: string;
}> {
	try {
		const { userId } = await auth();

		if (!userId) {
			return {
				success: false,
				transactions: [],
				error: "User not authenticated",
			};
		}

		const transactions = await CreditRepository.getCreditHistory(
			userId,
			limit,
			offset,
		);

		return {
			success: true,
			transactions,
		};
	} catch (error) {
		console.error("Error fetching credit history:", error);
		return {
			success: false,
			transactions: [],
			error:
				error instanceof Error
					? error.message
					: "Failed to fetch credit history",
		};
	}
}

/**
 * Server action untuk mendapatkan statistik penggunaan credit
 */
export async function getCreditStats(
	period: "day" | "week" | "month" | "year" = "month",
): Promise<{
	success: boolean;
	stats?: any;
	error?: string;
}> {
	try {
		const { userId } = await auth();

		if (!userId) {
			return {
				success: false,
				error: "User not authenticated",
			};
		}

		const stats = await CreditRepository.getCreditStats(userId, period);

		return {
			success: true,
			stats,
		};
	} catch (error) {
		console.error("Error fetching credit stats:", error);
		return {
			success: false,
			error:
				error instanceof Error ? error.message : "Failed to fetch credit stats",
		};
	}
}

/**
 * Server action untuk mendapatkan data credit user
 */
export async function getUserCredits(): Promise<{
	success: boolean;
	credits?: number;
	plan?: string;
	monthlyUsage?: number;
	error?: string;
}> {
	try {
		const { userId } = await auth();

		if (!userId) {
			return {
				success: false,
				error: "User not authenticated",
			};
		}

		const userCreditData = await CreditRepository.getUserCredits(userId);

		if (!userCreditData) {
			return {
				success: true,
				credits: 0,
				plan: "free",
				monthlyUsage: 0,
			};
		}

		return {
			success: true,
			credits: userCreditData.credits,
			plan: userCreditData.plan,
			monthlyUsage: userCreditData.monthlyUsage,
		};
	} catch (error) {
		console.error("Error fetching user credits:", error);
		return {
			success: false,
			error:
				error instanceof Error ? error.message : "Failed to fetch user credits",
		};
	}
}

/**
 * Server action untuk mengecek dan mengurangi credit
 */
export async function checkAndDeductCredits(
	category: AICategory,
	multiplier: number = 1,
	description?: string,
	metadata?: Record<string, any>,
): Promise<{
	success: boolean;
	transaction?: CreditTransaction;
	message?: string;
	remainingCredits?: number;
}> {
	try {
		const { userId } = await auth();

		if (!userId) {
			return {
				success: false,
				message: "User not authenticated",
			};
		}

		return await CreditRepository.checkAndDeductCredits(
			userId,
			category,
			multiplier,
			description,
			metadata,
		);
	} catch (error) {
		console.error("Error in checkAndDeductCredits:", error);
		return {
			success: false,
			message: "Internal error occurred",
		};
	}
}

/**
 * Server action untuk refund credit
 */
export async function refundCredits(
	transactionId: string,
	reason: string,
): Promise<{
	success: boolean;
	message?: string;
}> {
	try {
		const { userId } = await auth();

		if (!userId) {
			return {
				success: false,
				message: "User not authenticated",
			};
		}

		const result = await CreditRepository.refundCredits(
			userId,
			transactionId,
			reason,
		);

		return {
			success: result,
			message: result
				? "Credit refunded successfully"
				: "Failed to refund credit",
		};
	} catch (error) {
		console.error("Error refunding credits:", error);
		return {
			success: false,
			message: "Internal error occurred",
		};
	}
}
