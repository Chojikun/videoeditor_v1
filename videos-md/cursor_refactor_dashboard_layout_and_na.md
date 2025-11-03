# Refactor dashboard layout and navigation
_Exported on 11/3/2025 at 15:46:05 EST from Cursor (2.0.43)_

---

**User**

@2025-11-03_17-15Z-refactor-dashboard-layout-and-navigation.md (9-11) 

---

**Cursor**


Reviewing the current dashboard structure to understand the layout.


Reviewing the layout file to understand the header structure:


Creating the left navigation component, then updating the layout and dashboard:


Creating the left navigation component and updating the necessary files:


```typescriptreact
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon 
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
}

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    requiresFeature: null as any,
    requiredPlan: null as any,
  },
  {
    label: "Story Generator",
    href: "/storytelling",
    icon: BookOpen,
    requiresFeature: "storytelling" as const,
    requiredPlan: PLANS.FREE,
  },
  {
    label: "Text-To-Image",
    href: "/text-to-image",
    icon: ImageIcon,
    requiresFeature: "textToImage" as const,
    requiredPlan: PLANS.FREE,
  },
  {
    label: "Text-To-Video",
    href: "/generate",
    icon: Sparkles,
    requiresFeature: "textToVideo" as const,
    requiredPlan: PLANS.BASIC,
  },
  {
    label: "Image-To-Video",
    href: "/gen-image-to-video",
    icon: ImagePlus,
    requiresFeature: "imageToVideo" as const,
    requiredPlan: PLANS.BASIC,
  },
  {
    label: "Multi-Story-Video",
    href: "/create-video-story",
    icon: FilmIcon,
    requiresFeature: "uploadVideo" as const,
    requiredPlan: PLANS.GROWTH,
  },
];

export function DashboardSidebar({ featureAccess }: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gray-50/50 border-r border-gray-200 min-h-screen p-4">
      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          const hasAccess = item.requiresFeature 
            ? featureAccess.features[item.requiresFeature]
            : true;

          const navLink = (
            <Link
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                "hover:bg-gray-100",
                isActive
                  ? "bg-gray-100 text-cyan-600"
                  : "text-gray-600 hover:text-gray-900",
                !hasAccess && "opacity-60 cursor-not-allowed"
              )}
            >
              <Icon className={cn(
                "h-5 w-5",
                isActive ? "text-cyan-600" : "text-gray-500"
              )} />
              <span>{item.label}</span>
            </Link>
          );

          if (!hasAccess && item.requiresFeature && item.requiredPlan) {
            return (
              <LockedFeatureOverlay key={item.href} requiredPlan={item.requiredPlan}>
                {navLink}
              </LockedFeatureOverlay>
            );
          }

          return <div key={item.href}>{navLink}</div>;
        })}
      </nav>
    </aside>
  );
}

```

Updating the layout to add Plan Status and View Plans next to the UserButton, then updating the dashboard:


```typescriptreact
import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Link from "next/link";
import {
  ClerkProvider,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { HeaderAuthButtons } from "@/components/auth-buttons";
import { HeaderPlanStatus } from "@/components/navigation/header-plan-status";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Video Editor",
  description: "A modern video editing application built with Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
        elements: {
          modalContent: "bg-background border border-border",
          modalCloseButton: "text-foreground hover:text-foreground/80",
          card: "bg-background border border-border shadow-lg",
          headerTitle: "text-foreground",
          headerSubtitle: "text-muted-foreground",
          formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
          formFieldInput: "bg-input border-border text-foreground",
          footerActionText: "text-muted-foreground",
          footerActionLink: "text-primary hover:text-primary/90",
          identityPreviewText: "text-foreground",
          identityPreviewEditButton: "text-primary hover:text-primary/90",
        }
      }}
    >
      <html lang="en" className="dark">
        <body
          className={`${poppins.variable} antialiased font-sans`}
        >
          <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
            <div className="container flex h-14 items-center justify-between px-4">
              <div className="flex items-center space-x-6">
                <Link href="/" className="text-lg font-semibold hover:text-primary transition-colors">
                  Video Editor
                </Link>
                <SignedIn>
                  <nav className="hidden md:flex items-center space-x-4">
                    <Link 
                      href="/dashboard" 
                      className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Dashboard
                    </Link>
                    <Link 
                      href="/generate" 
                      className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                      AI Video Generator
                    </Link>
                  </nav>
                </SignedIn>
              </div>
              <div className="flex items-center space-x-4">
                <SignedOut>
                  <HeaderAuthButtons />
                </SignedOut>
                <SignedIn>
                  <UserButton 
                    afterSignOutUrl="/"
                    appearance={{
                      elements: {
                        avatarBox: "h-8 w-8"
                      }
                    }}
                  />
                </SignedIn>
              </div>
            </div>
          </header>
          <main className="flex-1">
            {children}
          </main>
        </body>
      </html>
    </ClerkProvider>
  );
}

```

