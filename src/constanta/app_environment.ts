export const APP_ENV = {
	NAME: process.env.NEXT_PUBLIC_APP_NAME || "Seamless Video",

	// Clerk Keys
	CLERK_PUBLIC_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "",
	CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY || "",
	CLERK_WEBHOOK_SECRET: process.env.CLERK_WEBHOOK_SECRET || "",

	// Gemini API Key
	GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",

	// Replicate API Token
	REPLICATE_API_TOKEN: process.env.REPLICATE_API_TOKEN || "",

	// Cloudinary Credentials
	CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
	CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
	CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",

	// FAL API Key
	FAL_KEY: process.env.FAL_KEY || "",

	// OpenAI API Key
	OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",

	//GCP
	GOOGLE_API_KEY: process.env.GOOGLE_API_KEY || "",
	GOOGLE_CLOUD_PROJECT_ID: process.env.GOOGLE_CLOUD_PROJECT_ID || "",
	GOOGLE_CLOUD_REGION: process.env.GOOGLE_CLOUD_REGION || "",
	GOOGLE_APPLICATION_CREDENTIALS:
		process.env.GOOGLE_APPLICATION_CREDENTIALS || "",
	GOOGLE_CLOUD_BUCKET: process.env.GOOGLE_CLOUD_BUCKET || "",
	GOOGLE_CLIENT_EMAIL: process.env.GOOGLE_CLIENT_EMAIL || "",
	GOOGLE_PRIVATE_KEY: process.env.GOOGLE_PRIVATE_KEY || "",

	//Mux
	MUX_TOKEN_ID: process.env.MUX_TOKEN_ID || "",
	MUX_TOKEN_SECRET: process.env.MUX_TOKEN_SECRET || "",

	ASSEMBLY_API_KEY: process.env.ASSEMBLY_API_KEY || "",

	MONGODB_KEY: process.env.MONGODB_KEY || "",

	PAYPAL_CLIENT_ID: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "",

	DATABSE_URL: process.env.DATABASE_URL || "",
};
