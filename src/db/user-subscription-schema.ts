import mongoose, { Document, Schema, Model } from "mongoose";

/**
 * User Subscription Interface with Instance Methods
 * 
 * Tracks user subscription details and credit usage in MongoDB
 */
export interface IUserSubscription extends Document {
  userId: string; // Clerk user ID
  
  // Subscription details
  subscriptionPlan: 'free_user_plan' | 'basic_plan' | 'growth_plan' | 'pro_plan';
  subscriptionStatus: 'active' | 'inactive' | 'cancelled' | 'expired';
  subscriptionStartDate: Date;
  subscriptionEndDate?: Date; // For tracking subscription expiry
  billingCycle: 'monthly' | 'yearly';
  
  // Credit management
  totalCredits: number; // Total credits allocated for current period
  usedCredits: number; // Credits consumed
  remainingCredits: number; // Credits remaining (calculated field)
  creditResetDate: Date; // When credits will reset (usually monthly)
  lastCreditReset: Date; // Last time credits were reset
  
  // Usage tracking
  monthlyUsage: {
    month: string; // Format: "2024-11"
    creditsUsed: number;
    featuresUsed: string[]; // Track which features were used
  }[];
  
  // Billing information
  stripeCustomerId?: string; // For future Stripe integration
  lastPaymentDate?: Date;
  nextBillingDate?: Date;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  
  // Instance methods
  hasCredits(requiredCredits?: number): boolean;
  canUseFeature(feature: string): boolean;
  getCreditAllocation(): number;
}

/**
 * Monthly credit usage tracking
 */
export interface MonthlyUsage {
  month: string;
  creditsUsed: number;
  featuresUsed: string[];
}

/**
 * Mongoose schema for user subscriptions
 */
const userSubscriptionSchema = new Schema<IUserSubscription>(
  {
    userId: {
      type: String,
      required: true,
      unique: true, // One subscription record per user
      index: true,
    },
    
    // Subscription details
    subscriptionPlan: {
      type: String,
      enum: ['free_user_plan', 'basic_plan', 'growth_plan', 'pro_plan'],
      default: 'free_user_plan',
      required: true,
    },
    subscriptionStatus: {
      type: String,
      enum: ['active', 'inactive', 'cancelled', 'expired'],
      default: 'active',
      required: true,
    },
    subscriptionStartDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    subscriptionEndDate: {
      type: Date,
      default: null,
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'yearly'],
      default: 'monthly',
    },
    
    // Credit management
    totalCredits: {
      type: Number,
      required: true,
      default: 20, // Default for free plan
      min: 0,
    },
    usedCredits: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    remainingCredits: {
      type: Number,
      required: true,
      default: 20, // Default for free plan
      min: 0,
    },
    creditResetDate: {
      type: Date,
      required: true,
      default: function() {
        // Set to next month from now
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        nextMonth.setDate(1);
        nextMonth.setHours(0, 0, 0, 0);
        return nextMonth;
      },
    },
    lastCreditReset: {
      type: Date,
      default: Date.now,
    },
    
    // Usage tracking
    monthlyUsage: [{
      month: {
        type: String,
        required: true,
      },
      creditsUsed: {
        type: Number,
        required: true,
        default: 0,
      },
      featuresUsed: [{
        type: String,
      }],
    }],
    
    // Billing information
    stripeCustomerId: {
      type: String,
      default: null,
    },
    lastPaymentDate: {
      type: Date,
      default: null,
    },
    nextBillingDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
    collection: "user_subscriptions",
  }
);

// Indexes for efficient queries
userSubscriptionSchema.index({ userId: 1 });
userSubscriptionSchema.index({ subscriptionPlan: 1 });
userSubscriptionSchema.index({ subscriptionStatus: 1 });
userSubscriptionSchema.index({ creditResetDate: 1 }); // For credit reset jobs

// Pre-save middleware to calculate remaining credits
userSubscriptionSchema.pre('save', function(next) {
  this.remainingCredits = Math.max(0, this.totalCredits - this.usedCredits);
  next();
});

// Static methods
userSubscriptionSchema.statics.findByUserId = function(userId: string) {
  return this.findOne({ userId });
};

userSubscriptionSchema.statics.findActiveSubscriptions = function() {
  return this.find({ subscriptionStatus: 'active' });
};

userSubscriptionSchema.statics.findExpiredCredits = function() {
  return this.find({ 
    creditResetDate: { $lte: new Date() },
    subscriptionStatus: 'active'
  });
};

// Instance methods
userSubscriptionSchema.methods.hasCredits = function(requiredCredits: number = 1): boolean {
  return this.remainingCredits >= requiredCredits;
};

userSubscriptionSchema.methods.canUseFeature = function(feature: string): boolean {
  // Basic feature access based on plan
  const planFeatures: Record<SubscriptionPlan, string[]> = {
    'free_user_plan': ['ai_storytelling', 'ai_text_to_image', 'ai_video_gen'],
    'basic_plan': ['ai_storytelling', 'ai_text_to_image', 'ai_video_gen', 'ai_image_to_video'],
    'growth_plan': ['ai_storytelling', 'ai_text_to_image', 'ai_video_gen', 'ai_image_to_video', 'upload_video', 'upload_images'],
    'pro_plan': ['ai_storytelling', 'ai_text_to_image', 'ai_video_gen', 'ai_image_to_video', 'upload_video', 'upload_images', 'social_media_uploader', 'schedule_upload']
  };
  
  const plan = this.subscriptionPlan as SubscriptionPlan;
  return planFeatures[plan]?.includes(feature) || false;
};

userSubscriptionSchema.methods.getCreditAllocation = function(): number {
  const creditLimits: Record<SubscriptionPlan, number> = {
    'free_user_plan': 20,
    'basic_plan': 400,
    'growth_plan': 800,
    'pro_plan': 1000,
  };
  
  const plan = this.subscriptionPlan as SubscriptionPlan;
  return creditLimits[plan] || 20;
};

// Export the model
export const UserSubscription: Model<IUserSubscription> = 
  mongoose.models.UserSubscription || mongoose.model<IUserSubscription>("UserSubscription", userSubscriptionSchema);

// Helper types for TypeScript
export type SubscriptionPlan = 'free_user_plan' | 'basic_plan' | 'growth_plan' | 'pro_plan';
export type SubscriptionStatus = 'active' | 'inactive' | 'cancelled' | 'expired';
export type BillingCycle = 'monthly' | 'yearly';

// Export for backward compatibility
export const userSubscriptionTable = UserSubscription;