```typescriptreact
import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Link from "next/link";
import {
  ClerkProvider,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { HeaderAuthButtons } from "@/components/auth-buttons";
import { HeaderPlanStatus } from "@/components/navigation/header-plan-status";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Video Editor",
  description: "A modern video editing application built with Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
        elements: {
          modalContent: "bg-background border border-border",
          modalCloseButton: "text-foreground hover:text-foreground/80",
          card: "bg-background border border-border shadow-lg",
          headerTitle: "text-foreground",
          headerSubtitle: "text-muted-foreground",
          formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
          formFieldInput: "bg-input border-border text-foreground",
          footerActionText: "text-muted-foreground",
          footerActionLink: "text-primary hover:text-primary/90",
          identityPreviewText: "text-foreground",
          identityPreviewEditButton: "text-primary hover:text-primary/90",
        }
      }}
    >
      <html lang="en" className="dark">
        <body
          className={`${poppins.variable} antialiased font-sans`}
        >
          <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
            <div className="container flex h-14 items-center justify-between px-4">
              <div className="flex items-center space-x-6">
                <Link href="/" className="text-lg font-semibold hover:text-primary transition-colors">
                  Video Editor
                </Link>
              </div>
              <div className="flex items-center space-x-4">
                <SignedOut>
                  <HeaderAuthButtons />
                </SignedOut>
                <SignedIn>
                  <HeaderPlanStatus />
                  <UserButton 
                    afterSignOutUrl="/"
                    appearance={{
                      elements: {
                        avatarBox: "h-8 w-8"
                      }
                    }}
                  />
                </SignedIn>
              </div>
            </div>
          </header>
          <main className="flex-1">
            {children}
          </main>
        </body>
      </html>
    </ClerkProvider>
  );
}

```

```typescriptreact
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ZapIcon } from "lucide-react";
import { getUserPlan, getFeatureAccessSummary } from "@/lib/feature-access";
import { getPlanName, PLANS } from "@/lib/billing-constants";

export async function HeaderPlanStatus() {
  const { userId } = await auth();
  
  if (!userId) {
    return null;
  }

  const userPlan = await getUserPlan();
  const featureAccess = await getFeatureAccessSummary();

  return (
    <div className="flex items-center gap-3">
      <Badge 
        variant="outline" 
        className="px-3 py-1.5 bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200 text-violet-700 font-medium"
      >
        <ZapIcon className="h-3 w-3 mr-1" />
        {getPlanName(userPlan)} Plan
      </Badge>
      <Link href="/pricing">
        <Button 
          variant="ghost" 
          size="sm"
          className="gap-2"
        >
          <span className="text-sm">View Plans</span>
        </Button>
      </Link>
    </div>
  );
}

```

Updating the dashboard page to integrate the left navigation and remove the generate buttons:


```typescriptreact
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { VideoIcon, SparklesIcon, ImageIcon, UploadIcon, BotIcon, UserIcon, FilmIcon, Share2Icon, ListIcon, BookOpenIcon, Calendar, LockIcon, ZapIcon } from "lucide-react";
import { db } from "@/db";
import { Video } from "@/db/schema";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import { getFeatureAccessSummary, getUserPlan } from "@/lib/feature-access";
import { LockedFeatureOverlay, UpgradePromptCard } from "@/components/billing/locked-feature";
import { PLANS, getPlanName } from "@/lib/billing-constants";
import { DashboardSidebar } from "@/components/navigation/dashboard-sidebar";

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

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Quick Navigation */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Current Plan Badge */}
        <Badge variant="outline" className="px-3 py-1.5 bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200 text-violet-700 font-medium">
          <ZapIcon className="h-3 w-3 mr-1" />
          {getPlanName(userPlan)} Plan
        </Badge>

        {/* Upload Button - Only for Growth & Pro plans */}
        {featureAccess.features.uploadVideo ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="default" className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg">
                <UploadIcon className="h-4 w-4" />
                Upload
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem asChild>
                <ImageUploadForm 
                  triggerButton={
                    <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <ImageIcon className="h-4 w-4" />
                      Image
                    </button>
                  }
                />
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <VideoUploadForm 
                  triggerButton={
                    <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <VideoIcon className="h-4 w-4" />
                      Video
                    </button>
                  }
                />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
            <Button variant="default" className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg">
              <UploadIcon className="h-4 w-4" />
              Upload
            </Button>
          </LockedFeatureOverlay>
        )}

        {/* Lists Button - Only for Pro plan */}
        {userPlan === PLANS.PRO ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <ListIcon className="h-4 w-4" />
                Lists
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem asChild>
                <Link href="/image-lists" className="cursor-pointer w-full flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  Image Lists
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/video-lists" className="cursor-pointer w-full flex items-center gap-2">
                  <VideoIcon className="h-4 w-4" />
                  Video Lists
                </Link>
              </DropdownMenuItem>
              {featureAccess.features.scheduleUpload && (
                <DropdownMenuItem asChild>
                  <Link href="/schedule-upload" className="cursor-pointer w-full flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Schedule Uploads
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
            <Button variant="outline" className="gap-2">
              <ListIcon className="h-4 w-4" />
              Lists
            </Button>
          </LockedFeatureOverlay>
        )}

        <Link href="/pricing">
          <Button variant="ghost" className="gap-2">
            <ZapIcon className="h-4 w-4" />
            {userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
          </Button>
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your video projects and create stunning content.
          </p>
        </div>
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
      </div>

      <Separator />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 max-w-4xl">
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
          <div className="flex gap-3 flex-wrap justify-center">
            {featureAccess.features.storytelling && (
              <Link href="/storytelling">
                <Button className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white">
                  <BookOpenIcon className="h-4 w-4" />
                  AI Generate Storytelling
                </Button>
              </Link>
            )}
            {featureAccess.features.textToImage && (
              <Link href="/text-to-image">
                <Button className="gap-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white">
                  <ImageIcon className="h-4 w-4" />
                  Text to Image
                </Button>
              </Link>
            )}
            {featureAccess.features.textToVideo && (
              <Link href="/generate">
                <Button className="gap-2">
                  <SparklesIcon className="h-4 w-4" />
                  Generate AI Text to Video
                </Button>
              </Link>
            )}
            {featureAccess.features.imageToVideo && (
              <Link href="/gen-image-to-video">
                <Button className="gap-2" variant="outline">
                  <ImageIcon className="h-4 w-4" />
                  Generate AI Image to Video
                </Button>
              </Link>
            )}
            {featureAccess.features.uploadVideo && (
              <Link href="/create-video-story">
                <Button className="gap-2" variant="outline">
                  <FilmIcon className="h-4 w-4" />
                  Create Video Story
                </Button>
              </Link>
            )}
          </div>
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
  );
}

```

