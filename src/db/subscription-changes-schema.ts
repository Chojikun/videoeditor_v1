import mongoose, { Document, Schema } from "mongoose";

/**
 * MongoDB Schema for Subscription Changes Log
 * Tracks all subscription plan changes for audit purposes
 */

export interface ISubscriptionChange extends Document {
  userId: string;
  oldPlan: string | null;
  newPlan: string | null;
  source: string;
  timestamp: Date;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionChangeSchema = new Schema<ISubscriptionChange>({
  userId: {
    type: String,
    required: true,
    index: true,
  },
  oldPlan: {
    type: String,
    default: null,
  },
  newPlan: {
    type: String,
    default: null,
  },
  source: {
    type: String,
    required: true,
    enum: [
      'clerk_user_updated',
      'subscription_created',
      'subscription_updated',
      'subscription_item_active',
      'subscription_item_canceled',
      'subscription_item_ended',
      'subscription_item_updated',
      'manual_update',
      'admin_update',
    ],
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now,
  },
  metadata: {
    type: Schema.Types.Mixed,
    default: {},
  },
}, {
  timestamps: true,
  collection: 'subscription_changes'
});

// Create indexes for better query performance
SubscriptionChangeSchema.index({ userId: 1, timestamp: -1 });
SubscriptionChangeSchema.index({ source: 1 });
SubscriptionChangeSchema.index({ timestamp: -1 });

// Ensure model is only created once
export const SubscriptionChange = 
  mongoose.models.SubscriptionChange || 
  mongoose.model<ISubscriptionChange>("SubscriptionChange", SubscriptionChangeSchema);

export default SubscriptionChange;