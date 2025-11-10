import mongoose, { Document, Schema, Model } from "mongoose";

/**
 * Credit System Schema for MongoDB
 * 
 * Tracks user credits based on Clerk subscription plans:
 * - Free Plan: 20 credits/month
 * - Basic Plan: 400 credits/month
 * - Growth Plan: 800 credits/month
 * - Pro Plan: 1000 credits/month
 * 
 * Credits are reset monthly based on subscription renewal
 * Users can purchase additional credits beyond their plan allocation
 */

// TypeScript interface for Credit document
export interface ICredit extends Document {
  userEmail: string; // Clerk user email
  userId?: string; // Optional Clerk user ID for better indexing
  
  // Current credit balance
  credits: number;
  
  // Plan-based credits (monthly allocation from subscription)
  planCredits: number;
  planType: 'free_user_plan' | 'basic_plan' | 'growth_plan' | 'pro_plan';
  
  // Purchased credits (one-time purchases, never reset)
  purchasedCredits: number;
  
  // Credit usage tracking
  creditsUsed: number; // Total credits used in current period
  totalCreditsUsed: number; // Lifetime credits used
  
  // Billing tracking
  lastResetDate: Date; // Last monthly reset date
  nextResetDate: Date; // Next scheduled reset date
  
  // Purchase history tracking
  totalPurchaseAmount: number; // Total amount spent on credit purchases
  lastPurchaseDate?: Date; // Last credit purchase date
  lastPurchaseAmount?: number; // Last purchase amount in dollars
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose schema for credits
const creditSchema = new Schema<ICredit>(
  {
    userEmail: {
      type: String,
      required: true,
      index: true,
      lowercase: true,
      trim: true,
    },
    userId: {
      type: String,
      index: true,
      sparse: true, // Allow null values but index non-null
    },
    credits: {
      type: Number,
      required: true,
      default: 20, // Default free plan credits
      min: [0, 'Credits cannot be negative'],
    },
    planCredits: {
      type: Number,
      required: true,
      default: 20,
      min: [0, 'Plan credits cannot be negative'],
    },
    planType: {
      type: String,
      required: true,
      enum: ['free_user_plan', 'basic_plan', 'growth_plan', 'pro_plan'],
      default: 'free_user_plan',
    },
    purchasedCredits: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Purchased credits cannot be negative'],
    },
    creditsUsed: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Credits used cannot be negative'],
    },
    totalCreditsUsed: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Total credits used cannot be negative'],
    },
    lastResetDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    nextResetDate: {
      type: Date,
      required: true,
      default: function() {
        // Default to 30 days from now
        const date = new Date();
        date.setDate(date.getDate() + 30);
        return date;
      },
    },
    totalPurchaseAmount: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Total purchase amount cannot be negative'],
    },
    lastPurchaseDate: {
      type: Date,
      default: null,
    },
    lastPurchaseAmount: {
      type: Number,
      default: null,
      min: [0, 'Purchase amount cannot be negative'],
    },
  },
  {
    timestamps: true,
    collection: 'credits',
  }
);

// Compound indexes for efficient queries
creditSchema.index({ userEmail: 1, createdAt: -1 });
creditSchema.index({ userId: 1 }, { sparse: true });
creditSchema.index({ nextResetDate: 1 }); // For scheduled reset jobs

// Virtual field for available credits (plan + purchased)
creditSchema.virtual('totalAvailableCredits').get(function() {
  return this.planCredits + this.purchasedCredits;
});

// Instance method: Check if user has enough credits
creditSchema.methods.hasEnoughCredits = function(requiredCredits: number): boolean {
  return this.credits >= requiredCredits;
};

// Instance method: Deduct credits
creditSchema.methods.deductCredits = async function(amount: number): Promise<void> {
  if (amount <= 0) {
    throw new Error('Deduction amount must be positive');
  }
  
  if (this.credits < amount) {
    throw new Error(`Insufficient credits. Required: ${amount}, Available: ${this.credits}`);
  }
  
  this.credits -= amount;
  this.creditsUsed += amount;
  this.totalCreditsUsed += amount;
  
  await this.save();
};

