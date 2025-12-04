import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getMonthlyUsage } from "@/lib/actions/credit-actions";

/**
 * API Route: Get Monthly Usage Statistics
 * GET /api/credits/usage?months=6
 */
export async function GET(request: NextRequest) {
	try {
		// 1. Authenticate user
		const { userId } = await auth();

		if (!userId) {
			return NextResponse.json(
				{
					success: false,
					error: "Unauthorized - Please sign in",
				},
				{ status: 401 }
			);
		}

		// 2. Parse query parameters
		const { searchParams } = new URL(request.url);
		const monthsBack = parseInt(searchParams.get("months") || "6");
		const targetUserId = searchParams.get("userId"); // For admin use

		// 3. Validate months parameter
		if (!Number.isInteger(monthsBack) || monthsBack <= 0 || monthsBack > 24) {
			return NextResponse.json(
				{
					success: false,
					error: "Invalid months parameter (must be between 1 and 24)",
				},
				{ status: 400 }
			);
		}

		// Use targetUserId if provided (admin feature), otherwise current user
		const lookupUserId = targetUserId || userId;

		// 4. Get monthly usage
		const result = await getMonthlyUsage(lookupUserId, monthsBack);

		if (!result.success) {
			return NextResponse.json(
				{
					success: false,
					error: result.error,
				},
				{ status: 400 }
			);
		}

		// 5. Return usage data
		return NextResponse.json({
			success: true,
			data: result.data,
		});
	} catch (error) {
		console.error("❌ Get monthly usage API error:", error);

		return NextResponse.json(
			{
				success: false,
				error: "Internal server error",
			},
			{ status: 500 }
		);
	}
}
