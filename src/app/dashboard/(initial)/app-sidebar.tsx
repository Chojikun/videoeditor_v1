"use client";

import {
	BookOpenIcon,
	Calendar,
	FilmIcon,
	History,
	Home,
	ImageIcon,
	Inbox,
	LinkIcon,
	Search,
	Settings,
	SparklesIcon,
	VideoIcon,
} from "lucide-react";

import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";
import { AppRouting } from "@/constanta/app_routing";
import clsx from "clsx";
import { usePathname } from "next/navigation";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { APP_ENV } from "@/constanta/app_environment";

// Menu items.
const items = [
	{
		group: "application",
		title: "Application",
		menu: [
			{
				title: "Dashboard",
				url: AppRouting.DASHBOARD.INDEX,
				icon: Home,
			},
			{
				title: "Social Media",
				url: AppRouting.DASHBOARD.SOCIAL_MEDIA,
				icon: LinkIcon,
			},
		],
	},
	{
		group: "ai_generator",
		title: "AI Generator",
		menu: [
			{
				title: "Storytelling",
				url: AppRouting.AI_GENERATE.STORYTELLING,
				icon: BookOpenIcon,
			},
			{
				title: "Text to Video",
				url: AppRouting.AI_GENERATE.TEXT_TO_VIDEO,
				icon: SparklesIcon,
			},
			{
				title: "Text to Image",
				url: AppRouting.AI_GENERATE.TEXT_TO_IMAGE,
				icon: SparklesIcon,
			},
			{
				title: "Image to Video",
				url: AppRouting.AI_GENERATE.IMAGE_TO_VIDEO,
				icon: ImageIcon,
			},
			{
				title: "Create Video Story",
				url: AppRouting.AI_GENERATE.VIDEO_STORY_CREATION,
				icon: FilmIcon,
			},
		],
	},
	{
		group: "library",
		title: "Media Library",
		menu: [
			{
				title: "Video Library",
				url: AppRouting.DASHBOARD.VIDEO_LIBRARY,
				icon: VideoIcon,
			},
			{
				title: "Image Library",
				url: AppRouting.DASHBOARD.IMAGE_LIBRARY,
				icon: ImageIcon,
			},
			{
				title: "Schedule Upload",
				url: AppRouting.DASHBOARD.SCHEDULE_UPLOAD,
				icon: Calendar,
			},
		],
	},

	{
		group: "Settings",
		title: "Settings",
		menu: [
			{
				title: "Logs",
				url: AppRouting.DASHBOARD.LOGS,
				icon: History,
			},
		],
	},
];

export function AppSidebar() {
	const pathname = usePathname();
	return (
		<Sidebar>
			<SidebarContent>
				<SidebarGroup className="space-y-6">
					{/* Logo */}
					<div className="flex items-center px-4 h-14 border-b border-border mb-4 space-x-2">
						<img src="/vercel.svg" alt="App Logo" className="h-8 w-auto" />
						<span className="font-semibold">{APP_ENV.NAME}</span>
					</div>
					{items.map((item) => (
						<div key={"menu-" + item.group}>
							<SidebarGroupLabel>{item.title}</SidebarGroupLabel>
							<SidebarGroupContent>
								<SidebarMenu className="space-y-2">
									{item.menu.map((menuItem) => (
										<SidebarMenuItem key={menuItem.title}>
											<SidebarMenuButton
												asChild
												className={clsx({
													"bg-white/30 text-white font-semibold":
														pathname === menuItem.url,
												})}>
												<a href={menuItem.url}>
													<menuItem.icon />
													<span>{menuItem.title}</span>
												</a>
											</SidebarMenuButton>
										</SidebarMenuItem>
									))}
								</SidebarMenu>
							</SidebarGroupContent>
						</div>
					))}
				</SidebarGroup>
			</SidebarContent>
			<SidebarFooter className="p-4 border-t border-border">
				{/* Upgrade Packages */}
				<HoverBorderGradient
					containerClassName="rounded-full w-full"
					as="button"
					className="dark:bg-black bg-white text-black dark:text-white flex items-center justify-center w-full py-2">
					{/* <AceternityLogo /> */}
					<span className="text-xs">Upgrade Packages</span>
				</HoverBorderGradient>
			</SidebarFooter>
		</Sidebar>
	);
}
