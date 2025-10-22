# Remotion Implementation Guide

This document provides an overview of the Remotion cursor rule created for this video editor project.

## What is Remotion?

Remotion is a framework for creating videos programmatically using React. It allows you to:
- Create videos using React components
- Animate using familiar web technologies (CSS, JavaScript)
- Render videos server-side
- Build interactive video players
- Use TypeScript for type-safe video compositions

## Files Created

### 1. `.cursorrules-remotion`
A comprehensive cursor rule that defines how to implement Remotion in this project. This file includes:

- **Installation & Setup** - Dependencies and configuration
- **Composition Patterns** - How to create video compositions using React
- **Player Integration** - How to use the Remotion Player component
- **Project Integration** - Integration with existing architecture (shadcn/ui, Clerk, Drizzle, Server Components)
- **Best Practices** - Performance optimization, error handling, security
- **Type Definitions** - Comprehensive TypeScript types
- **Forbidden Patterns** - Common mistakes to avoid

### 2. Updated `.cursorrules`
The main cursor rules file now includes a reference to the Remotion rule in the "Available Feature-Specific Rules" section.

## Key Features Covered

### 1. Remotion Compositions
```tsx
// Example: Basic video composition
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

export const BasicVideo: React.FC<{ title: string }> = ({ title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  return (
    <AbsoluteFill>
      <h1>{title}</h1>
    </AbsoluteFill>
  );
};
```

### 2. Remotion Player
```tsx
// Example: Player component with controls
import { Player } from '@remotion/player';
import { BasicVideo } from '@/remotion/compositions/BasicVideo';

export function VideoPreview() {
  return (
    <Player
      component={BasicVideo}
      inputProps={{ title: 'Hello World' }}
      durationInFrames={150}
      compositionWidth={1920}
      compositionHeight={1080}
      fps={30}
      controls
    />
  );
}
```

### 3. Integration with Project Architecture

The rule provides patterns for integrating Remotion with:

- **shadcn/ui** - Using Button, Card, Slider, etc. for player controls
- **Clerk Authentication** - Verifying users before video operations
- **Drizzle ORM** - Storing video metadata in database
- **Server Components** - Fetching video data server-side
- **Server Actions** - Creating/updating videos with Zod validation

### 4. Database Schema

Example schema additions for Remotion videos:
```typescript
export const videosTable = pgTable('videos', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  title: text('title').notNull(),
  compositionType: text('composition_type'),
  inputProps: jsonb('input_props'),
  durationInFrames: integer('duration_in_frames').default(150),
  width: integer('width').default(1920),
  height: integer('height').default(1080),
  fps: integer('fps').default(30),
  // ... other fields
});
```

## File Organization

The rule recommends this structure:

```
src/
├── remotion/
│   ├── compositions/
│   │   ├── BasicVideo.tsx
│   │   ├── AnimatedVideo.tsx
│   │   └── index.ts
│   ├── hooks/
│   │   └── use-remotion-animation.ts
│   └── utils/
│       └── animation-helpers.ts
├── components/
│   └── video/
│       ├── remotion-player.tsx
│       └── remotion-player-wrapper.tsx
└── lib/
    └── actions/
        └── remotion-videos.ts
```

## Installation

To use Remotion in your project:

```bash
npm install remotion @remotion/cli @remotion/player
```

## Example Use Cases

### 1. Create a Simple Text Video
```tsx
// Composition
export const TextVideo: React.FC<{ text: string }> = ({ text }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: 'blue' }}>
      <h1 style={{ color: 'white' }}>{text}</h1>
    </AbsoluteFill>
  );
};

// Player
<Player
  component={TextVideo}
  inputProps={{ text: 'Hello Remotion!' }}
  durationInFrames={90}
  compositionWidth={1920}
  compositionHeight={1080}
  fps={30}
/>
```

### 2. Create an Animated Video
```tsx
export const AnimatedVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = Math.min(1, frame / 30);
  
  return (
    <AbsoluteFill>
      <div style={{ opacity }}>
        <h1>Fading In...</h1>
      </div>
    </AbsoluteFill>
  );
};
```

