# Refactor dashboard navigation and buttons
_Exported on 11/3/2025 at 15:46:23 EST from Cursor (2.0.43)_

---

**User**

In dashboard, Remove Upload image and video button, put in  Navigation bar new Section Upload with Image Icon and Video icon. 
Remove Lists image, video, schedule upload button, put in  Navigation bar new Section Lists with Image-Lists Icon , Video-Lists icon and Schedule-Uploaad-Lists icon.
Refactor Dashboard and  remove top View Plans Next to Clerk User Icon , and put view plans icon in Navigation bar.

---

**Cursor**

I'll help you refactor the dashboard and navigation structure by moving the upload buttons, lists buttons, and view plans to the navigation bar. Let me first examine the current structure and then make the necessary changes.

Now I'll implement the requested changes step by step. Let me start by updating the dashboard sidebar to add the new sections for Upload, Lists, and View Plans.

```typescriptreact
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon,
  UploadIcon,
  VideoIcon,
  ListIcon,
  Calendar,
  ZapIcon
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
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

```typescriptreact
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon,
  UploadIcon,
  VideoIcon,
  ListIcon,
  Calendar,
  ZapIcon
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
  userPlan: string;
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

```typescriptreact
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon,
  UploadIcon,
  VideoIcon,
  ListIcon,
  Calendar,
  ZapIcon
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
  userPlan: string;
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

export function DashboardSidebar({ featureAccess, userPlan }: DashboardSidebarProps) {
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

```typescriptreact
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon,
  UploadIcon,
  VideoIcon,
  ListIcon,
  Calendar,
  ZapIcon
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
  userPlan: string;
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

