import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { Video } from "@/db/schema";
import { connectToDatabase } from "@/lib/mongodb";
import { COLLECTIONS, type SocialMediaAccount } from "@/db/social-media-schema";
import { getScheduledUploads } from "@/lib/actions/scheduled-uploads";

export async function GET() {
	try {
		const { userId } = await auth();

		if (!userId) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		// Connect to database
		await db();

		// Fetch all user videos
		const userVideos = await Video.find({ userId })
			.sort({ createdAt: -1 })
			.lean()
			.exec();

		// Fetch social media OAuth status
		const { db: mongodb } = await connectToDatabase();
		const socialMediaAccounts = await mongodb
			.collection<SocialMediaAccount>(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS)
			.find({ userId, isActive: true })
			.toArray();

		// Create a map of platform -> account info
		const connectedPlatforms = {
			tiktok: socialMediaAccounts.find((acc) => acc.platform === "tiktok"),
			youtube: socialMediaAccounts.find((acc) => acc.platform === "youtube"),
			instagram: socialMediaAccounts.find(
				(acc) => acc.platform === "instagram"
			),
		};

		// Fetch existing scheduled uploads
		const scheduledUploadsResult = await getScheduledUploads({
			status: "scheduled",
		});
		const scheduledUploads = scheduledUploadsResult.success
			? scheduledUploadsResult.data
			: [];

		// Convert ObjectIds to strings for JSON serialization
		const serializedVideos = userVideos.map((video) => ({
			...video,
			_id: video._id.toString(),
		}));

		return NextResponse.json({
			success: true,
			userVideos: serializedVideos,
			connectedPlatforms,
			scheduledUploads,
		});
	} catch (error) {
		console.error("Failed to fetch schedule upload data:", error);
		return NextResponse.json(
			{ error: "Failed to fetch schedule upload data" },
			{ status: 500 }
		);
	}
}
