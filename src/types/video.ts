// TypeScript types for video editor database schema

export interface VideoList {
  id: number;
  userId: string; // Clerk user ID
  title: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Video {
  id: number;
  videoListId: number;
  title: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  description?: string;
  position: number;
  duration?: number; // Duration in seconds
  createdAt: Date;
  updatedAt: Date;
}

// Input types for creating new records
export interface CreateVideoListInput {
  userId: string;
  title: string;
  description?: string;
}

export interface CreateVideoInput {
  videoListId: number;
  title: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  description?: string;
  position?: number;
  duration?: number;
}

// Update types for editing existing records
export interface UpdateVideoListInput {
  title?: string;
  description?: string;
}

export interface UpdateVideoInput {
  title?: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  description?: string;
  position?: number;
  duration?: number;
}
