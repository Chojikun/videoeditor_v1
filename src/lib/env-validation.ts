/**
 * Environment variable validation utility for video generation services
 */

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

  // Check for database connection
  if (!process.env.DATABASE_URL) {
    errors.push("DATABASE_URL is missing. Please add your database connection string.");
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
