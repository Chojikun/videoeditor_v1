import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeftIcon, VideoIcon, ClockIcon, CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getVideoListByTitle } from "@/db/queries/video-lists";
import { getVideosByListTitle } from "@/db/queries/videos";
import Video from "next-video";

interface VideoListPageProps {
  params: {
    listId: string;
  };
}

export default async function VideoListPage({ params }: VideoListPageProps) {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  // Await params before accessing properties (Next.js 15 requirement)
  const { listId: listTitleParam } = await params;
  const listTitle = decodeURIComponent(listTitleParam);
  
  if (!listTitle) {
    notFound();
  }

  try {
    // Fetch video list and videos in parallel
    const [videoList, videos] = await Promise.all([
      getVideoListByTitle(listTitle, userId),
      getVideosByListTitle(listTitle, userId)
    ]);

    if (!videoList) {
      notFound();
    }

    // Helper function to format duration
    const formatDuration = (seconds: number | null) => {
      if (!seconds) return "Duration unknown";
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header with back button and list info */}
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeftIcon className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">{videoList.listTitle}</h1>
          {videoList.listDescription && (
            <p className="text-muted-foreground text-lg">
              {videoList.listDescription}
            </p>
          )}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <VideoIcon className="h-4 w-4" />
              <span>{videos.length} {videos.length === 1 ? 'video' : 'videos'}</span>
            </div>
            <div className="flex items-center gap-1">
              <CalendarIcon className="h-4 w-4" />
              <span>Updated {new Date(videoList.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>

      <Separator />

      {/* Videos Grid */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">Videos</h2>
        
        {videos.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-12">
            <CardContent className="text-center space-y-4">
              <VideoIcon className="h-12 w-12 text-muted-foreground mx-auto" />
              <div>
                <h3 className="text-lg font-semibold">No videos yet</h3>
                <p className="text-muted-foreground">
                  This video list is empty. Add some videos to get started.
                </p>
              </div>
              <Button className="gap-2">
                <VideoIcon className="h-4 w-4" />
                Add First Video
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {videos.map((video) => (
              <Card key={video.id} className="group hover:shadow-lg transition-all duration-200">
                <CardContent className="p-0">
                  {/* Video Player or Thumbnail */}
                  <div className="aspect-video bg-muted rounded-t-lg overflow-hidden relative">
                    {video.videoUrl ? (
                      <Video
                        src={video.videoUrl}
                        poster={video.thumbnailUrl || undefined}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    ) : video.thumbnailUrl ? (
                      <Image
                        src={video.thumbnailUrl}
                        alt={video.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-200"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-muted">
                        <VideoIcon className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    
                    {/* Duration badge */}
                    {video.duration && (
                      <Badge 
                        variant="secondary" 
                        className="absolute bottom-2 right-2 bg-black/60 text-white border-0"
                      >
                        <ClockIcon className="h-3 w-3 mr-1" />
                        {formatDuration(video.duration)}
                      </Badge>
                    )}
                    
                    {/* Position badge */}
                    <Badge 
                      variant="secondary" 
                      className="absolute top-2 left-2 bg-black/60 text-white border-0"
                    >
                      #{video.position + 1}
                    </Badge>
                  </div>

                  {/* Video Info */}
                  <div className="p-4 space-y-2">
                    <CardTitle className="text-base line-clamp-2 leading-tight">
                      <Link 
                        href={`/videos/${video.id}`}
                        className="hover:text-primary transition-colors duration-200"
                      >
                        {video.title}
                      </Link>
                    </CardTitle>
                    {video.description && (
                      <CardDescription className="text-xs line-clamp-2">
                        {video.description}
                      </CardDescription>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
    );
  } catch (error) {
    console.error('Error loading video list page:', error);
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="p-6 text-center">
            <h1 className="text-2xl font-bold text-destructive mb-4">Error Loading Video List</h1>
            <p className="text-muted-foreground mb-4">
              {error instanceof Error ? error.message : 'Failed to load video list. Please try again later.'}
            </p>
            <Button asChild>
              <Link href="/dashboard">Return to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
}
