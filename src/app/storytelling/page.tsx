import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SimpleStoryForm } from "@/components/simple-story-form";
import { ProtectedRoute } from "@/components/billing/protected-route";

export default async function StorytellingPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  return (
    <ProtectedRoute
      route="/storytelling"
      featureName="AI Storytelling"
      featureDescription="Generate compelling stories from your ideas using AI. Available on all plans including Free."
    >
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-3xl">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight">AI Story Generator</h1>
            <p className="text-muted-foreground mt-2">
              Let OpenAI create compelling stories from your ideas
            </p>
          </div>
          
          <SimpleStoryForm />
        </div>
      </div>
    </ProtectedRoute>
  );
}

