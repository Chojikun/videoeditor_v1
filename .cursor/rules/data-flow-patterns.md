# Data Flow & Validation - Server Components, Server Actions & Database Queries

## CRITICAL DATA FLOW RULES - NO EXCEPTIONS

### Core Data Flow Requirements
- **MANDATORY**: ALL data retrieval MUST use Server Components calling query functions from `db/queries`
- **MANDATORY**: ALL data mutations MUST use Server Actions calling mutation functions from `db/queries`
- **MANDATORY**: ALL database operations MUST be abstracted into helper functions in `db/queries` directory
- **MANDATORY**: ALL data validation MUST use Zod schemas
- **ABSOLUTELY FORBIDDEN**: Using FormData as a TypeScript type
- **MANDATORY**: All server action inputs MUST have proper TypeScript types from Zod schemas
- **ABSOLUTELY FORBIDDEN**: Client-side data fetching for application data
- **ABSOLUTELY FORBIDDEN**: API routes for simple CRUD operations
- **ABSOLUTELY FORBIDDEN**: Direct database calls in Server Components or Server Actions

### Database Query Organization
- **MANDATORY**: All database operations MUST be in `src/db/queries/` directory
- **MANDATORY**: Query functions MUST be pure database operations without authentication
- **MANDATORY**: Authentication and validation MUST happen in Server Components/Actions before calling queries
- **MANDATORY**: Query functions MUST accept `userId` as parameter for user-specific data
- **MANDATORY**: Query functions MUST handle all database-specific logic (joins, filtering, ordering)
- **MANDATORY**: Query functions MUST return typed results using Drizzle ORM inference

### Required Imports for Data Operations
```tsx
// For Zod validation
import { z } from "zod"

// For server actions
import { revalidatePath, redirect } from "next/navigation"

// For authentication in server actions
import { auth } from "@clerk/nextjs/server"

// For database query functions
import { getUserVideoLists, createVideoList, updateVideoList } from "@/db/queries/video-lists"
import { getUserVideos, createVideo, updateVideo } from "@/db/queries/videos"

// Database operations should NOT be imported directly in components/actions
// ❌ FORBIDDEN: import { db } from "@/db"
// ❌ FORBIDDEN: import { videoListsTable } from "@/db/schema"
```

## DATABASE QUERIES - Helper Functions in db/queries

### MANDATORY: Query Function Structure
All database operations MUST be abstracted into helper functions in the `src/db/queries/` directory:

```tsx
// src/db/queries/video-lists.ts
import { db } from "@/db"
import { videoListsTable, videosTable } from "@/db/schema"
import { eq, and, desc, sql } from "drizzle-orm"

// ✅ CORRECT: Query function for data retrieval
export async function getUserVideoLists(userId: string) {
  return await db
    .select({
      id: videoListsTable.id,
      title: videoListsTable.title,
      description: videoListsTable.description,
      createdAt: videoListsTable.createdAt,
      videoCount: sql<number>`count(${videosTable.id})`.as('videoCount'),
    })
    .from(videoListsTable)
    .leftJoin(videosTable, eq(videoListsTable.id, videosTable.videoListId))
    .where(eq(videoListsTable.userId, userId))
    .groupBy(videoListsTable.id)
    .orderBy(desc(videoListsTable.createdAt));
}

// ✅ CORRECT: Query function for single record
export async function getVideoListById(listId: number, userId: string) {
  const [videoList] = await db
    .select()
    .from(videoListsTable)
    .where(
      and(
        eq(videoListsTable.id, listId),
        eq(videoListsTable.userId, userId)
      )
    );

  return videoList || null;
}

// ✅ CORRECT: Mutation function for creating data
export async function createVideoListRecord(data: {
  userId: string;
  title: string;
  description?: string;
}) {
  const [newVideoList] = await db
    .insert(videoListsTable)
    .values({
      userId: data.userId,
      title: data.title,
      description: data.description,
    })
    .returning();

  return newVideoList;
}

// ✅ CORRECT: Mutation function for updating data
export async function updateVideoListRecord(
  listId: number,
  userId: string,
  data: {
    title?: string;
    description?: string;
  }
) {
  const [updatedList] = await db
    .update(videoListsTable)
    .set({
      title: data.title,
      description: data.description,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(videoListsTable.id, listId),
        eq(videoListsTable.userId, userId)
      )
    )
    .returning();

  return updatedList;
}

// ✅ CORRECT: Mutation function for deleting data
export async function deleteVideoListRecord(listId: number, userId: string) {
  // Delete videos first, then the list (transaction)
  return await db.transaction(async (tx) => {
    await tx
      .delete(videosTable)
      .where(eq(videosTable.videoListId, listId));
    
    const [deletedList] = await tx
      .delete(videoListsTable)
      .where(
        and(
          eq(videoListsTable.id, listId),
          eq(videoListsTable.userId, userId)
        )
      )
      .returning();

    return deletedList;
  });
}

// ✅ CORRECT: Ownership verification function
export async function verifyVideoListOwnership(listId: number, userId: string): Promise<boolean> {
  const videoList = await db
    .select({ id: videoListsTable.id })
    .from(videoListsTable)
    .where(
      and(
        eq(videoListsTable.id, listId),
        eq(videoListsTable.userId, userId)
      )
    );

  return videoList.length > 0;
}
```

