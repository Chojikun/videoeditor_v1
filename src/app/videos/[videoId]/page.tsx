import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import { getVideoById } from "@/db/queries/videos";
import { getUserVideoLists } from "@/db/queries/video-lists";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { 
  ArrowLeftIcon, 
  PlayCircleIcon, 
  ClockIcon, 
  VideoIcon,
  ExternalLinkIcon 
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import Video from "next-video";

interface VideoPageProps {
  params: {
    videoId: string;
  };
}

export default async function VideoPage({ params }: VideoPageProps) {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  // Await params before accessing properties (Next.js 15 requirement)
  const { videoId: videoIdParam } = await params;
  const videoId = parseInt(videoIdParam);
  
  if (isNaN(videoId)) {
    notFound();
  }

  try {
    // Fetch the video with ownership verification
    const video = await getVideoById(videoId, userId);
    
    if (!video) {
      notFound();
    }

    // Get the video list name for breadcrumb
    const userVideoLists = await getUserVideoLists(userId);
    const videoList = userVideoLists.find(list => list.id === video.videoListId);

    // Format duration if available
    const formatDuration = (seconds?: number) => {
      if (!seconds) return "Unknown";
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Breadcrumb Navigation */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          {videoList && (
            <>
              <BreadcrumbItem>
                <BreadcrumbLink href={`/lists/${videoList.id}`}>
                  {videoList.title}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </>
          )}
          <BreadcrumbItem>
            <BreadcrumbPage>{video.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Back Button */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard" className="gap-2">
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
        {videoList && (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/lists/${videoList.id}`} className="gap-2">
              <VideoIcon className="h-4 w-4" />
              View Video List
            </Link>
          </Button>
        )}
      </div>

      {/* Video Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Video Area */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardContent className="p-6">
              {/* Video Player Area */}
              <div className="space-y-4">
                <AspectRatio ratio={16 / 9} className="bg-muted rounded-lg overflow-hidden">
                  {video.videoUrl ? (
                    <Video 
                      src={video.videoUrl}
                      poster={video.thumbnailUrl || undefined}
                      className="w-full h-full object-cover"
                    />
                  ) : video.thumbnailUrl ? (
                    <div className="w-full h-full relative bg-muted flex items-center justify-center">
                      <Image 
                        src={video.thumbnailUrl} 
                        alt={video.title}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <PlayCircleIcon className="h-16 w-16 text-white/80" />
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-muted">
                      <div className="text-center space-y-2">
                        <VideoIcon className="h-16 w-16 text-muted-foreground mx-auto" />
                        <p className="text-muted-foreground">No video available</p>
                      </div>
                    </div>
                  )}
                </AspectRatio>

                {/* Video Actions */}
                {video.videoUrl && (
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link 
                        href={video.videoUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="gap-2"
                      >
                        <ExternalLinkIcon className="h-4 w-4" />
                        Open in New Tab
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Video Description */}
          {video.description && (
            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {video.description}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Video Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">{video.title}</CardTitle>
              {videoList && (
                <CardDescription>
                  From: <Link 
                    href={`/lists/${videoList.id}`}
                    className="text-primary hover:underline font-medium"
                  >
                    {videoList.title}
                  </Link>
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Video Stats */}
              <div className="grid grid-cols-2 gap-4">
                {video.duration && (
                  <div className="flex items-center gap-2">
                    <ClockIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      {formatDuration(video.duration)}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    Position #{video.position + 1}
                  </Badge>
                </div>
              </div>

              <Separator />

              {/* Video URLs */}
              <div className="space-y-2">
                {video.videoUrl && (
                  <div>
                    <p className="text-sm font-medium mb-1">Video URL</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 px-2 py-1 bg-muted rounded text-xs truncate">
                        {video.videoUrl}
                      </code>
                      <Button variant="outline" size="sm" asChild>
                        <Link 
                          href={video.videoUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                        >
                          <ExternalLinkIcon className="h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                )}

                {video.thumbnailUrl && (
                  <div>
                    <p className="text-sm font-medium mb-1">Thumbnail URL</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 px-2 py-1 bg-muted rounded text-xs truncate">
                        {video.thumbnailUrl}
                      </code>
                      <Button variant="outline" size="sm" asChild>
                        <Link 
                          href={video.thumbnailUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                        >
                          <ExternalLinkIcon className="h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Video List Info */}
          {videoList && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Video List</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h4 className="font-medium">{videoList.title}</h4>
                  {videoList.description && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {videoList.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{videoList.videoCount} total videos</span>
                  <Badge variant="outline" className="text-xs">
                    Position {video.position + 1} of {videoList.videoCount}
                  </Badge>
                </div>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link href={`/lists/${videoList.id}`}>
                    View All Videos
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
    );
  } catch (error) {
    console.error('Error loading video page:', error);
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="p-6 text-center">
            <h1 className="text-2xl font-bold text-destructive mb-4">Error Loading Video</h1>
            <p className="text-muted-foreground mb-4">
              {error instanceof Error ? error.message : 'Failed to load video. Please try again later.'}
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
