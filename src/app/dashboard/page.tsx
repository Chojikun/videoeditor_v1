import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PlusIcon, VideoIcon, SparklesIcon, ImageIcon } from "lucide-react";
import { getAllUserVideos } from "@/db/queries/videos";

export default async function DashboardPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  // Fetch all user videos across all lists
  const allUserVideos = await getAllUserVideos(userId);

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your video projects and create stunning content.
          </p>
        </div>
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3">
          <Link href="/generate">
            <Button 
              size="lg" 
              className="gap-2 bg-violet-600 hover:bg-violet-700 text-white shadow-lg hover:shadow-violet-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group"
            >
              <SparklesIcon className="h-4 w-4 animate-pulse" />
              + Generate AI Text to Video
              <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-violet-400/20 via-purple-400/20 to-violet-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
            </Button>
          </Link>
          <Link href="/gen-image-to-video">
            <Button 
              size="lg" 
              className="gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-blue-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group"
            >
              <ImageIcon className="h-4 w-4 animate-pulse" />
              + Generate AI Image to Video
              <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-blue-400/20 via-sky-400/20 to-blue-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
            </Button>
          </Link>
        </div>
      </div>

      <Separator />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-1 max-w-sm">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
            <VideoIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {allUserVideos.length}
            </div>
          </CardContent>
        </Card>
      </div>


      {/* All Your Videos Section */}
      <div className="space-y-4">
        <div className="flex flex-col items-center space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">All Your Videos</h2>
          <div className="flex gap-3">
            <Link href="/generate">
              <Button className="gap-2">
                <SparklesIcon className="h-4 w-4" />
                Generate AI Text to Video
              </Button>
            </Link>
            <Link href="/gen-image-to-video">
              <Button className="gap-2" variant="outline">
                <ImageIcon className="h-4 w-4" />
                Generate AI Image to Video
              </Button>
            </Link>
            <Button className="gap-2" variant="outline">
              <PlusIcon className="h-4 w-4" />
              Upload Video
            </Button>
          </div>
        </div>

        {allUserVideos.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-12">
            <CardContent className="text-center space-y-4">
              <VideoIcon className="h-12 w-12 text-muted-foreground mx-auto" />
              <div>
                <h3 className="text-lg font-semibold">No videos yet</h3>
                <p className="text-muted-foreground">
                  Start creating videos in your video lists to see them here.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {allUserVideos.map((video) => (
              <Card key={video.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="space-y-2">
                    <Link 
                      href={`/videos/${video.id}`}
                      className="hover:text-primary transition-colors"
                    >
                      <CardTitle className="line-clamp-2 leading-tight">
                        {video.title}
                      </CardTitle>
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      From: <Link 
                        href={`/lists/${encodeURIComponent(video.listTitle)}`}
                        className="hover:text-primary transition-colors"
                      >
                        {video.listTitle}
                      </Link>
                    </p>
                  </div>
                </CardHeader>
                <CardContent>
                  {video.description && (
                    <CardDescription className="line-clamp-3">
                      {video.description}
                    </CardDescription>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