### MANDATORY: Video Query Functions
```tsx
// src/db/queries/videos.ts
import { db } from "@/db"
import { videosTable, videoListsTable } from "@/db/schema"
import { eq, and, asc } from "drizzle-orm"

// ✅ CORRECT: Get videos for a specific list
export async function getVideosByListId(listId: number, userId: string) {
  return await db
    .select({
      id: videosTable.id,
      title: videosTable.title,
      videoUrl: videosTable.videoUrl,
      thumbnailUrl: videosTable.thumbnailUrl,
      position: videosTable.position,
      duration: videosTable.duration,
      description: videosTable.description,
    })
    .from(videosTable)
    .innerJoin(videoListsTable, eq(videosTable.videoListId, videoListsTable.id))
    .where(
      and(
        eq(videosTable.videoListId, listId),
        eq(videoListsTable.userId, userId)
      )
    )
    .orderBy(asc(videosTable.position));
}

// ✅ CORRECT: Create video record
export async function createVideoRecord(data: {
  videoListId: number;
  title: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  position: number;
  duration?: number;
  description?: string;
}) {
  const [newVideo] = await db
    .insert(videosTable)
    .values(data)
    .returning();

  return newVideo;
}

// ✅ CORRECT: Reorder videos with transaction
export async function reorderVideos(
  userId: string,
  updates: { id: number; position: number }[]
) {
  return await db.transaction(async (tx) => {
    for (const update of updates) {
      // Verify ownership through video list
      const video = await tx
        .select({ videoListId: videosTable.videoListId })
        .from(videosTable)
        .innerJoin(
          videoListsTable,
          and(
            eq(videosTable.videoListId, videoListsTable.id),
            eq(videoListsTable.userId, userId)
          )
        )
        .where(eq(videosTable.id, update.id));

      if (video.length === 0) {
        throw new Error(`Video ${update.id} not found or access denied`);
      }

      await tx
        .update(videosTable)
        .set({ position: update.position, updatedAt: new Date() })
        .where(eq(videosTable.id, update.id));
    }
  });
}
```

## DATA RETRIEVAL - Server Components Using Query Functions

### ✅ CORRECT: Server Component with Query Functions
```tsx
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { getUserVideoLists } from "@/db/queries/video-lists"

// CORRECT: Server Component using query functions
export default async function VideoListsPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  // Use query function - authentication already verified
  const userVideoLists = await getUserVideoLists(userId);

  return (
    <div>
      <h1>Your Video Lists</h1>
      {userVideoLists.map((list) => (
        <VideoListCard key={list.id} list={list} />
      ))}
    </div>
  );
}
```

### ✅ CORRECT: Server Component with Multiple Queries
```tsx
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { getVideoListById } from "@/db/queries/video-lists"
import { getVideosByListId } from "@/db/queries/videos"

export default async function VideoListDetailPage({
  params,
}: {
  params: { listId: string };
}) {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  const listId = parseInt(params.listId);

  // Use multiple query functions
  const [videoList, videos] = await Promise.all([
    getVideoListById(listId, userId),
    getVideosByListId(listId, userId),
  ]);

  if (!videoList) {
    redirect("/dashboard");
  }

  return (
    <div>
      <h1>{videoList.title}</h1>
      <p>{videoList.description}</p>
      {/* Render videos */}
    </div>
  );
}
```

