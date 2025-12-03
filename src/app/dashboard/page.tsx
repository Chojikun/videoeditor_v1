import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { VideoIcon, SparklesIcon, ImageIcon, UploadIcon, BotIcon, UserIcon, FilmIcon, Share2Icon, ListIcon, BookOpenIcon, Calendar, LockIcon, ZapIcon, Sparkles } from "lucide-react";
import { db } from "@/db";
import { Video } from "@/db/schema";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import { getFeatureAccessSummary, getUserPlan } from "@/lib/feature-access";
import { LockedFeatureOverlay, UpgradePromptCard } from "@/components/billing/locked-feature";
import { PLANS, getPlanName } from "@/lib/billing-constants";
import { DashboardSidebar } from "@/components/navigation/dashboard-sidebar";
import { getUserCredits } from "@/lib/actions/credits";
import { formatCredits } from "@/lib/constants/credit-costs";

export default async function DashboardPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  // Connect to database
  await db();

  // Fetch all user videos using Mongoose
  const userVideos = await Video.find({ userId })
    .sort({ updatedAt: -1 }) // Sort by updatedAt descending
    .lean() // Convert to plain JavaScript objects for better performance
    .exec();

  // Get user's feature access
  const featureAccess = await getFeatureAccessSummary();
  const userPlan = await getUserPlan();

  // Get user's credit balance
  let userCredits = null;
  try {
    const creditsResult = await getUserCredits();
    userCredits = creditsResult.success ? creditsResult.data : null;
  } catch (error) {
    console.error("Failed to fetch user credits:", error);
    // Continue without credits - will show 0 as fallback
  }

  return (
    <div className="flex min-h-screen">
      {/* Left Navigation Sidebar */}
      <DashboardSidebar featureAccess={featureAccess} userPlan={userPlan} />
      
      {/* Main Content */}
      <div className="flex-1 container mx-auto p-6 space-y-8">

        {/* Header */}
        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Manage your video projects and create stunning content.
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3 md:flex-wrap">
          {/* AI Storytelling - Available for all plans */}
          {featureAccess.features.storytelling ? (
            <Link href="/storytelling">
              <Button 
                size="lg" 
                className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg hover:shadow-emerald-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group"
              >
                <BookOpenIcon className="h-4 w-4 animate-pulse" />
                + AI Generate Storytelling
                <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-emerald-400/20 via-teal-400/20 to-emerald-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.FREE}>
              <Button 
                size="lg" 
                className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg"
              >
                <BookOpenIcon className="h-4 w-4" />
                + AI Generate Storytelling
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Text to Image - Available for all plans */}
          {featureAccess.features.textToImage ? (
            <Link href="/text-to-image">
              <Button 
                size="lg" 
                className="gap-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white shadow-lg hover:shadow-pink-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group"
              >
                <ImageIcon className="h-4 w-4 animate-pulse" />
                + Text to Image
                <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-pink-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.FREE}>
              <Button 
                size="lg" 
                className="gap-2 bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg"
              >
                <ImageIcon className="h-4 w-4" />
                + Text to Image
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Text to Video - Disabled for Free, enabled for Basic+ */}
          {featureAccess.features.textToVideo ? (
            <Link href="/generate">
              <Button 
                size="lg" 
                className="gap-2 bg-violet-600 hover:bg-violet-700 text-white shadow-lg hover:shadow-violet-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group"
              >
                <SparklesIcon className="h-4 w-4 animate-pulse" />
                + Generate AI Text to Video
                <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-violet-400/20 via-purple-400/20 to-violet-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.BASIC}>
              <Button 
                size="lg" 
                className="gap-2 bg-violet-600 text-white shadow-lg"
              >
                <SparklesIcon className="h-4 w-4" />
                + Generate AI Text to Video
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Image to Video - Disabled for Free, enabled for Basic+ */}
          {featureAccess.features.imageToVideo ? (
            <Link href="/gen-image-to-video">
              <Button 
                size="lg" 
                className="gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-blue-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group"
              >
                <ImageIcon className="h-4 w-4 animate-pulse" />
                + Generate AI Image to Video
                <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-blue-400/20 via-sky-400/20 to-blue-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.BASIC}>
              <Button 
                size="lg" 
                className="gap-2 bg-blue-600 text-white shadow-lg"
              >
                <ImageIcon className="h-4 w-4" />
                + Generate AI Image to Video
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Create Video Story - Only for Growth & Pro */}
          {featureAccess.features.uploadVideo ? (
            <Link href="/create-video-story">
              <Button 
                size="lg" 
                className="gap-2 bg-orange-600 hover:bg-orange-700 text-white shadow-lg hover:shadow-orange-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group"
              >
                <FilmIcon className="h-4 w-4 animate-pulse" />
                + Create Video Story
                <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-orange-400/20 via-amber-400/20 to-orange-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                size="lg" 
                className="gap-2 bg-orange-600 text-white shadow-lg"
              >
                <FilmIcon className="h-4 w-4" />
                + Create Video Story
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

      <Separator />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 max-w-6xl">
        {/* Total Videos Widget */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
            <VideoIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {userVideos.length}
            </div>
          </CardContent>
        </Card>

        {/* Credit Balance Widget */}
        <Card className="hover:shadow-md transition-shadow cursor-pointer border-violet-200 bg-gradient-to-br from-violet-50 to-white">
          <Link href="/pricing">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">AI Credits</CardTitle>
              <Sparkles className="h-4 w-4 text-violet-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-violet-600 mb-2">
                {formatCredits(userCredits?.credits)}
              </div>
              <div className="space-y-1">
                {userCredits ? (
                  <>
                    <p className="text-xs text-muted-foreground">
                      Plan: {formatCredits(userCredits.planCredits)}/month
                    </p>
                    {(userCredits.purchasedCredits ?? 0) > 0 && (
                      <p className="text-xs text-green-600 font-medium">
                        +{formatCredits(userCredits.purchasedCredits)} purchased
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Loading credit balance...
                  </p>
                )}
              </div>
              <Button variant="outline" size="sm" className="mt-4 w-full">
                Buy More Credits →
              </Button>
            </CardContent>
          </Link>
        </Card>

        {/* Social Media Card - Only for Pro plan */}
        {featureAccess.features.socialMedia ? (
          <Card className="hover:shadow-md transition-shadow cursor-pointer border-blue-200 bg-gradient-to-br from-blue-50 to-white">
            <Link href="/dashboard/social-media">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Social Media Accounts</CardTitle>
                <Share2Icon className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600 mb-2">
                  Connect
                </div>
                <p className="text-xs text-muted-foreground">
                  Publish to TikTok, YouTube & Instagram
                </p>
                <Button variant="outline" size="sm" className="mt-4 w-full">
                  Manage Accounts →
                </Button>
              </CardContent>
            </Link>
          </Card>
        ) : (
          <Card className="relative overflow-hidden border-amber-200 bg-gradient-to-br from-amber-50 to-white">
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
              <div className="text-center space-y-2 px-4">
                <LockIcon className="h-8 w-8 text-amber-600 mx-auto" />
                <p className="text-sm font-medium text-amber-900">Pro Plan Required</p>
                <Link href="/pricing">
                  <Button size="sm" variant="outline" className="bg-white">
                    Upgrade to Pro
                  </Button>
                </Link>
              </div>
            </div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Social Media Accounts</CardTitle>
              <Share2Icon className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-400 mb-2">
                Connect
              </div>
              <p className="text-xs text-muted-foreground">
                Publish to TikTok, YouTube & Instagram
              </p>
              <Button variant="outline" size="sm" className="mt-4 w-full" disabled>
                Manage Accounts →
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Upgrade Prompt - Show for Free and Basic plans */}
      {(userPlan === PLANS.FREE || userPlan === PLANS.BASIC) && (
        <UpgradePromptCard
          currentPlan={userPlan}
          recommendedPlan={userPlan === PLANS.FREE ? PLANS.BASIC : PLANS.GROWTH}
          reason={
            userPlan === PLANS.FREE
              ? "Unlock AI video generation and more features"
              : "Unlock video uploads and full editor access"
          }
          benefits={
            userPlan === PLANS.FREE
              ? [
                  "400 AI generation credits",
                  "AI Text-to-Video generation",
                  "AI Image-to-Video generation",
                  "Priority support",
                ]
              : [
                  "800 AI generation credits",
                  "Upload your own videos",
                  "Full video editor access",
                  "Create video stories",
                  "Priority support",
                ]
          }
        />
      )}

      {/* Videos Section */}
      <div className="space-y-4">
        <div className="flex flex-col items-center space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">Your Videos</h2>
        </div>

        {userVideos.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-12">
            <CardContent className="text-center space-y-4">
              <VideoIcon className="h-12 w-12 text-muted-foreground mx-auto" />
              <div>
                <h3 className="text-lg font-semibold">No videos yet</h3>
                <p className="text-muted-foreground">
                  Create your first video to get started.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {userVideos.map((video) => (
              <Link 
                key={video._id.toString()} 
                href={`/videos/${video._id.toString()}`}
                className="group"
              >
                <Card className="hover:shadow-md transition-shadow cursor-pointer group-hover:border-primary">
                  <CardHeader>
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="line-clamp-2 leading-tight flex-1 group-hover:text-primary transition-colors">
                          {video.title}
                        </CardTitle>
                        {/* AI Generation Badge */}
                        {video.aiGenerated ? (
                          <div className="flex items-center gap-1 px-2 py-1 bg-violet-100 text-violet-700 rounded-full text-xs font-medium">
                            <BotIcon className="h-3 w-3" />
                            <span>AI</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                            <UserIcon className="h-3 w-3" />
                            <span>Manual</span>
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">
                          From: {video.listTitle}
                        </p>
                        {video.generationType && video.generationType !== 'manual-upload' && (
                          <p className="text-xs text-blue-600 font-medium">
                            {video.generationType === 'text-to-video' ? '📝 Text-to-Video' : '🖼️ Image-to-Video'}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {video.description && (
                        <CardDescription className="line-clamp-3">
                          {video.description}
                        </CardDescription>
                      )}
                      {/* Show generation prompt if available */}
                      {video.generationPrompt && (
                        <div className="mt-2 p-2 bg-gray-50 rounded-md">
                          <p className="text-xs text-gray-500 font-medium mb-1">Prompt:</p>
                          <p className="text-xs text-gray-700 line-clamp-2">
                            {video.generationPrompt}
                          </p>
                        </div>
                      )}
                      
                      {/* View Details Button - Edit only for Growth+ */}
                      <div className="pt-2">
                        {featureAccess.features.fullVideoEditor ? (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                          >
                            View & Edit Video
                          </Button>
                        ) : (
                          <div className="relative">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full opacity-60"
                              disabled
                            >
                              <LockIcon className="h-3 w-3 mr-1" />
                              View Only
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
