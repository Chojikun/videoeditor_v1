import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { addBonusCredits } from "@/lib/actions/credit-actions";

/**
 * API Route: Add Bonus Credits
 * POST /api/credits/bonus
 *
 * This endpoint is for administrative use or special promotions
 * In a production app, you'd want additional authorization checks here
 */
export async function POST(request: NextRequest) {
	try {
		// 1. Authenticate user (in production, add admin role check here)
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

		// 2. Parse request body
		const body = await request.json();
		const { credits, targetUserId, reason } = body;

		// 3. Validate inputs
		if (!Number.isInteger(credits) || credits <= 0) {
			return NextResponse.json(
				{
					success: false,
					error: "Invalid credit amount",
				},
				{ status: 400 }
			);
		}

		// Use targetUserId if provided (admin feature), otherwise current user
		const receivingUserId = targetUserId || userId;

		// 4. Add bonus credits
		const result = await addBonusCredits(receivingUserId, credits, reason);

		if (!result.success) {
			return NextResponse.json(
				{
					success: false,
					error: result.error,
				},
				{ status: 400 }
			);
		}

		// 5. Return success
		return NextResponse.json({
			success: true,
			data: {
				message: `Successfully added ${credits} bonus credits`,
				remainingCredits: result.data?.remainingCredits,
				usedCredits: result.data?.usedCredits,
				totalCredits: result.data?.totalCredits,
			},
		});
	} catch (error) {
		console.error("❌ Add bonus credits API error:", error);

		return NextResponse.json(
			{
				success: false,
				error: "Internal server error",
			},
			{ status: 500 }
		);
	}
}
