import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { YouTubeCredentialsForm } from "@/components/social-media/youtube-credentials-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function YouTubeConnectPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <span>▶️</span> Connect YouTube Account
          </h1>
          <p className="text-muted-foreground mt-2">
            Enter your YouTube OAuth credentials to connect your account.
          </p>
        </div>

        {/* Instructions Card */}
        <Card>
          <CardHeader>
            <CardTitle>How to Get Your YouTube Credentials</CardTitle>
            <CardDescription>Follow these steps to obtain your OAuth credentials</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="font-medium">1. Create a Google Cloud Project</p>
              <p className="text-sm text-muted-foreground ml-4">
                Visit{" "}
                <a
                  href="https://console.cloud.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Google Cloud Console
                </a>{" "}
                and create a new project.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-medium">2. Enable YouTube Data API v3</p>
              <p className="text-sm text-muted-foreground ml-4">
                In the API Library, enable the YouTube Data API v3 for your project.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-medium">3. Create OAuth 2.0 Credentials</p>
              <p className="text-sm text-muted-foreground ml-4">
                Go to Credentials → Create Credentials → OAuth 2.0 Client ID. Copy your Client ID and Client Secret.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-medium">4. Generate OAuth Tokens</p>
              <p className="text-sm text-muted-foreground ml-4">
                Complete the OAuth flow to obtain your Access Token and Refresh Token.
              </p>
            </div>

            <div className="border-l-4 border-yellow-500 bg-yellow-50 p-4 rounded">
              <p className="text-sm text-yellow-800">
                <strong>⚠️ Important:</strong> Ensure you have a YouTube channel associated with your Google account.
                Keep your credentials secure and never share them publicly.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Credentials Form */}
        <YouTubeCredentialsForm />
      </div>
    </div>
  );
}

