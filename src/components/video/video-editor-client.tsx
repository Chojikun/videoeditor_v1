'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  PlayIcon,
  PlusIcon,
  ScissorsIcon,
  LayersIcon,
  SparklesIcon,
  LockIcon,
} from 'lucide-react';
import Link from 'next/link';
import { MultiVideoPlayer } from './multi-video-player';
import { VideoClipSelector } from './video-clip-selector';
import { RenderVideoDialog } from './render-video-dialog';
import type { VideoClip } from '@/remotion/compositions/MultiVideoComposition';
import type { SerializedVideo } from '@/types/video';

interface VideoEditorClientProps {
  video: SerializedVideo;
  hasFullEditorAccess?: boolean;
}

export function VideoEditorClient({ video, hasFullEditorAccess = false }: VideoEditorClientProps) {
  const [selectedClips, setSelectedClips] = useState<VideoClip[]>([]);
  const [activeTab, setActiveTab] = useState('preview');

  // Initialize with the current video as the first clip
  useMemo(() => {
    if (video.videoUrl) {
      setSelectedClips([{
        id: video.id,
        videoUrl: video.videoUrl,
        title: video.title,
        transition: 'fade',
      }]);
    }
  }, [video]);

  const addClip = (clip: VideoClip) => {
    setSelectedClips(prev => [...prev, clip]);
  };

  const removeClip = (clipId: string) => {
    setSelectedClips(prev => prev.filter(c => c.id !== clipId));
  };

  const reorderClips = (fromIndex: number, toIndex: number) => {
    setSelectedClips(prev => {
      const newClips = [...prev];
      const [removed] = newClips.splice(fromIndex, 1);
      newClips.splice(toIndex, 0, removed);
      return newClips;
    });
  };

  // Function to update individual clip properties (for future features)
  // const updateClip = (clipId: string, updates: Partial<VideoClip>) => {
  //   setSelectedClips(prev => 
  //     prev.map(clip => 
  //       clip.id === clipId ? { ...clip, ...updates } : clip
  //     )
  //   );
  // };

  return (
    <div className="space-y-6">
      {/* Editor Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <LayersIcon className="h-5 w-5" />
                Video Editor
                {!hasFullEditorAccess && (
                  <Badge variant="outline" className="gap-1 ml-2 text-amber-700 border-amber-300 bg-amber-50">
                    <LockIcon className="h-3 w-3" />
                    View Only
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                {hasFullEditorAccess 
                  ? "Edit and combine videos with Remotion" 
                  : "Upgrade to Growth plan to unlock full video editing"}
              </CardDescription>
            </div>
            <Badge variant="secondary" className="gap-1">
              <PlayIcon className="h-3 w-3" />
              {selectedClips.length} {selectedClips.length === 1 ? 'Clip' : 'Clips'}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Upgrade Prompt for FREE/BASIC Plans */}
      {!hasFullEditorAccess && (
        <Card className="bg-gradient-to-br from-violet-50 to-purple-50 border-violet-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-violet-100 flex items-center justify-center">
                  <LockIcon className="h-5 w-5 text-violet-600" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">Full Video Editor Locked</h3>
                <p className="text-sm text-gray-600 mb-3">
                  You&apos;re currently on {hasFullEditorAccess ? 'Growth' : 'Free/Basic'} plan. 
                  Upgrade to Growth plan to unlock:
                </p>
                <ul className="text-sm text-gray-600 space-y-1 mb-4 ml-4">
                  <li>• Add and combine multiple video clips</li>
                  <li>• Reorder and trim clips</li>
                  <li>• Add transitions and effects</li>
                  <li>• Export edited videos</li>
                  <li>• Upload your own videos</li>
                </ul>
                <Link href="/pricing">
                  <Button size="sm" className="gap-2">
                    <SparklesIcon className="h-4 w-4" />
                    Upgrade to Growth Plan
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Editor Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className={`grid w-full ${hasFullEditorAccess ? 'grid-cols-3' : 'grid-cols-1'}`}>
          <TabsTrigger value="preview" className="gap-2">
            <PlayIcon className="h-4 w-4" />
            Preview
          </TabsTrigger>
          {hasFullEditorAccess && (
            <>
              <TabsTrigger value="clips" className="gap-2">
                <PlusIcon className="h-4 w-4" />
                Add Clips
              </TabsTrigger>
              <TabsTrigger value="edit" className="gap-2">
                <ScissorsIcon className="h-4 w-4" />
                Edit
              </TabsTrigger>
            </>
          )}
        </TabsList>

        {/* Preview Tab */}
        <TabsContent value="preview" className="space-y-4">
          {selectedClips.length > 0 ? (
            <MultiVideoPlayer clips={selectedClips} />
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <PlayIcon className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No clips added</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Add clips from your GCP bucket to start editing
                </p>
                <Button onClick={() => setActiveTab('clips')}>
                  Add Clips
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Add Clips Tab */}
        <TabsContent value="clips" className="space-y-4">
          <VideoClipSelector
            currentVideoId={video.id}
            selectedClipIds={selectedClips.map(c => c.id)}
            onAddClip={addClip}
          />
        </TabsContent>

        {/* Edit Tab */}
        <TabsContent value="edit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Edit Clips</CardTitle>
              <CardDescription>
                Reorder, trim, and add effects to your video clips
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedClips.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Add clips to start editing
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedClips.map((clip, index) => (
                    <Card key={clip.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline">Clip {index + 1}</Badge>
                              <h4 className="font-medium">{clip.title}</h4>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  if (index > 0) reorderClips(index, index - 1);
                                }}
                                disabled={index === 0}
                              >
                                Move Up
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  if (index < selectedClips.length - 1) reorderClips(index, index + 1);
                                }}
                                disabled={index === selectedClips.length - 1}
                              >
                                Move Down
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => removeClip(clip.id)}
                                className="text-destructive"
                              >
                                Remove
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Export Section */}
          {selectedClips.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <SparklesIcon className="h-5 w-5" />
                  Export Video
                </CardTitle>
                <CardDescription>
                  Render your edited video composition
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RenderVideoDialog clips={selectedClips} />
                <p className="text-xs text-muted-foreground text-center mt-2">
                  This will create a new video with all your edits applied
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

