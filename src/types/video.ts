/**
 * Serialized video type for passing from Server Components to Client Components
 * This is a plain object without MongoDB methods like toJSON, $assertPopulated, etc.
 */
export interface SerializedVideo {
  id: string;
  userId: string;
  listTitle: string;
  listDescription: string | null;
  title: string;
  description: string | null;
  position: number;
  videoUrl: string | null;
  gcpFileName: string | null;
  gcpFolderPath: string | null;
  originalFileName: string | null;
  fileSize: number | null;
  contentType: string | null;
  thumbnailUrl: string | null;
  duration: number | null;
  aiGenerated: boolean;
  generationType: string | null;
  generationPrompt: string | null;
  generationSettings: {
    aspectRatio?: string;
    resolution?: string;
    duration?: string;
    generateAudio?: boolean;
    enhancePrompt?: boolean;
  } | null;
  originalVideoUrl: string | null;
  requestId: string | null;
  createdAt: string;
  updatedAt: string;
}
