import { AICategory, CREDIT_COSTS } from "@/constanta/credit-costs";
import {
	UserSubscription,
	IUserSubscription,
} from "@/db/user-subscription-schema";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import mongoose from "mongoose";

/**
 * Interface untuk data user credit
 */
export interface UserCreditData {
	userId: string;
	credits: number; // remainingCredits from schema
	plan: string; // subscriptionPlan from schema
	monthlyUsage: number;
	lastUpdated: Date;
}

/**
 * Interface untuk transaksi credit
 */
export interface CreditTransaction {
	id: string;
	userId: string;
	amount: number;
	type: "deduct" | "add" | "refund";
	category: AICategory;
	description: string;
	multiplier?: number;
	createdAt: Date;
	status: "pending" | "completed" | "failed";
	metadata?: Record<string, any>;
}

/**
 * Interface untuk response API credit
 */
export interface CreditResponse {
	success: boolean;
	data?: any;
	message?: string;
	error?: string;
}

/**
 * Repository untuk menangani operasi credit dengan MongoDB menggunakan UserSubscription schema
 */
export class CreditRepository {
	private static CREDIT_TRANSACTIONS_COLLECTION = "credit_transactions";

	/**
	 * Mendapatkan informasi credit user dari MongoDB menggunakan UserSubscription schema
	 * @param userId - ID user
	 * @returns Promise dengan data credit user
	 */
	static async getUserCredits(userId: string): Promise<UserCreditData | null> {
		try {
			// Ensure mongoose connection
			if (!mongoose.connection.readyState) {
				await connectToDatabase();
			}

			const userSubscription = await UserSubscription.findOne({ userId });

			if (!userSubscription) {
				return null;
			}

			// Get current month usage
			const currentMonth = new Date().toISOString().substring(0, 7); // "YYYY-MM"
			const monthlyUsageEntry = userSubscription.monthlyUsage.find(
				(usage: any) => usage.month === currentMonth,
			);

			return {
				userId: userSubscription.userId,
				credits: userSubscription.remainingCredits,
				plan: userSubscription.subscriptionPlan,
				monthlyUsage: monthlyUsageEntry?.creditsUsed || 0,
				lastUpdated: userSubscription.updatedAt,
			};
		} catch (error) {
			console.error("Error fetching user credits from MongoDB:", error);
			return null;
		}
	}

	/**
	 * Mengecek apakah user memiliki credit yang cukup menggunakan UserSubscription schema
	 * @param userId - ID user
	 * @param category - Kategori AI operation
	 * @param multiplier - Pengali untuk operasi (default: 1)
	 * @returns Promise boolean - true jika credit mencukupi
	 */
	static async checkSufficientCredits(
		userId: string,
		category: AICategory,
		multiplier: number = 1,
	): Promise<boolean> {
		try {
			// Ensure mongoose connection
			if (!mongoose.connection.readyState) {
				await connectToDatabase();
			}

			const requiredCredits = CREDIT_COSTS[category] * multiplier;
			const userSubscription = await UserSubscription.findOne({ userId });

			if (!userSubscription) {
				return false;
			}

			// Use the schema's hasCredits method
			return userSubscription.hasCredits(requiredCredits);
		} catch (error) {
			console.error("Error checking sufficient credits:", error);
			return false;
		}
	}

