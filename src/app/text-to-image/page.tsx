import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeftIcon, ImageIcon, HomeIcon } from "lucide-react";
import { TextToImageClient } from "@/components/text-to-image-client";
import { ProtectedRoute } from "@/components/billing/protected-route";

export default async function TextToImagePage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  return (
    <ProtectedRoute
      route="/text-to-image"
      featureName="Text-to-Image Generation"
      featureDescription="Create stunning images from text descriptions using AI. Available on all plans including Free."
    >
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Header with Navigation */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeftIcon className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <HomeIcon className="h-4 w-4" />
              Home
            </Button>
          </Link>
        </div>

        {/* Page Header */}
        <div className="space-y-2 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-pink-500 to-purple-600 rounded-lg">
              <ImageIcon className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                Text-to-Image Generator
              </h1>
              <p className="text-muted-foreground text-lg">
                Create stunning images from text descriptions using AI
              </p>
            </div>
          </div>
        </div>

        <Separator className="mb-8" />

        {/* Main Content - Two Column Layout (Client Component) */}
        <TextToImageClient />

        {/* Footer Info */}
        <div className="mt-8 p-4 bg-muted rounded-lg text-center text-sm text-muted-foreground">
          <p>
            <strong>Note:</strong> Generated images are automatically saved to your GCP bucket in the{" "}
            <code className="bg-background px-2 py-1 rounded">images/{"{userId}"}</code> folder 
            and recorded in your MongoDB database for future reference.
          </p>
        </div>
      </div>
    </ProtectedRoute>
  );
}