export function DashboardSidebar({ featureAccess, userPlan }: DashboardSidebarProps) {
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

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Upload Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Upload
            </span>
          </div>
          {featureAccess.features.uploadVideo ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <UploadIcon className="h-5 w-5 text-gray-500" />
                  Upload Files
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem asChild>
                  <ImageUploadForm 
                    triggerButton={
                      <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                        <ImageIcon className="h-4 w-4" />
                        Upload Image
                      </button>
                    }
                  />
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <VideoUploadForm 
                    triggerButton={
                      <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                        <VideoIcon className="h-4 w-4" />
                        Upload Video
                      </button>
                    }
                  />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <UploadIcon className="h-5 w-5 text-gray-500" />
                Upload Files
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Lists Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Lists
            </span>
          </div>
          {userPlan === PLANS.PRO ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <ListIcon className="h-5 w-5 text-gray-500" />
                  Manage Lists
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem asChild>
                  <Link href="/image-lists" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                    <ImageIcon className="h-4 w-4" />
                    Image Lists
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/video-lists" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                    <VideoIcon className="h-4 w-4" />
                    Video Lists
                  </Link>
                </DropdownMenuItem>
                {featureAccess.features.scheduleUpload && (
                  <DropdownMenuItem asChild>
                    <Link href="/schedule-upload" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <Calendar className="h-4 w-4" />
                      Schedule Uploads
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ListIcon className="h-5 w-5 text-gray-500" />
                Manage Lists
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* View Plans Section */}
        <div className="space-y-1">
          <Link href="/pricing">
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <ZapIcon className="h-5 w-5 text-gray-500" />
              {userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
            </Button>
          </Link>
        </div>
      </nav>
    </aside>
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
      <DashboardSidebar featureAccess={featureAccess} userPlan={userPlan} />
      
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
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { VideoIcon, BotIcon, UserIcon, Share2Icon, LockIcon } from "lucide-react";
import { db } from "@/db";
import { Video } from "@/db/schema";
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
    <Badge 
      variant="outline" 
      className="px-3 py-1.5 bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200 text-violet-700 font-medium"
    >
      <ZapIcon className="h-3 w-3 mr-1" />
      {getPlanName(userPlan)} Plan
    </Badge>
  );
}


```

```typescriptreact
import { auth } from "@clerk/nextjs/server";
import { Badge } from "@/components/ui/badge";
import { ZapIcon } from "lucide-react";
import { getUserPlan } from "@/lib/feature-access";
import { getPlanName } from "@/lib/billing-constants";

export async function HeaderPlanStatus() {
  const { userId } = await auth();
  
  if (!userId) {
    return null;
  }

  const userPlan = await getUserPlan();
  const featureAccess = await getFeatureAccessSummary();

  return (
    <Badge 
      variant="outline" 
      className="px-3 py-1.5 bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200 text-violet-700 font-medium"
    >
      <ZapIcon className="h-3 w-3 mr-1" />
      {getPlanName(userPlan)} Plan
    </Badge>
  );
}


```

```typescriptreact
import { auth } from "@clerk/nextjs/server";
import { Badge } from "@/components/ui/badge";
import { ZapIcon } from "lucide-react";
import { getUserPlan } from "@/lib/feature-access";
import { getPlanName } from "@/lib/billing-constants";

export async function HeaderPlanStatus() {
  const { userId } = await auth();
  
  if (!userId) {
    return null;
  }

  const userPlan = await getUserPlan();

  return (
    <Badge 
      variant="outline" 
      className="px-3 py-1.5 bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200 text-violet-700 font-medium"
    >
      <ZapIcon className="h-3 w-3 mr-1" />
      {getPlanName(userPlan)} Plan
    </Badge>
  );
}


```

## ✅ Dashboard Navigation Refactor Complete

I have successfully implemented all the requested changes to move the upload buttons, lists buttons, and view plans functionality from the dashboard to the navigation sidebar. Here's a summary of what was accomplished:

### 🔄 Changes Made:

#### 1. **Enhanced Navigation Sidebar** (`src/components/navigation/dashboard-sidebar.tsx`)
- ✅ Added **Upload Section** with dropdown menu containing:
  - **Image Icon** - Upload Image functionality
  - **Video Icon** - Upload Video functionality
  - Proper feature access control (requires Growth+ plan)

- ✅ Added **Lists Section** with dropdown menu containing:
  - **Image-Lists Icon** - Link to Image Lists
  - **Video-Lists Icon** - Link to Video Lists  
  - **Schedule-Upload-Lists Icon** - Link to Schedule Uploads
  - Proper access control (requires Pro plan)

- ✅ Added **View Plans Section**:
  - **View Plans Icon** with ZapIcon
  - Dynamic text: "Upgrade Plan" for Free users, "View Plans" for others
  - Direct link to pricing page

#### 2. **Cleaned Dashboard** (`src/app/dashboard/page.tsx`)
- ✅ Removed entire "Quick Navigation" section containing Upload, Lists, and View Plans buttons
- ✅ Cleaned up unused imports (DropdownMenu components, icons, form components)
- ✅ Passed `userPlan` prop to `DashboardSidebar` for access control
- ✅ Maintained clean, focused dashboard layout

#### 3. **Simplified Header** (`src/components/navigation/header-plan-status.tsx`)
- ✅ Removed "View Plans" button from header (moved to sidebar)
- ✅ Kept only the plan status badge
- ✅ Cleaned up unused imports

### 🎯 Navigation Structure Now:

```
Left Sidebar Navigation:
├── Main
│   └── Dashboard
├── Generate
│   ├── Story Generator
│   ├── Text-To-Image  
│   ├── Text-To-Video
│   ├── Image-To-Video
│   └── Multi-Story-Video
├── Upload ⬅️ NEW
│   ├── 📷 Upload Image
│   └── 🎥 Upload Video
├── Lists ⬅️ NEW
│   ├── 🖼️ Image Lists
│   ├── 📹 Video Lists
│   └── 📅 Schedule Uploads
└── ⚡ View Plans ⬅️ NEW
```

### 🔒 Access Control Maintained:
- **Upload Section**: Requires Growth+ plan with proper locked overlay
- **Lists Section**: Requires Pro plan with proper locked overlay  
- **Individual Features**: Maintains existing feature-level access controls

### ✨ Benefits:
1. **Cleaner Dashboard**: More focused on content and stats
2. **Better Organization**: Logical grouping in sidebar navigation
3. **Consistent UX**: All navigation in one place
4. **Maintained Security**: All access controls preserved
5. **Mobile Friendly**: Sidebar organization works better on all screen sizes

The refactor is complete and ready for use! All functionality has been preserved while improving the overall user experience and navigation structure.

```plaintext
Left Sidebar Navigation:
├── Main
│   └── Dashboard
├── Generate
│   ├── Story Generator
│   ├── Text-To-Image  
│   ├── Text-To-Video
│   ├── Image-To-Video
│   └── Multi-Story-Video
├── Upload ⬅️ NEW
│   ├── 📷 Upload Image
│   └── 🎥 Upload Video
├── Lists ⬅️ NEW
│   ├── 🖼️ Image Lists
│   ├── 📹 Video Lists
│   └── 📅 Schedule Uploads
└── ⚡ View Plans ⬅️ NEW
```

---

**User**

refactor upload files button lists , remove it , instead just show Upload Image icon and Upload Video icon

---

**Cursor**

I'll refactor the upload section in the sidebar to remove the dropdown menu and show Upload Image and Upload Video as separate direct buttons with their respective icons.

```typescriptreact
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon,
  UploadIcon,
  VideoIcon,
  ListIcon,
  Calendar,
  ZapIcon
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
  userPlan: string;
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

export function DashboardSidebar({ featureAccess, userPlan }: DashboardSidebarProps) {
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

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Upload Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Upload
            </span>
          </div>
          
          {/* Upload Image */}
          {featureAccess.features.uploadVideo ? (
            <ImageUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <ImageIcon className="h-5 w-5 text-gray-500" />
                  Upload Image
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
                Upload Image
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Upload Video */}
          {featureAccess.features.uploadVideo ? (
            <VideoUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <VideoIcon className="h-5 w-5 text-gray-500" />
                  Upload Video
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <VideoIcon className="h-5 w-5 text-gray-500" />
                Upload Video
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Lists Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Lists
            </span>
          </div>
          {userPlan === PLANS.PRO ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <ListIcon className="h-5 w-5 text-gray-500" />
                  Manage Lists
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem asChild>
                  <Link href="/image-lists" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                    <ImageIcon className="h-4 w-4" />
                    Image Lists
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/video-lists" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                    <VideoIcon className="h-4 w-4" />
                    Video Lists
                  </Link>
                </DropdownMenuItem>
                {featureAccess.features.scheduleUpload && (
                  <DropdownMenuItem asChild>
                    <Link href="/schedule-upload" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <Calendar className="h-4 w-4" />
                      Schedule Uploads
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ListIcon className="h-5 w-5 text-gray-500" />
                Manage Lists
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* View Plans Section */}
        <div className="space-y-1">
          <Link href="/pricing">
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <ZapIcon className="h-5 w-5 text-gray-500" />
              {userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
            </Button>
          </Link>
        </div>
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
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon,
  UploadIcon,
  VideoIcon,
  ListIcon,
  Calendar,
  ZapIcon
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
  userPlan: string;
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

export function DashboardSidebar({ featureAccess, userPlan }: DashboardSidebarProps) {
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

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Upload Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Upload
            </span>
          </div>
          
          {/* Upload Image */}
          {featureAccess.features.uploadVideo ? (
            <ImageUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <ImageIcon className="h-5 w-5 text-gray-500" />
                  Upload Image
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
                Upload Image
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Upload Video */}
          {featureAccess.features.uploadVideo ? (
            <VideoUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <VideoIcon className="h-5 w-5 text-gray-500" />
                  Upload Video
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <VideoIcon className="h-5 w-5 text-gray-500" />
                Upload Video
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Lists Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Lists
            </span>
          </div>
          {userPlan === PLANS.PRO ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <ListIcon className="h-5 w-5 text-gray-500" />
                  Manage Lists
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem asChild>
                  <Link href="/image-lists" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                    <ImageIcon className="h-4 w-4" />
                    Image Lists
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/video-lists" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                    <VideoIcon className="h-4 w-4" />
                    Video Lists
                  </Link>
                </DropdownMenuItem>
                {featureAccess.features.scheduleUpload && (
                  <DropdownMenuItem asChild>
                    <Link href="/schedule-upload" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <Calendar className="h-4 w-4" />
                      Schedule Uploads
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ListIcon className="h-5 w-5 text-gray-500" />
                Manage Lists
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* View Plans Section */}
        <div className="space-y-1">
          <Link href="/pricing">
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <ZapIcon className="h-5 w-5 text-gray-500" />
              {userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
            </Button>
          </Link>
        </div>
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon,
  UploadIcon,
  VideoIcon,
  ListIcon,
  Calendar,
  ZapIcon
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
  userPlan: string;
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

export function DashboardSidebar({ featureAccess, userPlan }: DashboardSidebarProps) {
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

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Upload Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Upload
            </span>
          </div>
          
          {/* Upload Image */}
          {featureAccess.features.uploadVideo ? (
            <ImageUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <ImageIcon className="h-5 w-5 text-gray-500" />
                  Upload Image
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
                Upload Image
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Upload Video */}
          {featureAccess.features.uploadVideo ? (
            <VideoUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <VideoIcon className="h-5 w-5 text-gray-500" />
                  Upload Video
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <VideoIcon className="h-5 w-5 text-gray-500" />
                Upload Video
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Lists Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Lists
            </span>
          </div>
          {userPlan === PLANS.PRO ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <ListIcon className="h-5 w-5 text-gray-500" />
                  Manage Lists
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem asChild>
                  <Link href="/image-lists" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                    <ImageIcon className="h-4 w-4" />
                    Image Lists
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/video-lists" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                    <VideoIcon className="h-4 w-4" />
                    Video Lists
                  </Link>
                </DropdownMenuItem>
                {featureAccess.features.scheduleUpload && (
                  <DropdownMenuItem asChild>
                    <Link href="/schedule-upload" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <Calendar className="h-4 w-4" />
                      Schedule Uploads
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ListIcon className="h-5 w-5 text-gray-500" />
                Manage Lists
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* View Plans Section */}
        <div className="space-y-1">
          <Link href="/pricing">
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <ZapIcon className="h-5 w-5 text-gray-500" />
              {userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
            </Button>
          </Link>
        </div>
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon,
  VideoIcon,
  ListIcon,
  Calendar,
  ZapIcon
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
  userPlan: string;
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

export function DashboardSidebar({ featureAccess, userPlan }: DashboardSidebarProps) {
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

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Upload Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Upload
            </span>
          </div>
          
          {/* Upload Image */}
          {featureAccess.features.uploadVideo ? (
            <ImageUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <ImageIcon className="h-5 w-5 text-gray-500" />
                  Upload Image
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
                Upload Image
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Upload Video */}
          {featureAccess.features.uploadVideo ? (
            <VideoUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <VideoIcon className="h-5 w-5 text-gray-500" />
                  Upload Video
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <VideoIcon className="h-5 w-5 text-gray-500" />
                Upload Video
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Lists Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Lists
            </span>
          </div>
          {userPlan === PLANS.PRO ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <ListIcon className="h-5 w-5 text-gray-500" />
                  Manage Lists
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem asChild>
                  <Link href="/image-lists" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                    <ImageIcon className="h-4 w-4" />
                    Image Lists
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/video-lists" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                    <VideoIcon className="h-4 w-4" />
                    Video Lists
                  </Link>
                </DropdownMenuItem>
                {featureAccess.features.scheduleUpload && (
                  <DropdownMenuItem asChild>
                    <Link href="/schedule-upload" className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                      <Calendar className="h-4 w-4" />
                      Schedule Uploads
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ListIcon className="h-5 w-5 text-gray-500" />
                Manage Lists
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* View Plans Section */}
        <div className="space-y-1">
          <Link href="/pricing">
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <ZapIcon className="h-5 w-5 text-gray-500" />
              {userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
            </Button>
          </Link>
        </div>
      </nav>
    </aside>
  );
}


```

## ✅ Upload Section Refactored

I have successfully refactored the upload section in the navigation sidebar to remove the dropdown menu and replace it with direct upload buttons.

### 🔄 Changes Made:

#### **Before (Dropdown Structure):**
```
Upload
└── Upload Files (dropdown button)
    ├── Upload Image
    └── Upload Video
```

#### **After (Direct Buttons):**
```
Upload
├── 📷 Upload Image (direct button)
└── 🎥 Upload Video (direct button)
```

### ✨ Improvements:

1. **Cleaner Interface**: No need to click a dropdown - direct access to upload functions
2. **Better UX**: Users can immediately see both upload options
3. **Consistent Icons**: Each button has its respective icon (ImageIcon, VideoIcon)
4. **Maintained Access Control**: Both buttons still require Growth+ plan access
5. **Same Styling**: Consistent with other navigation items

### 🔧 Technical Changes:

- ✅ Removed `DropdownMenu` structure for upload section
- ✅ Created separate `ImageUploadForm` and `VideoUploadForm` buttons
- ✅ Maintained proper `LockedFeatureOverlay` for access control
- ✅ Cleaned up unused `UploadIcon` import
- ✅ Preserved all existing functionality

The upload section now provides a more direct and intuitive user experience while maintaining all security and access controls!

```plaintext
Upload
└── Upload Files (dropdown button)
    ├── Upload Image
    └── Upload Video
```

```plaintext
Upload
├── 📷 Upload Image (direct button)
└── 🎥 Upload Video (direct button)
```

---

**User**

refactor manage lists button, remove it , instead just show  Image-Lists Icon , Video-Lists icon and Schedule-Uploaad-Lists icon.

---

**Cursor**

I'll refactor the Lists section in the sidebar to remove the "Manage Lists" dropdown and replace it with direct buttons for Image Lists, Video Lists, and Schedule Upload Lists.

```typescriptreact
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon,
  VideoIcon,
  ListIcon,
  Calendar,
  ZapIcon
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
  userPlan: string;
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

export function DashboardSidebar({ featureAccess, userPlan }: DashboardSidebarProps) {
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

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Upload Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Upload
            </span>
          </div>
          
          {/* Upload Image */}
          {featureAccess.features.uploadVideo ? (
            <ImageUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <ImageIcon className="h-5 w-5 text-gray-500" />
                  Upload Image
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
                Upload Image
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Upload Video */}
          {featureAccess.features.uploadVideo ? (
            <VideoUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <VideoIcon className="h-5 w-5 text-gray-500" />
                  Upload Video
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <VideoIcon className="h-5 w-5 text-gray-500" />
                Upload Video
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Lists Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Lists
            </span>
          </div>
          
          {/* Image Lists */}
          {userPlan === PLANS.PRO ? (
            <Link href="/image-lists">
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
                Image Lists
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
                Image Lists
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Video Lists */}
          {userPlan === PLANS.PRO ? (
            <Link href="/video-lists">
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <VideoIcon className="h-5 w-5 text-gray-500" />
                Video Lists
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <VideoIcon className="h-5 w-5 text-gray-500" />
                Video Lists
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Schedule Upload Lists */}
          {userPlan === PLANS.PRO && featureAccess.features.scheduleUpload ? (
            <Link href="/schedule-upload">
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <Calendar className="h-5 w-5 text-gray-500" />
                Schedule Upload Lists
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <Calendar className="h-5 w-5 text-gray-500" />
                Schedule Upload Lists
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* View Plans Section */}
        <div className="space-y-1">
          <Link href="/pricing">
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <ZapIcon className="h-5 w-5 text-gray-500" />
              {userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
            </Button>
          </Link>
        </div>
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon,
  VideoIcon,
  Calendar,
  ZapIcon
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
  userPlan: string;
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

export function DashboardSidebar({ featureAccess, userPlan }: DashboardSidebarProps) {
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

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Upload Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Upload
            </span>
          </div>
          
          {/* Upload Image */}
          {featureAccess.features.uploadVideo ? (
            <ImageUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <ImageIcon className="h-5 w-5 text-gray-500" />
                  Upload Image
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
                Upload Image
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Upload Video */}
          {featureAccess.features.uploadVideo ? (
            <VideoUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <VideoIcon className="h-5 w-5 text-gray-500" />
                  Upload Video
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <VideoIcon className="h-5 w-5 text-gray-500" />
                Upload Video
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Lists Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Lists
            </span>
          </div>
          
          {/* Image Lists */}
          {userPlan === PLANS.PRO ? (
            <Link href="/image-lists">
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
                Image Lists
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
                Image Lists
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Video Lists */}
          {userPlan === PLANS.PRO ? (
            <Link href="/video-lists">
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <VideoIcon className="h-5 w-5 text-gray-500" />
                Video Lists
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <VideoIcon className="h-5 w-5 text-gray-500" />
                Video Lists
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Schedule Upload Lists */}
          {userPlan === PLANS.PRO && featureAccess.features.scheduleUpload ? (
            <Link href="/schedule-upload">
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <Calendar className="h-5 w-5 text-gray-500" />
                Schedule Upload Lists
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <Calendar className="h-5 w-5 text-gray-500" />
                Schedule Upload Lists
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* View Plans Section */}
        <div className="space-y-1">
          <Link href="/pricing">
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <ZapIcon className="h-5 w-5 text-gray-500" />
              {userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
            </Button>
          </Link>
        </div>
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
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  BookOpen, 
  ImageIcon, 
  Sparkles, 
  ImagePlus, 
  FilmIcon,
  VideoIcon,
  Calendar,
  ZapIcon
} from "lucide-react";
import { LockedFeatureOverlay } from "@/components/billing/locked-feature";
import { PLANS } from "@/lib/billing-constants";
import { VideoUploadForm } from "@/components/forms/video-upload-form";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import type { FeatureAccessSummary } from "@/lib/feature-access";

interface DashboardSidebarProps {
  featureAccess: FeatureAccessSummary;
  userPlan: string;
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

export function DashboardSidebar({ featureAccess, userPlan }: DashboardSidebarProps) {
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

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Upload Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Upload
            </span>
          </div>
          
          {/* Upload Image */}
          {featureAccess.features.uploadVideo ? (
            <ImageUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <ImageIcon className="h-5 w-5 text-gray-500" />
                  Upload Image
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
                Upload Image
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Upload Video */}
          {featureAccess.features.uploadVideo ? (
            <VideoUploadForm 
              triggerButton={
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <VideoIcon className="h-5 w-5 text-gray-500" />
                  Upload Video
                </Button>
              }
            />
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.GROWTH}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <VideoIcon className="h-5 w-5 text-gray-500" />
                Upload Video
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* Lists Section */}
        <div className="space-y-1">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Lists
            </span>
          </div>
          
          {/* Image Lists */}
          {userPlan === PLANS.PRO ? (
            <Link href="/image-lists">
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
                Image Lists
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
                Image Lists
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Video Lists */}
          {userPlan === PLANS.PRO ? (
            <Link href="/video-lists">
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <VideoIcon className="h-5 w-5 text-gray-500" />
                Video Lists
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <VideoIcon className="h-5 w-5 text-gray-500" />
                Video Lists
              </Button>
            </LockedFeatureOverlay>
          )}

          {/* Schedule Upload Lists */}
          {userPlan === PLANS.PRO && featureAccess.features.scheduleUpload ? (
            <Link href="/schedule-upload">
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <Calendar className="h-5 w-5 text-gray-500" />
                Schedule Upload Lists
              </Button>
            </Link>
          ) : (
            <LockedFeatureOverlay requiredPlan={PLANS.PRO}>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 opacity-60"
                disabled
              >
                <Calendar className="h-5 w-5 text-gray-500" />
                Schedule Upload Lists
              </Button>
            </LockedFeatureOverlay>
          )}
        </div>

        {/* Separator */}
        <Separator className="bg-gray-200" />

        {/* View Plans Section */}
        <div className="space-y-1">
          <Link href="/pricing">
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <ZapIcon className="h-5 w-5 text-gray-500" />
              {userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
            </Button>
          </Link>
        </div>
      </nav>
    </aside>
  );
}


```

## ✅ Lists Section Refactored

I have successfully refactored the Lists section in the navigation sidebar to remove the "Manage Lists" dropdown and replace it with direct navigation buttons.

### 🔄 Changes Made:

#### **Before (Dropdown Structure):**
```
Lists
└── Manage Lists (dropdown button)
    ├── Image Lists
    ├── Video Lists
    └── Schedule Uploads
```

#### **After (Direct Buttons):**
```
Lists
├── 🖼️ Image Lists (direct button)
├── 📹 Video Lists (direct button)  
└── 📅 Schedule Upload Lists (direct button)
```

### ✨ Improvements:

1. **Direct Access**: No dropdown clicks needed - immediate navigation to each list type
2. **Clear Visual Hierarchy**: Each list type has its own dedicated button with appropriate icon
3. **Better UX**: Users can quickly identify and access the exact list they need
4. **Consistent Icons**: 
   - `ImageIcon` for Image Lists
   - `VideoIcon` for Video Lists
   - `Calendar` for Schedule Upload Lists

### 🔒 Access Control Maintained:

- **All buttons require Pro plan** with proper `LockedFeatureOverlay`
- **Schedule Upload Lists** has additional feature check (`scheduleUpload`)
- **Proper disabled states** for users without access

### 🔧 Technical Changes:

- ✅ Removed `DropdownMenu` structure for Lists section
- ✅ Created three separate navigation buttons with direct links
- ✅ Maintained proper access control logic for each button
- ✅ Cleaned up unused imports (`ListIcon`, `DropdownMenu` components)
- ✅ Updated "Schedule Uploads" to "Schedule Upload Lists" for clarity

The Lists section now provides direct, intuitive access to each list type while maintaining all security controls and proper feature gating!

```plaintext
Lists
└── Manage Lists (dropdown button)
    ├── Image Lists
    ├── Video Lists
    └── Schedule Uploads
```

```plaintext
Lists
├── 🖼️ Image Lists (direct button)
├── 📹 Video Lists (direct button)  
└── 📅 Schedule Upload Lists (direct button)
```

