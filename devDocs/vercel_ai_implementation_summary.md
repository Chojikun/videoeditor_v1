# Vercel AI SDK Storytelling Rule - Implementation Summary

## Overview
A comprehensive cursor rule has been created for implementing AI storytelling features using the Vercel AI SDK with OpenAI in the video editor project.

## What Was Created

### 1. Main Rule File
**Location**: `.cursor/rules/vercel-ai-storytelling.mdc`

This comprehensive rule includes:
- Installation and setup instructions
- TypeScript type definitions for storytelling
- Zod validation schemas
- Complete server action implementations
- Client component examples
- Integration patterns with existing video generation
- Best practices and security guidelines
- Error handling patterns
- Cost management strategies
- Performance optimization tips

### 2. Quick Start Guide
**Location**: `VERCEL_AI_STORYTELLING_QUICK_START.md`

A condensed reference guide with:
- Quick installation steps
- Basic examples ready to copy-paste
- Common use cases
- Best practices checklist
- Error handling examples
- Testing guidelines
- Security checklist

### 3. Updated Main Rules
**Location**: `.cursorrules`

The main cursor rules file now includes a reference to the new Vercel AI SDK rule in the "AI Storytelling Rules" section.

## Key Features Covered

### 1. Story Generation from Ideas
```typescript
// Generate complete video stories with scenes
const story = await generateVideoStory(idea, numberOfScenes);

// Returns:
{
  title: "The Journey Begins",
  logline: "A hero's quest...",
  synopsis: "...",
  scenes: [
    {
      sceneNumber: 1,
      title: "Opening Scene",
      description: "...",
      prompt: "Detailed visual prompt for AI video generation",
      duration: 8,
      cameraMovement: "Slow pan",
      mood: "Mysterious"
    },
    // ... more scenes
  ]
}
```

### 2. Scene Enhancement
```typescript
// Enhance basic scene descriptions into detailed video prompts
const enhanced = await enhanceScenePrompt({
  sceneDescription: "A spaceship lands on Mars",
  targetStyle: 'cinematic',
  includeCamera: true,
  includeLighting: true,
});
```

### 3. Video Script Generation
```typescript
// Generate complete video scripts with narration
const script = await generateVideoScript({
  topic: "Climate Change Solutions",
  duration: 60,
  style: 'educational',
});
```

### 4. Story Idea Generation
```typescript
// Generate multiple story ideas from keywords
const ideas = await generateStoryIdeas(['space', 'adventure', 'discovery'], 5);
```

## Integration Patterns

### Pattern 1: Standalone Story Generation
User provides an idea → AI generates structured story → User reviews/edits

### Pattern 2: Story + Video Generation
User provides an idea → AI generates story → AI generates videos for each scene → Complete video story

### Pattern 3: Scene Enhancement
User writes basic scene → AI enhances with cinematic details → Use enhanced prompt for video generation

### Pattern 4: Interactive Refinement
Generate initial story → User selects favorite scenes → Generate variations → Create final video

## Code Examples

### Basic Story Generation Server Action
```typescript
// src/lib/actions/story-generation.ts
"use server"

import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { z } from 'zod';
import { auth } from "@clerk/nextjs/server"

export async function generateVideoStory(idea: string, numberOfScenes: number = 5) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { object } = await generateObject({
    model: openai('gpt-4o'),
    schema: z.object({
      story: z.object({
        title: z.string(),
        scenes: z.array(z.object({
          sceneNumber: z.number(),
          title: z.string(),
          prompt: z.string().describe("Visual prompt for video generation"),
          duration: z.number(),
        })).length(numberOfScenes),
      }),
    }),
    prompt: `Generate a compelling video story based on: "${idea}"`,
  });

  return { success: true, data: object.story };
}
```

