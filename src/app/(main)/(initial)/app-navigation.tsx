"use client";

import { menuNavigation } from "@/constanta/menu_navigation";
<<<<<<< HEAD:src/app/(main)/(initial)/app-navigation.tsx
import { SignedOut, SignedIn, UserButton, useAuth } from "@clerk/nextjs";
=======
import { SignedOut, SignedIn, UserButton } from "@clerk/nextjs";
import { HeaderAuthButtons } from "../auth-buttons";
>>>>>>> 4a629415763da5d7774a53626c9b2e9e8774bb73:src/components/organisms/navigation.tsx
import Link from "next/link";
import {
	BookOpenIcon,
	ImageIcon,
	SparklesIcon,
	FilmIcon,
	HomeIcon,
	UploadCloudIcon,
	MenuIcon,
} from "lucide-react";
import { AppRouting } from "@/constanta/app_routing";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { LiaCogSolid } from "react-icons/lia";
import { IconDashboard } from "@tabler/icons-react";
import clsx from "clsx";
<<<<<<< HEAD:src/app/(main)/(initial)/app-navigation.tsx
import { HeaderAuthButtons } from "@/components/auth-buttons";
import { Button } from "@/components/ui/button";
import { UploadMediaForm } from "@/components/forms/upload-form";
=======
import { useCredits } from "@/hooks/use-credits";
>>>>>>> 4a629415763da5d7774a53626c9b2e9e8774bb73:src/components/organisms/navigation.tsx