### ❌ FORBIDDEN: Direct Database Calls in Server Components
```tsx
// ❌ NEVER: Direct database calls in Server Components
import { db } from "@/db";
import { videoListsTable } from "@/db/schema";

export default async function BadVideoListsPage() {
  const { userId } = await auth();
  
  // ❌ FORBIDDEN - use query functions instead
  const lists = await db.select().from(videoListsTable).where(eq(videoListsTable.userId, userId));
}
```

## DATA MUTATIONS - Server Actions Using Query Functions

### MANDATORY: Zod Schema Definitions
All server actions MUST have corresponding Zod schemas:

```tsx
// src/lib/validations.ts
import { z } from "zod"

export const createVideoListSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title too long"),
  description: z.string().max(1000, "Description too long").optional(),
});

export const updateVideoListSchema = z.object({
  id: z.number().positive("Invalid video list ID"),
  title: z.string().min(1, "Title is required").max(255, "Title too long"),
  description: z.string().max(1000, "Description too long").optional(),
});

export const deleteVideoListSchema = z.object({
  id: z.number().positive("Invalid video list ID"),
});

// MANDATORY: Export TypeScript types from Zod schemas
export type CreateVideoListInput = z.infer<typeof createVideoListSchema>;
export type UpdateVideoListInput = z.infer<typeof updateVideoListSchema>;
export type DeleteVideoListInput = z.infer<typeof deleteVideoListSchema>;
```

### ✅ CORRECT: Server Actions with Query Functions
```tsx
// src/lib/actions/video-lists.ts
"use server"

import { auth } from "@clerk/nextjs/server"
import { revalidatePath, redirect } from "next/navigation"
import { 
  createVideoListSchema, 
  updateVideoListSchema,
  deleteVideoListSchema,
  type CreateVideoListInput,
  type UpdateVideoListInput,
  type DeleteVideoListInput 
} from "@/lib/validations"
import { 
  createVideoListRecord, 
  updateVideoListRecord, 
  deleteVideoListRecord, 
  verifyVideoListOwnership 
} from "@/db/queries/video-lists"

// CORRECT: Server Action using query functions
export async function createVideoList(input: CreateVideoListInput) {
  // 1. Authenticate user
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // 2. MANDATORY: Validate input with Zod
  const validatedInput = createVideoListSchema.parse(input);

  // 3. Use query function for database operation
  const newVideoList = await createVideoListRecord({
    userId,
    title: validatedInput.title,
    description: validatedInput.description,
  });

  // 4. MANDATORY: Revalidate affected paths
  revalidatePath("/dashboard");
  
  return { success: true, data: newVideoList };
}

export async function updateVideoList(input: UpdateVideoListInput) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // MANDATORY: Zod validation
  const validatedInput = updateVideoListSchema.parse(input);

  // Verify ownership using query function
  const isOwner = await verifyVideoListOwnership(validatedInput.id, userId);
  if (!isOwner) {
    throw new Error("Video list not found or access denied");
  }

  // Use query function for update
  const updatedList = await updateVideoListRecord(
    validatedInput.id,
    userId,
    {
      title: validatedInput.title,
      description: validatedInput.description,
    }
  );

  revalidatePath("/dashboard");
  revalidatePath(`/lists/${validatedInput.id}`);
  
  return { success: true, data: updatedList };
}

export async function deleteVideoList(input: DeleteVideoListInput) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const validatedInput = deleteVideoListSchema.parse(input);

  // Verify ownership
  const isOwner = await verifyVideoListOwnership(validatedInput.id, userId);
  if (!isOwner) {
    throw new Error("Video list not found or access denied");
  }

  // Use query function for deletion
  await deleteVideoListRecord(validatedInput.id, userId);

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
```

