import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SimpleStoryForm } from "@/components/simple-story-form";

export default async function StorytellingPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  return (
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
  );
}