```typescriptreact
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { VideoIcon, SparklesIcon, ImageIcon, UploadIcon, BotIcon, UserIcon, FilmIcon, Share2Icon, ListIcon, BookOpenIcon, Calendar, LockIcon, ZapIcon } from "lucide-react";
import { db } from "@/db";
import { Video } from "@/db/schema";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import { getFeatureAccessSummary, getUserPlan } from "@/lib/feature-access";
import { LockedFeatureOverlay, UpgradePromptCard } from "@/components/billing/locked-feature";
import { PLANS, getPlanName } from "@/lib/billing-constants";
import { DashboardSidebar } from "@/components/navigation/dashboard-sidebar";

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

  return (
    <div className="flex min-h-screen">
      {/* Left Navigation Sidebar */}
      <DashboardSidebar featureAccess={featureAccess} />
      
      {/* Main Content */}
      <div className="flex-1 container mx-auto p-6 space-y-8">
        {/* Quick Navigation */}
        <div className="flex items-center gap-3 flex-wrap">

        {/* Upload Button - Only for Growth & Pro plans */}
        {featureAccess.features.uploadVideo ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="default" className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg">
                <UploadIcon className="h-4 w-4" />
                Upload
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem asChild>
                <ImageUploadForm 
                  triggerButton={
                    <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <ImageIcon className="h-4 w-4" />
                      Image
                    </button>
                  }
                />
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <VideoUploadForm 
                  triggerButton={
                    <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <VideoIcon className="h-4 w-4" />
                      Video
                    </button>
                  }
                />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
            <Button variant="default" className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg">
              <UploadIcon className="h-4 w-4" />
              Upload
            </Button>
          </LockedFeatureOverlay>
        )}

        {/* Lists Button - Only for Pro plan */}
        {userPlan === PLANS.PRO ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <ListIcon className="h-4 w-4" />
                Lists
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem asChild>
                <Link href="/image-lists" className="cursor-pointer w-full flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  Image Lists
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/video-lists" className="cursor-pointer w-full flex items-center gap-2">
                  <VideoIcon className="h-4 w-4" />
                  Video Lists
                </Link>
              </DropdownMenuItem>
              {featureAccess.features.scheduleUpload && (
                <DropdownMenuItem asChild>
                  <Link href="/schedule-upload" className="cursor-pointer w-full flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Schedule Uploads
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
            <Button variant="outline" className="gap-2">
              <ListIcon className="h-4 w-4" />
              Lists
            </Button>
          </LockedFeatureOverlay>
        )}

        <Link href="/pricing">
          <Button variant="ghost" className="gap-2">
            <ZapIcon className="h-4 w-4" />
            {userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
          </Button>
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your video projects and create stunning content.
          </p>
        </div>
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
      </div>

      <Separator />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 max-w-4xl">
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
          <div className="flex gap-3 flex-wrap justify-center">
            {featureAccess.features.storytelling && (
              <Link href="/storytelling">
                <Button className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white">
                  <BookOpenIcon className="h-4 w-4" />
                  AI Generate Storytelling
                </Button>
              </Link>
            )}
            {featureAccess.features.textToImage && (
              <Link href="/text-to-image">
                <Button className="gap-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white">
                  <ImageIcon className="h-4 w-4" />
                  Text to Image
                </Button>
              </Link>
            )}
            {featureAccess.features.textToVideo && (
              <Link href="/generate">
                <Button className="gap-2">
                  <SparklesIcon className="h-4 w-4" />
                  Generate AI Text to Video
                </Button>
              </Link>
            )}
            {featureAccess.features.imageToVideo && (
              <Link href="/gen-image-to-video">
                <Button className="gap-2" variant="outline">
                  <ImageIcon className="h-4 w-4" />
                  Generate AI Image to Video
                </Button>
              </Link>
            )}
            {featureAccess.features.uploadVideo && (
              <Link href="/create-video-story">
                <Button className="gap-2" variant="outline">
                  <FilmIcon className="h-4 w-4" />
                  Create Video Story
                </Button>
              </Link>
            )}
          </div>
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
  );
}

```

