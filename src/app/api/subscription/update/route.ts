import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import {
	updateSubscriptionPlan,
	getSubscriptionData,
} from "@/lib/actions/credit-actions";
import { PLANS } from "@/lib/billing-constants";

/**
 * API Route: Update User Subscription Plan
 * POST /api/subscription/update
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
		const { plan } = body;

		// 3. Validate plan
		if (!plan || !Object.values(PLANS).includes(plan)) {
			return NextResponse.json(
				{
					success: false,
					error: "Invalid subscription plan",
				},
				{ status: 400 }
			);
		}

		// 4. Update subscription
		const result = await updateSubscriptionPlan(plan);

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
				message: "Subscription updated successfully",
				subscription: result.data,
			},
		});
	} catch (error) {
		console.error("❌ Subscription update API error:", error);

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
 * API Route: Get Current Subscription
 * GET /api/subscription/update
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

		// 2. Get subscription data using credit-actions
		const subscription = await getSubscriptionData();

		if (!subscription.success) {
			return NextResponse.json(
				{
					success: false,
					error: subscription.error || "Subscription not found",
				},
				{ status: 404 }
			);
		}

		// 3. Return subscription data
		return NextResponse.json({
			success: true,
			data: subscription.subscriptionData || subscription.data,
		});
	} catch (error) {
		console.error("❌ Get subscription API error:", error);

		return NextResponse.json(
			{
				success: false,
				error: "Internal server error",
			},
			{ status: 500 }
		);
	}
}