### Client Component
```tsx
// src/components/forms/generate-story-form.tsx
"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { generateVideoStory } from "@/lib/actions/story-generation"

export function GenerateStoryForm() {
  const [isPending, startTransition] = useTransition();
  const [story, setStory] = useState(null);

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await generateVideoStory(
        formData.get("idea") as string,
        5
      );
      if (result.success) setStory(result.data);
    });
  }

  return (
    <form action={handleSubmit}>
      <Textarea name="idea" placeholder="Your story idea..." />
      <Button type="submit" disabled={isPending}>
        {isPending ? "Generating..." : "Generate Story"}
      </Button>
      {story && <StoryDisplay story={story} />}
    </form>
  );
}
```

## Technical Architecture

### Data Flow
```
User Input (Idea)
    ↓
Client Component (Form)
    ↓
Server Action (Authentication + Validation)
    ↓
Vercel AI SDK (generateObject)
    ↓
OpenAI API (GPT-4o)
    ↓
Structured Response (Zod Schema)
    ↓
Return to Client
    ↓
Display/Use for Video Generation
```

### Security Layers
1. **Server Actions**: All AI calls happen server-side
2. **Authentication**: Clerk auth checks on every request
3. **Validation**: Zod schemas validate all inputs
4. **Rate Limiting**: User-based generation limits
5. **Cost Tracking**: Token usage monitoring

## Integration with Existing Features

### Works With fal.ai Video Generation
```typescript
// Generate story with AI
const story = await generateVideoStory(idea);

// Use AI-generated prompts for video generation
for (const scene of story.scenes) {
  const video = await generateVideoFromPrompt({
    prompt: scene.prompt, // AI-generated detailed prompt
    aspectRatio: '16:9',
  });
}
```

### Works With GCP Upload
```typescript
// Generate story → Generate videos → Upload to GCP
const story = await generateVideoStory(idea);
const videos = await generateVideosForScenes(story.scenes);
await uploadVideosToGCP(videos);
```

### Works With MongoDB Storage
```typescript
// Save generated stories to database
await db.generatedStories.insertOne({
  userId,
  title: story.title,
  scenes: story.scenes,
  tokensUsed: tokenCount,
  createdAt: new Date(),
});
```

### Works With Clerk Billing
```typescript
// Check user plan before generation
const { planId } = await getUserPlan(userId);
if (planId === 'free' && userGenerationsToday >= 3) {
  throw new Error("Upgrade to generate more stories");
}
```

## Environment Setup

### Required Environment Variables
```env
# Add to .env.local
OPENAI_API_KEY=your_openai_api_key_here

# Already configured:
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
FAL_KEY=...
```

### Required Packages
```json
{
  "dependencies": {
    "ai": "^5.0.86",           // ✅ Already installed
    "@ai-sdk/openai": "^x.x.x" // Need to install
  }
}
```

### Installation Command
```bash
npm install @ai-sdk/openai
```

## Cost Considerations

### Token Usage Estimates (GPT-4o)
- **Short Story (5 scenes)**: ~2,000-3,000 tokens (~$0.03-0.05)
- **Medium Story (7 scenes)**: ~3,000-5,000 tokens (~$0.05-0.08)
- **Long Story (10 scenes)**: ~5,000-8,000 tokens (~$0.08-0.12)
- **Scene Enhancement**: ~500-1,000 tokens (~$0.01-0.02)

### Recommendations
- Use GPT-4o for creative storytelling (best quality)
- Use GPT-4o-mini for scene enhancements (faster, cheaper)
- Implement user-based rate limits
- Track token usage per user
- Set daily/monthly generation limits based on plan

## Best Practices

### ✅ Do This
- Always authenticate users before AI calls
- Always validate input with Zod
- Use descriptive schema descriptions for better results
- Implement rate limiting per user
- Track token usage and costs
- Handle errors gracefully with user-friendly messages
- Test with various prompts and edge cases

### ❌ Don't Do This
- Never expose OPENAI_API_KEY on client side
- Never skip authentication checks
- Never ignore rate limits
- Never generate without input validation
- Never store API keys in database
- Never bypass cost tracking

