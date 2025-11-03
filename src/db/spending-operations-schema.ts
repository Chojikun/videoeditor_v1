import mongoose, { Document, Schema, Model } from "mongoose";

/**
 * Spending Operations Schema for MongoDB
 * 
 * Tracks every credit transaction and operation performed by users
 * Records both successful and failed operations for auditing
 */

// TypeScript interface for SpendingOperation document
export interface ISpendingOperation extends Document {
  userId: string; // Clerk user ID
  userEmail: string; // Clerk user email
  
  // Operation details
  operationType: 
    | 'storytelling'
    | 'text-to-image'
    | 'text-to-video'
    | 'image-to-video'
    | 'video-story-creation'
    | 'social-media'
    | 'upload-scheduler'
    | 'video-edit';
  
  operationPath: string; // URL path where operation was executed
  
  // Credit information
  creditsSpent: number;
  creditsBeforeOperation: number;
  creditsAfterOperation: number;
  
  // Operation status
  status: 'pending' | 'success' | 'failed' | 'refunded';
  errorMessage?: string; // If failed, why?
  
  // Resource tracking
  resourceId?: string; // ID of generated video/image
  resourceUrl?: string; // URL of generated resource
  resourceType?: 'video' | 'image' | 'story';
  
  // Additional metadata
  promptLength?: number; // For text-based operations
  numberOfPrompts?: number; // For bulk operations like video-story-creation
  duration?: number; // Operation duration in milliseconds
  
  // Billing metadata
  planType: 'free_user_plan' | 'basic_plan' | 'growth_plan' | 'pro_plan';
  
  // Timestamps
  startedAt: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose schema for spending operations
const spendingOperationSchema = new Schema<ISpendingOperation>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    userEmail: {
      type: String,
      required: true,
      index: true,
      lowercase: true,
      trim: true,
    },
    operationType: {
      type: String,
      required: true,
      enum: [
        'storytelling',
        'text-to-image',
        'text-to-video',
        'image-to-video',
        'video-story-creation',
        'social-media',
        'upload-scheduler',
        'video-edit'
      ],
      index: true,
    },
    operationPath: {
      type: String,
      required: true,
    },
    creditsSpent: {
      type: Number,
      required: true,
      min: [0, 'Credits spent cannot be negative'],
    },
    creditsBeforeOperation: {
      type: Number,
      required: true,
      min: [0, 'Credits before operation cannot be negative'],
    },
    creditsAfterOperation: {
      type: Number,
      required: true,
      min: [0, 'Credits after operation cannot be negative'],
    },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'success', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
    errorMessage: {
      type: String,
      default: null,
    },
    resourceId: {
      type: String,
      index: true,
      sparse: true,
    },
    resourceUrl: {
      type: String,
      default: null,
    },
    resourceType: {
      type: String,
      enum: ['video', 'image', 'story'],
      default: null,
    },
    promptLength: {
      type: Number,
      default: null,
    },
    numberOfPrompts: {
      type: Number,
      default: 1,
    },
    duration: {
      type: Number,
      default: null,
    },
    planType: {
      type: String,
      required: true,
      enum: ['free_user_plan', 'basic_plan', 'growth_plan', 'pro_plan'],
      index: true,
    },
    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'spending_operations',
  }
);

// Compound indexes for efficient queries
spendingOperationSchema.index({ userId: 1, createdAt: -1 });
spendingOperationSchema.index({ userEmail: 1, operationType: 1 });
spendingOperationSchema.index({ status: 1, startedAt: -1 });
spendingOperationSchema.index({ resourceId: 1 }, { sparse: true });

// Virtual field: operation was successful
spendingOperationSchema.virtual('isSuccessful').get(function() {
  return this.status === 'success';
});

// Instance method: Mark operation as successful
spendingOperationSchema.methods.markAsSuccessful = async function(
  resourceId?: string,
  resourceUrl?: string,
  resourceType?: 'video' | 'image' | 'story'
): Promise<void> {
  this.status = 'success';
  this.completedAt = new Date();
  
  if (resourceId) this.resourceId = resourceId;
  if (resourceUrl) this.resourceUrl = resourceUrl;
  if (resourceType) this.resourceType = resourceType;
  
  // Calculate duration
  if (this.startedAt) {
    this.duration = Date.now() - this.startedAt.getTime();
  }
  
  await this.save();
};

// Instance method: Mark operation as failed
spendingOperationSchema.methods.markAsFailed = async function(
  errorMessage: string
): Promise<void> {
  this.status = 'failed';
  this.errorMessage = errorMessage;
  this.completedAt = new Date();
  
  // Calculate duration
  if (this.startedAt) {
    this.duration = Date.now() - this.startedAt.getTime();
  }
  
  await this.save();
};

// Instance method: Refund credits
spendingOperationSchema.methods.refundCredits = async function(): Promise<void> {
  if (this.status !== 'success') {
    throw new Error('Can only refund successful operations');
  }
  
  this.status = 'refunded';
  await this.save();
};

// Static method: Get user spending statistics
spendingOperationSchema.statics.getUserSpendingStats = async function(
  userEmail: string,
  startDate?: Date,
  endDate?: Date
) {
  interface MatchQuery {
    userEmail: string;
    createdAt?: {
      $gte?: Date;
      $lte?: Date;
    };
  }
  
  const matchQuery: MatchQuery = { userEmail };
  
  if (startDate || endDate) {
    matchQuery.createdAt = {};
    if (startDate) matchQuery.createdAt.$gte = startDate;
    if (endDate) matchQuery.createdAt.$lte = endDate;
  }
  
  const stats = await this.aggregate([
    { $match: matchQuery },
    { $group: {
      _id: '$operationType',
      totalOperations: { $sum: 1 },
      totalCreditsSpent: { $sum: '$creditsSpent' },
      successfulOperations: {
        $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] }
      },
      failedOperations: {
        $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] }
      },
      averageDuration: { $avg: '$duration' },
    }},
    { $sort: { totalCreditsSpent: -1 } }
  ]);
  
  return stats;
};

// Static method: Get recent operations for user
spendingOperationSchema.statics.getRecentOperations = async function(
  userEmail: string,
  limit: number = 10
) {
  return await this.find({ userEmail })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

// Export the model (handle Next.js hot reload)
export const SpendingOperation: Model<ISpendingOperation> = 
  mongoose.models.SpendingOperation || 
  mongoose.model<ISpendingOperation>("SpendingOperation", spendingOperationSchema);

// For backward compatibility
export const spendingOperationsTable = SpendingOperation;

