export interface StoryScene {
  sceneNumber: number;
  title: string;
  description: string;
  prompt: string; // Visual prompt for video generation
  duration?: number;
  cameraMovement?: string;
  mood?: string;
}

export interface StoryGenerationInput {
  idea: string;
  genre?: 'action' | 'drama' | 'comedy' | 'horror' | 'scifi' | 'fantasy' | 'documentary';
  tone?: 'serious' | 'lighthearted' | 'dark' | 'inspirational' | 'mysterious';
  numberOfScenes?: number;
  targetAudience?: string;
  additionalContext?: string;
}

export interface StoryGenerationResult {
  title: string;
  logline: string;
  synopsis: string;
  scenes: StoryScene[];
  totalDuration: number;
  genre: string;
  mood: string;
}

export interface SimpleStoryInput {
  prompt: string;
}

export interface SimpleStoryResult {
  story: string;
}

