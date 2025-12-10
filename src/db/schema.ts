import mongoose, { Document, Schema, Model } from "mongoose";

// TypeScript interface for Video document
export interface IVideo extends Document {
	userId: string; // Clerk user ID
	listTitle: string; // Video list title
	listDescription?: string; // Video list description
	title: string; // Video title
	description?: string; // Video description
	position: number; // For ordering videos within a list

	// GCP Storage fields
	videoUrl?: string; // GCP public URL
	gcpFileName?: string; // GCP storage file path (e.g., "videos/userId/timestamp-filename.mp4")
	gcpFolderPath?: string; // GCP folder path (e.g., "videos/userId")
	originalFileName?: string; // Original uploaded file name
	fileSize?: number; // File size in bytes
	contentType?: string; // MIME type (video/mp4, video/webm, etc.)

	// Video metadata
	thumbnailUrl?: string; // Thumbnail image URL
	duration?: number; // Duration in seconds

	// AI Generation metadata
	aiGenerated?: boolean; // Whether this video was AI-generated
	generationType?:
		| "text-to-video"
		| "image-to-video"
		| "manual-upload"
		| "video-composition"; // Type of generation
	generationPrompt?: string; // Original prompt used for generation
	generationSettings?: {
		aspectRatio?: string;
		resolution?: string;
		duration?: string;
		generateAudio?: boolean;
		enhancePrompt?: boolean;
		negativePrompt?: string;
		// For video composition
		compositionType?: string;
		clipCount?: number;
		totalDuration?: number; // Original total duration before capping
		clips?: Array<{
			id: string;
			title: string;
			transition?: string;
			duration?: number;
		}>;
	};
	originalVideoUrl?: string; // Original fal.ai URL before GCP upload
	requestId?: string; // fal.ai request ID for tracking

	createdAt: Date;
	updatedAt: Date;
}

// Mongoose schema for videos
const videoSchema = new Schema<IVideo>(
	{
		userId: {
			type: String,
			required: true,
			index: true, // Index for efficient queries by userId
		},
		listTitle: {
			type: String,
			required: true,
		},
		listDescription: {
			type: String,
			default: null,
		},
		title: {
			type: String,
			required: true,
		},
		description: {
			type: String,
			default: null,
		},
		position: {
			type: Number,
			required: true,
			default: 0,
		},

		// GCP Storage fields
		videoUrl: {
			type: String,
			default: null,
		},
		gcpFileName: {
			type: String,
			default: null,
		},
		gcpFolderPath: {
			type: String,
			default: null,
		},
		originalFileName: {
			type: String,
			default: null,
		},
		fileSize: {
			type: Number,
			default: null,
		},
		contentType: {
			type: String,
			default: null,
		},

		// Video metadata
		thumbnailUrl: {
			type: String,
			default: null,
		},
		duration: {
			type: Number,
			default: null,
		},

		// AI Generation metadata
		aiGenerated: {
			type: Boolean,
			default: false,
		},
		generationType: {
			type: String,
			enum: [
				"text-to-video",
				"image-to-video",
				"manual-upload",
				"video-composition",
			],
			default: "manual-upload",
		},
		generationPrompt: {
			type: String,
			default: null,
		},
		generationSettings: {
			type: {
				aspectRatio: { type: String },
				resolution: { type: String },
				duration: { type: String },
				generateAudio: { type: Boolean },
				enhancePrompt: { type: Boolean },
				negativePrompt: { type: String },
				// For video composition
				compositionType: { type: String },
				clipCount: { type: Number },
				totalDuration: { type: Number }, // Original total duration before capping
				clips: [
					{
						id: { type: String },
						title: { type: String },
						transition: { type: String },
						duration: { type: Number },
					},
				],
			},
			default: null,
		},
		originalVideoUrl: {
			type: String,
			default: null,
		},
		requestId: {
			type: String,
			default: null,
		},
	},
	{
		timestamps: true, // Automatically manages createdAt and updatedAt
		collection: "videos", // Explicit collection name
	}
);

// Create compound index for efficient list queries
videoSchema.index({ userId: 1, listTitle: 1 });
videoSchema.index({ userId: 1, position: 1 });

// Export the model - use existing model if already compiled (for Next.js hot reload)
export const Video: Model<IVideo> =
	mongoose.models.Video || mongoose.model<IVideo>("Video", videoSchema);

// For backward compatibility with existing code patterns
export const videosTable = Video;
