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