export default function AppNavigation() {
	const pathname = usePathname();
	const { credits, isLoading, refreshCredits } = useCredits();
	return (
		<>
			<header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
				<div className="flex h-16 items-center justify-between px-4 xl:px-24">
					<div className="flex text-nowrap items-center space-x-6">
						<Link
							href="/"
							className="text-lg font-semibold hover:text-primary transition-colors">
							Video Editor
						</Link>
					</div>
					<div className="hidden md:flex space-x-6 w-full justify-center">
						{menuNavigation.map((item) => (
							<Link
								key={"menu-" + item.name}
								href={item.href}
								className={clsx(
									"text-sm font-medium text-muted-foreground hover:text-foreground transition-colors",
									{
										"text-foreground font-semibold": pathname === item.href,
										// hidden:
										// 	item.hideWhenLoggedIn ||
										// 	(item.isLoginRequired && !userId),
									}
								)}>
								{item.name}
							</Link>
						))}
					</div>
					<div className="flex justify-end items-center gap-4">
						<SignedOut>
							<HeaderAuthButtons />
						</SignedOut>
						<SignedIn>
							<div className="flex items-center gap-2">
								<div className="flex text-xs gap-0.5">
									<span>Credit:</span>
									<span className="font-semibold">
										{isLoading ? "..." : credits}
									</span>
								</div>
								<UserButton
									afterSignOutUrl="/"
									appearance={{
										elements: {
											avatarBox: "h-8 w-8",
										},
									}}
								/>
							</div>
						</SignedIn>
					</div>
				</div>
			</header>
			<SignedIn>
				<div className="hidden xl:flex flex-row space-x-3 justify-center items-center py-5 bg-transparent border-b border-border px-4 md:px-24">
					<Link href={AppRouting.DASHBOARD.INDEX}>
						<Button
							size="default"
							className={cn(
								"gap-2 border border-white bg-transparent text-white shadow-lg hover:bg-black hover:text-white hover:border hover:border-white transition-all duration-200 hover:scale-105 relative overflow-hidden group",
								{
									"bg-white text-black hover:bg-white hover:text-black":
										pathname === AppRouting.DASHBOARD.INDEX,
								}
							)}>
							<IconDashboard className="h-4 w-4 animate-pulse" /> Dashboard
						</Button>
					</Link>
					<Link href={AppRouting.AI_GENERATE.STORYTELLING}>
						<Button
							size="default"
							className={cn(
								"gap-2 border border-white bg-transparent text-white shadow-lg hover:bg-black hover:text-white hover:border hover:border-white transition-all duration-200 hover:scale-105 relative overflow-hidden group",
								{
									"bg-white text-black hover:bg-white hover:text-black":
										pathname === AppRouting.AI_GENERATE.STORYTELLING,
								}
							)}>
							<BookOpenIcon className="h-4 w-4 animate-pulse" />+ Storytelling
						</Button>
					</Link>
					<Link href={AppRouting.AI_GENERATE.TEXT_TO_IMAGE}>
						<Button
							size="default"
							className={cn(
								"gap-2 border border-white bg-transparent text-white shadow-lg hover:bg-black hover:text-white hover:border hover:border-white transition-all duration-200 hover:scale-105 relative overflow-hidden group",
								{
									"bg-white text-black hover:bg-white hover:text-black":
										pathname === AppRouting.AI_GENERATE.TEXT_TO_IMAGE,
								}
							)}>
							<SparklesIcon className="h-4 w-4 animate-pulse" />+ Text to Image
							{/* <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-pink-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" /> */}
						</Button>
					</Link>
					<Link href={AppRouting.AI_GENERATE.TEXT_TO_VIDEO}>
						<Button
							size="default"
							className={cn(
								"gap-2 border border-white bg-transparent text-white shadow-lg hover:bg-black hover:text-white hover:border hover:border-white transition-all duration-200 hover:scale-105 relative overflow-hidden group",
								{
									"bg-white text-black hover:bg-white hover:text-black":
										pathname === AppRouting.AI_GENERATE.TEXT_TO_VIDEO,
								}
							)}>
							<SparklesIcon className="h-4 w-4 animate-pulse" />+ Text to Video
							{/* <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-violet-400/20 via-purple-400/20 to-violet-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" /> */}
						</Button>
					</Link>
					<Link href={AppRouting.AI_GENERATE.IMAGE_TO_VIDEO}>
						<Button
							size="default"
							className={cn(
								"gap-2 border border-white bg-transparent text-white shadow-lg hover:bg-black hover:text-white hover:border hover:border-white transition-all duration-200 hover:scale-105 relative overflow-hidden group",
								{
									"bg-white text-black hover:bg-white hover:text-black":
										pathname === AppRouting.AI_GENERATE.IMAGE_TO_VIDEO,
								}
							)}>
							<ImageIcon className="h-4 w-4 animate-pulse" />+ Image to Video
							{/* <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-blue-400/20 via-sky-400/20 to-blue-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" /> */}
						</Button>
					</Link>
					<Link href={AppRouting.AI_GENERATE.VIDEO_STORY_CREATION}>
						<Button
							size="default"
							className={cn(
								"gap-2 border border-white bg-transparent text-white shadow-lg hover:bg-black hover:text-white hover:border hover:border-white transition-all duration-200 hover:scale-105 relative overflow-hidden group",
								{
									"bg-white text-black hover:bg-white hover:text-black":
										pathname === AppRouting.AI_GENERATE.VIDEO_STORY_CREATION,
								}
							)}>
							<FilmIcon className="h-4 w-4 animate-pulse" />+ Create Video Story
							{/* <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-orange-400/20 via-amber-400/20 to-orange-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" /> */}
						</Button>
					</Link>
					<UploadMediaForm
						triggerButton={
							<Button
								size="default"
								className={cn(
									"gap-2 border border-white bg-transparent text-white shadow-lg hover:bg-black hover:text-white hover:border hover:border-white transition-all duration-200 hover:scale-105 relative overflow-hidden group"
									// {
									// 	"bg-white text-black hover:bg-white hover:text-black":
									// 		pathname === AppRouting.AI_GENERATE.VIDEO_STORY_CREATION,
									// }
								)}>
								<UploadCloudIcon className="h-4 w-4 animate-pulse" />
								Upload
								{/* <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-orange-400/20 via-amber-400/20 to-orange-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" /> */}
							</Button>
						}
					/>
				</div>
			</SignedIn>
		</>
	);
}