// Instance method: Add purchased credits
creditSchema.methods.addPurchasedCredits = async function(
  amount: number,
  purchaseAmount: number
): Promise<void> {
  if (amount <= 0) {
    throw new Error('Credit amount must be positive');
  }
  
  this.purchasedCredits += amount;
  this.credits += amount;
  this.totalPurchaseAmount += purchaseAmount;
  this.lastPurchaseDate = new Date();
  this.lastPurchaseAmount = purchaseAmount;
  
  await this.save();
};

// Instance method: Reset monthly plan credits
creditSchema.methods.resetMonthlyCredits = async function(): Promise<void> {
  // Reset plan credits based on current plan
  this.credits = this.planCredits + this.purchasedCredits;
  this.creditsUsed = 0;
  this.lastResetDate = new Date();
  
  // Set next reset date to 30 days from now
  const nextReset = new Date();
  nextReset.setDate(nextReset.getDate() + 30);
  this.nextResetDate = nextReset;
  
  await this.save();
};

// Instance method: Update plan credits based on subscription change
creditSchema.methods.updatePlanCredits = async function(
  newPlanType: 'free_user_plan' | 'basic_plan' | 'growth_plan' | 'pro_plan'
): Promise<void> {
  // Credit allocation based on plan
  const planCreditMap = {
    'free_user_plan': 20,
    'basic_plan': 400,
    'growth_plan': 800,
    'pro_plan': 1000,
  };
  
  const oldPlanCredits = this.planCredits;
  const newPlanCredits = planCreditMap[newPlanType];
  
  // Update plan type
  this.planType = newPlanType;
  this.planCredits = newPlanCredits;
  
  // When upgrading, ADD the full new plan credits to existing balance
  // Example: Free (20) with 15 remaining → Basic (400) = 15 + 400 = 415 total
  // Example: Free (20) with 20 remaining → Basic (400) = 20 + 400 = 420 total
  if (newPlanCredits > oldPlanCredits) {
    // Upgrade: Add the full new plan credits to current balance
    this.credits += newPlanCredits;
    
    console.log(`✨ Plan upgraded from ${oldPlanCredits} to ${newPlanCredits} credits. Added ${newPlanCredits} credits to existing balance.`);
  } else if (newPlanCredits < oldPlanCredits) {
    // Downgrade: Keep existing credits but update plan credits for next reset
    // Don't remove credits immediately - let them use what they have
    console.log(`⚠️ Plan downgraded from ${oldPlanCredits} to ${newPlanCredits} credits. Existing credits preserved until next reset.`);
  }
  
  await this.save();
};

// Static method: Initialize credits for new user
creditSchema.statics.initializeUserCredits = async function(
  userEmail: string,
  userId: string,
  planType: 'free_user_plan' | 'basic_plan' | 'growth_plan' | 'pro_plan' = 'free_user_plan'
): Promise<ICredit> {
  // Check if credits already exist
  const existingCredits = await this.findOne({ userEmail });
  if (existingCredits) {
    return existingCredits;
  }
  
  // Credit allocation based on plan
  const planCreditMap = {
    'free_user_plan': 20,
    'basic_plan': 400,
    'growth_plan': 800,
    'pro_plan': 1000,
  };
  
  const planCredits = planCreditMap[planType];
  
  // Create new credit record
  const newCredits = await this.create({
    userEmail,
    userId,
    credits: planCredits,
    planCredits,
    planType,
    purchasedCredits: 0,
    creditsUsed: 0,
    totalCreditsUsed: 0,
    lastResetDate: new Date(),
    nextResetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    totalPurchaseAmount: 0,
  });
  
  return newCredits;
};

// Static method: Process monthly credit reset for all users
creditSchema.statics.processMonthlyResets = async function(): Promise<number> {
  const now = new Date();
  
  // Find all users whose next reset date has passed
  const usersToReset = await this.find({
    nextResetDate: { $lte: now }
  });
  
  let resetCount = 0;
  
  for (const user of usersToReset) {
    await user.resetMonthlyCredits();
    resetCount++;
  }
  
  return resetCount;
};

// Export the model (handle Next.js hot reload)
export const Credit: Model<ICredit> = 
  mongoose.models.Credit || mongoose.model<ICredit>("Credit", creditSchema);

// For backward compatibility
export const creditsTable = Credit;