	/**
	 * Mengurangi credit user untuk operasi AI menggunakan UserSubscription schema
	 * @param userId - ID user
	 * @param category - Kategori AI operation
	 * @param multiplier - Pengali untuk operasi (default: 1)
	 * @param description - Deskripsi transaksi
	 * @param metadata - Data tambahan untuk transaksi
	 * @returns Promise CreditTransaction - detail transaksi
	 */
	static async deductCredits(
		userId: string,
		category: AICategory,
		multiplier: number = 1,
		description?: string,
		metadata?: Record<string, any>,
	): Promise<CreditTransaction | null> {
		try {
			// Ensure mongoose connection
			if (!mongoose.connection.readyState) {
				await connectToDatabase();
			}

			const amount = CREDIT_COSTS[category] * multiplier;

			// Use Mongoose transaction instead of MongoDB session
			const session = await mongoose.startSession();
			let transactionId: ObjectId;

			try {
				await session.withTransaction(async () => {
					// Find and check user subscription
					const userSubscription = await UserSubscription.findOne({
						userId,
					}).session(session);

					if (!userSubscription || !userSubscription.hasCredits(amount)) {
						throw new Error("Insufficient credits");
					}

					// Update credits and monthly usage
					userSubscription.usedCredits += amount;
					userSubscription.remainingCredits = Math.max(
						0,
						userSubscription.totalCredits - userSubscription.usedCredits,
					);

					// Update monthly usage
					const currentMonth = new Date().toISOString().substring(0, 7);
					let monthlyUsageEntry = userSubscription.monthlyUsage.find(
						(usage: any) => usage.month === currentMonth,
					);

					if (monthlyUsageEntry) {
						monthlyUsageEntry.creditsUsed += amount;
						if (!monthlyUsageEntry.featuresUsed.includes(category)) {
							monthlyUsageEntry.featuresUsed.push(category);
						}
					} else {
						userSubscription.monthlyUsage.push({
							month: currentMonth,
							creditsUsed: amount,
							featuresUsed: [category],
						});
					}

					await userSubscription.save({ session });

					// Create transaction record using MongoDB directly
					const { db } = await connectToDatabase();
					transactionId = new ObjectId();
					await db.collection(this.CREDIT_TRANSACTIONS_COLLECTION).insertOne({
						_id: transactionId,
						userId,
						amount,
						type: "deduct",
						category,
						description: description || `${category} generation`,
						multiplier,
						createdAt: new Date(),
						status: "completed",
						metadata: metadata || {},
					});
				});

				return {
					id: transactionId!.toString(),
					userId,
					amount,
					type: "deduct" as const,
					category,
					description: description || `${category} generation`,
					multiplier,
					createdAt: new Date(),
					status: "completed" as const,
					metadata: metadata || {},
				};
			} finally {
				await session.endSession();
			}
		} catch (error) {
			console.error("Error deducting credits:", error);
			return null;
		}
	}

	/**
	 * Menambah credit user (untuk refund, bonus, dll) menggunakan UserSubscription schema
	 * @param userId - ID user
	 * @param amount - Jumlah credit yang ditambahkan
	 * @param description - Deskripsi transaksi
	 * @param metadata - Data tambahan
	 * @returns Promise CreditTransaction - detail transaksi
	 */
	static async addCredits(
		userId: string,
		amount: number,
		description: string,
		metadata?: Record<string, any>,
	): Promise<CreditTransaction | null> {
		try {
			// Ensure mongoose connection
			if (!mongoose.connection.readyState) {
				await connectToDatabase();
			}

			// Use Mongoose transaction
			const session = await mongoose.startSession();
			let transactionId: ObjectId;

			try {
				await session.withTransaction(async () => {
					// Find or create user subscription
					let userSubscription = await UserSubscription.findOne({
						userId,
					}).session(session);

					if (!userSubscription) {
						// Create new subscription for user
						userSubscription = new UserSubscription({
							userId,
							subscriptionPlan: "free_user_plan",
							totalCredits: amount,
							usedCredits: 0,
							remainingCredits: amount,
						});
					} else {
						// Add credits to existing subscription
						userSubscription.totalCredits += amount;
						userSubscription.remainingCredits += amount;
					}

					await userSubscription.save({ session });

					// Create transaction record
					const { db } = await connectToDatabase();
					transactionId = new ObjectId();
					await db.collection(this.CREDIT_TRANSACTIONS_COLLECTION).insertOne({
						_id: transactionId,
						userId,
						amount,
						type: "add",
						category: "storytelling", // Default category for add operations
						description,
						createdAt: new Date(),
						status: "completed",
						metadata: metadata || {},
					});
				});

				return {
					id: transactionId!.toString(),
					userId,
					amount,
					type: "add" as const,
					category: "storytelling",
					description,
					createdAt: new Date(),
					status: "completed" as const,
					metadata: metadata || {},
				};
			} finally {
				await session.endSession();
			}
		} catch (error) {
			console.error("Error adding credits:", error);
			return null;
		}
	}

