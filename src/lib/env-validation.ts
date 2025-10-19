/**
 * Environment variable validation utility for video generation services
 */

import { z } from "zod";

// GCP Environment Schema
export const gcpEnvSchema = z.object({
  GOOGLE_CLOUD_PROJECT_ID: z.string().min(1, "Google Cloud Project ID is required"),
  GOOGLE_CLOUD_BUCKET: z.string().min(1, "Google Cloud Bucket name is required"),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().min(1, "Google Cloud service account credentials path is required"),
});

// Complete Environment Schema
export const envSchema = z.object({
  // Existing environment variables
  FAL_KEY: z.string().min(1, "FAL_KEY environment variable is required"),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1, "Clerk publishable key is required"),
  CLERK_SECRET_KEY: z.string().min(1, "Clerk secret key is required"),
  MONGODB_KEY: z.string().min(1, "MongoDB connection string is required"),
  
  // GCP environment variables
  GOOGLE_CLOUD_PROJECT_ID: z.string().min(1, "Google Cloud Project ID is required"),
  GOOGLE_CLOUD_BUCKET: z.string().min(1, "Google Cloud Bucket name is required"),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().min(1, "Google Cloud service account credentials path is required"),
});

export function validateGCPEnv() {
  try {
    return gcpEnvSchema.parse(process.env);
  } catch (error) {
    console.error("GCP environment validation failed:", error);
    throw new Error("Invalid GCP configuration");
  }
}

export function validateEnvironmentVariables() {
  const errors: string[] = [];

  // Check for fal.ai API key
  if (!process.env.FAL_KEY) {
    errors.push("FAL_KEY environment variable is missing. Please add your fal.ai API key to your environment variables.");
  }

  // Check for Clerk authentication keys
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    errors.push("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is missing. Please add your Clerk publishable key.");
  }

  if (!process.env.CLERK_SECRET_KEY) {
    errors.push("CLERK_SECRET_KEY is missing. Please add your Clerk secret key.");
  }

  // Check for MongoDB connection
  if (!process.env.MONGODB_KEY) {
    errors.push("MONGODB_KEY is missing. Please add your MongoDB connection string.");
  }

  // Check for GCP configuration
  if (!process.env.GOOGLE_CLOUD_PROJECT_ID) {
    errors.push("GOOGLE_CLOUD_PROJECT_ID is missing. Please add your Google Cloud Project ID.");
  }

  if (!process.env.GOOGLE_CLOUD_BUCKET) {
    errors.push("GOOGLE_CLOUD_BUCKET is missing. Please add your Google Cloud Storage bucket name.");
  }

  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    errors.push("GOOGLE_APPLICATION_CREDENTIALS is missing. Please add the path to your Google Cloud service account JSON file.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    missingVariables: errors.length
  };
}

export function getFalApiKeyStatus() {
  const key = process.env.FAL_KEY;
  
  if (!key) {
    return {
      status: 'missing',
      message: 'FAL_KEY environment variable is not set'
    };
  }

  if (key.length < 10) {
    return {
      status: 'invalid',
      message: 'FAL_KEY appears to be invalid (too short)'
    };
  }

  return {
    status: 'valid',
    message: 'FAL_KEY is configured'
  };
}

export function logEnvironmentStatus() {
  const validation = validateEnvironmentVariables();
  const falStatus = getFalApiKeyStatus();

  console.log("🔧 Environment Variable Status:");
  console.log(`FAL API Key: ${falStatus.status} - ${falStatus.message}`);
  
  if (!validation.isValid) {
    console.error("❌ Missing environment variables:");
    validation.errors.forEach(error => console.error(`  - ${error}`));
    return false;
  }

  console.log("✅ All required environment variables are configured");
  return true;
}

/**
 * Throws an error if required environment variables are missing
 */
export function requireEnvironmentVariables() {
  const validation = validateEnvironmentVariables();
  
  if (!validation.isValid) {
    throw new Error(`Missing required environment variables:\n${validation.errors.join('\n')}`);
  }
}