```typescriptreact
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { VideoIcon, SparklesIcon, ImageIcon, UploadIcon, BotIcon, UserIcon, FilmIcon, Share2Icon, ListIcon, BookOpenIcon, Calendar, LockIcon, ZapIcon } from "lucide-react";
import { db } from "@/db";
import { Video } from "@/db/schema";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import { getFeatureAccessSummary, getUserPlan } from "@/lib/feature-access";
import { LockedFeatureOverlay, UpgradePromptCard } from "@/components/billing/locked-feature";
import { PLANS, getPlanName } from "@/lib/billing-constants";
import { DashboardSidebar } from "@/components/navigation/dashboard-sidebar";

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

  return (
    <div className="flex min-h-screen">
      {/* Left Navigation Sidebar */}
      <DashboardSidebar featureAccess={featureAccess} />
      
      {/* Main Content */}
      <div className="flex-1 container mx-auto p-6 space-y-8">
        {/* Quick Navigation */}
        <div className="flex items-center gap-3 flex-wrap">

        {/* Upload Button - Only for Growth & Pro plans */}
        {featureAccess.features.uploadVideo ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="default" className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg">
                <UploadIcon className="h-4 w-4" />
                Upload
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem asChild>
                <ImageUploadForm 
                  triggerButton={
                    <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <ImageIcon className="h-4 w-4" />
                      Image
                    </button>
                  }
                />
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <VideoUploadForm 
                  triggerButton={
                    <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <VideoIcon className="h-4 w-4" />
                      Video
                    </button>
                  }
                />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
            <Button variant="default" className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg">
              <UploadIcon className="h-4 w-4" />
              Upload
            </Button>
          </LockedFeatureOverlay>
        )}

        {/* Lists Button - Only for Pro plan */}
        {userPlan === PLANS.PRO ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <ListIcon className="h-4 w-4" />
                Lists
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem asChild>
                <Link href="/image-lists" className="cursor-pointer w-full flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  Image Lists
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/video-lists" className="cursor-pointer w-full flex items-center gap-2">
                  <VideoIcon className="h-4 w-4" />
                  Video Lists
                </Link>
              </DropdownMenuItem>
              {featureAccess.features.scheduleUpload && (
                <DropdownMenuItem asChild>
                  <Link href="/schedule-upload" className="cursor-pointer w-full flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Schedule Uploads
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
            <Button variant="outline" className="gap-2">
              <ListIcon className="h-4 w-4" />
              Lists
            </Button>
          </LockedFeatureOverlay>
        )}

        <Link href="/pricing">
          <Button variant="ghost" className="gap-2">
            <ZapIcon className="h-4 w-4" />
            {userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
          </Button>
        </Link>
      </div>

        {/* Header */}
        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Manage your video projects and create stunning content.
            </p>
          </div>
        </div>

      <Separator />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 max-w-4xl">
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
          <div className="flex gap-3 flex-wrap justify-center">
            {featureAccess.features.storytelling && (
              <Link href="/storytelling">
                <Button className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white">
                  <BookOpenIcon className="h-4 w-4" />
                  AI Generate Storytelling
                </Button>
              </Link>
            )}
            {featureAccess.features.textToImage && (
              <Link href="/text-to-image">
                <Button className="gap-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white">
                  <ImageIcon className="h-4 w-4" />
                  Text to Image
                </Button>
              </Link>
            )}
            {featureAccess.features.textToVideo && (
              <Link href="/generate">
                <Button className="gap-2">
                  <SparklesIcon className="h-4 w-4" />
                  Generate AI Text to Video
                </Button>
              </Link>
            )}
            {featureAccess.features.imageToVideo && (
              <Link href="/gen-image-to-video">
                <Button className="gap-2" variant="outline">
                  <ImageIcon className="h-4 w-4" />
                  Generate AI Image to Video
                </Button>
              </Link>
            )}
            {featureAccess.features.uploadVideo && (
              <Link href="/create-video-story">
                <Button className="gap-2" variant="outline">
                  <FilmIcon className="h-4 w-4" />
                  Create Video Story
                </Button>
              </Link>
            )}
          </div>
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
  );
}

```

