import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { InstagramCredentialsForm } from "@/components/social-media/instagram-credentials-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function InstagramConnectPage() {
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
            <span>📷</span> Connect Instagram Account
          </h1>
          <p className="text-muted-foreground mt-2">
            Enter your Instagram OAuth credentials to connect your account.
          </p>
        </div>

        {/* Instructions Card */}
        <Card>
          <CardHeader>
            <CardTitle>How to Get Your Instagram Credentials</CardTitle>
            <CardDescription>Follow these steps to obtain your OAuth credentials</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="font-medium">1. Create a Facebook App</p>
              <p className="text-sm text-muted-foreground ml-4">
                Visit{" "}
                <a
                  href="https://developers.facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Meta for Developers
                </a>{" "}
                and create a new app.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-medium">2. Add Instagram Basic Display API</p>
              <p className="text-sm text-muted-foreground ml-4">
                In your app, add the Instagram Basic Display product and configure it.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-medium">3. Get Your App Credentials</p>
              <p className="text-sm text-muted-foreground ml-4">
                Copy your App ID and App Secret from the app dashboard.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-medium">4. Connect Instagram Business Account</p>
              <p className="text-sm text-muted-foreground ml-4">
                You need an Instagram Business Account connected to a Facebook Page. Complete the OAuth flow to obtain
                your Access Token, Instagram Business Account ID, and Facebook Page ID.
              </p>
            </div>

            <div className="border-l-4 border-yellow-500 bg-yellow-50 p-4 rounded">
              <p className="text-sm text-yellow-800">
                <strong>⚠️ Important:</strong> Instagram requires a Business Account connected to a Facebook Page. Keep
                your credentials secure and never share them publicly.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Credentials Form */}
        <InstagramCredentialsForm />
      </div>
    </div>
  );
}

