import { getSocialMediaAccounts } from "@/lib/actions/social-media-auth";
import { SocialMediaAccountsClient } from "@/components/social-media/social-media-accounts-client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { ProtectedRoute } from "@/components/billing/protected-route";

export default async function SocialMediaAccountsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string; platform?: string }>;
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  // Await searchParams in Next.js 15
  const params = await searchParams;

  // Fetch connected accounts
  const accountsResult = await getSocialMediaAccounts();

  return (
    <ProtectedRoute
      route="/social-media"
      featureName="Social Media Publishing"
      featureDescription="Connect and publish to TikTok, YouTube, and Instagram directly from the video editor. Available on Pro plan only."
    >
      <div className="container mx-auto py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Social Media Accounts</h1>
          <p className="text-muted-foreground mt-2">
            Connect your social media accounts to publish content directly from the video editor.
          </p>
        </div>

        {/* Success/Error Messages */}
        {params.success && (
          <Card className="border-green-200 bg-green-50">
            <CardContent className="pt-6">
              <p className="text-green-800 font-medium">
                ✅ Successfully connected your {params.platform} account!
              </p>
            </CardContent>
          </Card>
        )}

        {params.error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-800 font-medium">
                ❌ Error: {decodeURIComponent(params.error)}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Information Card */}
        <Card>
          <CardHeader>
            <CardTitle>About Connected Accounts</CardTitle>
            <CardDescription>
              Connecting your accounts allows you to:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
              <li>Publish videos directly to TikTok, YouTube, and Instagram</li>
              <li>Schedule posts across multiple platforms</li>
              <li>Track engagement metrics (coming soon)</li>
              <li>Manage all your content from one place</li>
            </ul>
          </CardContent>
        </Card>

        {/* Platform Setup Requirements */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Requirements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="font-medium flex items-center gap-2">
                <span>▶️</span> YouTube
              </p>
              <p className="text-sm text-muted-foreground ml-6">
                Requires a YouTube channel. Videos can be up to 256GB.
              </p>
            </div>
            <div>
              <p className="font-medium flex items-center gap-2">
                <span>🎵</span> TikTok
              </p>
              <p className="text-sm text-muted-foreground ml-6">
                Videos must be vertical (9:16), 3 seconds to 3 minutes, max 287MB.
              </p>
            </div>
            <div>
              <p className="font-medium flex items-center gap-2">
                <span>📷</span> Instagram
              </p>
              <p className="text-sm text-muted-foreground ml-6">
                Requires Instagram Business Account connected to a Facebook Page.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Client Component for Account Management */}
        <SocialMediaAccountsClient
          accounts={accountsResult.success ? accountsResult.data : []}
        />

        {/* Privacy & Security Info */}
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-900">🔒 Privacy & Security</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-blue-800 space-y-2">
            <p>
              • Your credentials are encrypted and stored securely in our database.
            </p>
            <p>
              • We only request permissions necessary for publishing content.
            </p>
            <p>
              • You can disconnect any account at any time.
            </p>
            <p>
              • Tokens are automatically refreshed to maintain connection.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
    </ProtectedRoute>
  );
}

