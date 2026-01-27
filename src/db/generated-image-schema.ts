import mongoose, { Document, Schema, Model } from "mongoose";

/**
 * MongoDB Schema for Generated Images
 * Stores metadata for AI-generated images from text-to-image generation
 */

export interface IGeneratedImage extends Document {
	userId: string;
	prompt: string;
	imageUrl: string;
	gcpFileName?: string;
	gcpFolderPath?: string;
	originalFileName: string;
	fileSize: number;
	contentType: string;
	width: number;
	height: number;
	imageSize?: string;
	numInferenceSteps?: number;
	guidanceScale?: number;
	seed?: number;
	outputFormat?: string;
	requestId?: string;
	hasNsfwConcepts?: boolean;
	inferenceTime?: number;
	createdAt: Date;
	updatedAt: Date;
	getPublicUrl(): string;
	getFileSizeInMB(): number;
	getDimensions(): string;
}

export interface IGeneratedImageModel extends Model<IGeneratedImage> {
	findByUserId(userId: string, limit?: number): Promise<any[]>;
	findByPrompt(prompt: string, userId?: string): Promise<any[]>;
	getStorageStats(userId: string): Promise<any[]>;
}

const GeneratedImageSchema = new Schema<IGeneratedImage>(
	{
		userId: {
			type: String,
			required: true,
			index: true,
		},
		prompt: {
			type: String,
			required: true,
			maxlength: 1000,
		},
		imageUrl: {
			type: String,
			required: true,
		},
		gcpFileName: {
			type: String,
			sparse: true,
		},
		gcpFolderPath: {
			type: String,
			sparse: true,
		},
		originalFileName: {
			type: String,
			required: true,
		},
		fileSize: {
			type: Number,
			required: true,
			min: 0,
		},
		contentType: {
			type: String,
			required: true,
			default: "image/jpeg",
		},
		width: {
			type: Number,
			required: true,
			min: 1,
		},
		height: {
			type: Number,
			required: true,
			min: 1,
		},
		imageSize: {
			type: String,
			enum: [
				"square_hd",
				"square",
				"portrait_4_3",
				"portrait_16_9",
				"landscape_4_3",
				"landscape_16_9",
			],
			default: "square_hd",
		},
		numInferenceSteps: {
			type: Number,
			min: 1,
			max: 50,
			default: 28,
		},
		guidanceScale: {
			type: Number,
			min: 1,
			max: 20,
			default: 3.5,
		},
		seed: {
			type: Number,
			min: 0,
		},
		outputFormat: {
			type: String,
			enum: ["webp", "jpeg", "png"],
			default: "jpeg",
		},
		requestId: {
			type: String,
			sparse: true,
		},
		hasNsfwConcepts: {
			type: Boolean,
			default: false,
		},
		inferenceTime: {
			type: Number,
			min: 0,
		},
	},
	{
		timestamps: true,
		collection: "generated_images",
	},
);

// Create indexes for better query performance
GeneratedImageSchema.index({ userId: 1, createdAt: -1 });
GeneratedImageSchema.index({ prompt: "text" });
GeneratedImageSchema.index({ hasNsfwConcepts: 1 });
GeneratedImageSchema.index({ imageSize: 1 });

// Instance methods
GeneratedImageSchema.methods.getPublicUrl = function (): string {
	return this.imageUrl;
};

GeneratedImageSchema.methods.getFileSizeInMB = function (): number {
	return Math.round((this.fileSize / 1024 / 1024) * 100) / 100;
};

GeneratedImageSchema.methods.getDimensions = function (): string {
	return `${this.width}x${this.height}`;
};

// Static methods
GeneratedImageSchema.statics.findByUserId = function (
	userId: string,
	limit = 50,
) {
	return this.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean();
};

GeneratedImageSchema.statics.findByPrompt = function (
	prompt: string,
	userId?: string,
) {
	const query: any = { $text: { $search: prompt } };
	if (userId) {
		query.userId = userId;
	}

	return this.find(query)
		.sort({ score: { $meta: "textScore" }, createdAt: -1 })
		.lean();
};

GeneratedImageSchema.statics.getStorageStats = function (userId: string) {
	return this.aggregate([
		{ $match: { userId } },
		{
			$group: {
				_id: null,
				totalImages: { $sum: 1 },
				totalSize: { $sum: "$fileSize" },
				averageSize: { $avg: "$fileSize" },
				formats: { $addToSet: "$outputFormat" },
				sizes: { $addToSet: "$imageSize" },
			},
		},
	]);
};

// Ensure model is only created once
export const GeneratedImage: IGeneratedImageModel =
	(mongoose.models.GeneratedImage as IGeneratedImageModel) ||
	mongoose.model<IGeneratedImage, IGeneratedImageModel>(
		"GeneratedImage",
		GeneratedImageSchema,
	);

export default GeneratedImage;