	/**
	 * Refund credit untuk operasi yang gagal menggunakan UserSubscription schema
	 * @param userId - ID user
	 * @param transactionId - ID transaksi yang akan di-refund
	 * @param reason - Alasan refund
	 * @returns Promise boolean - true jika berhasil
	 */
	static async refundCredits(
		userId: string,
		transactionId: string,
		reason: string,
	): Promise<boolean> {
		try {
			// Ensure mongoose connection
			if (!mongoose.connection.readyState) {
				await connectToDatabase();
			}

			// Use Mongoose transaction
			const session = await mongoose.startSession();

			try {
				await session.withTransaction(async () => {
					// Find the original transaction
					const { db } = await connectToDatabase();
					const originalTransaction = await db
						.collection(this.CREDIT_TRANSACTIONS_COLLECTION)
						.findOne({ _id: new ObjectId(transactionId), userId });

					if (!originalTransaction || originalTransaction.type !== "deduct") {
						throw new Error("Transaction not found or not eligible for refund");
					}

					// Find and update user subscription
					const userSubscription = await UserSubscription.findOne({
						userId,
					}).session(session);

					if (!userSubscription) {
						throw new Error("User subscription not found");
					}

					// Refund credits
					userSubscription.usedCredits = Math.max(
						0,
						userSubscription.usedCredits - originalTransaction.amount,
					);
					userSubscription.remainingCredits = Math.max(
						0,
						userSubscription.totalCredits - userSubscription.usedCredits,
					);

					// Update monthly usage
					const currentMonth = new Date().toISOString().substring(0, 7);
					const monthlyUsageEntry = userSubscription.monthlyUsage.find(
						(usage: any) => usage.month === currentMonth,
					);

					if (monthlyUsageEntry) {
						monthlyUsageEntry.creditsUsed = Math.max(
							0,
							monthlyUsageEntry.creditsUsed - originalTransaction.amount,
						);
					}

					await userSubscription.save({ session });

					// Create refund transaction record
					await db.collection(this.CREDIT_TRANSACTIONS_COLLECTION).insertOne({
						_id: new ObjectId(),
						userId,
						amount: originalTransaction.amount,
						type: "refund",
						category: originalTransaction.category,
						description: `Refund: ${reason}`,
						createdAt: new Date(),
						status: "completed",
						metadata: {
							originalTransactionId: transactionId,
							reason,
						},
					});
				});

				return true;
			} finally {
				await session.endSession();
			}
		} catch (error) {
			console.error("Error refunding credits:", error);
			return false;
		}
	}

	/**
	 * Mendapatkan riwayat transaksi credit user
	 * @param userId - ID user
	 * @param limit - Batas jumlah record (default: 50)
	 * @param offset - Offset untuk pagination (default: 0)
	 * @returns Promise array CreditTransaction
	 */
	static async getCreditHistory(
		userId: string,
		limit: number = 50,
		offset: number = 0,
	): Promise<CreditTransaction[]> {
		try {
			const { db } = await connectToDatabase();

			const transactions = await db
				.collection(this.CREDIT_TRANSACTIONS_COLLECTION)
				.find({ userId })
				.sort({ createdAt: -1 })
				.skip(offset)
				.limit(limit)
				.toArray();

			return transactions.map((tx) => ({
				id: tx._id.toString(),
				userId: tx.userId,
				amount: tx.amount,
				type: tx.type,
				category: tx.category,
				description: tx.description,
				multiplier: tx.multiplier,
				createdAt: tx.createdAt,
				status: tx.status,
				metadata: tx.metadata,
			}));
		} catch (error) {
			console.error("Error fetching credit history from MongoDB:", error);
			return [];
		}
	}

	/**
	 * Update monthly usage user menggunakan UserSubscription schema
	 * @param userId - ID user
	 * @param category - Kategori AI operation
	 * @param multiplier - Pengali operasi
	 * @returns Promise boolean - true jika berhasil
	 */
	static async updateMonthlyUsage(
		userId: string,
		category: AICategory,
		multiplier: number = 1,
	): Promise<boolean> {
		try {
			// Ensure mongoose connection
			if (!mongoose.connection.readyState) {
				await connectToDatabase();
			}

			const amount = CREDIT_COSTS[category] * multiplier;
			const userSubscription = await UserSubscription.findOne({ userId });

			if (!userSubscription) {
				return false;
			}

			// Update monthly usage (this is already handled in deductCredits method)
			// This method is kept for backward compatibility
			const currentMonth = new Date().toISOString().substring(0, 7);
			let monthlyUsageEntry = userSubscription.monthlyUsage.find(
				(usage: any) => usage.month === currentMonth,
			);

			if (monthlyUsageEntry) {
				monthlyUsageEntry.creditsUsed += amount;
				if (!monthlyUsageEntry.featuresUsed.includes(category)) {
					monthlyUsageEntry.featuresUsed.push(category);
				}
			} else {
				userSubscription.monthlyUsage.push({
					month: currentMonth,
					creditsUsed: amount,
					featuresUsed: [category],
				});
			}

			await userSubscription.save();
			return true;
		} catch (error) {
			console.error("Error updating monthly usage:", error);
			return false;
		}
	}

