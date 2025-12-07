import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { Video } from "@/db/schema";

export async function GET() {
	try {
		const { userId } = await auth();

		if (!userId) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		// Connect to database
		await db();

		// Fetch all unique video lists for the user (group by listTitle)
		const allVideos = await Video.find({ userId })
			.sort({ listTitle: 1, createdAt: -1 })
			.lean()
			.exec();

		console.log("All Videos Fetched:", allVideos);
		// Group videos by listTitle to get unique lists with metadata
		const videoListsMap = new Map<
			string,
			{
				id: string;
				listTitle: string;
				listDescription: string | null;
				videoCount: number;
				createdAt: Date;
			}
		>();

		allVideos.forEach((video) => {
			if (!videoListsMap.has(video.listTitle)) {
				videoListsMap.set(video.listTitle, {
					id: video._id.toString(),
					listTitle: video.listTitle,
					listDescription: video.listDescription || null,
					videoCount: 1,
					createdAt: video.createdAt,
				});
			} else {
				const existing = videoListsMap.get(video.listTitle)!;
				existing.videoCount += 1;
			}
		});

		const videoLists = Array.from(videoListsMap.values());

		return NextResponse.json({
			success: true,
			videoLists,
		});
	} catch (error) {
		console.error("Failed to fetch video lists:", error);
		return NextResponse.json(
			{ error: "Failed to fetch video lists" },
			{ status: 500 }
		);
	}
}
