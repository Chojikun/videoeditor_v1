import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { COLLECTIONS, type SocialMediaAccount } from "@/db/social-media-schema";

export async function GET() {
	try {
		const { userId } = await auth();

		if (!userId) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		// Fetch social media OAuth status
		const { db: mongodb } = await connectToDatabase();
		const socialMediaAccounts = await mongodb
			.collection<SocialMediaAccount>(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS)
			.find({ userId, isActive: true })
			.toArray();

		// Create a map of platform -> hasOAuth
		const oauthStatus = {
			tiktok: socialMediaAccounts.some((acc) => acc.platform === "tiktok"),
			youtube: socialMediaAccounts.some((acc) => acc.platform === "youtube"),
			instagram: socialMediaAccounts.some(
				(acc) => acc.platform === "instagram"
			),
		};

		return NextResponse.json({
			success: true,
			oauthStatus,
		});
	} catch (error) {
		console.error("Failed to fetch social media status:", error);
		return NextResponse.json(
			{ error: "Failed to fetch social media status" },
			{ status: 500 }
		);
	}
}