```typescriptreact
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { VideoIcon, SparklesIcon, ImageIcon, UploadIcon, BotIcon, UserIcon, FilmIcon, Share2Icon, ListIcon, BookOpenIcon, Calendar, LockIcon, ZapIcon } from "lucide-react";
import { db } from "@/db";
import { Video } from "@/db/schema";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import { getFeatureAccessSummary, getUserPlan } from "@/lib/feature-access";
import { LockedFeatureOverlay, UpgradePromptCard } from "@/components/billing/locked-feature";
import { PLANS, getPlanName } from "@/lib/billing-constants";
import { DashboardSidebar } from "@/components/navigation/dashboard-sidebar";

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

  return (
    <div className="flex min-h-screen">
      {/* Left Navigation Sidebar */}
      <DashboardSidebar featureAccess={featureAccess} />
      
      {/* Main Content */}
      <div className="flex-1 container mx-auto p-6 space-y-8">
        {/* Quick Navigation */}
        <div className="flex items-center gap-3 flex-wrap">

        {/* Upload Button - Only for Growth & Pro plans */}
        {featureAccess.features.uploadVideo ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="default" className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg">
                <UploadIcon className="h-4 w-4" />
                Upload
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem asChild>
                <ImageUploadForm 
                  triggerButton={
                    <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <ImageIcon className="h-4 w-4" />
                      Image
                    </button>
                  }
                />
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <VideoUploadForm 
                  triggerButton={
                    <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <VideoIcon className="h-4 w-4" />
                      Video
                    </button>
                  }
                />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
            <Button variant="default" className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg">
              <UploadIcon className="h-4 w-4" />
              Upload
            </Button>
          </LockedFeatureOverlay>
        )}

        {/* Lists Button - Only for Pro plan */}
        {userPlan === PLANS.PRO ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <ListIcon className="h-4 w-4" />
                Lists
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem asChild>
                <Link href="/image-lists" className="cursor-pointer w-full flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  Image Lists
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/video-lists" className="cursor-pointer w-full flex items-center gap-2">
                  <VideoIcon className="h-4 w-4" />
                  Video Lists
                </Link>
              </DropdownMenuItem>
              {featureAccess.features.scheduleUpload && (
                <DropdownMenuItem asChild>
                  <Link href="/schedule-upload" className="cursor-pointer w-full flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Schedule Uploads
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
            <Button variant="outline" className="gap-2">
              <ListIcon className="h-4 w-4" />
              Lists
            </Button>
          </LockedFeatureOverlay>
        )}

        <Link href="/pricing">
          <Button variant="ghost" className="gap-2">
            <ZapIcon className="h-4 w-4" />
            {userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
          </Button>
        </Link>
      </div>

        {/* Header */}
        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Manage your video projects and create stunning content.
            </p>
          </div>
        </div>

      <Separator />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 max-w-4xl">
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
          <div className="flex gap-3 flex-wrap justify-center">
            {featureAccess.features.storytelling && (
              <Link href="/storytelling">
                <Button className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white">
                  <BookOpenIcon className="h-4 w-4" />
                  AI Generate Storytelling
                </Button>
              </Link>
            )}
            {featureAccess.features.textToImage && (
              <Link href="/text-to-image">
                <Button className="gap-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white">
                  <ImageIcon className="h-4 w-4" />
                  Text to Image
                </Button>
              </Link>
            )}
            {featureAccess.features.textToVideo && (
              <Link href="/generate">
                <Button className="gap-2">
                  <SparklesIcon className="h-4 w-4" />
                  Generate AI Text to Video
                </Button>
              </Link>
            )}
            {featureAccess.features.imageToVideo && (
              <Link href="/gen-image-to-video">
                <Button className="gap-2" variant="outline">
                  <ImageIcon className="h-4 w-4" />
                  Generate AI Image to Video
                </Button>
              </Link>
            )}
            {featureAccess.features.uploadVideo && (
              <Link href="/create-video-story">
                <Button className="gap-2" variant="outline">
                  <FilmIcon className="h-4 w-4" />
                  Create Video Story
                </Button>
              </Link>
            )}
          </div>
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

```

Removing duplicate buttons from the "Your Videos" section and updating the sidebar to use cyan/violet accent colors:


```typescriptreact
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { VideoIcon, SparklesIcon, ImageIcon, UploadIcon, BotIcon, UserIcon, FilmIcon, Share2Icon, ListIcon, BookOpenIcon, Calendar, LockIcon, ZapIcon } from "lucide-react";
import { db } from "@/db";
import { Video } from "@/db/schema";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import { getFeatureAccessSummary, getUserPlan } from "@/lib/feature-access";
import { LockedFeatureOverlay, UpgradePromptCard } from "@/components/billing/locked-feature";
import { PLANS, getPlanName } from "@/lib/billing-constants";
import { DashboardSidebar } from "@/components/navigation/dashboard-sidebar";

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

  return (
    <div className="flex min-h-screen">
      {/* Left Navigation Sidebar */}
      <DashboardSidebar featureAccess={featureAccess} />
      
      {/* Main Content */}
      <div className="flex-1 container mx-auto p-6 space-y-8">
        {/* Quick Navigation */}
        <div className="flex items-center gap-3 flex-wrap">

        {/* Upload Button - Only for Growth & Pro plans */}
        {featureAccess.features.uploadVideo ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="default" className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg">
                <UploadIcon className="h-4 w-4" />
                Upload
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem asChild>
                <ImageUploadForm 
                  triggerButton={
                    <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <ImageIcon className="h-4 w-4" />
                      Image
                    </button>
                  }
                />
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <VideoUploadForm 
                  triggerButton={
                    <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <VideoIcon className="h-4 w-4" />
                      Video
                    </button>
                  }
                />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
            <Button variant="default" className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg">
              <UploadIcon className="h-4 w-4" />
              Upload
            </Button>
          </LockedFeatureOverlay>
        )}

        {/* Lists Button - Only for Pro plan */}
        {userPlan === PLANS.PRO ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <ListIcon className="h-4 w-4" />
                Lists
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem asChild>
                <Link href="/image-lists" className="cursor-pointer w-full flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  Image Lists
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/video-lists" className="cursor-pointer w-full flex items-center gap-2">
                  <VideoIcon className="h-4 w-4" />
                  Video Lists
                </Link>
              </DropdownMenuItem>
              {featureAccess.features.scheduleUpload && (
                <DropdownMenuItem asChild>
                  <Link href="/schedule-upload" className="cursor-pointer w-full flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Schedule Uploads
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
            <Button variant="outline" className="gap-2">
              <ListIcon className="h-4 w-4" />
              Lists
            </Button>
          </LockedFeatureOverlay>
        )}

        <Link href="/pricing">
          <Button variant="ghost" className="gap-2">
            <ZapIcon className="h-4 w-4" />
            {userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
          </Button>
        </Link>
      </div>

        {/* Header */}
        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Manage your video projects and create stunning content.
            </p>
          </div>
        </div>

      <Separator />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 max-w-4xl">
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

```

