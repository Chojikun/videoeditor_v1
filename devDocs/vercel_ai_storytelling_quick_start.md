# Vercel AI SDK - Storytelling Quick Start Guide

## Overview
This guide provides a quick reference for implementing AI storytelling features using the Vercel AI SDK with OpenAI in the video editor project.

## Installation

```bash
# Install required packages
npm install ai @ai-sdk/openai

# Already installed in this project ✅
```

## Environment Variables

Add to `.env.local`:
```env
OPENAI_API_KEY=your_openai_api_key_here
```

## Quick Example - Story Generation

### 1. Basic Story Generation from Idea

```typescript
// src/lib/actions/story-generation.ts
"use server"

import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { z } from 'zod';
import { auth } from "@clerk/nextjs/server"

export async function generateVideoStory(idea: string, numberOfScenes: number = 5) {
  // Authentication
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  // Generate structured story
  const { object } = await generateObject({
    model: openai('gpt-4o'), // or 'gpt-4o-mini' for faster/cheaper
    schema: z.object({
      story: z.object({
        title: z.string().describe("Compelling video title"),
        logline: z.string().describe("One-sentence summary"),
        synopsis: z.string().describe("2-3 paragraph story summary"),
        scenes: z.array(z.object({
          sceneNumber: z.number(),
          title: z.string(),
          description: z.string(),
          prompt: z.string().describe("Detailed visual prompt for video generation"),
          duration: z.number().describe("Scene duration in seconds"),
          cameraMovement: z.string(),
          mood: z.string(),
        })).length(numberOfScenes),
      }),
    }),
    prompt: `Generate a compelling video story based on this idea: "${idea}"

Requirements:
- Create exactly ${numberOfScenes} scenes
- Each scene should be 8 seconds long
- Include detailed visual prompts optimized for AI video generation
- Make it cinematic and engaging
- Focus on visual storytelling`,
  });

  return {
    success: true,
    data: object.story,
  };
}
```