	/**
	 * Mendapatkan statistik penggunaan credit user
	 * @param userId - ID user
	 * @param period - Periode statistik ('day', 'week', 'month', 'year')
	 * @returns Promise dengan data statistik
	 */
	static async getCreditStats(
		userId: string,
		period: "day" | "week" | "month" | "year" = "month",
	): Promise<any> {
		try {
			const { db } = await connectToDatabase();

			// Calculate date range based on period
			const now = new Date();
			let startDate: Date;

			switch (period) {
				case "day":
					startDate = new Date(
						now.getFullYear(),
						now.getMonth(),
						now.getDate(),
					);
					break;
				case "week":
					startDate = new Date(
						now.getFullYear(),
						now.getMonth(),
						now.getDate() - 7,
					);
					break;
				case "month":
					startDate = new Date(now.getFullYear(), now.getMonth(), 1);
					break;
				case "year":
					startDate = new Date(now.getFullYear(), 0, 1);
					break;
				default:
					startDate = new Date(now.getFullYear(), now.getMonth(), 1);
			}

			// Aggregate credit usage
			const stats = await db
				.collection(this.CREDIT_TRANSACTIONS_COLLECTION)
				.aggregate([
					{
						$match: {
							userId,
							type: "deduct",
							createdAt: { $gte: startDate },
						},
					},
					{
						$group: {
							_id: null,
							totalUsed: { $sum: "$amount" },
							transactionCount: { $sum: 1 },
							usageByCategory: {
								$push: {
									category: "$category",
									amount: "$amount",
								},
							},
						},
					},
				])
				.toArray();

			const result = stats[0] || {
				totalUsed: 0,
				transactionCount: 0,
				usageByCategory: [],
			};

			// Process usage by category
			const categoryStats: Record<string, number> = {};
			result.usageByCategory.forEach((usage: any) => {
				categoryStats[usage.category] =
					(categoryStats[usage.category] || 0) + usage.amount;
			});

			// Calculate average per day
			const daysDiff = Math.max(
				1,
				Math.ceil(
					(now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
				),
			);
			const averagePerDay = result.totalUsed / daysDiff;

			return {
				period,
				totalUsed: result.totalUsed,
				usageByCategory: categoryStats,
				transactionCount: result.transactionCount,
				averagePerDay,
				startDate,
				endDate: now,
			};
		} catch (error) {
			console.error("Error fetching credit stats from MongoDB:", error);
			return null;
		}
	}

	/**
	 * Batch operation untuk mengecek dan mengurangi credit sekaligus
	 * @param userId - ID user
	 * @param category - Kategori AI operation
	 * @param multiplier - Pengali operasi
	 * @param description - Deskripsi transaksi
	 * @param metadata - Data tambahan
	 * @returns Promise dengan hasil operasi
	 */
	static async checkAndDeductCredits(
		userId: string,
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
			// Cek apakah credit mencukupi
			const hasSufficientCredits = await this.checkSufficientCredits(
				userId,
				category,
				multiplier,
			);

			if (!hasSufficientCredits) {
				return {
					success: false,
					message: "Insufficient credits",
				};
			}

			// Kurangi credit
			const transaction = await this.deductCredits(
				userId,
				category,
				multiplier,
				description,
				metadata,
			);

			if (!transaction) {
				return {
					success: false,
					message: "Failed to deduct credits",
				};
			}

			// Dapatkan sisa credit
			const updatedUserCredits = await this.getUserCredits(userId);

			return {
				success: true,
				transaction,
				remainingCredits: updatedUserCredits?.credits || 0,
				message: "Credits deducted successfully",
			};
		} catch (error) {
			console.error("Error in checkAndDeductCredits:", error);
			return {
				success: false,
				message: "Internal error occurred",
			};
		}
	}

	/**
	 * Helper untuk mendapatkan biaya credit berdasarkan kategori
	 * @param category - Kategori AI operation
	 * @param multiplier - Pengali operasi
	 * @returns Jumlah credit yang dibutuhkan
	 */
	static getCreditCost(category: AICategory, multiplier: number = 1): number {
		return CREDIT_COSTS[category] * multiplier;
	}

	/**
	 * Helper untuk memvalidasi apakah kategori mendukung multiplier
	 * @param category - Kategori AI operation
	 * @returns True jika kategori mendukung multiplier
	 */
	static supportsMultiplier(category: AICategory): boolean {
		return category === "video-story-creation";
	}
}