```typescriptreact
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon 
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
}

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    requiresFeature: null as any,
    requiredPlan: null as any,
  },
  {
    label: "Story Generator",
    href: "/storytelling",
    icon: BookOpen,
    requiresFeature: "storytelling" as const,
    requiredPlan: PLANS.FREE,
  },
  {
    label: "Text-To-Image",
    href: "/text-to-image",
    icon: ImageIcon,
    requiresFeature: "textToImage" as const,
    requiredPlan: PLANS.FREE,
  },
  {
    label: "Text-To-Video",
    href: "/generate",
    icon: Sparkles,
    requiresFeature: "textToVideo" as const,
    requiredPlan: PLANS.BASIC,
  },
  {
    label: "Image-To-Video",
    href: "/gen-image-to-video",
    icon: ImagePlus,
    requiresFeature: "imageToVideo" as const,
    requiredPlan: PLANS.BASIC,
  },
  {
    label: "Multi-Story-Video",
    href: "/create-video-story",
    icon: FilmIcon,
    requiresFeature: "uploadVideo" as const,
    requiredPlan: PLANS.GROWTH,
  },
];

export function DashboardSidebar({ featureAccess }: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gray-50/50 border-r border-gray-200 min-h-screen p-4">
      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          const hasAccess = item.requiresFeature 
            ? featureAccess.features[item.requiresFeature]
            : true;

          // Determine if this is a "Generate" action (all except Dashboard)
          const isGenerateAction = item.href !== "/dashboard";
          
          const navLink = (
            <Link
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                "hover:bg-gray-100",
                isActive
                  ? isGenerateAction 
                    ? "bg-gray-100 text-cyan-600"
                    : "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:text-gray-900",
                !hasAccess && "opacity-60 cursor-not-allowed"
              )}
            >
              <Icon className={cn(
                "h-5 w-5",
                isActive 
                  ? isGenerateAction 
                    ? "text-cyan-600" 
                    : "text-gray-700"
                  : "text-gray-500"
              )} />
              <span>{item.label}</span>
            </Link>
          );

          if (!hasAccess && item.requiresFeature && item.requiredPlan) {
            return (
              <LockedFeatureOverlay key={item.href} requiredPlan={item.requiredPlan}>
                {navLink}
              </LockedFeatureOverlay>
            );
          }

          return <div key={item.href}>{navLink}</div>;
        })}
      </nav>
    </aside>
  );
}


```

Enhancing the sidebar with better visual grouping and dividers:


```typescriptreact
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon 
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
}

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    requiresFeature: null as any,
    requiredPlan: null as any,
    group: "main" as const,
  },
  {
    label: "Story Generator",
    href: "/storytelling",
    icon: BookOpen,
    requiresFeature: "storytelling" as const,
    requiredPlan: PLANS.FREE,
    group: "generate" as const,
  },
  {
    label: "Text-To-Image",
    href: "/text-to-image",
    icon: ImageIcon,
    requiresFeature: "textToImage" as const,
    requiredPlan: PLANS.FREE,
    group: "generate" as const,
  },
  {
    label: "Text-To-Video",
    href: "/generate",
    icon: Sparkles,
    requiresFeature: "textToVideo" as const,
    requiredPlan: PLANS.BASIC,
    group: "generate" as const,
  },
  {
    label: "Image-To-Video",
    href: "/gen-image-to-video",
    icon: ImagePlus,
    requiresFeature: "imageToVideo" as const,
    requiredPlan: PLANS.BASIC,
    group: "generate" as const,
  },
  {
    label: "Multi-Story-Video",
    href: "/create-video-story",
    icon: FilmIcon,
    requiresFeature: "uploadVideo" as const,
    requiredPlan: PLANS.GROWTH,
    group: "generate" as const,
  },
];

export function DashboardSidebar({ featureAccess }: DashboardSidebarProps) {
  const pathname = usePathname();

  const mainItems = navItems.filter(item => item.group === "main");
  const generateItems = navItems.filter(item => item.group === "generate");

  const renderNavItem = (item: typeof navItems[0]) => {
    const Icon = item.icon;
    const isActive = pathname === item.href;
    const hasAccess = item.requiresFeature 
      ? featureAccess.features[item.requiresFeature]
      : true;

    // Determine if this is a "Generate" action (all except Dashboard)
    const isGenerateAction = item.href !== "/dashboard";
    
    const navLink = (
      <Link
        href={item.href}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
          "hover:bg-gray-100",
          isActive
            ? isGenerateAction 
              ? "bg-gray-100 text-cyan-600"
              : "bg-gray-100 text-gray-900"
            : "text-gray-600 hover:text-gray-900",
          !hasAccess && "opacity-60 cursor-not-allowed"
        )}
      >
        <Icon className={cn(
          "h-5 w-5",
          isActive 
            ? isGenerateAction 
              ? "text-cyan-600" 
              : "text-gray-700"
            : "text-gray-500"
        )} />
        <span>{item.label}</span>
      </Link>
    );

    if (!hasAccess && item.requiresFeature && item.requiredPlan) {
      return (
        <LockedFeatureOverlay key={item.href} requiredPlan={item.requiredPlan}>
          {navLink}
        </LockedFeatureOverlay>
      );
    }

    return <div key={item.href}>{navLink}</div>;
  };

  return (
    <aside className="w-64 bg-gray-50/50 border-r border-gray-200 min-h-screen">
      <nav className="p-4 space-y-4">
        {/* Main Navigation Group */}
        <div className="space-y-1">
          {mainItems.map(renderNavItem)}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Generate Actions Group */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Generate
            </span>
          </div>
          {generateItems.map(renderNavItem)}
        </div>
      </nav>
    </aside>
  );
}
```