### 3. Save Video to Database
```tsx
// Server Action
export async function createRemotionVideo(input: CreateRemotionVideoInput) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');
  
  const validated = createRemotionVideoSchema.parse(input);
  
  const [video] = await db
    .insert(videosTable)
    .values({
      userId,
      title: validated.title,
      compositionType: validated.compositionType,
      inputProps: JSON.stringify(validated.inputProps),
      durationInFrames: validated.durationInFrames,
    })
    .returning();
  
  revalidatePath('/dashboard');
  return { success: true, data: video };
}
```

## Best Practices

### 1. Performance
- ✅ Memoize `inputProps` to prevent unnecessary re-renders
- ✅ Separate player and controls into different components
- ✅ Use lazy loading for heavy compositions

### 2. Type Safety
- ✅ Define TypeScript interfaces for all composition props
- ✅ Use Zod schemas for input validation
- ✅ Export types from schemas for reuse

### 3. Security
- ✅ Always verify user authentication before video operations
- ✅ Validate all user input with Zod
- ✅ Filter database queries by userId

### 4. Error Handling
- ✅ Implement error boundaries for player components
- ✅ Provide user-friendly error messages
- ✅ Handle loading states properly

## Common Patterns

### Pattern 1: Player with Custom Controls
See `.cursorrules-remotion` lines 84-154 for complete implementation.

### Pattern 2: Lazy Loading Compositions
See `.cursorrules-remotion` lines 677-692 for complete implementation.

### Pattern 3: Server Component with Player
See `.cursorrules-remotion` lines 404-437 for complete implementation.

## Forbidden Patterns

❌ **Never use native video elements**
```tsx
// WRONG
<video src="/video.mp4" controls />

// CORRECT
<Player component={MyVideo} {...props} />
```

❌ **Never create unmemoized inputProps**
```tsx
// WRONG
<Player inputProps={{ text }} {...props} />

// CORRECT
const inputProps = useMemo(() => ({ text }), [text]);
<Player inputProps={inputProps} {...props} />
```

❌ **Never skip user authentication**
```tsx
// WRONG
const videos = await db.select().from(videosTable);

// CORRECT
const { userId } = await auth();
if (!userId) redirect('/');
const videos = await db
  .select()
  .from(videosTable)
  .where(eq(videosTable.userId, userId));
```

## Testing

Example test for a Remotion composition:
```tsx
import { render } from '@testing-library/react';
import { BasicVideo } from '../BasicVideo';

test('renders with title', () => {
  const { getByText } = render(
    <BasicVideo title="Test Title" />
  );
  expect(getByText('Test Title')).toBeInTheDocument();
});
```

## Resources

- **Official Documentation**: https://remotion.dev
- **Player API**: https://remotion.dev/docs/player
- **Animations**: https://remotion.dev/docs/animate
- **TypeScript**: https://remotion.dev/docs/typescript

## Next Steps

1. **Install Dependencies**: Run `npm install remotion @remotion/cli @remotion/player`
2. **Create First Composition**: Create a file in `src/remotion/compositions/`
3. **Add Player Component**: Create a player component in `src/components/video/`
4. **Update Database Schema**: Add Remotion fields to your schema
5. **Create Server Actions**: Add actions for CRUD operations
6. **Build UI**: Use shadcn/ui components for controls

## Getting Help

- Refer to `.cursorrules-remotion` for detailed implementation patterns
- Check the examples in the rule file
- Consult the official Remotion documentation
- Review the type definitions for API reference

## Summary

The `.cursorrules-remotion` file provides a comprehensive guide for implementing Remotion in this Next.js 15 video editor project. It ensures:

✅ Consistent Remotion usage across the project
✅ Proper integration with shadcn/ui, Clerk, and Drizzle
✅ Type-safe implementations with TypeScript
✅ Secure video operations with authentication
✅ Performance-optimized player components
✅ Comprehensive error handling

By following the patterns in this rule, all Remotion implementations will be consistent, secure, and aligned with the project's architecture.

