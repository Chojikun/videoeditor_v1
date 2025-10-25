import mongoose, { Document, Schema, Model } from "mongoose";

// TypeScript interface for Generated Image document
export interface IGeneratedImage extends Document {
  userId: string; // Clerk user ID
  prompt: string; // Original prompt used for generation
  
  // GCP Storage fields
  imageUrl?: string; // GCP public URL
  gcpFileName?: string; // GCP storage file path (e.g., "images/userId/timestamp-filename.jpg")
  gcpFolderPath?: string; // GCP folder path (e.g., "images/userId")
  originalFileName?: string; // Generated file name
  fileSize?: number; // File size in bytes
  contentType?: string; // MIME type (image/jpeg, image/png, etc.)
  
  // Image metadata
  width?: number; // Image width in pixels
  height?: number; // Image height in pixels
  
  // Generation metadata
  imageSize?: string; // Image size preset used (e.g., 'landscape_16_9', 'square_hd')
  numInferenceSteps?: number; // Number of inference steps used
  guidanceScale?: number; // Guidance scale used
  seed?: number; // Seed used for generation
  outputFormat?: string; // Output format (jpeg, png)
  requestId?: string; // fal.ai request ID for tracking
  
  // AI Generation flags
  hasNsfwConcepts?: boolean; // Whether NSFW content was detected
  inferenceTime?: number; // Time taken for inference in ms
  
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose schema for generated images
const generatedImageSchema = new Schema<IGeneratedImage>(
  {
    userId: {
      type: String,
      required: true,
      index: true, // Index for efficient queries by userId
    },
    prompt: {
      type: String,
      required: true,
    },
    
    // GCP Storage fields
    imageUrl: {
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
    
    // Image metadata
    width: {
      type: Number,
      default: null,
    },
    height: {
      type: Number,
      default: null,
    },
    
    // Generation metadata
    imageSize: {
      type: String,
      default: null,
    },
    numInferenceSteps: {
      type: Number,
      default: 28,
    },
    guidanceScale: {
      type: Number,
      default: 3.5,
    },
    seed: {
      type: Number,
      default: null,
    },
    outputFormat: {
      type: String,
      enum: ['jpeg', 'png'],
      default: 'jpeg',
    },
    requestId: {
      type: String,
      default: null,
    },
    
    // AI Generation flags
    hasNsfwConcepts: {
      type: Boolean,
      default: false,
    },
    inferenceTime: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
    collection: "generated_images", // Explicit collection name
  }
);

// Create index for efficient queries
generatedImageSchema.index({ userId: 1, createdAt: -1 });

// Export the model - use existing model if already compiled (for Next.js hot reload)
export const GeneratedImage: Model<IGeneratedImage> = 
  mongoose.models.GeneratedImage || mongoose.model<IGeneratedImage>("GeneratedImage", generatedImageSchema);