Reading the current sidebar file and updating it:


```typescriptreact
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon 
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
}

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    requiresFeature: null as any,
    requiredPlan: null as any,
  },
  {
    label: "Story Generator",
    href: "/storytelling",
    icon: BookOpen,
    requiresFeature: "storytelling" as const,
    requiredPlan: PLANS.FREE,
  },
  {
    label: "Text-To-Image",
    href: "/text-to-image",
    icon: ImageIcon,
    requiresFeature: "textToImage" as const,
    requiredPlan: PLANS.FREE,
  },
  {
    label: "Text-To-Video",
    href: "/generate",
    icon: Sparkles,
    requiresFeature: "textToVideo" as const,
    requiredPlan: PLANS.BASIC,
  },
  {
    label: "Image-To-Video",
    href: "/gen-image-to-video",
    icon: ImagePlus,
    requiresFeature: "imageToVideo" as const,
    requiredPlan: PLANS.BASIC,
  },
  {
    label: "Multi-Story-Video",
    href: "/create-video-story",
    icon: FilmIcon,
    requiresFeature: "uploadVideo" as const,
    requiredPlan: PLANS.GROWTH,
  },
];

export function DashboardSidebar({ featureAccess }: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gray-50/50 border-r border-gray-200 min-h-screen p-4">
      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          const hasAccess = item.requiresFeature 
            ? featureAccess.features[item.requiresFeature]
            : true;

          // Determine if this is a "Generate" action (all except Dashboard)
          const isGenerateAction = item.href !== "/dashboard";
          
          const navLink = (
            <Link
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                "hover:bg-gray-100",
                isActive
                  ? isGenerateAction 
                    ? "bg-gray-100 text-cyan-600"
                    : "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:text-gray-900",
                !hasAccess && "opacity-60 cursor-not-allowed"
              )}
            >
              <Icon className={cn(
                "h-5 w-5",
                isActive 
                  ? isGenerateAction 
                    ? "text-cyan-600" 
                    : "text-gray-700"
                  : "text-gray-500"
              )} />
              <span>{item.label}</span>
            </Link>
          );

          if (!hasAccess && item.requiresFeature && item.requiredPlan) {
            return (
              <LockedFeatureOverlay key={item.href} requiredPlan={item.requiredPlan}>
                {navLink}
              </LockedFeatureOverlay>
            );
          }

          return <div key={item.href}>{navLink}</div>;
        })}
      </nav>
    </aside>
  );
}


```

```typescriptreact
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon 
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
}

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    requiresFeature: null as any,
    requiredPlan: null as any,
    group: "main" as const,
  },
  {
    label: "Story Generator",
    href: "/storytelling",
    icon: BookOpen,
    requiresFeature: "storytelling" as const,
    requiredPlan: PLANS.FREE,
    group: "generate" as const,
  },
  {
    label: "Text-To-Image",
    href: "/text-to-image",
    icon: ImageIcon,
    requiresFeature: "textToImage" as const,
    requiredPlan: PLANS.FREE,
    group: "generate" as const,
  },
  {
    label: "Text-To-Video",
    href: "/generate",
    icon: Sparkles,
    requiresFeature: "textToVideo" as const,
    requiredPlan: PLANS.BASIC,
    group: "generate" as const,
  },
  {
    label: "Image-To-Video",
    href: "/gen-image-to-video",
    icon: ImagePlus,
    requiresFeature: "imageToVideo" as const,
    requiredPlan: PLANS.BASIC,
    group: "generate" as const,
  },
  {
    label: "Multi-Story-Video",
    href: "/create-video-story",
    icon: FilmIcon,
    requiresFeature: "uploadVideo" as const,
    requiredPlan: PLANS.GROWTH,
    group: "generate" as const,
  },
];

export function DashboardSidebar({ featureAccess }: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gray-50/50 border-r border-gray-200 min-h-screen p-4">
      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          const hasAccess = item.requiresFeature 
            ? featureAccess.features[item.requiresFeature]
            : true;

          // Determine if this is a "Generate" action (all except Dashboard)
          const isGenerateAction = item.href !== "/dashboard";
          
          const navLink = (
            <Link
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                "hover:bg-gray-100",
                isActive
                  ? isGenerateAction 
                    ? "bg-gray-100 text-cyan-600"
                    : "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:text-gray-900",
                !hasAccess && "opacity-60 cursor-not-allowed"
              )}
            >
              <Icon className={cn(
                "h-5 w-5",
                isActive 
                  ? isGenerateAction 
                    ? "text-cyan-600" 
                    : "text-gray-700"
                  : "text-gray-500"
              )} />
              <span>{item.label}</span>
            </Link>
          );

          if (!hasAccess && item.requiresFeature && item.requiredPlan) {
            return (
              <LockedFeatureOverlay key={item.href} requiredPlan={item.requiredPlan}>
                {navLink}
              </LockedFeatureOverlay>
            );
          }

          return <div key={item.href}>{navLink}</div>;
        })}
      </nav>
    </aside>
  );
}


```

