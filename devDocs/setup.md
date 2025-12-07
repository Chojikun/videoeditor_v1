# Video Editor Setup Instructions

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```bash
# Database Connection (Required)
DATABASE_URL="your_neon_database_url_here"

# Clerk Authentication (Required)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="your_clerk_publishable_key_here"
CLERK_SECRET_KEY="your_clerk_secret_key_here"

# FAL.ai API Key (Optional - for video generation)
FAL_KEY="your_fal_api_key_here"

# App URL (Optional - for webhooks)
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## Getting Your Environment Variables

### 1. Database URL (Neon)
1. Go to [Neon Console](https://console.neon.tech)
2. Create a new project or select an existing one
3. Copy the connection string from the dashboard
4. It should look like: `postgresql://username:password@hostname/database?sslmode=require`

### 2. Clerk Authentication
1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Create a new project or select an existing one
3. Go to "API Keys" section
4. Copy the "Publishable key" and "Secret key"

### 3. FAL.ai API Key (Optional)
1. Go to [FAL.ai](https://fal.ai)
2. Sign up and get your API key
3. This is only needed if you want to use the video generation features

## Setup Steps

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create your `.env.local` file with the variables above

3. Run database migrations:
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Error Resolution

If you encounter JSON parsing errors:

1. **Check your DATABASE_URL**: Make sure it's correctly formatted and the database is accessible
2. **Verify Clerk keys**: Ensure both NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY are set
3. **Database connection**: The app will show a helpful error message if it can't connect to the database
4. **Clear cache**: Try deleting `.next` folder and restarting: `rm -rf .next && npm run dev`

## Common Issues

### "JSON.parse: unexpected character at line 1 column 1"
- This usually means the DATABASE_URL is missing or incorrect
- Check that your Neon database is running and accessible
- Verify the connection string format

### "Unauthorized" errors
- Check that your Clerk keys are correct
- Ensure NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY starts with `pk_`
- Ensure CLERK_SECRET_KEY starts with `sk_`

### Video generation not working
- FAL_KEY is optional, the app will work without it
- Video generation features will be disabled if FAL_KEY is not provided
