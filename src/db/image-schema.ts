import mongoose, { Document, Schema, Model } from "mongoose";

// TypeScript interface for Image document
export interface IImage extends Document {
  userId: string; // Clerk user ID
  originalFileName: string; // Original uploaded file name
  imageUrl: string; // GCP public URL
  gcpFileName: string; // GCP storage file path (e.g., "images/userId/timestamp-filename.jpg")
  gcpFolderPath: string; // GCP folder path (e.g., "images/userId")
  fileSize: number; // File size in bytes
  contentType: string; // MIME type (image/jpeg, image/png, etc.)
  
  // Metadata
  title?: string; // User-provided title
  description?: string; // User-provided description
  
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose schema for images
const imageSchema = new Schema<IImage>(
  {
    userId: {
      type: String,
      required: true,
      index: true, // Index for efficient queries by userId
    },
    originalFileName: {
      type: String,
      required: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    gcpFileName: {
      type: String,
      required: true,
      unique: true, // Ensure unique filenames in GCP
    },
    gcpFolderPath: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    contentType: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
    collection: "images", // Explicit collection name
  }
);

// Create compound index for efficient queries
imageSchema.index({ userId: 1, createdAt: -1 });

// Export the model - use existing model if already compiled (for Next.js hot reload)
export const Image: Model<IImage> = 
  mongoose.models.Image || mongoose.model<IImage>("Image", imageSchema);

