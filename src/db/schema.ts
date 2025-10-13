import mongoose, { Document, Schema, Model } from "mongoose";

// TypeScript interface for Video document
export interface IVideo extends Document {
  userId: string; // Clerk user ID
  listTitle: string; // Video list title
  listDescription?: string; // Video list description
  title: string; // Video title
  thumbnailUrl?: string;
  videoUrl?: string;
  description?: string; // Video description
  position: number; // For ordering videos within a list
  duration?: number; // Duration in seconds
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
    thumbnailUrl: {
      type: String,
      default: null,
    },
    videoUrl: {
      type: String,
      default: null,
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
    duration: {
      type: Number,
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
