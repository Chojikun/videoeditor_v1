'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  PlusIcon,
  SearchIcon,
  VideoIcon,
  CheckIcon,
} from 'lucide-react';
import { getUserVideos } from '@/lib/actions/video-actions';
import type { VideoClip } from '@/remotion/compositions/MultiVideoComposition';
import type { IVideo } from '@/db/schema';

interface VideoClipSelectorProps {
  currentVideoId: string;
  selectedClipIds: string[];
  onAddClip: (clip: VideoClip) => void;
}

export function VideoClipSelector({
  currentVideoId,
  selectedClipIds,
  onAddClip,
}: VideoClipSelectorProps) {
  const [videos, setVideos] = useState<IVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchVideos() {
      try {
        setLoading(true);
        const userVideos = await getUserVideos();
        // Filter out videos without URLs and the current video
        // @ts-expect-error - MongoDB FlattenMaps type incompatibility
        const validVideos = userVideos.filter(
          v => v.videoUrl && v._id.toString() !== currentVideoId
        );
        // @ts-expect-error - MongoDB FlattenMaps type incompatibility
        setVideos(validVideos);
      } catch (err) {
        setError('Failed to load videos');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchVideos();
  }, [currentVideoId]);

  const filteredVideos = videos.filter(video =>
    video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    video.listTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddClip = (video: IVideo) => {
    if (!video.videoUrl) return;

    const clip: VideoClip = {
      id: video._id.toString(),
      videoUrl: video.videoUrl,
      title: video.title,
      transition: 'fade',
    };

    onAddClip(clip);
  };

  const isClipSelected = (videoId: unknown) => {
    // @ts-expect-error - MongoDB ObjectId type
    return selectedClipIds.includes(videoId.toString());
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading videos...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <p className="text-destructive">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add Videos from GCP Bucket</CardTitle>
        <CardDescription>
          Select videos from your library to add to this composition
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search videos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Video List */}
        {filteredVideos.length === 0 ? (
          <div className="text-center py-8">
            <VideoIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No videos found</h3>
            <p className="text-muted-foreground">
              {searchQuery ? 'Try a different search term' : 'Upload videos to your library first'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredVideos.map((video) => {
              // @ts-expect-error - MongoDB ObjectId type
              const videoId = video._id.toString();
              const isSelected = isClipSelected(video._id);
              
              return (
                <Card 
                  key={videoId} 
                  className={isSelected ? 'border-primary' : ''}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-sm line-clamp-1">
                          {video.title}
                        </CardTitle>
                        <CardDescription className="text-xs mt-1">
                          {video.listTitle}
                        </CardDescription>
                      </div>
                      {isSelected && (
                        <Badge variant="secondary" className="gap-1 shrink-0">
                          <CheckIcon className="h-3 w-3" />
                          Added
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="space-y-2">
                      {video.thumbnailUrl && (
                        <div className="relative aspect-video rounded-md overflow-hidden bg-muted">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={video.thumbnailUrl}
                            alt={video.title}
                            className="object-cover w-full h-full"
                          />
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2">
                        <Button
                          variant={isSelected ? "outline" : "default"}
                          size="sm"
                          className="w-full gap-2"
                          onClick={() => handleAddClip(video)}
                          disabled={isSelected}
                        >
                          {isSelected ? (
                            <>
                              <CheckIcon className="h-4 w-4" />
                              Added
                            </>
                          ) : (
                            <>
                              <PlusIcon className="h-4 w-4" />
                              Add Clip
                            </>
                          )}
                        </Button>
                      </div>

                      {video.duration && (
                        <div className="text-xs text-muted-foreground text-center">
                          Duration: {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

