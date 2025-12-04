import {
	Calendar,
	Home,
	ImageIcon,
	Inbox,
	LinkIcon,
	Search,
	Settings,
	VideoIcon,
} from "lucide-react";

import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";
import { AppRouting } from "@/constanta/app_routing";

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
				url: AppRouting.DASHBOARD.VIDEO_LIBRARY,
				icon: VideoIcon,
			},
			{
				title: "Text to Video",
				url: AppRouting.DASHBOARD.IMAGE_LIBRARY,
				icon: ImageIcon,
			},
			{
				title: "Text to Image",
				url: AppRouting.DASHBOARD.SCHEDULE_UPLOAD,
				icon: Calendar,
			},
			{
				title: "Image to Video",
				url: AppRouting.DASHBOARD.SCHEDULE_UPLOAD,
				icon: Inbox,
			},
			{
				title: "Create Video Story",
				url: AppRouting.DASHBOARD.SCHEDULE_UPLOAD,
				icon: Search,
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
];

export function AppSidebar() {
	return (
		<Sidebar>
			<SidebarContent>
				<SidebarGroup className="space-y-6">
					{/* Logo */}
					<div className="flex items-center px-4 h-14 border-b border-border mb-4 space-x-2">
						<img
							src="/logo/logo_black.png"
							alt="App Logo"
							className="h-8 w-auto"
						/>
						<span>Video Editor</span>
					</div>
					{items.map((item) => (
						<div>
							<SidebarGroupLabel>{item.title}</SidebarGroupLabel>
							<SidebarGroupContent>
								<SidebarMenu className="space-y-2">
									{item.menu.map((menuItem) => (
										<SidebarMenuItem key={menuItem.title}>
											<SidebarMenuButton asChild>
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
		</Sidebar>
	);
}
