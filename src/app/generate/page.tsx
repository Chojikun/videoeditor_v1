import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { VideoGenerationClient } from "@/components/video-generation-client";
import { VideoGenerationErrorBoundary } from "@/components/video-error-boundary";
import { ProtectedRoute } from "@/components/billing/protected-route";

export default async function GenVideoPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  return (
    <ProtectedRoute
      route="/generate"
      featureName="AI Text-to-Video Generation"
      featureDescription="Generate professional videos from text prompts using advanced AI technology. Available on Basic plan and above."
    >
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight">AI Video Generation</h1>
            <p className="text-muted-foreground mt-2">
              Create amazing videos from text prompts using AI
            </p>
          </div>
          
          <VideoGenerationErrorBoundary>
            <VideoGenerationClient />
          </VideoGenerationErrorBoundary>
        </div>
      </div>
    </ProtectedRoute>
  );
}
