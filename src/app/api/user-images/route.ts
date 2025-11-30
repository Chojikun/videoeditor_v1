import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { Image } from "@/db/image-schema";

export async function GET() {
	try {
		const { userId } = await auth();

		if (!userId) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		// Connect to database
		await db();

		// Fetch all user images using Mongoose
		const images = await Image.find({ userId })
			.sort({ createdAt: -1 }) // Sort by createdAt descending
			.lean() // Convert to plain JavaScript objects for better performance
			.exec();

		// Convert ObjectIds to strings for JSON serialization
		const serializedImages = images.map((image) => ({
			...image,
			_id: image._id.toString(),
		}));

		return NextResponse.json({
			success: true,
			images: serializedImages,
		});
	} catch (error) {
		console.error("Failed to fetch images:", error);
		return NextResponse.json(
			{ error: "Failed to fetch images" },
			{ status: 500 }
		);
	}
}