### 2. Client Component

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
    const idea = formData.get("idea") as string;

    startTransition(async () => {
      const result = await generateVideoStory(idea, 5);
      if (result.success) {
        setStory(result.data);
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <Textarea
        name="idea"
        placeholder="Describe your story idea..."
        required
        disabled={isPending}
      />
      <Button type="submit" disabled={isPending}>
        {isPending ? "Generating..." : "Generate Story"}
      </Button>

      {story && (
        <div>
          <h2>{story.title}</h2>
          <p>{story.logline}</p>
          {story.scenes.map((scene) => (
            <div key={scene.sceneNumber}>
              <h3>Scene {scene.sceneNumber}: {scene.title}</h3>
              <p>{scene.description}</p>
              <pre>{scene.prompt}</pre>
            </div>
          ))}
        </div>
      )}
    </form>
  );
}
```

## Common Use Cases

### 1. Generate Story from Idea
```typescript
const result = await generateVideoStory("A young astronaut discovers life on Mars", 5);
```

### 2. Enhance Scene Prompt
```typescript
const { object } = await generateObject({
  model: openai('gpt-4o'),
  schema: z.object({
    enhancedPrompt: z.string(),
    visualElements: z.array(z.string()),
    mood: z.string(),
  }),
  prompt: `Enhance this scene for video generation: "${sceneDescription}"`,
});
```

### 3. Generate Video Script
```typescript
const { text } = await generateText({
  model: openai('gpt-4o'),
  prompt: `Write a 60-second video script about: "${topic}"`,
});
```

### 4. Generate Story Ideas
```typescript
const { object } = await generateObject({
  model: openai('gpt-4o'),
  schema: z.object({
    ideas: z.array(z.object({
      title: z.string(),
      concept: z.string(),
      hook: z.string(),
    })).length(5),
  }),
  prompt: `Generate 5 creative video story ideas about: ${keywords.join(', ')}`,
});
```

## Key Features

### ✅ generateObject - Structured Output
Use for: Stories, scenes, structured data
```typescript
const { object } = await generateObject({
  model: openai('gpt-4o'),
  schema: z.object({ /* your schema */ }),
  prompt: "Your prompt here",
});
```

### ✅ generateText - Long-form Content
Use for: Scripts, narration, long descriptions
```typescript
const { text } = await generateText({
  model: openai('gpt-4o'),
  prompt: "Your prompt here",
});
```

### ✅ streamObject - Real-time Updates
Use for: Progressive story generation with live updates
```typescript
const { partialObjectStream } = await streamObject({
  model: openai('gpt-4o'),
  schema: z.object({ /* your schema */ }),
  prompt: "Your prompt here",
});

for await (const partialObject of partialObjectStream) {
  // Update UI in real-time
}
```

## Best Practices

### ✅ Always Authenticate
```typescript
const { userId } = await auth();
if (!userId) throw new Error("Unauthorized");
```

### ✅ Always Validate with Zod
```typescript
const validatedInput = generateStorySchema.parse(input);
```

### ✅ Use Descriptive Schema
```typescript
z.string().describe("Detailed visual prompt for video generation")
```

### ✅ Choose Right Model
- **GPT-4o**: Best quality, creative storytelling
- **GPT-4o-mini**: Faster, cheaper, good for enhancements
- **GPT-3.5-turbo**: Budget option

### ✅ Handle Errors Gracefully
```typescript
try {
  const result = await generateVideoStory(idea);
  return { success: true, data: result };
} catch (error) {
  console.error("Story generation failed:", error);
  throw new Error("Failed to generate story");
}
```

## Prompt Engineering Tips

### Good Prompts
- ✅ Be specific: "Generate a sci-fi story with 5 scenes about space exploration"
- ✅ Include structure: "Create exactly 5 scenes, each 8 seconds long"
- ✅ Specify style: "Make it cinematic with detailed visual descriptions"
- ✅ Give context: "Target audience: young adults, tone: inspirational"

### Bad Prompts
- ❌ Too vague: "Make a video"
- ❌ No structure: "Create some scenes"
- ❌ Missing details: "Generate a story"

## Token Usage & Costs

Estimated token usage (with GPT-4o):
- **Short Story (5 scenes)**: ~2,000-3,000 tokens (~$0.03-0.05)
- **Medium Story (7 scenes)**: ~3,000-5,000 tokens (~$0.05-0.08)
- **Long Story (10 scenes)**: ~5,000-8,000 tokens (~$0.08-0.12)
- **Scene Enhancement**: ~500-1,000 tokens (~$0.01-0.02)

## Integration with Video Generation

Combine story generation with video generation:

```typescript
// 1. Generate story with AI
const storyResult = await generateVideoStory(idea, 5);

// 2. Generate video for each scene
for (const scene of storyResult.data.scenes) {
  const videoResult = await generateVideoFromPrompt({
    prompt: scene.prompt, // Use AI-generated prompt
    aspectRatio: '16:9',
    resolution: '720p',
  });
  
  // Save video URL
  videos.push(videoResult);
}
```

## Complete Workflow Example

```typescript
// src/lib/actions/complete-workflow.ts
"use server"

export async function generateCompleteVideoStory(input: {
  idea: string;
  numberOfScenes: number;
}) {
  // 1. Generate story structure
  const story = await generateVideoStory(input.idea, input.numberOfScenes);
  
  // 2. Enhance each scene prompt
  const enhancedScenes = await Promise.all(
    story.data.scenes.map(scene => 
      enhanceScenePrompt({ sceneDescription: scene.description })
    )
  );
  
  // 3. Generate videos (using fal.ai)
  const videos = await Promise.all(
    enhancedScenes.map((scene, index) =>
      generateVideoFromPrompt({
        prompt: scene.data.enhancedPrompt,
        aspectRatio: '16:9',
        resolution: '720p',
      })
    )
  );
  
  // 4. Return complete story with videos
  return {
    success: true,
    data: {
      story: story.data,
      videos,
    },
  };
}
```

## Error Handling

```typescript
export class AIGenerationError extends Error {
  constructor(
    message: string,
    public code: 
      | 'API_KEY_MISSING' 
      | 'RATE_LIMIT_EXCEEDED' 
      | 'INVALID_PROMPT' 
      | 'GENERATION_FAILED'
  ) {
    super(message);
    this.name = 'AIGenerationError';
  }
}

// Usage
try {
  const result = await generateVideoStory(idea);
} catch (error) {
  if (error.message.includes('rate limit')) {
    throw new AIGenerationError(
      'Rate limit exceeded', 
      'RATE_LIMIT_EXCEEDED'
    );
  }
  throw error;
}
```

## Testing Your Implementation

1. **Test Authentication**
```typescript
// Should fail without auth
await generateVideoStory("test"); // Error: Unauthorized
```

2. **Test Input Validation**
```typescript
// Should fail with invalid input
await generateVideoStory(""); // Error: Too short
```

3. **Test API Key**
```typescript
// Should fail without API key
// Remove OPENAI_API_KEY from env
await generateVideoStory("test"); // Error: API key missing
```

4. **Test Output Structure**
```typescript
const result = await generateVideoStory("A space adventure", 5);
expect(result.success).toBe(true);
expect(result.data.scenes).toHaveLength(5);
expect(result.data.scenes[0]).toHaveProperty('prompt');
```

## Security Checklist

- ✅ Never expose `OPENAI_API_KEY` on client side
- ✅ Always use Server Actions (`"use server"`)
- ✅ Always authenticate users with Clerk
- ✅ Always validate input with Zod
- ✅ Implement rate limiting per user
- ✅ Track and limit token usage
- ✅ Log all API calls for monitoring

## Next Steps

1. **Read the full rule**: `.cursor/rules/vercel-ai-storytelling.mdc`
2. **Install dependencies**: `npm install @ai-sdk/openai` (if not already)
3. **Set up environment**: Add `OPENAI_API_KEY` to `.env.local`
4. **Create your first action**: Copy the example above
5. **Build the UI**: Use shadcn/ui components
6. **Test thoroughly**: Try different prompts and scenarios
7. **Monitor usage**: Track tokens and costs

## Common Gotchas

### ❌ Don't forget "use server"
```typescript
"use server" // Must be at the top of the file!

import { generateObject } from 'ai';
```

### ❌ Don't skip authentication
```typescript
// WRONG
export async function generateVideoStory(idea: string) {
  const { object } = await generateObject(...);
}

// CORRECT
export async function generateVideoStory(idea: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const { object } = await generateObject(...);
}
```

### ❌ Don't ignore rate limits
```typescript
// Implement rate limiting
const userGenerations = await db.getUserGenerationCount(userId, today);
if (userGenerations >= MAX_DAILY_GENERATIONS) {
  throw new Error("Daily limit exceeded");
}
```

### ❌ Don't use client-side generation
```typescript
// WRONG - Client component
"use client"
import { generateObject } from 'ai'; // ❌

// CORRECT - Server action
"use server"
import { generateObject } from 'ai'; // ✅
```

## Resources

- **Full Rule**: `.cursor/rules/vercel-ai-storytelling.mdc`
- **Vercel AI SDK Docs**: https://sdk.vercel.ai/docs
- **OpenAI Models**: https://platform.openai.com/docs/models
- **Zod Documentation**: https://zod.dev

## Support

For detailed implementation patterns, advanced features, and troubleshooting, refer to the complete rule at `.cursor/rules/vercel-ai-storytelling.mdc`.

