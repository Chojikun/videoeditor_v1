import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { db } from "@/db";
import { Video } from "@/db/schema";
import { connectToDatabase } from "@/lib/mongodb";
import { COLLECTIONS, type SocialMediaAccount } from "@/db/social-media-schema";
import { getScheduledUploads } from "@/lib/actions/scheduled-uploads";
import { ScheduleVideoCard } from "@/components/schedule-video-card";
import { ProtectedRoute } from "@/components/billing/protected-route";
import { AppRouting } from "@/constanta/app_routing";

export default async function ScheduleUploadPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  // Connect to database
  await db();

  // Fetch all user videos
  const userVideos = await Video.find({ userId })
    .sort({ createdAt: -1 })
    .lean()
    .exec();

  // Fetch social media OAuth status
  const { db: mongodb } = await connectToDatabase();
  const socialMediaAccounts = await mongodb
    .collection<SocialMediaAccount>(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS)
    .find({ userId, isActive: true })
    .toArray();

  // Create a map of platform -> account info
  const connectedPlatforms = {
    tiktok: socialMediaAccounts.find(acc => acc.platform === "tiktok"),
    youtube: socialMediaAccounts.find(acc => acc.platform === "youtube"),
    instagram: socialMediaAccounts.find(acc => acc.platform === "instagram"),
  };

  // Check if at least one social media account is connected
  const hasAnySocialMediaConnected = 
    !!connectedPlatforms.tiktok || !!connectedPlatforms.youtube || !!connectedPlatforms.instagram;

  // Fetch existing scheduled uploads
  const scheduledUploadsResult = await getScheduledUploads({ status: "scheduled" });
  const scheduledUploads = scheduledUploadsResult.success ? scheduledUploadsResult.data : [];

  // Create a map of videoId -> scheduled upload
  const scheduledUploadsMap = new Map(
    scheduledUploads.map(upload => [upload.videoId, upload])
  );

  return (
    <ProtectedRoute
      route={AppRouting.SCHEDULE_UPLOAD}
      featureName="Schedule Uploads"
      featureDescription="Schedule your videos to be automatically uploaded to social media platforms at specific dates and times. Available on Pro plan."
    >
      <div className="container mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col space-y-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
          
          <div className="flex flex-col space-y-2">
            <div className="flex items-center gap-3">
              <Calendar className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Schedule Uploads</h1>
            </div>
            <p className="text-muted-foreground">
              Schedule your videos to be automatically uploaded to social media platforms at specific dates and times.
            </p>
          </div>
        </div>

      <Separator />

      {/* Connection Status Warning */}
      {!hasAnySocialMediaConnected ? (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
              <div className="space-y-2">
                <p className="text-sm font-medium text-red-900">
                  No Social Media Accounts Connected
                </p>
                <p className="text-sm text-red-700">
                  You need to connect at least one social media account before you can schedule uploads.
                </p>
                <Link href="/dashboard/social-media">
                  <Button variant="outline" size="sm" className="mt-2">
                    Connect Social Media Accounts
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              Connected Platforms
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {connectedPlatforms.tiktok && (
                <Badge className="bg-black text-white">
                  TikTok Connected
                </Badge>
              )}
              {connectedPlatforms.youtube && (
                <Badge className="bg-red-600 text-white">
                  YouTube Connected
                </Badge>
              )}
              {connectedPlatforms.instagram && (
                <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                  Instagram Connected
                </Badge>
              )}
            </div>
            <Link href="/dashboard/social-media">
              <Button variant="outline" size="sm" className="mt-4">
                Manage Accounts
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Scheduled Uploads Summary */}
      {scheduledUploads.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <Clock className="h-5 w-5" />
              Upcoming Scheduled Uploads
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-blue-700">
              You have <strong>{scheduledUploads.length}</strong> video{scheduledUploads.length !== 1 ? 's' : ''} scheduled for upload.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Videos List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">
            Your Videos ({userVideos.length})
          </h2>
        </div>

        {userVideos.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">No Videos Yet</h3>
              <p className="text-muted-foreground text-center mt-2">
                Upload or generate videos first before scheduling uploads.
              </p>
              <Link href="/dashboard">
                <Button className="mt-4">Go to Dashboard</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {userVideos.map((video) => (
              <ScheduleVideoCard
                key={video._id.toString()}
                video={{
                  _id: video._id.toString(),
                  title: video.title,
                  videoUrl: video.videoUrl,
                  thumbnailUrl: video.thumbnailUrl,
                  listTitle: video.listTitle,
                }}
                connectedPlatforms={connectedPlatforms}
                existingSchedule={scheduledUploadsMap.get(video._id.toString())}
                hasAnySocialMediaConnected={hasAnySocialMediaConnected}
              />
            ))}
          </div>
        )}
      </div>
    </div>
    </ProtectedRoute>
  );
}
