import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { AuthButtons } from "@/components/auth-buttons";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function Home() {
  // Redirect authenticated users to dashboard
  const { userId } = await auth();
  
  if (userId) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-background">
      <div className="text-center space-y-6 max-w-2xl">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold">
          Faceless Video Editor
        </h1>
        <h2 className="text-xl sm:text-2xl md:text-3xl text-muted-foreground">
          Viral Video Editor platform
        </h2>
        
        <div className="mt-8 flex flex-col sm:flex-row gap-4 items-center justify-center">
          <AuthButtons variant="default" size="lg" />
          <Link href="/pricing">
            <Button variant="outline" size="lg">
              View Pricing
            </Button>
          </Link>
        </div>

        {/* Features Overview */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">AI Video Generation</h3>
            <p className="text-sm text-muted-foreground">
              Create videos from text prompts using AI
            </p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Powerful Editor</h3>
            <p className="text-sm text-muted-foreground">
              Professional video editing tools at your fingertips
            </p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Easy Upload</h3>
            <p className="text-sm text-muted-foreground">
              Upload and manage your video content effortlessly
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
