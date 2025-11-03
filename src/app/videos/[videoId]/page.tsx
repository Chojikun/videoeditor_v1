import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeftIcon, 
  DownloadIcon, 
  ShareIcon,
  CalendarIcon,
  FileVideoIcon,
  BotIcon,
  UserIcon,
} from "lucide-react";
import { getVideoById } from "@/lib/actions/video-actions";
import { VideoEditorClient } from "@/components/video/video-editor-client";
import { canAccessFullVideoEditor } from "@/lib/feature-access";

interface VideoDetailPageProps {
  params: {
    videoId: string;
  };
}

export default async function VideoDetailPage({ params }: VideoDetailPageProps) {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  // Check if user has full video editor access (Growth+ plans)
  const hasFullEditorAccess = await canAccessFullVideoEditor();

  // getVideoById now returns serialized data (SerializedVideo type)
  let video;
  try {
    video = await getVideoById(params.videoId);
  } catch {
    redirect("/dashboard");
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col space-y-4 md:flex-row md:items-start md:justify-between md:space-y-0">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="outline" size="icon">
              <ArrowLeftIcon className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-3xl font-bold tracking-tight">{video.title}</h1>
              {video.aiGenerated ? (
                <Badge variant="secondary" className="gap-1">
                  <BotIcon className="h-3 w-3" />
                  AI Generated
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1">
                  <UserIcon className="h-3 w-3" />
                  Manual Upload
                </Badge>
              )}
            </div>
            {video.description && (
              <p className="text-muted-foreground">{video.description}</p>
            )}
          </div>
        </div>
        
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-2">
          <Button variant="outline" className="gap-2">
            <ShareIcon className="h-4 w-4" />
            Share
          </Button>
          <Button variant="outline" className="gap-2">
            <DownloadIcon className="h-4 w-4" />
            Download
          </Button>
        </div>
      </div>

      <Separator />

      {/* Video Metadata */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">List</CardTitle>
            <FileVideoIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{video.listTitle}</div>
            {video.listDescription && (
              <p className="text-xs text-muted-foreground mt-1">
                {video.listDescription}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Created</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">
              {new Date(video.createdAt).toLocaleDateString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {new Date(video.createdAt).toLocaleTimeString()}
            </p>
          </CardContent>
        </Card>

        {video.fileSize && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">File Size</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold">
                {(video.fileSize / 1024 / 1024).toFixed(2)} MB
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {video.contentType || 'video/mp4'}
              </p>
            </CardContent>
          </Card>
        )}

        {video.duration && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Duration</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold">
                {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {video.duration} seconds
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* AI Generation Details */}
      {video.aiGenerated && video.generationPrompt && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BotIcon className="h-5 w-5" />
              AI Generation Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-sm font-medium mb-2">Generation Type</h3>
              <Badge variant="secondary">
                {video.generationType === 'text-to-video' ? '📝 Text-to-Video' : '🖼️ Image-to-Video'}
              </Badge>
            </div>
            <div>
              <h3 className="text-sm font-medium mb-2">Prompt</h3>
              <p className="text-sm text-muted-foreground bg-muted p-4 rounded-lg">
                {video.generationPrompt}
              </p>
            </div>
            {video.generationSettings && (
              <div>
                <h3 className="text-sm font-medium mb-2">Settings</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {video.generationSettings.aspectRatio && (
                    <div className="text-xs">
                      <span className="font-medium">Aspect Ratio:</span> {video.generationSettings.aspectRatio}
                    </div>
                  )}
                  {video.generationSettings.resolution && (
                    <div className="text-xs">
                      <span className="font-medium">Resolution:</span> {video.generationSettings.resolution}
                    </div>
                  )}
                  {video.generationSettings.duration && (
                    <div className="text-xs">
                      <span className="font-medium">Duration:</span> {video.generationSettings.duration}
                    </div>
                  )}
                  {video.generationSettings.generateAudio !== undefined && (
                    <div className="text-xs">
                      <span className="font-medium">Audio:</span> {video.generationSettings.generateAudio ? 'Yes' : 'No'}
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Separator />

      {/* Video Editor */}
      <VideoEditorClient video={video} hasFullEditorAccess={hasFullEditorAccess} />
    </div>
  );
}