### ❌ FORBIDDEN: Direct Database Calls in Server Actions
```tsx
// ❌ NEVER: Direct database calls in Server Actions
"use server"
import { db } from "@/db";
import { videoListsTable } from "@/db/schema";

export async function badCreateVideoList(input: CreateVideoListInput) {
  const { userId } = await auth();
  
  // ❌ FORBIDDEN - use query functions instead
  const [newList] = await db.insert(videoListsTable).values({
    userId,
    title: input.title,
  }).returning();
}
```

## CLIENT COMPONENTS - Calling Server Actions

### ✅ CORRECT: Client Component with Proper TypeScript Types
```tsx
"use client"
import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createVideoList } from "@/lib/actions/video-lists"
import type { CreateVideoListInput } from "@/lib/validations"

export function CreateVideoListForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    
    // CORRECT: Extract data with proper TypeScript types (NO FormData typing)
    const input: CreateVideoListInput = {
      title: formData.get("title") as string,
      description: formData.get("description") as string || undefined,
    };

    startTransition(async () => {
      try {
        const result = await createVideoList(input);
        if (!result.success) {
          setError(result.error);
        }
      } catch (error) {
        setError("Failed to create video list");
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <Input
        name="title"
        placeholder="Video list title"
        required
        disabled={isPending}
      />
      <Button type="submit" disabled={isPending}>
        {isPending ? "Creating..." : "Create Video List"}
      </Button>
    </form>
  );
}
```

## ERROR HANDLING FOR DATA OPERATIONS

### MANDATORY: Proper Error Handling Pattern
```tsx
// src/lib/actions/utils.ts
import { ZodError } from "zod"

export type ActionResult<T> = {
  success: true;
  data: T;
} | {
  success: false;
  error: string;
  fieldErrors?: Record<string, string[]>;
}

export function handleActionError(error: unknown): ActionResult<never> {
  if (error instanceof ZodError) {
    return {
      success: false,
      error: "Validation failed",
      fieldErrors: error.flatten().fieldErrors,
    };
  }
  
  if (error instanceof Error) {
    return {
      success: false,
      error: error.message,
    };
  }
  
  return {
    success: false,
    error: "An unexpected error occurred",
  };
}
```

## FILE ORGANIZATION REQUIREMENTS

### MANDATORY: Data Flow File Structure
```
src/
├── db/
│   ├── index.ts              # Database connection
│   ├── schema.ts             # Database schema
│   └── queries/              # Database query functions
│       ├── video-lists.ts    # Video list queries
│       ├── videos.ts         # Video queries
│       ├── users.ts          # User queries
│       └── index.ts          # Export all queries
├── lib/
│   ├── validations.ts        # ALL Zod schemas and TypeScript types
│   ├── actions/
│   │   ├── video-lists.ts    # Video list server actions
│   │   ├── videos.ts         # Video server actions
│   │   └── utils.ts          # Action utilities and error handling
│   └── utils.ts              # General utilities
├── components/
│   ├── forms/                # Form components that call server actions
│   └── ui/                   # shadcn/ui components
└── app/
    ├── dashboard/            # Server components for data display
    ├── lists/[id]/          # Dynamic server components
    └── api/                  # ONLY for external integrations, NOT CRUD
```

### MANDATORY: Query File Exports
```tsx
// src/db/queries/index.ts
export * from "./video-lists"
export * from "./videos"
export * from "./users"

// This allows importing all queries from one place:
// import { getUserVideoLists, createVideoListRecord } from "@/db/queries"
```

## VALIDATION BEST PRACTICES

### Comprehensive Zod Schema Examples
```tsx
// src/lib/validations.ts
export const videoSchema = z.object({
  title: z.string()
    .min(1, "Title is required")
    .max(255, "Title must be less than 255 characters"),
  videoUrl: z.string()
    .url("Must be a valid URL")
    .optional(),
  thumbnailUrl: z.string()
    .url("Must be a valid URL")
    .optional(),
  description: z.string()
    .max(1000, "Description must be less than 1000 characters")
    .optional(),
  duration: z.number()
    .positive("Duration must be positive")
    .optional(),
  position: z.number()
    .min(0, "Position must be non-negative"),
});

// Reusable validation utilities
export const idSchema = z.number().positive("Invalid ID");
export const userIdSchema = z.string().min(1, "User ID is required");

// Conditional schemas for updates
export const updateVideoSchema = videoSchema.partial().extend({
  id: idSchema,
});

// Complex validation with refinements
export const reorderVideosSchema = z.object({
  listId: z.number().positive("Invalid video list ID"),
  updates: z.array(z.object({
    id: z.number().positive("Invalid video ID"),
    position: z.number().min(0, "Position must be non-negative"),
  })).min(1, "At least one video update required"),
}).refine(
  (data) => {
    const positions = data.updates.map(u => u.position);
    return new Set(positions).size === positions.length;
  },
  { message: "Positions must be unique" }
);
```