```typescriptreact
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon 
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
}

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    requiresFeature: null as any,
    requiredPlan: null as any,
    group: "main" as const,
  },
  {
    label: "Story Generator",
    href: "/storytelling",
    icon: BookOpen,
    requiresFeature: "storytelling" as const,
    requiredPlan: PLANS.FREE,
    group: "generate" as const,
  },
  {
    label: "Text-To-Image",
    href: "/text-to-image",
    icon: ImageIcon,
    requiresFeature: "textToImage" as const,
    requiredPlan: PLANS.FREE,
    group: "generate" as const,
  },
  {
    label: "Text-To-Video",
    href: "/generate",
    icon: Sparkles,
    requiresFeature: "textToVideo" as const,
    requiredPlan: PLANS.BASIC,
    group: "generate" as const,
  },
  {
    label: "Image-To-Video",
    href: "/gen-image-to-video",
    icon: ImagePlus,
    requiresFeature: "imageToVideo" as const,
    requiredPlan: PLANS.BASIC,
    group: "generate" as const,
  },
  {
    label: "Multi-Story-Video",
    href: "/create-video-story",
    icon: FilmIcon,
    requiresFeature: "uploadVideo" as const,
    requiredPlan: PLANS.GROWTH,
    group: "generate" as const,
  },
];

export function DashboardSidebar({ featureAccess }: DashboardSidebarProps) {
  const pathname = usePathname();

  const mainItems = navItems.filter(item => item.group === "main");
  const generateItems = navItems.filter(item => item.group === "generate");

  const renderNavItem = (item: typeof navItems[0]) => {
    const Icon = item.icon;
    const isActive = pathname === item.href;
    const hasAccess = item.requiresFeature 
      ? featureAccess.features[item.requiresFeature]
      : true;

    // Determine if this is a "Generate" action (all except Dashboard)
    const isGenerateAction = item.href !== "/dashboard";
    
    const navLink = (
      <Link
        href={item.href}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
          "hover:bg-gray-100",
          isActive
            ? isGenerateAction 
              ? "bg-gray-100 text-cyan-600"
              : "bg-gray-100 text-gray-900"
            : "text-gray-600 hover:text-gray-900",
          !hasAccess && "opacity-60 cursor-not-allowed"
        )}
      >
        <Icon className={cn(
          "h-5 w-5",
          isActive 
            ? isGenerateAction 
              ? "text-cyan-600" 
              : "text-gray-700"
            : "text-gray-500"
        )} />
        <span>{item.label}</span>
      </Link>
    );

    if (!hasAccess && item.requiresFeature && item.requiredPlan) {
      return (
        <LockedFeatureOverlay key={item.href} requiredPlan={item.requiredPlan}>
          {navLink}
        </LockedFeatureOverlay>
      );
    }

    return <div key={item.href}>{navLink}</div>;
  };

  return (
    <aside className="w-64 bg-gray-50/50 border-r border-gray-200 min-h-screen">
      <nav className="p-4 space-y-4">
        {/* Main Navigation Group */}
        <div className="space-y-1">
          {mainItems.map(renderNavItem)}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Generate Actions Group */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Generate
            </span>
          </div>
          {generateItems.map(renderNavItem)}
        </div>
      </nav>
    </aside>
  );
}


```

Refactor complete. Summary:

## Completed changes

1. Created left navigation sidebar (`src/components/navigation/dashboard-sidebar.tsx`)
   - Grey icons with visual grouping
   - Light-gray background containers
   - Thin dividers between sections
   - "Generate" section label
   - Cyan accent color for active Generate actions

2. Updated layout (`src/app/layout.tsx`)
   - Removed "Dashboard" and "AI Video Generator" links from top navigation
   - Added Plan Status badge and "View Plans" button next to Clerk User Icon

3. Updated dashboard page (`src/app/dashboard/page.tsx`)
   - Removed all generate buttons from header
   - Integrated left navigation sidebar
   - Removed duplicate Plan Status badge (now in header)
   - Removed duplicate generate buttons from "Your Videos" section

4. Applied accent color
   - Single cyan accent color (`text-cyan-600`) for all Generate actions in navigation
   - Dashboard link uses standard gray when active

## Navigation structure

The left sidebar includes:
- Dashboard (main navigation)
- Separator
- Generate section with:
  - Story Generator
  - Text-To-Image
  - Text-To-Video
  - Image-To-Video
  - Multi-Story-Video

All features respect plan-based access control and show locked states when unavailable. The sidebar uses grey icons with a light-gray background and thin dividers for visual grouping.

