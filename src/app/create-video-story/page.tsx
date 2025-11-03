import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "lucide-react";
import { VideoStoryCreatorV2 } from "@/components/video-story-creator-v2";
import { VideoGenerationErrorBoundary } from "@/components/video-error-boundary";
import { ProtectedRoute } from "@/components/billing/protected-route";

export default async function CreateVideoStoryPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  return (
    <ProtectedRoute
      route="/create-video-story"
      featureName="Create Video Story"
      featureDescription="Generate multi-scene AI video stories from your creative prompts. Available on Growth plan and above."
    >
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
              <h1 className="text-3xl font-bold tracking-tight">Create Video Story</h1>
              <p className="text-muted-foreground">
                Generate a multi-scene AI video story from your creative prompts
              </p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <VideoGenerationErrorBoundary>
          <VideoStoryCreatorV2 />
        </VideoGenerationErrorBoundary>
      </div>
    </ProtectedRoute>
  );
}

