import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { AuthButtons } from "@/components/auth-buttons";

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
        
        <div className="mt-8">
          <AuthButtons variant="default" size="lg" />
        </div>
      </div>
    </div>
  );
}
