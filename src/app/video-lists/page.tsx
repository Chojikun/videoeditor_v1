import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2, XCircle, ArrowLeft, Calendar, AlertTriangle, Lock } from "lucide-react";
import { db } from "@/db";
import { Video } from "@/db/schema";
import { connectToDatabase } from "@/lib/mongodb";
import { COLLECTIONS, type SocialMediaAccount } from "@/db/social-media-schema";
import { getUserPlan } from "@/lib/feature-access";
import { PLANS } from "@/lib/billing-constants";

export default async function VideoListsPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  // Get user's subscription plan
  const userPlan = await getUserPlan();
  const isFreePlan = userPlan === PLANS.FREE;

  // Connect to database
  await db();

  // Fetch all unique video lists for the user (group by listTitle)
  const allVideos = await Video.find({ userId })
    .sort({ listTitle: 1, createdAt: -1 })
    .lean()
    .exec();

  // Group videos by listTitle to get unique lists with metadata
  const videoListsMap = new Map<string, {
    listTitle: string;
    listDescription: string | null;
    videoCount: number;
    createdAt: Date;
  }>();

  allVideos.forEach((video) => {
    if (!videoListsMap.has(video.listTitle)) {
      videoListsMap.set(video.listTitle, {
        listTitle: video.listTitle,
        listDescription: video.listDescription || null,
        videoCount: 1,
        createdAt: video.createdAt,
      });
    } else {
      const existing = videoListsMap.get(video.listTitle)!;
      existing.videoCount += 1;
    }
  });

  const videoLists = Array.from(videoListsMap.values());

  // Fetch social media OAuth status
  const { db: mongodb } = await connectToDatabase();
  const socialMediaAccounts = await mongodb
    .collection<SocialMediaAccount>(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS)
    .find({ userId, isActive: true })
    .toArray();

  // Create a map of platform -> hasOAuth
  const oauthStatus = {
    tiktok: socialMediaAccounts.some(acc => acc.platform === "tiktok"),
    youtube: socialMediaAccounts.some(acc => acc.platform === "youtube"),
    instagram: socialMediaAccounts.some(acc => acc.platform === "instagram"),
  };

  // Check if at least one social media account is connected
  const hasAnySocialMediaConnected = 
    oauthStatus.tiktok || oauthStatus.youtube || oauthStatus.instagram;

  return (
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
          <h1 className="text-3xl font-bold tracking-tight">Video Lists</h1>
          <p className="text-muted-foreground">
            Manage your video lists and check upload status for social media platforms.
          </p>
        </div>
      </div>

      <Separator />

      {/* Video Limit Warning for Free Plan */}
      {isFreePlan && allVideos.length >= 2 && (
        <Alert variant={allVideos.length >= 3 ? "destructive" : "default"} className={allVideos.length >= 3 ? "" : "border-amber-200 bg-amber-50"}>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>
            {allVideos.length >= 3 ? "Video Limit Reached" : "Approaching Video Limit"}
          </AlertTitle>
          <AlertDescription className="space-y-2">
            <p>
              {allVideos.length >= 3 
                ? "You've reached the 3 video limit on the Free plan. Upgrade to create unlimited videos."
                : `You have ${allVideos.length} of 3 videos. Upgrade to Basic plan for more videos and AI features.`
              }
            </p>
            <Link href="/pricing">
              <Button size="sm" variant={allVideos.length >= 3 ? "default" : "outline"} className="mt-2">
                <Lock className="h-4 w-4 mr-2" />
                Upgrade to Basic Plan
              </Button>
            </Link>
          </AlertDescription>
        </Alert>
      )}

      {/* OAuth Status Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              {oauthStatus.tiktok ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-gray-400" />
              )}
              <span className="font-medium">TikTok</span>
              <Badge variant={oauthStatus.tiktok ? "default" : "secondary"}>
                {oauthStatus.tiktok ? "Connected" : "Not Connected"}
              </Badge>
            </div>
            
            <div className="flex items-center gap-2">
              {oauthStatus.youtube ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-gray-400" />
              )}
              <span className="font-medium">YouTube</span>
              <Badge variant={oauthStatus.youtube ? "default" : "secondary"}>
                {oauthStatus.youtube ? "Connected" : "Not Connected"}
              </Badge>
            </div>
            
            <div className="flex items-center gap-2">
              {oauthStatus.instagram ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-gray-400" />
              )}
              <span className="font-medium">Instagram</span>
              <Badge variant={oauthStatus.instagram ? "default" : "secondary"}>
                {oauthStatus.instagram ? "Connected" : "Not Connected"}
              </Badge>
            </div>
          </div>
          
          <div className="mt-4 flex gap-3">
            <Link href="/dashboard/social-media">
              <Button variant="outline" size="sm">
                Manage Social Media Accounts
              </Button>
            </Link>
            <Link href="/schedule-upload">
              <Button 
                variant="default" 
                size="sm" 
                className="gap-2"
                disabled={!hasAnySocialMediaConnected}
              >
                <Calendar className="h-4 w-4" />
                Schedule Uploads
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Video Lists Table */}
      <Card>
        <CardHeader>
          <CardTitle>Your Video Lists ({videoLists.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {videoLists.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                No video lists yet. Create videos to see them organized here.
              </p>
              <Link href="/dashboard">
                <Button className="mt-4">Go to Dashboard</Button>
              </Link>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[250px]">List Title</TableHead>
                    <TableHead className="w-[300px]">Description</TableHead>
                    <TableHead className="text-center w-[100px]">Videos</TableHead>
                    <TableHead className="text-center w-[150px]">TikTok Upload</TableHead>
                    <TableHead className="text-center w-[150px]">YouTube Upload</TableHead>
                    <TableHead className="text-center w-[150px]">Instagram Upload</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {videoLists.map((list) => (
                    <TableRow key={list.listTitle}>
                      <TableCell className="font-medium">
                        {list.listTitle}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {list.listDescription || "—"}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{list.videoCount}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        {oauthStatus.tiktok ? (
                          <div className="flex items-center justify-center gap-1 text-green-600">
                            <CheckCircle2 className="h-5 w-5" />
                            <span className="text-sm font-medium">Enabled</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-1 text-gray-400">
                            <XCircle className="h-5 w-5" />
                            <span className="text-sm">Disabled</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {oauthStatus.youtube ? (
                          <div className="flex items-center justify-center gap-1 text-green-600">
                            <CheckCircle2 className="h-5 w-5" />
                            <span className="text-sm font-medium">Enabled</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-1 text-gray-400">
                            <XCircle className="h-5 w-5" />
                            <span className="text-sm">Disabled</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {oauthStatus.instagram ? (
                          <div className="flex items-center justify-center gap-1 text-green-600">
                            <CheckCircle2 className="h-5 w-5" />
                            <span className="text-sm font-medium">Enabled</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-1 text-gray-400">
                            <XCircle className="h-5 w-5" />
                            <span className="text-sm">Disabled</span>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Note about OAuth */}
      {!oauthStatus.tiktok || !oauthStatus.youtube || !oauthStatus.instagram ? (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <p className="text-sm text-blue-900">
              <strong>Note:</strong> To enable uploads to a platform, you need to connect your account first. 
              Visit the <Link href="/dashboard/social-media" className="underline font-semibold">Social Media Accounts</Link> page to connect your accounts.
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

