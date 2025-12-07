import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { useCredits, getUserCreditStatus } from "@/lib/actions/credit-actions";

/**
 * API Route: Use Credits
 * POST /api/credits/use
 */
export async function POST(request: NextRequest) {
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

		// 2. Parse request body
		const body = await request.json();
		const { credits = 1, feature } = body;

		// 3. Validate credits
		if (!Number.isInteger(credits) || credits <= 0) {
			return NextResponse.json(
				{
					success: false,
					error: "Invalid credit amount",
				},
				{ status: 400 }
			);
		}

		// 4. Use credits
		// eslint-disable-next-line react-hooks/rules-of-hooks
		const result = await useCredits(credits, feature);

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
				message: `Successfully used ${credits} credits`,
				remainingCredits: result.data?.remainingCredits,
				usedCredits: result.data?.usedCredits,
				totalCredits: result.data?.totalCredits,
			},
		});
	} catch (error) {
		console.error("❌ Use credits API error:", error);

		return NextResponse.json(
			{
				success: false,
				error: "Internal server error",
			},
			{ status: 500 }
		);
	}
}

/**
 * API Route: Get Credit Status
 * GET /api/credits/use
 */
export async function GET() {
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

		// 2. Get credit status
		const result = await getUserCreditStatus(userId);

		if (!result.success) {
			return NextResponse.json(
				{
					success: false,
					error: result.error,
				},
				{ status: 400 }
			);
		}

		// 3. Return credit status
		return NextResponse.json({
			success: true,
			data: result.data,
		});
	} catch (error) {
		console.error("❌ Get credit status API error:", error);

		return NextResponse.json(
			{
				success: false,
				error: "Internal server error",
			},
			{ status: 500 }
		);
	}
}