## SECURITY REQUIREMENTS IN DATA FLOW

### MANDATORY: User Authentication and Data Filtering
```tsx
// Every server action MUST start with authentication
export async function anyServerAction(input: ValidatedInput) {
  // 1. MANDATORY: Authenticate user
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // 2. MANDATORY: Validate input with Zod
  const validatedInput = schema.parse(input);

  // 3. MANDATORY: Use query functions that enforce user filtering
  const result = await queryFunction(userId, validatedInput);

  // 4. MANDATORY: Revalidate affected paths
  revalidatePath("/relevant-path");
}
```

### MANDATORY: Query Function Security
```tsx
// Query functions MUST always include userId for user-specific data
export async function getUserSpecificData(userId: string, additionalParams?: any) {
  // ALWAYS filter by userId for user-specific queries
  return await db
    .select()
    .from(table)
    .where(eq(table.userId, userId)); // NEVER omit user filtering
}

// Query functions for ownership verification
export async function verifyOwnership(resourceId: number, userId: string): Promise<boolean> {
  const resource = await db
    .select({ id: table.id })
    .from(table)
    .where(
      and(
        eq(table.id, resourceId),
        eq(table.userId, userId)
      )
    );

  return resource.length > 0;
}
```

## FORBIDDEN PATTERNS - ABSOLUTELY PROHIBITED

### ❌ Data Flow Anti-Patterns
```tsx
// ❌ NEVER: Direct database calls in components/actions
import { db } from "@/db";
export default async function BadComponent() {
  const data = await db.select().from(table); // FORBIDDEN
}

// ❌ NEVER: FormData as TypeScript type
function badAction(formData: FormData) {} // FORBIDDEN

// ❌ NEVER: Unvalidated server actions
export async function badAction(input: any) {
  await queryFunction(input); // FORBIDDEN - missing validation
}

// ❌ NEVER: Client-side data fetching for app data
"use client"
export function BadComponent() {
  useEffect(() => {
    fetch('/api/data').then(/* ... */); // FORBIDDEN
  }, []);
}

// ❌ NEVER: API routes for simple CRUD
export async function GET() {
  return Response.json(await queryFunction()); // FORBIDDEN
}

// ❌ NEVER: Query functions without userId parameter
export async function badQuery() {
  return await db.select().from(userTable); // FORBIDDEN - no user filtering
}
```

## CHECKLIST FOR EVERY DATA OPERATION

### Before Writing Any Data Code:
1. ✅ Is this data retrieval? → Use Server Component with query function from `db/queries`
2. ✅ Is this data mutation? → Use Server Action with mutation function from `db/queries`
3. ✅ Do I have a query function in `db/queries` for this operation?
4. ✅ Do I have a Zod schema for validation?
5. ✅ Do I have proper TypeScript types from Zod?
6. ✅ Am I authenticating the user in the Server Component/Action?
7. ✅ Am I validating input with Zod in Server Actions?
8. ✅ Are my query functions filtering data by userId?
9. ✅ Am I revalidating paths after mutations?
10. ✅ Am I handling errors properly?
11. ✅ Am I NOT using FormData as a type?
12. ✅ Am I NOT making direct database calls in components/actions?

### For New Query Functions:
1. ✅ Does the query function accept userId as a parameter?
2. ✅ Does the query function filter results by userId for user-specific data?
3. ✅ Does the query function use proper Drizzle ORM patterns?
4. ✅ Does the query function handle transactions when needed?
5. ✅ Is the query function exported from the appropriate file in `db/queries`?
6. ✅ Is the query function imported in `db/queries/index.ts`?

This rule ensures all data operations follow a clean architecture with proper separation of concerns, maintaining security, type safety, and consistency throughout the application.