## Next Steps for Implementation

### Step 1: Install Dependencies
```bash
npm install @ai-sdk/openai
```

### Step 2: Set Up Environment
```bash
# Add to .env.local
OPENAI_API_KEY=your_key_here
```

### Step 3: Create Server Actions
Create file: `src/lib/actions/story-generation.ts`
Copy from: `.cursor/rules/vercel-ai-storytelling.mdc`

### Step 4: Create Validation Schemas
Create file: `src/lib/validations/story-generation.ts`
Copy from: `.cursor/rules/vercel-ai-storytelling.mdc`

### Step 5: Create Types
Create file: `src/types/story-generation.ts`
Copy from: `.cursor/rules/vercel-ai-storytelling.mdc`

### Step 6: Create Client Components
Create file: `src/components/forms/generate-story-form.tsx`
Copy from: `.cursor/rules/vercel-ai-storytelling.mdc`

### Step 7: Add to Existing Pages
```tsx
import { GenerateStoryForm } from "@/components/forms/generate-story-form"

// Add to your video creation page
<GenerateStoryForm />
```

### Step 8: Test
- Test authentication
- Test input validation
- Test error handling
- Test rate limiting
- Test with various prompts
- Monitor token usage

## Files Reference

### Main Rule
`.cursor/rules/vercel-ai-storytelling.mdc` - Complete implementation guide

### Quick Start
`VERCEL_AI_STORYTELLING_QUICK_START.md` - Quick reference guide

### Updated Rules
`.cursorrules` - Now includes AI Storytelling section

## Key Differences from Original Code Snippet

Your original example:
```typescript
const { object } = await generateObject({
  model: 'openai/gpt-4.1',
  schema: z.object({
    recipe: z.object({
      name: z.string(),
      ingredients: z.array(z.object({ name: z.string(), amount: z.string() })),
      steps: z.array(z.string()),
    }),
  }),
  prompt: 'Generate a lasagna recipe.',
});
```

Our implementation for storytelling:
```typescript
const { object } = await generateObject({
  model: openai('gpt-4o'), // Using provider directly
  schema: z.object({
    story: z.object({
      title: z.string().describe("Compelling title"),
      scenes: z.array(z.object({
        sceneNumber: z.number(),
        title: z.string(),
        description: z.string(),
        prompt: z.string().describe("Visual prompt for video generation"),
        duration: z.number(),
        cameraMovement: z.string(),
        mood: z.string(),
      })),
    }),
  }),
  prompt: `Generate a compelling video story based on: "${idea}"
  
  Requirements:
  - Create exactly ${numberOfScenes} scenes
  - Each scene should be 8 seconds long
  - Include detailed visual prompts optimized for AI video generation
  - Make it cinematic and engaging`,
});
```

### Key Improvements
1. **Better Structure**: Story schema matches video editor needs
2. **Rich Descriptions**: Schema descriptions guide AI output
3. **Project Integration**: Works with existing auth, validation, video generation
4. **Security**: Server-side only, authenticated, validated
5. **Error Handling**: Comprehensive error handling patterns
6. **Type Safety**: Full TypeScript types throughout
7. **UI Components**: Complete shadcn/ui integration

## Summary

This implementation provides:
- ✅ Complete AI storytelling feature using Vercel AI SDK
- ✅ Structured story generation from simple ideas
- ✅ Scene enhancement for better video prompts
- ✅ Script generation for narration
- ✅ Idea generation for inspiration
- ✅ Full integration with existing video editor features
- ✅ Security, authentication, and validation
- ✅ Cost tracking and rate limiting
- ✅ Ready-to-use examples and templates
- ✅ Comprehensive documentation

The rule follows all project patterns (Server Actions, Zod validation, Clerk auth, shadcn/ui) and provides a production-ready implementation for AI storytelling features.

