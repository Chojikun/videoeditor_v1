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
} from 'lucide-react';
import { MultiVideoPlayer } from './multi-video-player';
import { VideoClipSelector } from './video-clip-selector';
import type { VideoClip } from '@/remotion/compositions/MultiVideoComposition';
import type { IVideo } from '@/db/schema';

interface VideoEditorClientProps {
  video: IVideo;
}

export function VideoEditorClient({ video }: VideoEditorClientProps) {
  const [selectedClips, setSelectedClips] = useState<VideoClip[]>([]);
  const [activeTab, setActiveTab] = useState('preview');

  // Initialize with the current video as the first clip
  useMemo(() => {
    if (video.videoUrl) {
      setSelectedClips([{
        // @ts-expect-error - MongoDB ObjectId type
        id: video._id.toString(),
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
              </CardTitle>
              <CardDescription>
                Edit and combine videos with Remotion
              </CardDescription>
            </div>
            <Badge variant="secondary" className="gap-1">
              <PlayIcon className="h-3 w-3" />
              {selectedClips.length} {selectedClips.length === 1 ? 'Clip' : 'Clips'}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Editor Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="preview" className="gap-2">
            <PlayIcon className="h-4 w-4" />
            Preview
          </TabsTrigger>
          <TabsTrigger value="clips" className="gap-2">
            <PlusIcon className="h-4 w-4" />
            Add Clips
          </TabsTrigger>
          <TabsTrigger value="edit" className="gap-2">
            <ScissorsIcon className="h-4 w-4" />
            Edit
          </TabsTrigger>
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
          {/* @ts-expect-error - MongoDB ObjectId type */}
          <VideoClipSelector
            currentVideoId={video._id.toString()}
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
                <Button className="w-full" size="lg">
                  Render Video
                </Button>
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

