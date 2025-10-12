import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "lucide-react";
import { ImageToVideoGenerator } from "@/components/image-to-video-generator";
import { VideoGenerationErrorBoundary } from "@/components/video-error-boundary";

export default async function GenImageToVideoPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeftIcon className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">AI Image to Video Generator</h1>
            <p className="text-muted-foreground">
              Transform your images into stunning videos with AI animation
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <VideoGenerationErrorBoundary>
        <ImageToVideoGenerator />
      </VideoGenerationErrorBoundary>
    </div>
  );
}
